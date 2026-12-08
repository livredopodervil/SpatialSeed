export function patientCard(parent, c, media){
 const card=document.createElement('figure');card.className='patient-card';
 const img=document.createElement('img');img.src=media[c.id];img.alt='Retrato ilustrativo de '+c.person;img.loading='lazy';
 const cap=document.createElement('figcaption');const name=document.createElement('strong');name.textContent=c.person;const setting=document.createElement('p');setting.textContent=c.setting||'';cap.append(name,setting);card.append(img,cap);parent.append(card);
}
export function markdown(parent,text){
 for(const line of text.split(/\r?\n/)){if(!line.trim())continue;const m=line.match(/^(#{1,6})\s+(.*)$/);const n=document.createElement(m?'h'+Math.min(6,m[1].length+2):'p');n.textContent=m?m[2]:line;parent.append(n);}
}
export async function seatedPatients(api,frame,cases,log){
 let count=0;
 for(let i=0;i<cases.length;i++){const id='patient-'+i;const standing=i===2||i===5;try{
 const src=new URL(standing?"../asset-lab-s116/models/3/Universal Animation Library 2[Standard]/Unreal-Godot/UAL2_Standard.glb":'../web/assets/characters/kinemiq-locomotion.glb',location.href).href;
 await api.execute('character.animation.asset.load',{characterId:id,src,filename:standing?'UAL2_Standard.glb':'kinemiq-locomotion.glb',visual:{fit:'height',anchor:'feet',previewInEditor:true},rootMotion:'in-place-horizontal'});
 await api.execute('character.animation.play',{characterId:id,clip:standing?(i===2?'Idle_FoldArms_Loop':'Idle_TalkingPhone_Loop'):'Sit',loop:true,fadeSeconds:0});count++;
 }catch(e){log('Paciente visual indisponível',id+': '+e.message)}}
 log('Pacientes animados',count+'/'+cases.length);
}
