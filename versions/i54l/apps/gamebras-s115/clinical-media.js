export function patientCard(parent, c, media){
 const card=document.createElement('figure');card.className='patient-card';
 const img=document.createElement('img');img.src=media[c.id];img.alt='Retrato ilustrativo de '+c.person;img.loading='lazy';
 const cap=document.createElement('figcaption');const name=document.createElement('strong');name.textContent=c.person;const setting=document.createElement('p');setting.textContent=c.setting||'';cap.append(name,setting);card.append(img,cap);parent.append(card);
}
export function markdown(parent,text){
 for(const line of text.split(/\r?\n/)){if(!line.trim())continue;const m=line.match(/^(#{1,6})\s+(.*)$/);const n=document.createElement(m?'h'+Math.min(6,m[1].length+2):'p');n.textContent=m?m[2]:line;parent.append(n);}
}
export async function seatedPatients(api,frame,cases,log){
 const url=new URL('../web/assets/characters/kinemiq-locomotion.glb',location.href).href;
 const response=await fetch(url);if(!response.ok)throw Error('GLB '+response.status);
 const blob=await response.blob();const shared=frame.contentWindow.URL.createObjectURL(blob);let count=0;
 try{for(let i=0;i<cases.length;i++){const id='patient-'+i;try{
 await api.execute('character.animation.asset.load',{characterId:id,src:shared,filename:'kinemiq-locomotion.glb',visual:{fit:'height',anchor:'feet',previewInEditor:true},rootMotion:'in-place-horizontal'});
 await api.execute('character.animation.play',{characterId:id,clip:'Sit',loop:true,fadeSeconds:0});count++;
 }catch(e){log('Paciente visual indisponível',id+': '+e.message)}await new Promise(r=>setTimeout(r,30));}}finally{frame.contentWindow.URL.revokeObjectURL(shared)}
 log('Pacientes sentados',count+'/'+cases.length);
}
