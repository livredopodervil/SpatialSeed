const panel=document.createElement('div');
panel.id='gb-s148-shadow';
const toggle=document.createElement('button');toggle.textContent='Configuração de sombras';panel.append(toggle);
const controls=document.createElement('div');controls.hidden=true;panel.append(controls);
const select=document.createElement('select');select.setAttribute('aria-label','Diagnóstico de sombras');
for(const [value,label] of [['original','Original / restaurar'],['floor','Sem plano auxiliar'],['off','Sem sombras'],['high','Mapa 2048'],['highfloor','Mapa 2048 sem plano']])select.add(new Option(label,value));
const status=document.createElement('div');status.setAttribute('role','status');controls.append(select,status);
toggle.onclick=()=>{controls.hidden=!controls.hidden};
let original=null,lastApi=null;
select.onchange=async()=>{select.disabled=true;try{const api=window.gbS1?.api;if(!api)throw Error('Aguarde o jogo iniciar');if(api!==lastApi){original=structuredClone(await api.query('viewer.render.settings'));lastApi=api;}if(!original?.shadows)throw Error('Configuração de sombras indisponível');const settings=structuredClone(original);const mode=select.value;if(['floor','off','highfloor'].includes(mode))settings.shadows.floorEnabled=false;if(mode==='off')settings.shadows.enabled=false;if(['high','highfloor'].includes(mode))settings.shadows.mapSize=2048;await api.execute('viewer.render.settings.set',settings);const actual=await api.query('viewer.render.settings');status.textContent=`Sombras: ${actual.shadows.enabled?'sim':'não'} | Plano: ${actual.shadows.floorEnabled?'sim':'não'} | Mapa: ${actual.shadows.mapSize}`;}catch(e){status.textContent=String(e);select.value='original';}finally{select.disabled=false;}};
document.getElementById('diag-panel').insertBefore(panel,document.getElementById('diag-log'));
let configuredApi=null,attempting=false;
const initialTimer=setInterval(async()=>{const api=window.gbS1?.api;if(!api||api===configuredApi||attempting)return;attempting=true;try{select.value='highfloor';await select.onchange();if(select.value==='highfloor'){configuredApi=api;clearInterval(initialTimer);}}finally{attempting=false;}},500);

