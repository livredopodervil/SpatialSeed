// The capture branch is silent: the authoritative master already reaches destination.
// Keep worklet work bounded; transfer batches instead of posting every render quantum.
class OutputRecorderProcessor extends AudioWorkletProcessor {
 constructor(options){super();this.channels=2;this.batch=4096;this.limit=options.processorOptions.maxFrames;this.frames=0;this.used=0;this.data=new Float32Array(this.batch*this.channels);this.active=false;this.port.onmessage=e=>{if(e.data==='start'&&!this.active&&this.frames===0){this.active=true;this.port.postMessage({type:'started',frame:currentFrame});}else if(e.data==='stop'&&this.active)this.finish('user');};}
 flush(){if(!this.used)return;const data=this.used===this.batch?this.data:this.data.slice(0,this.used*this.channels);this.port.postMessage({type:'pcm',data},[data.buffer]);this.data=new Float32Array(this.batch*this.channels);this.used=0;}
 finish(reason){this.active=false;this.flush();this.port.postMessage({type:'stopped',frames:this.frames,reason});}
 process(inputs,outputs){for(const c of outputs[0]??[])c.fill(0);if(!this.active)return true;const input=inputs[0]??[],n=outputs[0]?.[0]?.length??128;for(let i=0;i<n&&this.frames<this.limit;i++){this.data[this.used*2]=input[0]?.[i]??0;this.data[this.used*2+1]=input[1]?.[i]??input[0]?.[i]??0;this.used++;this.frames++;if(this.used===this.batch)this.flush();}if(this.frames>=this.limit)this.finish('limit');return true;}
}
registerProcessor('spatialseed-output-recorder',OutputRecorderProcessor);
