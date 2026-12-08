#!/usr/bin/env python3
"""Export only source contracts needed for the native solver convergence."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import argparse, hashlib, json, subprocess
p=argparse.ArgumentParser();p.add_argument('--repo',type=Path,default=Path.home()/'SpatialSeed-Gamebras-S1');p.add_argument('--output',type=Path,default=Path.home()/'storage/downloads/gamebras-s188-contratos-fisica.zip');a=p.parse_args();root=a.repo.resolve();out=a.output.expanduser()
def git(*args):return subprocess.check_output(['git','-C',str(root),*args],text=True).strip()
if Path(git('rev-parse','--show-toplevel')).resolve()!=root:raise SystemExit('Checkout inválido')
# Source only; no scene, GLB, storage, environment, credentials, remote URL or .git data.
paths=[f'packages/game-runtime/src/{n}' for n in ['CharacterPhysics.js','CharacterBodyFrame.js','CollisionWorld.js','KinematicCollisionWorld.js','GameRuntime.js','index.js']]
paths += ['packages/runtime-layers/src/index.js','packages/renderer-three/src/ThreeRegionRenderer.js','apps/web/bootstrap/createWebRuntime.js','apps/web/bootstrap/native-s186.mjs','apps/web/bootstrap/domains182/avatar-domain-s183.mjs','apps/web/bootstrap/domains182/boundary-s185.mjs','apps/gamebras-s147/domain-ui-s186.mjs']
# Include local relative JavaScript dependencies of physical modules only, bounded to source directories.
import re
allowed=[root/'packages/game-runtime/src',root/'packages/runtime-layers/src']
queue=list(paths[:7]);seen=set(paths)
while queue:
 name=queue.pop();q=root/name
 if not q.is_file():continue
 for dep in re.findall(r'''["'](\.[^"']+?\.(?:m?js))(?:\?[^"']*)?["']''',q.read_text(errors='replace')):
  target=(q.parent/dep).resolve()
  if target.is_file() and any(target.is_relative_to(d) for d in allowed):
   rel=str(target.relative_to(root))
   if rel not in seen:seen.add(rel);paths.append(rel);queue.append(rel)
manifest={'head':git('rev-parse','HEAD'),'branch':git('branch','--show-current'),'files':{},'missing':[]}
out.parent.mkdir(parents=True,exist_ok=True)
if out.exists():raise SystemExit('Arquivo já existe; escolha --output diferente: '+str(out))
with ZipFile(out,'x',ZIP_DEFLATED) as z:
 for name in paths:
  q=root/name
  if q.is_symlink() or not q.resolve().is_relative_to(root) or not q.is_file():manifest['missing'].append(name);continue
  b=q.read_bytes();manifest['files'][name]=hashlib.sha256(b).hexdigest();z.writestr(name,b)
 z.writestr('manifest.json',json.dumps(manifest,indent=2))
print(f'{out}: {len(manifest["files"])} arquivos de código; {len(manifest["missing"])} ausentes.')
for name in manifest['missing']:print('Ausente:',name)
