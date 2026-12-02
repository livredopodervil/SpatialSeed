program const sala = spatial.room({name:"Consultório",size:[6,3,5],door:{width:1.1,height:2.2}});
spatial.create("box",{parent:sala,name:"Mesa",size:[1.4,.08,.7],position:[0,.75,-1],color:"#926e52",collisionMode:"solid",semantic:{role:"table",tags:["clinical","furniture"]}});
for (const x of [-.6,.6]) for (const z of [-1.28,-.72]) spatial.create("box",{parent:sala,name:"Pé da mesa",size:[.08,.71,.08],position:[x,.355,z],color:"#926e52",collisionMode:"solid",semantic:{role:"table-leg",tags:["furniture"]}});
spatial.create("box",{parent:sala,name:"Assento",size:[.48,.45,.48],position:[0,.225,.4],color:"#497990",collisionMode:"solid",semantic:{role:"seat",tags:["patient","furniture"]}});
