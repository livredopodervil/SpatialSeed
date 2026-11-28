import json,pathlib,sys
r=pathlib.Path(sys.argv[1]); d=pathlib.Path(__file__).parent
p=json.loads((r/'apps/web/assets/demo/default-game.spatialseed').read_text()); w=json.loads((d/'world.json').read_text()); p['metadata']['name']='UBS Gamebras S1'; s=p['scene'];s['objects']=[];s['instanceGraph']['definitions']={};s['interactions']['bindings']=[];s['dataObjects']['items']=[]
a='appearance:fnv1a64:5d1e2f476e5a87c4'
layout={'entrada':[0,8,6,4],'recepcao':[0,2,12,8],'triagem':[-3,-5,6,6],'consultorio':[3,-5,6,6],'farmacia':[-9,2,6,8],'procedimentos':[9,-5,6,6]}
assert set(layout)==set(w['rooms'])
def box(id,name,pos,size,color,mode='solid',label=None):
 o=dict(id=id,name=name,kind='box',geometry={'type':'box','size':[1,1,1],'segments':[1,1,1]},appearanceId=a,appearanceBinding={'version':'appearance-binding-v1','colorMode':'uniform','uniformColor':color,'tint':'#ffffff','opacityMultiplier':1,'materialMode':'inherit'},game={'collisionMode':mode},parentId=None,position=pos,rotation=[0,0,0,1],scale=size)
 if label:o['game']['worldText']=label
 if id=='medico':o['characterAnimation']={'sourceMode':'original'}
 s['objects'].append(o)
for i,(x,z,sx,sz) in layout.items():
 box('floor-'+i,w['rooms'][i]['label'],[x,-.12,z],[sx,.24,sz],'#d8e0df')
 box('zone-'+i,w['rooms'][i]['label'],[x,.025,z],[sx-.25,.05,sz-.25],'#a5c8c4','sensor',w['rooms'][i]['label'])
for n,(x,z,sx,sz) in enumerate([(3,-8,18,.2),(-12,2,.2,8),(-9,6,6,.2),(-9,-2,6,.2),(-6,-5,.2,6),(12,-5,.2,6),(9,-2,6,.2),(6,2,.2,8),(-4.5,6,3,.2),(4.5,6,3,.2),(-3,8,.2,4),(3,8,.2,4),(0,10,6,.2),(-6,-.6,.2,2.8),(-6,4.6,.2,2.8),(-4.8,-2,2.4,.2),(-.6,-2,1.2,.2),(.6,-2,1.2,.2),(4.8,-2,2.4,.2),(0,-7,.2,2),(0,-3,.2,2),(6,-7,.2,2),(6,-3,.2,2)]):box('wall-'+str(n),'Parede',[x,1.1,z],[sx,2.2,sz],'#e9e7dc')
box('medico','Médico',[0,.9,8],[.55,1.8,.45],'#ffffff')
for n,(i,v) in enumerate(w['resources'].items()):
 x,z,_,_=layout[v['room']];box('resource-'+i,v['label'],[x-1.8+(n%2)*1.3,.55,z-1.7],[.65,1.1,.65],'#e6b55b','solid',v['label'])
for n,name in enumerate(w['patients']):box('patient-'+str(n),name,[.65+n%4*1.35,.65,-7.3+n//4*1.35],[.45,1.3,.45],'#7794bd','solid',name)
for i,x,z in [('recepcao',2,3),('triagem',-4,-6),('consultorio',4,-3.5),('procedimentos',9,-6)]:box('desk-'+i,'Bancada',[x,.45,z],[1.6,.9,.65],'#b1a18d')
(d/'ubs.spatialseed').write_text(json.dumps(p,ensure_ascii=False,separators=(',',':')))
