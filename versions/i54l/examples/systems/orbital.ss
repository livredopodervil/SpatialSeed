program
// Arcade example; all flight, fuel, laser and analytic hit rules are authored here.
const g=k=>['get',k],add=(a,b)=>['add',a,b],sub=(a,b)=>['sub',a,b],mul=(a,b)=>['mul',a,b],min=(a,b)=>['min',a,b],max=(a,b)=>['max',a,b];
const and=(...v)=>['and',...v],or=(...v)=>['or',...v],lt=(a,b)=>['lt',a,b],lte=(a,b)=>['lte',a,b],gte=(a,b)=>['gte',a,b],not=a=>['not',a],choose=(c,a,b)=>['if',c,a,b],abs=a=>choose(lt(a,0),mul(-1,a),a);
const clamp=(a,l,h)=>min(h,max(l,a));
const targets=[{id:'t1',x:-2,z:-19,r:.7,y:1,points:250},{id:'t2',x:2,z:-37,r:.7,y:1,points:250},{id:'depot',x:0,z:-55,r:.8,y:.8,points:500}];
const entities=[{id:'input',state:{x:0,y:0,fire:false,pulse:false}},{id:'ship',state:{x:0,dy:0,z:0,fuel:100}},{id:'laser',state:{x:0,dy:0,z:0,active:false,cooldown:0}},{id:'game',state:{score:0,over:false,status:'EM VOO'}},...targets.map(t=>({id:t.id,state:{alive:true}}))];
const derived=[];const d=(entity,field,expr)=>derived.push({entity,field,expr});
d('ship','altitude',add(1.8,g('dy')));d('ship','nextX',clamp(add(g('x'),mul(.12,g('input.x'))),-3.45,3.45));d('ship','nextDY',clamp(add(g('dy'),mul(.075,g('input.y'))),-1.45,1.2));d('ship','nextZ',sub(g('z'),.12));d('ship','nextAltitude',add(1.8,g('nextDY')));
const crosses=(old,next,z,r)=>and(gte(old,z-r),lte(next,z+r));
const sCross=(z,r)=>crosses(g('ship.z'),g('ship.nextZ'),z,r);
const lCross=(z,r)=>crosses(g('laser.z'),g('laser.nextZ'),z,r);
d('laser','nextZ',sub(g('z'),.72));
for(const t of targets){d('laser','hit_'+t.id,and(g('active'),g(t.id+'.alive'),lCross(t.z,t.r),lt(abs(sub(g('x'),t.x)),t.r),lte(add(1.8,g('dy')),t.y+.12)));}
d('laser','hit',or(...targets.map(t=>g('hit_'+t.id))));
d('ship','nextFuel',clamp(add(sub(g('fuel'),.14),choose(g('laser.hit_depot'),40,0)),0,100));
d('game','wall',or(and(sCross(-12,.38),lt(g('ship.nextAltitude'),1.52)),and(sCross(-28,.38),gte(g('ship.nextAltitude'),1.08)),and(sCross(-46,.38),lt(g('ship.nextX'),.4),lt(g('ship.nextAltitude'),2.12))));
for(const t of targets)d('game','hit_'+t.id,and(g(t.id+'.alive'),sCross(t.z,t.r),lt(abs(sub(g('ship.nextX'),t.x)),t.r+.45),lt(g('ship.nextAltitude'),t.y+.13)));
d('game','crash',or(g('wall'),...targets.map(t=>g('hit_'+t.id))));d('game','empty',lte(g('ship.nextFuel'),0));d('game','finish',lte(g('ship.nextZ'),-69));d('game','distance',mul(-1,g('ship.z')));
d('laser','launch',and(not(g('active')),lte(g('cooldown'),0),or(g('input.fire'),g('input.pulse'))));
const running=not(g('game.over'));
const score=targets.reduce((s,t)=>add(s,choose(g('laser.hit_'+t.id),t.points,0)),g('game.score'));
const operators=[{id:'flight',entity:'ship',when:running,set:{x:g('nextX'),dy:g('nextDY'),z:g('nextZ'),fuel:g('nextFuel')}},
{id:'pulse',entity:'laser',when:running,set:{x:choose(g('launch'),g('ship.x'),g('x')),dy:choose(g('launch'),g('ship.dy'),g('dy')),z:choose(g('launch'),sub(g('ship.z'),.65),choose(g('active'),g('nextZ'),g('z'))),active:choose(g('launch'),true,and(g('active'),not(g('hit')),gte(g('nextZ'),-72),gte(g('nextZ'),sub(g('ship.z'),19)))),cooldown:choose(g('launch'),8,max(0,sub(g('cooldown'),1)))}},
...targets.map(t=>({id:'hit-'+t.id,entity:t.id,when:and(running,g('laser.hit_'+t.id)),set:{alive:false}})),
{id:'mission',entity:'game',when:running,set:{score,over:or(g('crash'),g('empty'),g('finish')),status:choose(g('crash'),'COLISÃO',choose(g('empty'),'SEM COMBUSTÍVEL',choose(g('finish'),'MISSÃO COMPLETA','EM VOO')))}}];
system.define({version:'spatialseed.system/1',id:'orbital-corridor',timeUnit:'step',entities,inputs:[{ref:'input.x',kind:'axis'},{ref:'input.y',kind:'axis'},{ref:'input.fire',kind:'button'},{ref:'input.pulse',kind:'button'}],derived,operators,events:[],relations:[]});
