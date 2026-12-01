const header=document.querySelector('header'), frame=document.getElementById('view');
const menu=document.createElement('button');menu.id='gb-s148-menu';menu.textContent='☰';menu.setAttribute('aria-label','Abrir menu');menu.setAttribute('aria-expanded','false');document.body.append(menu);
let expanded=false;
function sync(){const full=!!document.fullscreenElement;document.documentElement.classList.toggle('gb-s148-full',full);document.documentElement.classList.toggle('gb-s148-open',full&&expanded);menu.setAttribute('aria-expanded',String(full&&expanded));menu.setAttribute('aria-label',expanded?'Recolher menu':'Abrir menu');menu.textContent=expanded?'×':'☰';}
menu.onclick=()=>{expanded=!expanded;sync();};document.addEventListener('fullscreenchange',()=>{expanded=false;sync();});sync();
const organizer=document.getElementById('gb-s148-organizer');organizer.onclick=()=>{location.href='editor.html'+location.search;};
// Keep native game controls untouched; only collapse the outer application header.
