// Explicitly opt-in; use the existing real game session, not another iframe.
const header=document.querySelector('header');
if(header){
 const btn=document.createElement('button');btn.textContent='Arquitetura';btn.title='Experimento de referencial regional';header.append(btn);
 const panel=document.createElement('section');panel.hidden=true;panel.style.cssText='position:fixed;z-index:2147483001;right:8px;top:52px;width:min(350px,85vw);max-height:calc(100dvh - 65px);overflow:auto;background:#162631f5;color:#e5edf4;border:1px solid #8299ad;border-radius:7px;padding:12px;font:13px system-ui;box-sizing:border-box';document.body.append(panel);
 const title=document.createElement('b');title.textContent='Experimento — uma região, 12 objetos';panel.append(title);
 const close=document.createElement('button');close.textContent='Fechar';close.style.float='right';panel.append(close);
 const p=document.createElement('p');p.textContent='1. Criar amostra. 2. Fechar o painel e diminuir ou crescer no jogo. 3. Reabrir Arquitetura. O teste verifica sozinho as coordenadas locais e a projeção.';panel.append(p);
 const status=document.createElement('pre');status.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;font:12px system-ui;line-height:1.4';panel.append(status);
 const controls=document.createElement('div');controls.style.cssText='display:flex;flex-wrap:wrap;gap:6px';panel.append(controls);let busy=false;
 const fmt=a=>Array.isArray(a)?a.map(x=>Number(x).toPrecision(4)).join(', '):'—';
 function render(s){if(!s.exists){status.textContent=s.ready?'Nenhuma amostra.\nReferencial ativo: '+s.active:'Aguarde o jogo multiescala iniciar.';return;}status.textContent=`Região de origem: ${s.room}\nReferencial ativo: ${s.active}\nRaiz: 1 · filhos: ${s.children}\nFilhos com dados locais intactos: ${s.localOK}/${s.children}\nProjeções corretas: ${s.frame?s.projectionOK+'/'+s.children:'região fora da janela'}\nTransformação da raiz: ${s.frame?(s.rootOK?'correta':'alterada'):'não verificada'}\nPosição da raiz: ${fmt(s.rootPosition)}\nEscala da raiz: ${fmt(s.rootScale)}\nObjeto 1 local: ${fmt(s.example?.local)}\nObjeto 1 projetado: ${fmt(s.example?.projected)}\nTransferências: ${s.transfers??'—'}\nRevisão do documento: ${s.revision??'—'}`;}
 async function action(op){if(busy)return;busy=true;try{const api=window.gbS1?.api;if(!api)throw Error('Aguarde o runtime');if(op==='remove'&&!confirm('Remover somente os objetos do experimento?'))return;const s=op?await api.execute('game.spatial.pilot.s179',{op}):await api.query('game.spatial.pilot.status.s179');render(s);}catch(e){status.textContent='Falha: '+(e?.message??e);}finally{busy=false;}}
 for(const [label,op] of [['Criar amostra','create'],['Atualizar',null],['Remover amostra','remove']]){const b=document.createElement('button');b.textContent=label;b.addEventListener('click',()=>action(op));controls.append(b);}
 btn.addEventListener('click',()=>{panel.hidden=!panel.hidden;if(!panel.hidden)action(null);});close.addEventListener('click',()=>{panel.hidden=true;});
}
