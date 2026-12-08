#!/usr/bin/env python3
"""SpatialSeed D1.1 — experimental selective ZIP and iframe distribution.
Rogério Duarte; AI-assisted implementation. No upload, no Git mutation.
Reads a committed Git tree, never local uncommitted files. A static closure is
not proof of runtime minimality: inspect the audit and test each capability.
"""
import argparse, collections, datetime, functools, hashlib, html, http.server, json, os, posixpath, re, subprocess, sys, tarfile, tempfile, threading, struct, zipfile
from pathlib import Path, PurePosixPath
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote

WEB='apps/web/'
PLAYER=WEB+'player/'
CAT=PLAYER+'catalog.json'
HARP=PLAYER+'catalog/harpa-geometrica-i51.stage.json'
BASE='0872f8c4d03295d77d7e2b10b2b73336f6b3ff62'
TEXT={'.js','.mjs','.cjs','.html','.css','.json','.webmanifest','.svg','.gltf','.glb','.spatialseed'}
BINARY={'.glb','.gltf','.bin','.sf2','.sf3','.wav','.mp3','.ogg','.flac','.mid','.midi','.png','.jpg','.jpeg','.webp','.gif','.svg','.ttf','.otf','.woff','.woff2','.wasm','.mp4','.webm','.zip'}
# These exact exclusions were tested in Harp R4, not a rule for games.
HARP_UNUSED=lambda p: p.startswith('apps/asset-lab-s116/models/') or p==WEB+'assets/characters/kinemiq-locomotion.glb'
NOTICE=re.compile(r'^(licen[cs][eç]|licen[çc]a|copying|copyright|notice|credits|cr[eé]ditos|proveni[eê]ncia|third[-_ ]?party|attribution)(?:[._ -]|$)',re.I)
QUOTED=re.compile(r'''(["'`])((?:\.{1,2}/|(?:apps|packages|vendor|examples|assets)/)[^\r\n]*?)\1''')
MODULE=re.compile(r'''(?:\bfrom\s*|\bimport\s*(?:\(\s*)?|\bexport\s+\*\s+from\s*)["'`]([^"'`\r\n]+)["'`]''')
DYNAMIC=re.compile(r'''\b(?:import|fetch|new\s+URL|new\s+Worker|new\s+SharedWorker)\s*\(\s*(?!["'`])[^\r\n]{1,160}''')

def digest(b):return hashlib.sha256(b).hexdigest()
def dump(x):return (json.dumps(x,ensure_ascii=False,indent=2)+'\n').encode()
def git(root,*args):
    return subprocess.run(['git','-C',str(root),*args],check=True,stdout=subprocess.PIPE,stderr=subprocess.PIPE).stdout.decode().strip()
def canonical(p):
    q=PurePosixPath(p)
    if not p or q.is_absolute() or str(q)!=p or '..' in q.parts or '\\' in p or any(ord(c)<32 for c in p) or any(x in ('.git','.env','.ssh','node_modules') or x.startswith('.env.') for x in q.parts) or q.suffix.lower() in ('.pem','.key','.p12','.pfx'):
        raise ValueError('Caminho não permitido: '+repr(p))
    return p

def one(s,a,b):
    if s.count(a)!=1:raise ValueError('Contrato do Player mudou: '+a[:120])
    return s.replace(a,b,1)

class Markup(HTMLParser):
    def __init__(self):super().__init__();self.refs=[];self.ids=set();self.in_map=False;self.maps=[]
    def handle_starttag(self,t,attrs):
        a=dict(attrs)
        if 'id' in a:self.ids.add(a['id'])
        if t=='script' and a.get('type')=='importmap':self.in_map=True
        # Navigation links and PWA manifest are not dependencies of a standalone scene.
        if t in ('script','img','source','audio','video','iframe','embed','input'):
            for k in ('src','poster'):
                if a.get(k):self.refs.append(a[k])
        if t=='link' and a.get('rel') in ('stylesheet','icon','apple-touch-icon','modulepreload','preload') and a.get('href'):self.refs.append(a['href'])
    def handle_endtag(self,t):
        if t=='script':self.in_map=False
    def handle_data(self,d):
        if self.in_map:self.maps.append(d)

def remove_manifest(s):return re.sub(r'<link\b[^>]*\brel=["\']manifest["\'][^>]*>','',s,flags=re.I)

def customize(read,entry,stage):
    title=entry['title']; safe=html.escape(title,quote=True)
    doc=remove_manifest(read(PLAYER+'index.html').decode())
    # Distribution controls belong to the authoring catalog, not exported products.
    doc=re.sub(r'<!-- D1.2:BEGIN -->.*?<!-- D1.2:END -->','',doc,flags=re.S)
    markup=Markup();markup.feed(doc)
    if not {'library','start','status','entries','audit','experience'}.issubset(markup.ids):raise ValueError('DOM Player incompatível.')
    doc,n=re.subn(r'<title>.*?</title>',lambda m:'<title>'+safe+'</title>',doc,count=1,flags=re.S|re.I)
    if n!=1:raise ValueError('Título não encontrado.')
    # Keep original DOM for player.mjs. Hide authoring shell, not the experience UI.
    css='''<style id="ss-d1-product">#library:not([hidden]){position:fixed;inset:0;max-width:none;width:auto;overflow:auto;margin:0;background:#101e2e;color:#edf6ff;padding:clamp(20px,5vw,50px);box-sizing:border-box}#library header,#library .intro,#library .llm-help,#library .toolbar,#library footer,#library .layout>section:first-child,#library #editor,#library #recovery{display:none!important}#library .layout{display:block}#library .detail{max-width:660px;margin:24px auto;padding:18px}#library #start{min-height:56px;width:100%;font-size:18px}#library #status{display:block;max-width:660px;margin:auto;overflow-wrap:anywhere}#library #audit:not([hidden]){display:block}#library .ss-d1-credit{text-align:center;opacity:.75;font-size:13px}</style>'''
    doc=one(doc,'</head>',css+'</head>')
    doc=one(doc,'<main id="library">','<main id="library"><p class="ss-d1-credit">SpatialSeed · Rogério Duarte</p>')
    doc=one(doc,'▶ Jogar','▶ Abrir / Launch')
    doc=doc.replace('Voltar ao catálogo','Voltar / Back')
    # Move audit action out of the hidden toolbar; retain unique DOM ID.
    doc=one(doc,'<button id="audit" hidden>Baixar auditoria</button>','')
    doc=one(doc,'<output id="status"','<button id="audit" hidden>Baixar auditoria</button><output id="status"')
    js=read(PLAYER+'player.mjs').decode()
    js=re.sub(r'// D1.2:BEGIN\n.*?// D1.2:END\n','',js,flags=re.S)
    if not re.search(r'\bselect\s*\(\s*0\s*\)',js):raise ValueError('Seleção inicial do Player mudou.')
    js=one(js,"new URL('../',location.href)","new URL('../index.html',location.href)")
    # No automatic warm boot; a click initiates each session.
    js=one(js,'setTimeout(()=>{if(!frame&&!loading)warm();},300);','// D1: runtime starts only on explicit launch.')
    # Diagnostics retain original same-origin source and launch-token validation.
    js=one(js,"bootTimer=setTimeout(()=>discard('Tempo limite de inicialização do runtime.'),90000);","bootTimer=setTimeout(()=>d1Timeout('BOOT_TIMEOUT'),90000);")
    js=one(js,"timeout=setTimeout(()=>discard('Tempo limite de preparação. A sessão foi descartada.'),90000);","timeout=setTimeout(()=>d1Timeout('LAUNCH_TIMEOUT'),90000);")
    js=one(js,'function sendLaunch(){', '''function d1Timeout(code){audit={schema:'spatialseed.player-audit/2',time:new Date().toISOString(),marks:[...marks],runs:[...launchHistory],failure:{code,stage:marks.at(-1)?.stage??'iframe',elapsedMs:performance.now()-bootAt}};$('audit').hidden=false;discard('Tempo limite: '+audit.failure.stage+' — baixe a auditoria.');}
function sendLaunch(){''')
    runtime=remove_manifest(read(WEB+'index.html').decode())
    runtime=one(runtime,"new URL('./player/',u)","new URL('./player/index.html',u)")
    boot=read(WEB+'boot.js').decode()
    # Standalone does not install a global cache. Preserve original code for studio branch.
    boot=one(boot,'if (runtimeProfile && !navigator.serviceWorker?.controller) {','if (runtimeProfile) {')
    launcher=f'<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{safe}</title><meta http-equiv="refresh" content="0;url=apps/web/player/index.html"></head><body><a href="apps/web/player/index.html">{safe}</a></body></html>\n'
    return {PLAYER+'index.html':doc.encode(),PLAYER+'player.mjs':js.encode(),WEB+'index.html':runtime.encode(),WEB+'boot.js':boot.encode(),CAT:dump({'version':'spatialseed.player-index/1','entries':[entry]}),'index.html':launcher.encode()}

class Graph:
    def __init__(self,names,read,modified,harp=False):
        self.names=set(names)|set(modified);self.read=read;self.modified=modified;self.harp=harp
        self.chosen=set();self.edges=collections.defaultdict(set);self.todo=collections.deque();self.missing=set();self.dynamic=set();self.excluded=set();self.external=set();self.bare=set();self.maps={}
        h=Markup();h.feed(self.get(WEB+'index.html').decode())
        for raw in h.maps:self.maps.update(json.loads(raw).get('imports',{}))
    def get(self,p):return self.modified[p] if p in self.modified else self.read(p)
    def add(self,p,source,reason,required=True):
        if p not in self.names:
            if required:self.missing.add((source,p,reason))
            return
        canonical(p)
        if self.harp and HARP_UNUSED(p):self.excluded.add((source,p,'R4 tested optional character asset'));return
        if p in (WEB+'pwa/precache-manifest.json',WEB+'service-worker.js'):
            self.excluded.add((source,p,'standalone runtime: no PWA installation'));return
        self.edges[p].add((source,reason))
        if p not in self.chosen:self.chosen.add(p);self.todo.append(p)
    def resolve(self,source,ref,reason,required=False):
        # Templates with fixed filenames and dynamic query strings are safe to resolve.
        ref=ref.strip();path=ref.split('?',1)[0].split('#',1)[0]
        if not path or path.startswith(('data:','blob:','javascript:','mailto:','#')):return
        if path.startswith(('http:','https:','//')):
            self.external.add((source,ref));return
        if '${' in path or any(c in path for c in ('\n','\r','<','>','*','\\')):
            if required:self.dynamic.add((source,ref[:200]))
            return
        try:path=unquote(path)
        except Exception:return
        if reason=='module' and not path.startswith(('./','../','/')):
            matches=[k for k in self.maps if k==path or k.endswith('/') and path.startswith(k)]
            if matches:
                k=max(matches,key=len); mapped=self.maps[k]+(path[len(k):] if k.endswith('/') else '')
                self.resolve(WEB+'index.html',mapped,'importmap:'+path,True)
            else:self.bare.add((source,path))
            return
        if path.startswith('/'):
            self.dynamic.add((source,'absolute URL: '+path));return
        base=posixpath.dirname(source)
        candidates=[posixpath.normpath(posixpath.join(base,path))]
        if path.startswith(('apps/','packages/','vendor/','examples/','assets/')):candidates.insert(0,posixpath.normpath(path))
        # Fetches, JSON and script strings can be relative to document instead of module.
        if reason!='module' and not reason.startswith('importmap:') and reason!='html':
            candidates += [posixpath.normpath(posixpath.join(b,path)) for b in (WEB,PLAYER,'')]
        matches=list(dict.fromkeys(p for p in candidates if p in self.names))
        if not matches and path.endswith('/'):
            matches=[p+'/index.html' for p in candidates if p+'/index.html' in self.names]
        for p in matches:self.add(p,source,reason,required)
        if not matches and required:self.missing.add((source,ref,reason))
    def scan(self,p):
        ext=PurePosixPath(p).suffix.lower()
        if ext not in TEXT:return
        data=self.get(p)
        if ext=='.glb':
            # GLB v2 can still reference external buffers or textures.
            if len(data)<20 or data[:4]!=b'glTF':
                self.dynamic.add((p,'GLB format not recognized; inspect asset manually'));return
            version,total,chunk,kind=struct.unpack_from('<4I',data,4)
            if version!=2 or total!=len(data) or kind!=0x4E4F534A or chunk>len(data)-20:
                self.dynamic.add((p,'GLB JSON chunk not recognized; inspect asset manually'));return
            data=data[20:20+chunk];ext='.gltf'
        code=data.decode('utf-8','replace')
        if ext=='.html':
            h=Markup();h.feed(code)
            for ref in h.refs:self.resolve(p,ref,'html',True)
            # Do not interpret anchor navigation or hidden editor documentation as resources.
            code='\n'.join(re.findall(r'<script\b[^>]*>(.*?)</script\s*>',code,re.I|re.S))
        if ext in ('.js','.mjs','.cjs','.html'):
            for m in MODULE.finditer(code):self.resolve(p,m.group(1),'module',True)
            for m in DYNAMIC.finditer(code):
                value=m.group(0)
                if len(self.dynamic)<3000:self.dynamic.add((p,value[:180]))
        if ext=='.css':
            for m in re.finditer(r'''url\(\s*["']?([^"')]+)["']?\s*\)|@import\s+["']([^"']+)["']''',code):self.resolve(p,m.group(1) or m.group(2),'css',True)
        if ext in ('.json','.gltf','.spatialseed','.webmanifest'):
            def walk(x):
                if isinstance(x,dict):
                    for k,v in x.items():
                        if ext=='.gltf' and k=='uri' and isinstance(v,str):self.resolve(p,v,'gltf-resource',True)
                        walk(v)
                elif isinstance(x,list):
                    for v in x:walk(v)
                elif isinstance(x,str):
                    if len(x)<400 and re.search(r'\.(?:m?js|json|glb|gltf|png|jpg|webp|svg|wav|mp3|sf2|wasm|spatialseed|ssbin|html|bin|jpeg|ogg|webm|mp4|woff2?)(?:[?#].*)?$',x,re.I):self.resolve(p,x,'json-resource')
                    for m in QUOTED.finditer(x):self.resolve(p,m.group(2),'embedded-source')
            try:walk(json.loads(code))
            except ValueError:pass
        else:
            for m in QUOTED.finditer(code):self.resolve(p,m.group(2),'literal')
    def run(self,roots):
        for p in roots:self.add(p,'<entry>','root')
        while self.todo:self.scan(self.todo.popleft())
        # Preserve notices in parent directories of included files (never scan notices).
        ancestors={''}
        for p in self.chosen:ancestors.update(str(x) if str(x)!='.' else '' for x in PurePosixPath(p).parents)
        for p in sorted(self.names):
            if NOTICE.match(PurePosixPath(p).name) and posixpath.dirname(p) in ancestors:self.add(p,'<license>','ancestor notice')
        return self.chosen

ROOTS=[WEB+'index.html',WEB+'boot.js',WEB+'main.js',WEB+'bootstrap/createWebRuntime.js',WEB+'build-info.json',WEB+'style.css',WEB+'config/ui.default.json',WEB+'config/application.default.json',PLAYER+'index.html',PLAYER+'player.mjs',CAT,'index.html']
# SoundFont is a declared runtime dependency of the current Harp capability;
# its URL may be assembled dynamically, so don't rely on the literal scanner.
SF=WEB+'assets/audio/soundfonts/'
HARP_ROOTS=[PLAYER+'geometric-music.html',SF+'TimGM6mb.sf2',SF+'COPYRIGHT-DEBIAN.txt',SF+'LICENSE-GPL-2.txt',SF+'PROVENIENCIA.md']

def embed(title):
    return f'''<!-- Place the extracted project at ./project/ beside this page. -->
<div style="width:100%;height:min(85vh,900px);min-height:360px">
<iframe title="{html.escape(title,quote=True)}" src="./project/index.html" style="width:100%;height:100%;border:0;display:block" allow="autoplay; fullscreen; accelerometer; gyroscope" allowfullscreen></iframe>
</div>\n'''

def export(tar,stage,extras,out,report):
    files={}
    for m in tar.getmembers():
        if m.isfile():files[m.name]=m
    def read(p):
        if p not in files:raise ValueError('Arquivo ausente: '+p)
        with tar.extractfile(files[p]) as f:return f.read()
    cat=json.loads(read(CAT));entries=cat.get('entries',[])
    if cat.get('version')!='spatialseed.player-index/1':raise ValueError('Catálogo incompatível')
    if stage is None:return entries
    selected=[e for e in entries if posixpath.normpath(posixpath.join(PLAYER,e['path']))==stage]
    if len(selected)!=1:raise ValueError('Projeto não encontrado univocamente no catálogo: '+stage)
    entry=selected[0]; stage_data=json.loads(read(stage));harp=stage==HARP and stage_data.get('context',{}).get('presentation',{}).get('stringInstrument') is True
    modified=customize(read,entry,stage)
    graph=Graph(files,read,modified,harp=harp)
    roots=ROOTS+[stage]+(HARP_ROOTS if harp else [])+extras
    chosen=graph.run(roots)
    if harp:
        # These optional character definitions may be referenced by the generic engine.
        # Never exclude them for other projects. R4 is the empirical basis for this rule.
        report['profile']='harp-r4-tested-optional-assets'
    report.update(project=entry,roots=roots,files=[{'path':p,'bytes':len(graph.get(p)),'sha256':digest(graph.get(p)),'required_by':[list(x) for x in sorted(graph.edges[p])]} for p in sorted(chosen)],missing=[list(x) for x in sorted(graph.missing)],dynamic_sites=[list(x) for x in sorted(graph.dynamic)],unmapped_module_specifiers=[list(x) for x in sorted(graph.bare)],external_references=[list(x) for x in sorted(graph.external)],excluded_optional=[list(x) for x in sorted(graph.excluded)],modified_files=sorted(modified),other_stage_files_included=sorted(p for p in chosen if p.startswith(PLAYER+'catalog/') and p.endswith('.stage.json') and p!=stage),unselected_stage_files=sorted(p for p in files if p.startswith(PLAYER+'catalog/') and p.endswith('.stage.json') and p not in chosen),asset_license_review=[p for p in sorted(chosen) if PurePosixPath(p).suffix.lower() in BINARY],browser_status='PENDING',license_status='REVIEW_REQUIRED')
    report['file_count']=len(chosen)+1
    report['uncompressed_bytes']=sum(x['bytes'] for x in report['files'])
    if graph.missing:raise ValueError('Dependências obrigatórias não resolvidas: '+str(len(graph.missing))+'; consulte relatório.')
    # Bare names may be false positives inside third-party bundles. Report, not proof of closure.
    if report['file_count']>1000 or report['uncompressed_bytes']>490_000_000:raise ValueError('Candidato excede limite conservador de distribuição.')
    if harp and any(HARP_UNUSED(p) for p in chosen):raise ValueError('Exclusão de modelos não aplicada.')
    if stage not in chosen or len(json.loads(modified[CAT])['entries'])!=1:raise ValueError('Projeto único inválido.')
    metadata=dump({'schema':'spatialseed.distribution/1','commit':report['commit'],'project':stage,'status':'EXPERIMENTAL_CANDIDATE','license_status':'REVIEW_REQUIRED','credits':'Rogério Duarte; AI-assisted software development','minimality':'static candidate closure; dynamic coverage not established'})
    created=False
    try:
        with out.open('xb') as raw:
            created=True
            with zipfile.ZipFile(raw,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
                for p in sorted(chosen):z.writestr(p,graph.get(p))
                z.writestr('SPATIALSEED-DISTRIBUTION.json',metadata)
        with zipfile.ZipFile(out) as z:
            if z.testzip() is not None or set(z.namelist())!=chosen|{'SPATIALSEED-DISTRIBUTION.json'}:raise ValueError('Integridade ZIP falhou')
            for x in report['files']:
                if digest(z.read(x['path']))!=x['sha256']:raise ValueError('Hash divergente: '+x['path'])
    except BaseException:
        if created:out.unlink(missing_ok=True)
        raise
    report.update(status='CANDIDATE_ONLY',zip=str(out),zip_bytes=out.stat().st_size,zip_sha256=digest(out.read_bytes()))
    return entry

class Strict(http.server.SimpleHTTPRequestHandler):
    lock=threading.Lock()
    def __init__(self,*args,trace=None,**kwargs):
        self.trace=trace;super().__init__(*args,**kwargs)
    def log_request(self,code='-',size='-'):
        if self.trace is not None:
            event={'time':datetime.datetime.now(datetime.timezone.utc).isoformat(),'method':self.command,'path':urlsplit(self.path).path,'status':int(code) if str(code).isdigit() else str(code)}
            with self.lock:
                with self.trace.open('a',encoding='utf-8') as f:f.write(json.dumps(event,ensure_ascii=False)+'\n')
        super().log_request(code,size)
    def send_head(self):
        if os.path.isdir(self.translate_path(self.path)):
            self.send_error(403,'Explicit filename required');return None
        return super().send_head()
    def end_headers(self):self.send_header('Cache-Control','no-store');super().end_headers()

def main():
    ap=argparse.ArgumentParser(description=__doc__);ap.add_argument('--root',type=Path,default=Path.cwd());ap.add_argument('--ref',default='HEAD');ap.add_argument('--list',action='store_true');ap.add_argument('--project',help='stage path in catalog; basename accepted');ap.add_argument('--asset',action='append',default=[],help='explicit runtime dependency relative to repository; repeatable');ap.add_argument('--output',type=Path,default=Path.home()/'storage/downloads');ap.add_argument('--serve',action='store_true');ap.add_argument('--port',type=int,default=8965);a=ap.parse_args()
    root=a.root.expanduser().resolve();out=a.output.expanduser().resolve()
    if not a.list and not a.project:ap.error('Use --list ou --project.')
    if out.is_relative_to(root):ap.error('Saída deve ficar fora do checkout.')
    stamp=datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f');out.mkdir(parents=True,exist_ok=True)
    report={'schema':'spatialseed.distribution-audit/1','status':'FAILED','root':str(root),'limitations':['Graph is a conservative static scan, not a JS parser or proof of minimum size.','Computed paths, runtime extensions, user-authored code and permissions require execution tests.','Common runtime still contains editor/game code.','Only current catalog stages supported in D1.1. No file:// single HTML.']}
    rp=out/f'spatialseed-d1-audit-{stamp}.json';zp=out/f'spatialseed-d1-{stamp}.zip'
    try:
        if Path(git(root,'rev-parse','--show-toplevel')).resolve()!=root:raise ValueError('Raiz Git incorreta')
        origin=git(root,'remote','get-url','origin')
        if not re.fullmatch(r'(?:https://github\.com/|git@github\.com:|ssh://git@github\.com/)livredopodervil/SpatialSeed(?:\.git)?/?',origin,re.I):raise ValueError('origin diferente do SpatialSeed')
        if a.ref.startswith('-'):raise ValueError('Ref inválida')
        commit=git(root,'rev-parse','--verify',a.ref+'^{commit}');report.update(commit=commit,head=git(root,'rev-parse','HEAD'),branch=git(root,'branch','--show-current'),dirty=git(root,'status','--porcelain'))
        stage=None if a.list else canonical(PLAYER+'catalog/'+a.project if '/' not in a.project else a.project)
        with tempfile.TemporaryDirectory(prefix='spatialseed-d1-') as td:
            archive=Path(td)/'source.tar';subprocess.run(['git','-C',str(root),'archive','--format=tar','--output='+str(archive),commit],check=True)
            with tarfile.open(archive) as tar:entry=export(tar,stage,[canonical(p) for p in a.asset],zp,report)
        if a.list:
            for e in entry:print(e['path'], '—',e['title'])
            return 0
        snippet=embed(entry['title']);(out/f'spatialseed-d1-embed-{stamp}.html').write_text(snippet,encoding='utf-8')
        print(f"ZIP candidato: {zp}\nArquivos: {report['file_count']} | {report['zip_bytes']/1e6:.2f} MB\nNão homologado: dependências dinâmicas, desempenho e licenças.",flush=True)
        rp.write_bytes(dump(report));print('Relatório:',rp,flush=True)
        if a.serve:
            preview=Path.home()/f'spatialseed-d1-preview-{stamp}';target=preview/'project';target.mkdir(parents=True)
            with zipfile.ZipFile(zp) as z:z.extractall(target)
            (preview/'embed.html').write_text('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>D1 embed test</title><style>body{margin:0;background:#101e2e}</style>'+snippet,encoding='utf-8')
            print('Servidor:',preview,flush=True);print(f'http://127.0.0.1:{a.port}/project/index.html\nhttp://127.0.0.1:{a.port}/embed.html',flush=True)
            trace=out/f'spatialseed-d1-http-{stamp}.jsonl';report['http_trace']=str(trace);print('Trace HTTP:',trace,flush=True)
            with http.server.ThreadingHTTPServer(('127.0.0.1',a.port),functools.partial(Strict,directory=str(preview),trace=trace)) as srv:srv.serve_forever()
        return 0
    except KeyboardInterrupt:return 0
    except Exception as e:
        report['error']=str(e);print('INTERROMPIDO:',e,file=sys.stderr);return 1
    finally:
        if not a.list:rp.write_bytes(dump(report));print('Relatório:',rp)
if __name__=='__main__':sys.exit(main())
