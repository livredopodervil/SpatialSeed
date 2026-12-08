program
// Independent authored demo: an orbital corridor, no special engine rules.
// The entry is the reference origin of the entire example arena.
const p=(x,y,z)=>[entry[0]+x,entry[1]+y-1.8,entry[2]+z];
const box=(name,x,y,z,size,color)=>spatial.create('box',{name,position:p(x,y,z),size,color,collisionMode:'none'});
// segmented floor improves both the depth-sorted SVG and perception of motion
for(let i=0;i<12;i++){
  box('Convés '+i,0,-.13,-i*6-2,[8.6,.18,5.96],i%2?'#354b58':'#405562');
  for(const x of [-4.35,4.35])box('Lateral',x,.12,-i*6-2,[.24,.5,5.95],'#526d7a');
  for(const x of [-3,0,3])box('Marca',x,-.025,-i*6,[.07,.015,1.5],'#7994a2');
}
box('Barreira alta a ultrapassar',0,.65,-12,[8.4,1.3,.35],'#ad5c49');
box('Sinal superior',0,1.32,-12,[8.4,.05,.4],'#f1a078');
box('Pórtico inferior',0,2.15,-28,[8.4,1.7,.35],'#447b8d');
box('Sinal inferior',0,1.29,-28,[8.4,.05,.4],'#73d7ed');
box('Barreira lateral esquerda',-2,.95,-46,[4.2,1.9,.35],'#ad5c49');
const t1=box('Alvo A',-2,.5,-19,[.9,1,.9],'#c68f49');
const t2=box('Alvo B',2,.5,-37,[.9,1,.9],'#c68f49');
const depot=box('Reserva de combustível',0,.4,-55,[1,.8,1],'#42a579');
const ship=box('Nave · fuselagem',0,1.8,0,[.50,.22,.85],'#d2e8ef');
const nose=spatial.create('cone',{name:'Nave · proa',position:p(0,1.8,-.55),radius:.25,height:.65,radialSegments:4,rotation:[sin(-pi/4),0,0,cos(-pi/4)],color:'#83bed7',collisionMode:'none'});
const wing=box('Nave · asas',0,1.77,.12,[1.22,.08,.43],'#8fc7dd');
const cabin=box('Nave · cabine',0,1.95,-.05,[.26,.18,.38],'#305e84');
const shadow=box('Sombra altimétrica',0,.035,0,[1.12,.025,.73],'#18252f');
const laser=box('Pulso',0,1.8,0,[.07,.07,.65],'#ffea68');
const motion=['ship.x','ship.dy','ship.z'];
return {version:'spatialseed.stage-presentation/1',direct:true,player:ship,intervalMs:40,svgPreview:true,stopWhen:'game.over',
  camera:{eye:[8,8,12],look:[0,-.6,-6],follow:[false,false,true],fov:42},
  inputs:[{channel:'strafe',ref:'input.x'},{channel:'forward',ref:'input.y'},{channel:'jump',ref:'input.fire'},{channel:'jumpPressed',ref:'input.pulse'}],actionLabels:{jump:'Disparar'},
  controls:[{id:'power',label:'Iniciar / pausar',action:'toggle'},{id:'reset',label:'Reiniciar missão',action:'reset'}],
  bindings:[...([ship,nose,wing,cabin].map(target=>({target,translate:motion}))),{target:shadow,translate:['ship.x',0,'ship.z']},{target:laser,translate:['laser.x','laser.dy','laser.z'],visible:'laser.active'},{target:t1,visible:'t1.alive'},{target:t2,visible:'t2.alive'},{target:depot,visible:'depot.alive'}],
  meters:[{label:'Combustível',ref:'ship.fuel'},{label:'Altitude',ref:'ship.altitude'},{label:'Pontos',ref:'game.score'},{label:'Missão',ref:'game.status'},{label:'Distância',ref:'game.distance'}]};
