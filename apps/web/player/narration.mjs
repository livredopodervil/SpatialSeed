// Optional native voice. Keep exact UTF-16 offsets for Web Speech charIndex.
export function wordRange(text,index,length){
 if(!Number.isInteger(index)||index<0||index>=text.length)return null;
 if(Number.isInteger(length)&&length>0)return [index,Math.min(text.length,index+length)];
 if(/\s/u.test(text[index]))return null;
 let start=index,end=index+1;while(start>0&&!/\s/u.test(text[start-1]))start--;while(end<text.length&&!/\s/u.test(text[end]))end++;return [start,end];
}
export function speechSegments(text,max=150){
 const sentences=typeof Intl.Segmenter==='function'?[...new Intl.Segmenter('pt-BR',{granularity:'sentence'}).segment(text)].map(s=>({start:s.index,end:s.index+s.segment.length})):[...text.matchAll(/[^.!?]+(?:[.!?]+|$)|[.!?]+/gu)].map(m=>({start:m.index,end:m.index+m[0].length}));
 const result=[];for(const s of sentences){let a=s.start,b=s.end;while(a<b&&/\s/u.test(text[a]))a++;while(b>a&&/\s/u.test(text[b-1]))b--;while(a<b){let end=b;if(b-a>max){const window=text.slice(a,a+max+1),cut=window.lastIndexOf(' ');if(cut>0)end=a+cut;else{const next=text.indexOf(' ',a+max);end=next<0?b:Math.min(b,next);}}result.push([a,end]);a=end;while(a<b&&/\s/u.test(text[a]))a++;}}
 return result;
}
export function createNarrator(host=globalThis,report=()=>{},update=()=>{}){
 let active=null,epoch=0;const available=!!(host.speechSynthesis&&host.SpeechSynthesisUtterance);
 const stop=()=>{epoch++;if(active){active=null;host.speechSynthesis?.cancel();update({state:'stopped',range:null});}};
 return {available,stop,speak(text){stop();if(!available){report('Narração indisponível neste navegador.');return false;}const segments=speechSegments(text);if(!segments.length)return false;const owner=epoch;let index=0,failed=false;
  function next(){if(owner!==epoch)return;const segment=segments[index];if(!segment){active=null;update({state:'ended',range:null,segment:segments.at(-1)});report('');return;}
   try{const [a,b]=segment,part=text.slice(a,b),u=new host.SpeechSynthesisUtterance(part);u.lang='pt-BR';u.rate=.92;
    const voices=host.speechSynthesis.getVoices();const voice=voices.find(v=>v.lang.toLowerCase()==='pt-br')??voices.find(v=>v.lang.toLowerCase().startsWith('pt'));if(voice)u.voice=voice;
    active=u;const emit=range=>update({state:'reading',range,segment});emit(null);
    u.onboundary=e=>{if(active===u&&owner===epoch&&e.name!=='sentence'){const range=wordRange(part,e.charIndex,e.charLength);if(range)emit([range[0]+a,range[1]+a]);}};
    u.onend=()=>{if(active!==u||owner!==epoch)return;active=null;index++;next();};
    u.onerror=e=>{if(active===u&&owner===epoch){active=null;failed=true;update({state:'error',range:null,segment});report('Narração indisponível: '+String(e.error??'erro'));}};
    host.speechSynthesis.speak(u);
   }catch(e){active=null;failed=true;update({state:'error',range:null,segment});report('Narração indisponível: '+String(e.message??e));}}
  report('');next();return !failed;
 }};
}
export function renderTranscript(node,text,range,doc){
 if(!range){node.textContent=text;return;}
 const [a,b]=range;const before=doc.createElement('span'),word=doc.createElement('mark'),after=doc.createElement('span');before.textContent=text.slice(0,a);word.textContent=text.slice(a,b);after.textContent=text.slice(b);node.replaceChildren(before,word,after);
}
