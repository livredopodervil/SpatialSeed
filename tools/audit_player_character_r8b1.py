#!/usr/bin/env python3
"""Read-only inventory for the exact native avatar and enemy paths found in Gamebras."""
import hashlib,json,subprocess
from pathlib import Path
from audit_canonical_assets_r8a import inspect
ROOT=Path(__file__).resolve().parents[1]
SOURCE=Path.home()/'SpatialSeed-Gamebras-S1'
FILES=[('player','apps/web/assets/characters/kinemiq-locomotion.glb'),('player-composition','apps/gamebras-s147/personagem-j2.json'),('enemy','apps/asset-lab-s116/models/3/Universal Animation Library 2[Standard]/Unreal-Godot/UAL2_Standard.glb'),('enemy-composition','apps/gamebras-s147/dummy-j28.json')]
def describe(root,rel):
    if rel.endswith('.glb'):return inspect(root,rel)
    p=root/rel
    if not p.is_file() or p.is_symlink() or not p.resolve().is_relative_to(root.resolve()):return {'state':'absent or unsafe'}
    try:
        if p.stat().st_size>2_000_000:return {'state':'composition exceeds 2MB'}
        data=p.read_bytes();value=json.loads(data)
        refs=[]
        def walk(v,depth=0):
            if depth>30:return
            if isinstance(v,dict):
                for x in v.values():walk(x,depth+1)
            elif isinstance(v,list):
                for x in v:walk(x,depth+1)
            elif isinstance(v,str) and len(v)<=500 and v.lower().split('?')[0].endswith(('.glb','.gltf','.bin','.json','.png','.webp','.jpg')):refs.append(v)
        walk(value)
        return {'state':'present, JSON parsed','bytes':len(data),'sha256':hashlib.sha256(data).hexdigest(),'reference_strings':list(dict.fromkeys(refs))[:100]}
    except (OSError,ValueError,RecursionError) as e:return {'state':'invalid or unreadable','error':str(e)}
def main():
    source_ok=False;head=None
    if SOURCE.is_dir():
        r=subprocess.run(['git','rev-parse','--show-toplevel','HEAD'],cwd=SOURCE,capture_output=True,text=True);lines=r.stdout.splitlines();source_ok=r.returncode==0 and len(lines)==2 and Path(lines[0]).resolve()==SOURCE.resolve();head=lines[1] if source_ok else None
    print(json.dumps({'candidate':str(ROOT),'gamebras_source':str(SOURCE),'gamebras_head':head,'note':'Read-only. Presence does not establish rig compatibility or redistribution license. No copying.', 'files':[{'role':role,'path':path,'candidate':describe(ROOT,path),'gamebras':describe(SOURCE,path) if source_ok else {'state':'source not verified'}} for role,path in FILES]},ensure_ascii=False,indent=2))
if __name__=='__main__':main()
