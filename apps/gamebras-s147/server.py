import argparse, json, mimetypes, os, shutil
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit, parse_qs, quote, unquote

def resolve(root, rel):
    if any(x.startswith(".") and x != "." for x in Path(rel).parts): raise PermissionError("Caminho privado")
    p=(root/rel).resolve(strict=True)
    if not p.is_relative_to(root): raise PermissionError('Fora da raiz autorizada')
    return p

def listing(root, rel, page):
    p=resolve(root,rel)
    if not p.is_dir(): raise NotADirectoryError(rel)
    dirs=[]; files=[]
    for x in p.iterdir():
        if x.name.startswith('.') or x.is_symlink(): continue
        try:
            if not x.is_dir() and not x.is_file(): continue
            item={'name':x.name,'path':x.relative_to(root).as_posix(),'type':'directory' if x.is_dir() else (mimetypes.guess_type(x.name)[0] or 'application/octet-stream'),'bytes':0 if x.is_dir() else x.stat().st_size}
            (dirs if x.is_dir() else files).append(item)
        except OSError: continue
    for item in files:
        if item['name'].endswith('.object.json') and item['bytes']<=16384:
            try:
                desc=json.loads(resolve(root,item['path']).read_text());
                if isinstance(desc,dict) and desc.get('schema') in ('gamebras-object-v1','gamebras-object-v2'):item['object']=desc
            except (OSError,ValueError):pass
    dirs.sort(key=lambda x:x['name'].casefold());files.sort(key=lambda x:x['name'].casefold())
    pages=max(1,(len(dirs)+1)//2,(len(files)+7)//8);page=max(0,min(page,pages-1))
    return {'path':p.relative_to(root).as_posix(),'title':p.name,'parent':None if p==root else p.parent.relative_to(root).as_posix(),'dirs':dirs[page*2:page*2+2],'files':files[page*8:page*8+8],'page':page,'pages':pages,'total':len(dirs)+len(files)}

def handler(root,repo):
    class H(SimpleHTTPRequestHandler):
        def __init__(self,*a,**kw): super().__init__(*a,directory=str(repo),**kw)
        def do_GET(self):
            u=urlsplit(self.path);q=parse_qs(u.query);rel=q.get('path',['.'])[0]
            try:
                if u.path=='/api/files/list':
                    data=json.dumps(listing(root,rel,int(q.get('page',['0'])[0])),ensure_ascii=False).encode();self.send_response(200);self.send_header('Content-Type','application/json; charset=utf-8');self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data);return
                if u.path=='/api/files/content':
                    p=resolve(root,rel)
                    if not p.is_file(): raise PermissionError('Não é arquivo')
                    mime=mimetypes.guess_type(p.name)[0] or 'application/octet-stream'
                    # SVG/HTML and other active content are downloads, not same-origin documents.
                    inline=mime.startswith(('audio/','video/')) or mime in {'image/png','image/jpeg','image/webp','image/gif','application/pdf'}
                    with p.open('rb') as f:
                        size=os.fstat(f.fileno()).st_size; start=0; end=size-1; partial=False
                        rng=self.headers.get('Range')
                        if rng:
                            import re
                            m=re.fullmatch(r'bytes=(\d*)-(\d*)',rng)
                            if m and (m[1] or m[2]) and size:
                                start=int(m[1]) if m[1] else max(0,size-int(m[2]));end=min(size-1,int(m[2])) if m[1] and m[2] else size-1
                            if not m or not (m[1] or m[2]) or start>end or start>=size:
                                self.send_response(416);self.send_header('Content-Range',f'bytes */{size}');self.end_headers();return
                            partial=True
                        self.send_response(206 if partial else 200);self.send_header('Content-Type',mime if inline else 'application/octet-stream');self.send_header('X-Content-Type-Options','nosniff');self.send_header('Content-Security-Policy',"default-src 'none'; sandbox");self.send_header('Cache-Control','no-store');self.send_header('Accept-Ranges','bytes');self.send_header('Content-Length',str(end-start+1));
                        if partial:self.send_header('Content-Range',f'bytes {start}-{end}/{size}')
                        if not inline:self.send_header('Content-Disposition',"attachment; filename*=UTF-8''"+quote(p.name))
                        self.end_headers();f.seek(start);remaining=end-start+1
                        while remaining:
                            chunk=f.read(min(65536,remaining))
                            if not chunk:break
                            self.wfile.write(chunk);remaining-=len(chunk)
                    return
                if u.path.startswith('/api/'):self.send_error(404);return
                if any(x.startswith('.') for x in unquote(u.path).split('/') if x):raise PermissionError('Caminho privado')
                return super().do_GET()
            except (OSError,ValueError) as e:self.send_error(403 if isinstance(e,PermissionError) else 404,str(e))
        def list_directory(self,path):self.send_error(403);return None
    return H
if __name__=='__main__':
    a=argparse.ArgumentParser();a.add_argument('--root',required=True);a.add_argument('--repo',default=str(Path.home()/'SpatialSeed-Gamebras-S1'));a.add_argument('--port',type=int,default=8842);v=a.parse_args();root=Path(v.root).resolve(strict=True);repo=Path(v.repo).resolve(strict=True);assert root.is_dir();print('Raiz autorizada:',root,flush=True);ThreadingHTTPServer(('127.0.0.1',v.port),handler(root,repo)).serve_forever()
