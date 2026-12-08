import assert from 'node:assert/strict';
import {findHudSlot} from '../apps/web/player/hud-layout.mjs';
for(const [w,h] of [[360,640],[412,915],[640,360],[915,412],[320,280],[1280,720]]){
 const bounds={left:0,top:0,right:w,bottom:h};const obstacles=[{left:w-190,right:w,top:0,bottom:46},{left:0,right:120,top:h-120,bottom:h},{left:w-98,right:w,top:h-65,bottom:h}];
 for(const anchor of ['top','left','bottom']){const r=findHudSlot(bounds,obstacles,{width:anchor==='bottom'?520:240,height:anchor==='bottom'?180:60},{anchor});assert.ok(r,`${w}x${h} ${anchor}`);assert.ok(r.left>=0&&r.top>=0&&r.right<=w&&r.bottom<=h);assert.ok(obstacles.every(o=>r.right<=o.left||r.left>=o.right||r.bottom<=o.top||r.top>=o.bottom));obstacles.push(r);}
}
assert.equal(findHudSlot({left:0,top:0,right:100,bottom:100},[{left:0,top:0,right:100,bottom:100}],{width:100,height:50}),null);console.log('PASS I4b.2 HUD free rectangles in six viewports, no intersection, explicit no-space result');
