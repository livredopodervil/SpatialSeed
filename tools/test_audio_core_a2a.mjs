import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createAudioScheduler} from '../packages/acoustic-runtime/src/AudioScheduler.mjs';
import {createMidiTransport} from '../packages/acoustic-runtime/src/MidiTransport.mjs';
import {createScheduledTrajectoryPlayback,trajectoryPlan,trajectoryDefaults} from '../packages/acoustic-runtime/src/MusicalTrajectory.mjs';
import {stringPitch} from '../packages/acoustic-runtime/src/StringPitch.mjs';
import {stringModulation,defaultStringModulation} from '../packages/acoustic-runtime/src/StringModulation.mjs';
import {waveHeader} from '../packages/acoustic-runtime/src/OutputRecorder.mjs';
const close=(a,b,tol=1e-8)=>assert.ok(Math.abs(a-b)<tol,`${a} != ${b}`);
const p=(x,y)=>({x,y});
const fixture={strings:[1,2,3,4].map((i)=>({id:`string-${i}`,a:p(i*20,0),b:p(i*20,100),duration:.55,intensity:1,instrument:{source:'procedural',program:24}})),trajectories:[{...trajectoryDefaults,id:'Traj. 1',period:.5,points:[p(0,50),p(100,50)]}]};
const project=process.argv[2]?JSON.parse(readFileSync(process.argv[2],'utf8')):fixture;
class Param{value=0;events=[];setValueAtTime(v,t){this.events.push(['set',v,t]);}linearRampToValueAtTime(v,t){this.events.push(['ramp',v,t]);}setTargetAtTime(v,t,d){this.events.push(['target',v,t,d]);}cancelScheduledValues(t){this.events.push(['cancel',t]);}cancelAndHoldAtTime(t){this.events.push(['hold',t]);}}
class Node{gain=new Param();frequency=new Param();pan=new Param();starts=[];stops=[];connect(){}disconnect(){}start(t){this.starts.push(t);}stop(t){this.stops.push(t);}}
let nodes=[],serial=0;const ctx={currentTime:0,state:'running',createPeriodicWave:()=>({}),sampleRate:48000,createGain:()=>new Node(),createStereoPanner:()=>new Node(),createOscillator:()=>{const n=new Node();nodes.push(n);return n;}};
const timers=new Map();let counter=0;
const scheduler=createAudioScheduler({context:ctx,setTimer:fn=>{timers.set(++counter,fn);return counter;},clearTimer:id=>timers.delete(id)});
const engine=createMidiTransport({context:ctx,output:new Node(),performanceMode:true,maxVoices:64,scheduler});
const starts=[];let error=null;
const playback=createScheduledTrajectoryPlayback({scheduler,getPaths:()=>project.trajectories,getStrings:()=>project.strings,onEvent:(s,e)=>{const id=`test-${++serial}`,pitch=stringPitch(Math.hypot(s.b.x-s.a.x,s.b.y-s.a.y));const note=engine.scheduleNote(id,{program:s.instrument.program,note:pitch.note,cents:pitch.cents,velocity:e.velocity,duration:s.duration,expression:s.intensity},e.at);starts.push({id,stringId:s.id,at:e.at,dispatch:ctx.currentTime,end:note.end,node:nodes.at(-1)});},onError:e=>{error=e;}});
playback.start();const origin=playback.status().origin;assert.equal(timers.size,1);
// Explicitly verify the visual query cannot advance or dispatch the audio producer.
const countBefore=starts.length;for(let i=0;i<1000;i++)playback.head(project.trajectories[0].id,0);assert.equal(starts.length,countBefore);
// Recorded device clock jumps of ~80 ms, plus intermittent 180 ms JS stalls.
const steps=[.08,.08,.08,.0506666666667,.0826666666667,.08,.18,.016,.08];let k=0;
while(ctx.currentTime<20){ctx.currentTime+=steps[k++%steps.length];for(const n of nodes)if(!n.ended&&n.stops.length&&n.stops.at(-1)<=ctx.currentTime){n.ended=true;n.onended?.();}assert.equal(timers.size,1);const [[id,fn]]=[...timers];timers.delete(id);fn();}
assert.equal(error,null);assert.equal(playback.status().misses,0);assert.ok(starts.length>140);assert.equal(engine.status().stolen,0);
for(const v of starts){assert.ok(v.at>=v.dispatch);close(v.node.starts[0],v.at);close(v.node.stops[0],v.end+.15);}
const by=new Map();let periodErrorMs=0;for(const v of starts){const prev=by.get(v.stringId);if(prev!==undefined){close(v.at-prev,.5);periodErrorMs=Math.max(periodErrorMs,Math.abs(v.at-prev-.5)*1000);}by.set(v.stringId,v.at);}
const phase=trajectoryPlan(project.trajectories[0],project.strings);for(const v of starts.slice(0,4)){const event=phase.events.find(e=>e.stringId===v.stringId);close(v.at-origin,event.time);}
// One shared timer also services an active MIDI file. No second timer is created.
engine.playFile({version:'spatialseed.midi-file/1',durationSeconds:.5,events:[{seconds:0,type:'noteOn',channel:0,note:60,velocity:90},{seconds:.2,type:'noteOff',channel:0,note:60,velocity:0}]});assert.equal(scheduler.status().producers,2);assert.equal(timers.size,1);engine.stopFile();assert.equal(scheduler.status().producers,1);
const sched=playback.status();playback.stop();engine.stop();assert.equal(timers.size,0);assert.equal(engine.status().activeVoices,0);assert.equal(engine.hasGroup(starts[0].id),false);
// Future release must not suppress a valid modulation before the release time.
let at=ctx.currentTime+.15;engine.scheduleNote('mod',{note:60,program:24,duration:.55},at);const node=nodes.at(-1);engine.dispatch('mod',{type:'pitchCents',channel:0,cents:50},at+.1);close(node.frequency.events.at(-1)[2],at+.1);engine.stopGroup('mod');engine.dispose();scheduler.dispose();
assert.equal(stringModulation({...defaultStringModulation,gainSource:'off'},0,0).gain,1);assert.equal(stringModulation(defaultStringModulation,0,0).gain,.65);
const h=new DataView(waveHeader(48000,48000));assert.equal(h.getUint16(20,true),3);assert.equal(h.getUint16(22,true),2);assert.equal(h.getUint32(24,true),48000);assert.equal(h.getUint32(44,true),48000);assert.equal(h.getUint32(52,true),384000);
console.log(JSON.stringify({status:'PASS',fixture:process.argv[2]?'user-project':'synthetic',scheduled:starts.length,misses:sched.misses,minLeadMs:sched.minLeadMs,maxGapMs:scheduler.status().maxGapMs,periodErrorMs,sharedTimer:true,futureRelease:true,wavHeader:true}));
