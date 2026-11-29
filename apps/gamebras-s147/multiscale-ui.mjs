import {depthFrames} from './scale-visual-core.mjs';
import {ROOT,isScale,parse,roomHref,parentOf,childOf} from './multiscale-model.mjs';
import {transition} from './multiscale-frames.mjs';
const header=document.querySelector('header');
const button=document.createElement('button');button.type='button';button.textContent='Escala';button.id='gb-s153-scale';header.append(button);
const dialog=document.createElement('dialog');dialog.style.cssText='width:min(92vw,460px);max-height:85dvh;overflow:auto;background:#18232c;color:#e7eff4;border:1px solid #7894a4;border-radius:10px;padding:14px;z-index:2147483647';document.body.append(dialog);
function current(){return window.gbS1?.room?.id??new URL(location.href).searchParams.get('room')??'fs:.:0';}
function navigate(target,spawn){location.assign(roomHref(location.href,target,spawn));}
function draw(){
 dialog.replaceChildren();const add=(tag,txt)=>{const n=document.createElement(tag);n.textContent=txt;dialog.append(n);return n;};
 const action=(text,fn)=>{const n=add('button',text);n.type='button';n.onclick=fn;return n;};
 const here=current();
 if(new URL(location.href).searchParams.get('scaleWindow')==='1'&&isScale(here)){add('h2','Janela residente S1.60');add('p','Use Saltar para dentro e Saltar para fora nas ações próximas dos objetos. O painel Streaming mostra os níveis residentes.');action('Fechar',()=>dialog.close());return;}
 add('h2','Escala relativa S1.55');
 if(!isScale(here)){
  add('p','Abrir espaços procedurais recursivos no mesmo renderizador. A sala atual permanece disponível.');
  action('Entrar no universo multiescala',()=>{try{sessionStorage.setItem('gb-s153-return',JSON.stringify({room:here,resident:new URL(location.href).searchParams.get('resident')}))}catch{}navigate(ROOT);});
 }else{
  const {level,index}=parse(here);add('p',`Nível ${level} · sala ${index} · escala relativa à referência: 10^(${(-level).toString()})`);
  add('p','Miniaturas residentes: três níveis da sequência do subespaço 5 (1:10 por nível). A troca nativa ainda reinicializa a sessão.');
  const legend=add('div','');legend.style.cssText='display:flex;gap:8px;flex-wrap:wrap;margin:8px 0';for(const f of depthFrames(here)){const chip=document.createElement('span'),sw=document.createElement('span');sw.style.cssText=`display:inline-block;width:12px;height:12px;border-radius:2px;margin-right:4px;background:${f.color}`;chip.append(sw,document.createTextNode(`N${parse(f.id).level}${f.depth===0?' (ativo)':''}`));legend.append(chip);}
  action('Ensaiar animação 3D (laboratório)',()=>{const url=new URL('scale-animation.html',location.href);url.searchParams.set('room',here);location.assign(url.href)});
  const select=add('select','');select.setAttribute('aria-label','Subespaço');for(let i=0;i<10;i++)select.add(new Option(`Subespaço ${i}`,String(i)));select.value='5';
  action('Entrar (×10)',()=>{const t=transition(here,'in',Number(select.value));navigate(t.id,t.spawn);});
  action('Sair (÷10)',()=>{const t=transition(here,'out');navigate(t.id,t.spawn);});
  action('Referência 0',()=>navigate(ROOT));
  add('p',`Pai: ${parentOf(here).id} · Filho central: ${childOf(here)}`);
  action('Voltar ao ambiente original',()=>{let back={room:'fs:.:0',resident:null};try{const v=JSON.parse(sessionStorage.getItem('gb-s153-return')||'null');if(v&&typeof v.room==='string'&&!isScale(v.room))back=v;}catch{}const u=new URL(roomHref(location.href,back.room));if(back.resident===null||back.resident===undefined)u.searchParams.delete('resident');else u.searchParams.set('resident',back.resident);location.assign(u.href);});
 }
 action('Fechar',()=>dialog.close());
}
button.onclick=()=>{draw();dialog.showModal();};
