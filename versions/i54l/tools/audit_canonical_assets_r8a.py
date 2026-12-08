#!/usr/bin/env python3
"""Read-only inventory of the models referenced by the canonical catalogue."""
from pathlib import Path
import argparse,hashlib,json,struct,subprocess,shutil,tempfile,os
ROOT=Path(__file__).resolve().parents[1]
C=ROOT/'apps/web/player/canonical-assets.json'

def inspect(root,rel):
    path=root/rel
    if not path.is_file() or path.is_symlink() or not path.resolve().is_relative_to(root.resolve()):return {'state':'absent or unsafe'}
    try:
        size=path.stat().st_size
        with path.open('rb') as f:
            magic,version,length=struct.unpack('<4sII',f.read(12));n,kind=struct.unpack('<II',f.read(8))
            if magic!=b'glTF' or version!=2 or length!=size or kind!=0x4e4f534a or n>min(size-20,8_000_000):return {'state':'invalid GLB header'}
            model=json.loads(f.read(n));external=[x['uri'] for key in ('images','buffers') for x in model.get(key,[]) if 'uri' in x and not x['uri'].startswith('data:')]
            h=hashlib.sha256();f.seek(0)
            for block in iter(lambda:f.read(1024*1024),b''):h.update(block)
        return {'state':'external dependencies' if external else 'present, GLB v2 header/JSON verified','bytes':size,'sha256':h.hexdigest(),'external':external,'tracked':subprocess.run(['git','ls-files','--error-unmatch','--',rel],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL).returncode==0}
    except (OSError,ValueError,KeyError,TypeError,struct.error) as e:return {'state':'invalid or unreadable','error':str(e)}

def reuse(source,rel,expected):
    src=source/rel;dst=ROOT/rel
    if dst.exists() or dst.is_symlink():return 'not copied: destination exists'
    if not dst.resolve().is_relative_to(ROOT.resolve()):return 'not copied: unsafe destination'
    if expected.get('state')!='present, GLB v2 header/JSON verified':return 'not copied: GLB unavailable or not self-contained'
    if expected['bytes']>50_000_000:return 'not copied: model exceeds 50 MB'
    dst.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=dst.parent,delete=False) as tmp:
        name=Path(tmp.name)
        try:
            with src.open('rb') as f:shutil.copyfileobj(f,tmp)
            tmp.flush()
            h=hashlib.sha256()
            with name.open('rb') as f:
                for block in iter(lambda:f.read(1024*1024),b''):h.update(block)
            if h.hexdigest()!=expected['sha256']:raise ValueError('source changed during copy')
            # Atomic no-overwrite publication of a local file; never touches the source.
            os.link(name,dst)
            return 'copied from local Gamebras; redistribution license pending'
        finally:name.unlink(missing_ok=True)

def main():
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--reuse-local',action='store_true',help='Copy absent self-contained models from verified sibling Gamebras checkout, never overwrite. Local tests only.');args=parser.parse_args()
    source=Path.home()/'SpatialSeed-Gamebras-S1';data=json.loads(C.read_text());rows=[];origin=None
    if source.is_dir():
        r=subprocess.run(['git','rev-parse','--show-toplevel'],cwd=source,capture_output=True,text=True)
        if r.returncode==0 and Path(r.stdout.strip()).resolve()==source.resolve():
            origin={k:subprocess.run(['git',*v],cwd=source,capture_output=True,text=True).stdout.strip() for k,v in {'head':['rev-parse','HEAD'],'branch':['branch','--show-current'],'status':['status','--short','--untracked-files=no']}.items()}
    total=0
    for a in data['entries']:
        rel=a['src'];candidate=inspect(ROOT,rel);local=inspect(source,rel) if origin is not None else {'state':'checkout not verified'};action='audit only'
        if args.reuse_local and candidate['state']=='absent or unsafe' and origin is not None:
            if total+local.get('bytes',0)>128_000_000:action='not copied: total cap 128 MB'
            else:
                try:action=reuse(source,rel,local)
                except (OSError,ValueError) as e:action='not copied: '+str(e)
                if action.startswith('copied'):total+=local['bytes'];candidate=inspect(ROOT,rel)
        rows.append({'id':a['id'],'path':rel,'candidate':candidate,'gamebras_checkout':local,'action':action,'redistribution_license':'not verified'})
    print(json.dumps({'candidate':str(ROOT),'gamebras_reference':str(source),'gamebras_git':origin,'copied_bytes':total,'entries':rows},ensure_ascii=False,indent=2))
if __name__=='__main__':main()
