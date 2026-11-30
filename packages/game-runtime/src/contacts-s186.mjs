// Correct the regional avatar against the unchanged native world. Conservative
// discrete, axis-separated motion; never change ownership or native objects.
export function constrain186(avatar,before,blocked){
 const desired=[...avatar.position],factor=avatar.factor;
 const hit=(p,f)=>blocked(p,avatar.half(f));
 if(hit(desired,factor)&&factor>before.factor){avatar.factor=before.factor;avatar.resizing=null;avatar.position=[...before.position];avatar.velocity=[0,0,0];return 'Crescimento obstruído pelo cenário';}
 if(!hit(desired,avatar.factor))return null;
 let pos=[...before.position];if(hit(pos,avatar.factor)){avatar.position=pos;avatar.velocity=[0,0,0];return 'Sobreposição pré-existente no cenário';}
 for(let i=0;i<3;i++){const q=[...pos];q[i]=desired[i];if(!hit(q,avatar.factor)){pos=q;continue;}let lo=0,hi=1;for(let j=0;j<12;j++){const t=(lo+hi)/2;q[i]=pos[i]+(desired[i]-pos[i])*t;if(hit(q,avatar.factor))hi=t;else lo=t;}const up=avatar.basis().up;if((desired[i]-pos[i])*up[i]<0&&Math.abs(up[i])>.9)avatar.grounded=true;pos[i]+=(desired[i]-pos[i])*lo;avatar.velocity[i]=0;}
 avatar.position=pos;return 'Contato com cenário exterior';
}
