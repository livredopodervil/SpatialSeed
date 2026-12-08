#!/usr/bin/env python3
"""Index published engine files only. No project-specific plans or analysis."""
import hashlib,json,subprocess,os,tempfile
from pathlib import Path
ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/'apps/web/player/distribution-runtime-inventory.json'
def git(*a):return subprocess.check_output(['git','-C',str(ROOT),*a])
def main():
    head=git('rev-parse','HEAD').decode().strip()
    names=git('ls-tree','-r','--name-only','-z',head).decode().split('\0')
    names.append('packages/character-animation-three/src/CharacterResources.mjs')
    result={}
    for name in sorted(set(names)):
        if not name or not (name.startswith(('apps/','packages/','vendor/','examples/','assets/')) or name.lower().startswith(('license','copying','notice','copyright'))):continue
        if any(x in ('.git','.ssh','.env','node_modules') or x.startswith('.env.') for x in name.split('/')) or Path(name).suffix.lower() in ('.pem','.key','.p12','.pfx'):continue
        if '/distribution-plans/' in name or name==str(OUT.relative_to(ROOT)):continue
        p=ROOT/name
        if not p.is_file() or p.is_symlink() or not p.resolve().is_relative_to(ROOT):raise RuntimeError('Arquivo ausente ou inseguro: '+name)
        data=p.read_bytes();result[name]={'bytes':len(data),'sha256':hashlib.sha256(data).hexdigest()}
    # Include the two modified original entrypoints; their bytes are read above from the installed worktree.
    for required in ('apps/web/player/player.mjs','apps/web/player/index.html','apps/web/boot.js','apps/web/bootstrap/createWebRuntime.js'):
        if required not in result:raise RuntimeError('Runtime incompleto: '+required)
    data=json.dumps({'schema':'spatialseed.runtime-inventory/1','engine':head,'files':result},ensure_ascii=False,separators=(',',':')).encode()
    with tempfile.NamedTemporaryFile(dir=OUT.parent,delete=False) as f:f.write(data);tmp=f.name
    os.replace(tmp,OUT);print(f'Inventário genérico: {len(result)} arquivos, {len(data)} bytes. Nenhum plano de projeto.')
if __name__=='__main__':main()
