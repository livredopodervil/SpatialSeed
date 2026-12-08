program
// Demonstration of charged-particle motion in a uniform transverse field.
// Scaled dimensionless quantities, not an apparatus design or calibrated detector.
const get = k => ['get', k];
const add = (a,b) => ['add',a,b], sub = (a,b) => ['sub',a,b];
const mul = (a,b) => ['mul',a,b], div = (a,b) => ['div',a,b];
const sq = a => mul(a,a);
const dt = 0.025, radius = 1.35;
const B = typeof snapshot?.B === 'number' ? snapshot.B : 2;
if (!(B >= -8 && B <= 8)) throw Error('B fora de [-8,8]');
const loss = snapshot?.loss !== false;
const entities = [{id:'field',name:'Campo (unidades escaladas)',state:{B,dt,radius}}];
const derived = [], operators = [], relations = [];
const particles = [
  {id:'alpha',name:'Alfa (+2e)',x:-1.08,z:-0.28,vx:0.85,vz:0.10,qm:2/7344,damping:0.965},
  {id:'electron',name:'Elétron (-e)',x:-0.55,z:0.16,vx:0.90,vz:0.0,qm:-1,damping:0.997},
  {id:'positron',name:'Pósitron (+e)',x:0.15,z:-0.45,vx:0.85,vz:0.0,qm:1,damping:0.987}
];
for (const p of particles) {
  const {id,name,x,z,vx,vz,qm,damping}=p;
  entities.push({id,name,state:{x,z,vx,vz,qm,damping:loss?damping:1,active:true}});
  relations.push({from:id,to:'field',type:'in-field'});
  const d=(field,expr)=>derived.push({entity:id,field,expr});
  // Cayley/Boris rotation in the x-z plane for B along +y.
  d('k',mul(0.5,mul(get('field.dt'),mul(get('qm'),get('field.B')))));
  d('c',div(sub(1,sq(get('k'))),add(1,sq(get('k')))));
  d('s',div(mul(2,get('k')),add(1,sq(get('k')))));
  d('ux',sub(mul(get('c'),get('vx')),mul(get('s'),get('vz'))));
  d('uz',add(mul(get('s'),get('vx')),mul(get('c'),get('vz'))));
  d('nextX',add(get('x'),mul(mul(0.5,get('field.dt')),add(get('vx'),get('ux')))));
  d('nextZ',add(get('z'),mul(mul(0.5,get('field.dt')),add(get('vz'),get('uz')))));
  d('speed2',add(sq(get('vx')),sq(get('vz'))));
  d('insideNext',['lte',add(sq(get('nextX')),sq(get('nextZ'))),sq(get('field.radius'))]);
  operators.push({id:`move-${id}`,entity:id,when:get('active'),set:{
    x:['if',get('insideNext'),get('nextX'),get('x')],
    z:['if',get('insideNext'),get('nextZ'),get('z')],
    vx:mul(get('ux'),get('damping')),vz:mul(get('uz'),get('damping')),
    active:['and',get('insideNext'),['gte',mul(get('speed2'),sq(get('damping'))),0.0025]]
  }});
}
const event=(id,expr)=>({id,entity:'field',rules:[{set:{B:expr}}]});
system.define({version:'spatialseed.system/1',id:'wilson',timeUnit:'step',entities,relations,derived,operators,events:[
  event('field.increase',['min',8,add(get('B'),0.5)]),
  event('field.decrease',['max',-8,sub(get('B'),0.5)]),
  event('field.reverse',mul(-1,get('B'))),event('field.off',0),event('field.reset',2)
]});
