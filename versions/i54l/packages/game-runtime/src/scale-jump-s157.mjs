import {steer,finishTransfer} from "./handoff-s158.mjs";
// Native guided descent; ordinary jump and ascent remain controlled by GameRuntime.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const finite3=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite);
export function descentPlan(apex,target,pivotHeight,velocity,{duration=.85,ratio=.1}={}){
 if(!finite3(apex)||!finite3(target)||![.1,10].includes(ratio)||!finite3(velocity)||!Number.isFinite(pivotHeight)||pivotHeight<0||!Number.isFinite(duration)||duration<=0)throw Error('Trajetória inválida');
 const start=[apex[0],apex[1]-pivotHeight,apex[2]], dx=target[0]-start[0],dz=target[2]-start[2],dist=Math.hypot(dx,dz),drop=start[1]-target[1];
 if(drop<.06)throw Error('Ápice abaixo do piso da miniatura; aproxime-se e verifique altura do salto');
 // Positive longitudinal acceleration, preserving the forward component of the velocity where possible.
 const v0=dist>1e-6?clamp((velocity[0]*dx+velocity[2]*dz)*duration/(dist*dist),0,.95):0;
 return {start,target:[...target],dx,dz,drop,v0,pivotHeight,duration,ratio};
}
export function sampleDescent(p,t){
 const u=clamp(t/p.duration,0,1),q=u*(p.v0+(1-p.v0)*u),rate=(p.v0+2*(1-p.v0)*u)/p.duration;
 // Parabolic in spatial progress, not in time. Feet have zero vertical velocity at the apex.
 const s=Math.exp(Math.log(p.ratio)*q*q*(3-2*q)),ds=s*Math.log(p.ratio)*6*q*(1-q)*rate;
 const feet=[p.start[0]+p.dx*q,p.start[1]-p.drop*q*q,p.start[2]+p.dz*q];
 return {q,scale:s,feet,position:[feet[0],feet[1]+p.pivotHeight*s,feet[2]],velocity:[p.dx*rate,-2*p.drop*q*rate+p.pivotHeight*ds,p.dz*rate],done:u>=1};
}
export function createJump({physics,target,groundY,camera,visual,marker=target,ratio=.1,destinationOffset=[0,0,0]}){
 if(!physics?.grounded||!finite3(physics.position)||!finite3(physics.velocity))throw Error('Personagem precisa estar apoiado no chão');
 if(!finite3(target)||!finite3(marker)||!finite3(destinationOffset)||![.1,10].includes(ratio)||!Number.isFinite(groundY)||!visual||!Number.isFinite(camera?.distance)||!Number.isFinite(camera?.height))throw Error('Destino, humanoide ou câmera indisponível');
 const distance=Math.hypot(physics.position[0]-marker[0],physics.position[2]-marker[2]);
 if(distance>2.5)throw Error('Aproxime-se da miniatura: distância máxima 2,5 unidades');
 const pivotHeight=physics.position[1]-groundY;
 if(pivotHeight<-.02||pivotHeight>3)throw Error('Referencial do personagem incompatível');
 return {phase:'impulso',elapsed:0,groundY,pivotHeight:Math.max(0,pivotHeight),start:[...physics.position],target:[...target],ratio,destinationOffset,camera,visual,scale:1};
}
function guide(j,physics,pose,setCamera){
 physics.position=[...pose.position];physics.velocity=pose.done?[0,0,0]:[...pose.velocity];physics.grounded=pose.done;
 j.scale=pose.scale;j.visual.setScale(pose.scale);setCamera({...j.camera,distance:j.camera.distance*pose.scale,height:j.camera.height*pose.scale});
}
export function cancelJump(j,physics,setCamera,reason,{recover=false}={}){
 if(j.phase==='cancelado')return j;
 try{j.visual.setScale(1)}catch{}setCamera(j.camera);j.scale=1;
 if(recover){physics.position=[...j.start];physics.velocity=[0,0,0];physics.grounded=true;}
 j.phase='cancelado';j.reason=String(reason);return j;
}
export function advanceJump(j,physics,dt,setCamera,input={}){
 if(!j||['cancelado','transferido'].includes(j.phase)||!Number.isFinite(dt)||dt<=0)return j;
 j.elapsed+=Math.min(dt,.1);
 try{
  if(j.phase==='impulso'){
   if(!physics.grounded&&physics.velocity[1]>0){j.phase='subida';j.previous={position:[...physics.position],velocity:[...physics.velocity]};j.elapsed=0;}
   else if(j.elapsed>1.2)cancelJump(j,physics,setCamera,'Impulso não detectado');
   return j;
  }
  if(j.phase==='subida'){
   if(physics.grounded)return cancelJump(j,physics,setCamera,'Salto terminou antes da transferência');
   if(physics.velocity[1]>0){j.previous={position:[...physics.position],velocity:[...physics.velocity]};return j;}
   // Interpolate the zero-vertical-velocity instant inside the last native physics step.
   const old=j.previous,v=physics.velocity,k=clamp(old.velocity[1]/(old.velocity[1]-v[1]||1),0,1);
   const apex=old.position.map((x,i)=>x+(physics.position[i]-x)*k);
   j.plan=descentPlan(apex,j.target,j.pivotHeight,v,{ratio:j.ratio,duration:j.ratio===10?1.1:.85});j.phase='descida';j.elapsed=0;
   guide(j,physics,sampleDescent(j.plan,0),setCamera);return j;
  }
  if(j.phase==='descida'){
   const pose=steer(j,sampleDescent(j.plan,j.elapsed),Math.min(dt,.1),input);guide(j,physics,pose,setCamera);
   if(pose.done){j.phase='aterrissagem';j.elapsed=0;}return j;
  }
  if(j.phase==='aterrissagem'||j.phase==='pronto'){
   if(finishTransfer(j,physics,setCamera))return j;
   const pose=steer(j,sampleDescent(j.plan,j.plan.duration),Math.min(dt,.1),input);guide(j,physics,pose,setCamera);
   if(j.phase==='aterrissagem'&&j.elapsed>=.35){j.phase='pronto';j.elapsed=0;}
   if(j.phase==='pronto'&&j.elapsed>4)cancelJump(j,physics,setCamera,'Transferência não confirmada',{recover:true});
  }
 }catch(e){return cancelJump(j,physics,setCamera,e.message,{recover:['descida','aterrissagem','pronto'].includes(j.phase)});}
 return j;
}
export function jumpStatus(j){return j?{phase:j.phase,scale:j.scale,reason:j.reason??null,target:j.targetId??null}:{phase:'inativo',scale:1,target:null};}
