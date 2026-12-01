const panel=document.createElement('div');
panel.id='gb-s148-shadow';
const toggle=document.createElement('button');toggle.textContent='Configuração de sombras';panel.append(toggle);
const controls=document.createElement('div');controls.hidden=true;panel.append(controls);
const select=document.createElement('select');select.setAttribute('aria-label','Diagnóstico de sombras');
for(const [value,label] of [['follow','Sombras locais · 1024'],['followhigh','Sombras locais · 2048'],['original','Configuração original'],['off','Sem sombras']])select.add(new Option(label,value));
const status=document.createElement('div');status.setAttribute('role','status');controls.append(select,status);
toggle.onclick=()=>{controls.hidden=!controls.hidden};
let original=null,lastApi=null;
select.onchange=async()=>{select.disabled=true;try{const api=window.gbS1?.api;if(!api)throw Error('Aguarde o jogo iniciar');if(api!==lastApi){original=structuredClone(await api.query('viewer.render.settings'));lastApi=api;}if(!original?.shadows)throw Error('Configuração de sombras indisponível');const settings=structuredClone(original);const mode=select.value;if(mode.startsWith('follow')){settings.shadows.enabled=true;settings.shadows.floorEnabled=false;settings.shadows.mapSize=mode==='followhigh'?2048:1024;settings.lighting.directional.enabled=true;settings.lighting.directional.intensity=3;settings.shadows.type="pcf-soft";settings.environment.intensity=.5;settings.lighting.hemisphere.enabled=true;settings.lighting.hemisphere.intensity=.7;}if(mode==='off'){settings.shadows.floorEnabled=false;settings.shadows.enabled=false;}await api.execute('viewer.render.settings.set',settings);const actual=await api.query('viewer.render.settings');status.textContent=`Sombras: ${actual.shadows.enabled?'sim':'não'} | Plano: ${actual.shadows.floorEnabled?'sim':'não'} | Mapa: ${actual.shadows.mapSize}`;}catch(e){status.textContent=String(e);select.value='original';}finally{select.disabled=false;}};
document.getElementById('diag-panel').insertBefore(panel,document.getElementById('diag-log'));
let configuredApi=null,attempting=false;
const initialTimer=setInterval(async()=>{const api=window.gbS1?.api;if(!api||api===configuredApi||attempting)return;attempting=true;try{select.value='follow';await select.onchange();if(select.value==='follow'){configuredApi=api;clearInterval(initialTimer);}}finally{attempting=false;}},500);

