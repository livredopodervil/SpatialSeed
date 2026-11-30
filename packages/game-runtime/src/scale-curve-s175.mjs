// Smoothstep in log-scale, as in S1.59. Acceleration ∝ 1 / duration².
export function scaleDuration175(acceleration=.5){
 if(!Number.isFinite(acceleration)||acceleration<.25||acceleration>2)throw Error('Aceleração fora do intervalo 0,25–2');
 return 1.5/Math.sqrt(acceleration);
}
export function scaleSample175(ratio,t,duration){
 if(![.1,10].includes(ratio)||!Number.isFinite(t)||!Number.isFinite(duration)||duration<=0)throw Error('Transição inválida');
 const u=Math.max(0,Math.min(1,t/duration));
 return {scale:u===1?ratio:Math.exp(Math.log(ratio)*u*u*(3-2*u)),done:u===1};
}
