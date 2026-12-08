program
// P4B3: composition of an environment, not a playable stage yet.
const ubs = spatial.domain({name:"UBS",bounds:{min:[-10,0,-8],max:[10,4,8]},position:[10,0,0],rotation:[0,0.3826834323650898,0,0.9238795325112867],scale:[1.2,1,1.2]});
const sala = spatial.room({parent:ubs,name:"Consultório",position:[-4,0,0],size:[6,3,5],door:{width:1.1,height:2.2}});
const espera = spatial.room({parent:ubs,name:"Espera",position:[3.5,0,0],size:[6,3,5],door:{width:1.4,height:2.2},wallColor:"#d5ceb9"});
spatial.create("box",{parent:sala,name:"Mesa",size:[1.4,.08,.7],position:[0,.75,-1],color:"#926e52",collisionMode:"solid",semantic:{role:"table",tags:["clinical","furniture"]}});
for(const x of [-.6,.6]) for(const z of [-1.28,-.72]) spatial.create("box",{parent:sala,name:"Pé da mesa",size:[.08,.71,.08],position:[x,.355,z],color:"#926e52",collisionMode:"solid",semantic:{role:"table-leg",tags:["furniture"]}});
for(const x of [-1.8,0,1.8]) spatial.create("box",{parent:espera,name:"Assento",size:[.5,.45,.5],position:[x,.225,-1.5],color:"#497990",collisionMode:"solid",semantic:{role:"seat",tags:["waiting","furniture"]}});
spatial.create("box",{name:"Marcador externo",size:[.25,.25,.25],position:[-10,.125,-10],color:"#cc6633",collisionMode:"none",semantic:{role:"marker",tags:["demo"]}});
