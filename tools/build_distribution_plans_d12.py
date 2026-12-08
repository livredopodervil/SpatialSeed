#!/usr/bin/env python3
"""D1.2: derive browser-export plans from the D1.1 committed-tree resolver."""
import argparse, base64, hashlib, json, pathlib, re, subprocess, tarfile, tempfile, zipfile, os
import export_standalone_d1 as d

class Blocked(ValueError):
    def __init__(self,message,report):super().__init__(message);self.report=report

def plan(tar,stage,work,commit):
    report={'commit':commit}; zp=work/'candidate.zip'; zp.unlink(missing_ok=True)
    try:entry=d.export(tar,stage,[],zp,report)
    except Exception as exc:raise Blocked(str(exc),report) from exc
    for k in ('zip','zip_sha256'):report.pop(k,None)
    if report.get('other_stage_files_included'):
        raise Blocked('O grafo ainda inclui outros projetos; revise antes de exportar.',report)
    original={m.name:m for m in tar.getmembers() if m.isfile()}
    def original_bytes(p):
        with tar.extractfile(original[p]) as f:return f.read()
    files=[]
    with zipfile.ZipFile(zp) as z:
        for p in sorted(z.namelist()):
            b=z.read(p); r={'path':p,'bytes':len(b),'sha256':d.digest(b)}
            if p not in original or d.digest(original_bytes(p))!=r['sha256']:
                r['inline']=base64.b64encode(b).decode('ascii')
            files.append(r)
    return {'schema':'spatialseed.browser-export/1','commit':commit,'entry':entry,'source_sha256':d.digest(original_bytes(stage)), 'files':files,'audit':report,'single_html':False}

def build(tar,out,commit,work,only=None):
    entries=d.export(tar,None,[],work/'unused.zip',{})
    index={'schema':'spatialseed.browser-export-index/1','commit':commit,'entries':{}}
    if only and not any(pathlib.PurePosixPath(e['path']).name==only for e in entries):raise ValueError('Projeto não encontrado: '+only)
    for e in entries:
        rel=e['path']; stage=d.canonical(d.posixpath.normpath(d.posixpath.join(d.PLAYER,rel)))
        if only and pathlib.PurePosixPath(stage).name!=only:continue
        try:
            p=plan(tar,stage,work,commit); data=d.dump(p); name=hashlib.sha256(data).hexdigest()+'.json'; (out/name).write_bytes(data);index['entries'][rel]={'plan':name,'files':len(p['files']),'bytes':sum(f['bytes'] for f in p['files']),'status':'CANDIDATE_ONLY'};print('PLAN',rel, len(p['files']),flush=True)
        except Exception as exc:
            index['entries'][rel]={'status':'BLOCKED','error':str(exc),'missing':getattr(exc,'report',{}).get('missing',[]),'other_stage_files_included':getattr(exc,'report',{}).get('other_stage_files_included',[])};print('BLOCKED',rel,exc,flush=True)
    (out/'index.json').write_bytes(d.dump(index));return index

def main():
    ap=argparse.ArgumentParser(description=__doc__);ap.add_argument('--root',type=pathlib.Path,default=pathlib.Path.cwd());ap.add_argument('--ref',default='HEAD');ap.add_argument('--project');a=ap.parse_args();root=a.root.resolve()
    if pathlib.Path(d.git(root,'rev-parse','--show-toplevel')).resolve()!=root:raise ValueError('Raiz Git incorreta')
    if a.ref.startswith('-'):raise ValueError('Ref inválida')
    commit=d.git(root,'rev-parse','--verify',a.ref+'^{commit}')
    dest=root/d.PLAYER/'distribution-plans';dest.mkdir(exist_ok=True)
    # Generate into a temporary sibling, never overwrite existing user files. Index replaced last.
    with tempfile.TemporaryDirectory(prefix='d12-build-') as td, tempfile.TemporaryDirectory(prefix='.d12-',dir=dest.parent) as pd:
        work=pathlib.Path(td);staging=pathlib.Path(pd);archive=work/'source.tar'
        subprocess.run(['git','-C',str(root),'archive','--format=tar','--output='+str(archive),commit],check=True)
        with tarfile.open(archive) as tar:idx=build(tar,staging,commit,work,a.project)
        for p in staging.iterdir():
            if p.name=='index.json':continue
            target=dest/p.name
            if target.exists() and target.read_bytes()!=p.read_bytes():raise ValueError('Plano anterior divergente; preserve e retire manualmente antes de reconstruir: '+str(target))
            if not target.exists():os.replace(p,target)
        target=dest/'index.json';new=(staging/'index.json').read_bytes()
        if target.exists():
            old=target.read_bytes(); prev=json.loads(old)
            if prev.get('schema')!='spatialseed.browser-export-index/1':raise ValueError('Índice não gerenciado pelo D1.2; não sobrescrever.')
            if a.project and prev.get('commit')==commit:
                prev['entries'].update(idx['entries']);new=d.dump(prev)
            if old!=new:
                backup=dest/('index-backup-'+hashlib.sha256(old).hexdigest()+'.json')
                if not backup.exists():backup.write_bytes(old)
        (staging/'index.json').write_bytes(new)
        os.replace(staging/'index.json',target)
        print('Índice:',target,flush=True)
        return 0 if any(x['status']=='CANDIDATE_ONLY' for x in idx['entries'].values()) else 1
if __name__=='__main__':raise SystemExit(main())
