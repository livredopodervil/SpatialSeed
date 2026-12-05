#!/usr/bin/env python3
"""Inventory local publication dependencies; no git add/commit/push. Copy missing rig only with explicit option."""
from pathlib import Path
import argparse, hashlib, json, os, subprocess, tempfile
from audit_canonical_assets_r8a import inspect, reuse
from audit_player_character_r8b1 import describe, FILES
ROOT=Path(__file__).resolve().parents[1]
SOURCE=Path.home()/'SpatialSeed-Gamebras-S1'
def git(root,*args):
    return subprocess.run(['git',*args],cwd=root,capture_output=True,text=True)
def verified_source():
    if not SOURCE.is_dir():return False
    r=git(SOURCE,'rev-parse','--show-toplevel');return r.returncode==0 and Path(r.stdout.strip()).resolve()==SOURCE.resolve()
def copy_composition(rel,meta):
    src=SOURCE/rel;dst=ROOT/rel
    if dst.exists() or dst.is_symlink():return 'preserved existing'
    if meta.get('state')!='present, JSON parsed' or not dst.resolve().is_relative_to(ROOT.resolve()):return 'not copied: invalid or absent'
    data=src.read_bytes()
    if hashlib.sha256(data).hexdigest()!=meta['sha256']:return 'not copied: source changed'
    dst.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=dst.parent,delete=False) as f:
        tmp=Path(f.name)
        try:
            f.write(data);f.flush();os.link(tmp,dst);return 'copied for local testing; license pending'
        finally:tmp.unlink(missing_ok=True)
def state(rel):
    tracked=git(ROOT,'ls-files','--error-unmatch','--',rel).returncode==0
    ignored=git(ROOT,'check-ignore','-q','--',rel).returncode==0
    return {'tracked':tracked,'ignored':ignored,'status':git(ROOT,'status','--short','--untracked-files=all','--',rel).stdout.strip()}
def main():
    ap=argparse.ArgumentParser(description=__doc__);ap.add_argument('--reuse-local',action='store_true');args=ap.parse_args();source_ok=verified_source();rows=[]
    catalog=json.loads((ROOT/'apps/web/player/canonical-assets.json').read_text());spec=[('furniture:'+x['id'],x['src']) for x in catalog['entries']]+FILES
    for role,rel in spec:
        cur=describe(ROOT,rel);local=describe(SOURCE,rel) if source_ok else {'state':'source not verified'};action='audit only'
        if args.reuse_local and source_ok and role in {'player','player-composition','enemy','enemy-composition'} and cur.get('state')=='absent or unsafe':
            try:action=reuse(SOURCE,rel,local) if rel.endswith('.glb') else copy_composition(rel,local)
            except (OSError,ValueError) as e:action='not copied: '+str(e)
            cur=describe(ROOT,rel)
        # Evidence only; a filename or a nearby license is not proof of redistribution rights.
        candidates=[]
        for root in [ROOT]+([SOURCE] if source_ok else []):
            p=(root/rel).parent
            for d in [p,*list(p.parents)[:5]]:
                if not d.is_relative_to(root):continue
                if d.is_dir():
                    for f in d.iterdir():
                        if f.is_file() and not f.is_symlink() and f.name.lower().startswith(('license','licence','copying','credits','attribution','readme')) and len(candidates)<24:candidates.append({'root':str(root),'path':str(f.relative_to(root))})
        rows.append({'role':role,'path':rel,'candidate':cur,'source':local,'local_action':action,'git':state(rel),'license_evidence_candidates':candidates,'redistribution_license':'not verified'})
    absent=[r['path'] for r in rows if r['candidate'].get('state') not in {'present, GLB v2 header/JSON verified','present, JSON parsed'}]
    untracked=[r['path'] for r in rows if not r['git']['tracked']]
    total=sum(r['candidate'].get('bytes',0) for r in rows)
    print(json.dumps({'schema':'spatialseed.distribution-audit/1','root':str(ROOT),'head':git(ROOT,'rev-parse','HEAD').stdout.strip(),'branch':git(ROOT,'branch','--show-current').stdout.strip(),'gamebras_source_verified':source_ok,'gamebras_head':git(SOURCE,'rev-parse','HEAD').stdout.strip() if source_ok else None,'known_assets_bytes':total,'absent_or_invalid':absent,'not_tracked':untracked,'publication_ready':False,'publication_blockers':['Verify licenses and composition dependencies; inspect staged tree and actual distribution. No remote verification performed.']+(['Missing/invalid assets'] if absent else [])+(['Assets not tracked in Git'] if untracked else []),'assets':rows},ensure_ascii=False,indent=2))
if __name__=='__main__':main()
