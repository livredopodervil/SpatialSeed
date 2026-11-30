// Refer to the real SpatialSeed buttons. No copied commands or replacement glyph set.
export const HUD170=Object.freeze({
 select:'[data-edit-tool="select"]',move:'[data-edit-tool="translate"]',rotate:'[data-edit-tool="rotate"]',scale:'[data-edit-tool="scale"]',native:'[data-edit-tool="navigate"]',
 area:'#edit-hud-area-selection',brush:'#edit-hud-brush-selection',lasso:'#edit-hud-lasso-selection',array:'#edit-hud-tool-draw-array',nativeTube:'#edit-hud-tool-draw-tube',sweep:'#edit-hud-tool-draw-sweep',revolve:'#edit-hud-tool-draw-revolve',extrude:'#edit-hud-tool-draw-extrude'
});
export function applyNativeIcon170(doc,button,node){
 const selector=HUD170[node.id];if(!selector)return false;const original=[...doc.querySelectorAll(selector)].find(e=>e.querySelector("svg"));if(!original)return false;
 const svg=original.querySelector('svg');if(!svg)return false;
 const cloned=svg.cloneNode(true);for(const e of [cloned,...cloned.querySelectorAll('*')]){e.removeAttribute('id');for(const a of [...e.attributes])if(/^on/i.test(a.name))e.removeAttribute(a.name);}
 const get=doc.defaultView.getComputedStyle;const st=get.call(doc.defaultView,original),ist=get.call(doc.defaultView,svg);
 for(const name of ['border-radius','background-color','border-top-color','border-right-color','border-bottom-color','border-left-color','border-top-width','border-right-width','border-bottom-width','border-left-width','border-top-style','border-right-style','border-bottom-style','border-left-style','color']){const v=st.getPropertyValue(name);if(v)button.style.setProperty(name,v);}
 for(const name of ['width','height','color','fill','stroke','stroke-width']){const v=ist.getPropertyValue(name);if(v&&v!=='auto'&&v!=='none')cloned.style.setProperty(name,v);}
 const h=parseFloat(st.height),w=parseFloat(st.width);if(Number.isFinite(h)&&h>=24&&h<=80)button.style.minHeight=h+'px';button.style.width=(Number.isFinite(w)&&w>=24&&w<=80?w:38)+'px';
 button.classList.add('gb-native-icon170');button.replaceChildren(cloned);button.title=node.label;button.setAttribute('aria-label',node.label);return true;
}
