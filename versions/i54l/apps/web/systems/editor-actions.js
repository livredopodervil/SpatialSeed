const open=document.getElementById('systems-lab-open');
const exportButton=document.getElementById('agent-handbook-export');
open.addEventListener('click',()=>window.open(new URL('./index.html',import.meta.url),'_blank','noopener'));
exportButton.addEventListener('click',()=>{const a=document.createElement('a');a.href=new URL('./agent-handbook.md',import.meta.url);a.download='SpatialSeed-capacidades-e-evolucao.md';a.click();});
