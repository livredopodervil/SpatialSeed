program
// The host supplies entry:[x,y,z] as the center of the player proxy.
const box=(name,position,size,color,collisionMode='solid')=>spatial.create('box',{name,position,size,color,collisionMode});
const floor=box('Laboratório · piso',[0,-.1,0],[9,.2,9],'#465563');
box('Bancada',[0,.85,0],[3.8,.12,3.0],'#415464');
for(const x of [-1.7,1.7])for(const z of [-1.3,1.3])box('Pé da bancada',[x,.4,z],[.13,.8,.13],'#667787');
const disk=spatial.create('cylinder',{name:'Câmara · placa negra',position:[0,1,0],radius:1.35,height:.15,radialSegments:48,color:'#121b22'});
spatial.create('torus',{name:'Câmara · anel inferior',position:[0,1.08,0],radius:1.35,tube:.045,radialSegments:12,tubularSegments:48,rotation:[sin(pi/4),0,0,cos(pi/4)],color:'#b57947',collisionMode:'none'});
// Open demonstration model: do not hide the tracks under an opaque glass mesh.
const controls=[];
const ctl=(id,label,x,color,action,event)=>{const target=box(label,[x,1.00,1.55],[.31,.16,.27],color,'none');controls.push({id,label,target,action,...(event?{event}:{}),range:4});return target;};
const power=ctl('power','Ligar / pausar',-1.55,'#25896a','toggle');
ctl('less','Campo −',-.93,'#426d95','event','field.decrease');
const dial=ctl('reverse','Inverter B',-.31,'#6e8197','event','field.reverse');
ctl('more','Campo +',.31,'#426d95','event','field.increase');
ctl('zero','Zerar B',.93,'#9a8353','event','field.off');
ctl('reset','Reiniciar',1.55,'#9e6056','reset');
const player=box('Jogador · entrada',entry,[.5,1.7,.5],'#93b5d0');
return {version:'spatialseed.stage-presentation/1',player,intervalMs:40,svgPreview:true,controls,
  tracks:[{anchor:disk,xyz:['alpha.x',.12,'alpha.z'],color:'#ffd17a',maxPoints:300},{anchor:disk,xyz:['electron.x',.13,'electron.z'],color:'#75c8ff',maxPoints:300},{anchor:disk,xyz:['positron.x',.14,'positron.z'],color:'#f2a6d7',maxPoints:300}],
  indicators:[{anchor:power,kind:'lamp',ref:'$playing',offset:[0,.16,0],size:.075,color:'#5ce8a3'},{anchor:dial,kind:'needle',ref:'field.B',offset:[0,.14,0],size:.19,color:'#f7f9fc',scale:.28}],
  meters:[{label:'Campo B (escalado)',ref:'field.B',graph:true},{label:'Velocidade² elétron',ref:'electron.speed2',graph:true},{label:'Partícula ativa',ref:'electron.active'}]};
