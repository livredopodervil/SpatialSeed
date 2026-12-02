program
const options = {seed:42,trees:18,rocks:12,reeds:28,maps:true};
const {seed=42, trees=18, rocks=12, reeds=28, maps=true} = options;
randomSeed(seed);
const make = (type,name,color,position,geometry,materialMaps=[]) =>
  spatial.create(type,{name,color,position,geometry,...(maps && materialMaps.length ? {materialMaps} : {})});
const texture = (slot,family,output,repeat,extra={},factors={}) => ({slot,descriptor:{procedural:{family,output,resolution:256,seed:7,...extra},repeat},factors});
// Relevo: uma depressao central, colinas suaves e UVs.
const height = (x,z) => {
  const r=hypot(x/8,z/6);
  return 0.75-1.65*exp(-(r**4))+0.65*sin(x/8)*cos(z/7)+0.28*cos(z/3+x/5);
};
const n=32, L=20, positions=[], uvs=[], indices=[];
for(let j=0;j<=n;j++) for(let i=0;i<=n;i++){
  const x=-L+2*L*i/n,z=-L+2*L*j/n;
  positions.push([x,height(x,z),z]); uvs.push([i/n,j/n]);
  if(i<n && j<n){const a=j*(n+1)+i,b=a+n+1; indices.push(a,b,a+1,a+1,b,b+1);}
}
make('buffer','Bosque / terreno','#ffffff',[0,0,0],{positions,uvs,indices},[
  texture('base','noise','color',[8,8],{colorA:'#48623b',colorB:'#81965a',frequency:6}),
  texture('normal','noise','normal',[12,12],{frequency:8,strength:1},{normalScale:[.35,.35],materialRoughness:.95})
]);
// A agua e um disco horizontal; o terreno oculta a borda.
const water=[ [0,0,0] ], wi=[];
for(let k=0;k<64;k++){const a=tau*k/64;water.push([9.5*cos(a),0,7.5*sin(a)]);wi.push(0,1+(k+1)%64,1+k);}
make('buffer','Bosque / lago','#347e92',[0,.12,0],{positions:water,indices:wi,uvs:water.map(p=>[.5+p[0]/19,.5+p[2]/15])},[
  texture('normal','noise','normal',[4,4],{frequency:10,strength:.4},{normalScale:[.2,.2],materialRoughness:.18})
]);
const occupied=[];
const point = (gap) => {
  for(let attempt=0;attempt<180;attempt++){
    const x=random(-18,18), z=random(-18,18), y=height(x,z);
    if(y>.45 && hypot(x/8,z/6)>1.18 && occupied.every(p=>hypot(p[0]-x,p[1]-z)>gap)){
      occupied.push([x,z]);return [x,y,z];
    }
  }
  return null;
};
let nt=0,nr=0,ng=0;
for(let i=0;i<max(0,min(40,floor(trees)));i++){
  const p=point(2.8); if(!p) break;
  const [x,y,z]=p,s=random(.8,1.35), id='Bosque / pinheiro '+(i+1);
  make('cylinder',id+' / tronco','#77513b',[x,y+.9*s,z],{radiusTop:.15*s,radiusBottom:.23*s,height:1.8*s,radialSegments:8},[texture('bump','wood','height',[2,3],{frequency:9},{bumpScale:.035})]);
  make('cone',id+' / copa inferior','#28553c',[x,y+2.2*s,z],{radius:1.05*s,height:2.6*s,radialSegments:9});
  make('cone',id+' / copa superior','#3b7149',[x,y+3.35*s,z],{radius:.78*s,height:2.5*s,radialSegments:9}); nt++;
}
for(let i=0;i<max(0,min(30,floor(rocks)));i++){
  const p=point(.9);if(!p)break;const [x,y,z]=p,r=random(.32,.75);
  make('icosahedron','Bosque / rocha '+(i+1),'#8a8d7e',[x,y+.35*r,z],{radius:r,detail:0},[texture('normal','stone','normal',[2,2],{frequency:6},{normalScale:[.6,.6],materialRoughness:.9})]);nr++;
}
for(let i=0;i<max(0,min(60,floor(reeds)));i++){
  const a=random(0,tau),r=random(1.08,1.25),x=8*r*cos(a),z=6*r*sin(a),y=height(x,z);
  if(y<.22 || y>1.3)continue;const h=random(.32,.75);
  make('cone','Bosque / vegetacao marginal '+(i+1),'#a0a759',[x,y+h/2,z],{radius:.08,height:h,radialSegments:5});ng++;
}
return {seed,arvores:nt,rochas:nr,vegetacaoMarginal:ng,objetos:2+3*nt+nr+ng};
