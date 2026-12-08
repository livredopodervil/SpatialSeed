// Camera and drafting constraints for the 2D acoustic presentation. World units are not pixels.
import {constrainPlanarPoint} from '../../../packages/planar-authoring/src/PlanarConstraints.js?build=20260730-0040e';
const frame={origin:[0,0,0],xAxis:[1,0,0],normal:[0,0,1]};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function constrainStringPoint(point,{anchor=null,gridStep=null,align=false}={}){
 const axes=align&&anchor?Math.abs(point.x-anchor.x)>=Math.abs(point.y-anchor.y)?{x:true,y:false}:{x:false,y:true}:undefined;
 const [x,y]=constrainPlanarPoint({frame,point:[point.x,point.y,0],anchor:anchor?[anchor.x,anchor.y,0]:null,gridStep,axes});return {x,y};
}
export function fitStringView(width,height){return {cx:300,cy:200,scale:clamp(Math.min(width/600,height/400),.05,16),width,height};}
export function viewBounds(v){const w=v.width/v.scale,h=v.height/v.scale;return {x:v.cx-w/2,y:v.cy-h/2,w,h};}
export function screenToString(v,p){return {x:v.cx+(p.x-v.width/2)/v.scale,y:v.cy+(p.y-v.height/2)/v.scale};}
export function zoomStringView(v,factor,from={x:v.width/2,y:v.height/2},to=from){const p=screenToString(v,from),scale=clamp(v.scale*factor,.05,16);return {...v,scale,cx:clamp(p.x-(to.x-v.width/2)/scale,-1e6,1e6),cy:clamp(p.y-(to.y-v.height/2)/scale,-1e6,1e6)};}
export function gridTicks(min,max,step,scale){const major=step*Math.max(1,Math.ceil(68/(step*scale)));const minor=step*scale>=8?step:major;const ticks=[];const start=Math.ceil(min/minor);for(let i=start;i*minor<=max&&ticks.length<500;i++){const value=i*minor;ticks.push({value,major:Math.abs(value/major-Math.round(value/major))<1e-8});}return ticks;}
