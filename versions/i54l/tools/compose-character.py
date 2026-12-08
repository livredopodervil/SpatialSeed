import json,struct,zipfile,sys,pathlib,copy,hashlib

def read(b):
 assert b[:4]==b'glTF' and struct.unpack_from('<II',b,4)==(2,len(b))
 n,t=struct.unpack_from('<II',b,12); assert t==0x4e4f534a
 j=json.loads(b[20:20+n]); m,t=struct.unpack_from('<II',b,20+n); assert t==0x004e4942
 assert len(j['buffers'])==1 and 'uri' not in j['buffers'][0]
 return j,b[28+n:28+n+m]
def compose(z):
 j,raw=read(z.read('KinemIQ_Mannequin.glb')); buf=bytearray(raw); names={n['name']:i for i,n in enumerate(j['nodes'])}; assert len(names)==len(j['nodes'])
 j['animations']=[]
 for state,file in [('Idle','Idle_relaxed'),('Walk','Walk_forwards'),('Run','Run_jog_forwards'),('Jump','Jump_take_off'),('Fall','Jump_in_the_air'),('Land','Jump_landing'),('Sit','Idle_sitting'),('Talk','Idle_talking'),('Interact','Action_interact')]:
  a,b=read(z.read('GLB/'+file+'.glb')); assert not a.get('meshes'); assert len(a['animations'])==1
  parents=lambda nodes:{c:n['name'] for n in nodes for c in n.get('children',[])}
  p,q=parents(a['nodes']),parents(j['nodes']); clip=copy.deepcopy(a['animations'][0]); clip['name']=state
  for c in clip['channels']:
   t=c['target']; i=t['node']; k=names[a['nodes'][i]['name']]; assert p.get(i)==q.get(k),(file,i); t['node']=k
  off=len(buf); assert off%4==0; buf.extend(b); vi=len(j['bufferViews']); ai=len(j['accessors'])
  for v in a['bufferViews']:
   assert v['buffer']==0; v['byteOffset']=v.get('byteOffset',0)+off; j['bufferViews'].append(v)
  for v in a['accessors']:
   assert 'sparse' not in v; v['bufferView']+=vi; j['accessors'].append(v)
  for s in clip['samplers']:
   s['input']+=ai;s['output']+=ai
  j['animations'].append(clip)
 j['buffers'][0]['byteLength']=len(buf); text=json.dumps(j,separators=(',',':')).encode();text+=b' '*(-len(text)%4)
 return struct.pack('<4sII',b'glTF',2,28+len(text)+len(buf))+struct.pack('<II',len(text),0x4e4f534a)+text+struct.pack('<II',len(buf),0x004e4942)+buf
if __name__=='__main__':
 with zipfile.ZipFile(sys.argv[1]) as z: b=compose(z)
 pathlib.Path(sys.argv[2]).write_bytes(b); print(len(b),hashlib.sha256(b).hexdigest())
