program
system.define({version:"spatialseed.system/1",id:"queue",timeUnit:"minute",
 entities:[{id:"queue",state:{waiting:0,served:0}},{id:"worker",kind:"character",state:{available:true}}],
 relations:[{from:"worker",to:"queue",type:"serves"}],
 operators:[{id:"service",entity:"queue",when:["and",["get","worker.available"],["gt",["get","waiting"],0]],set:{waiting:["sub",["get","waiting"],1],served:["add",["get","served"],1]}}],
 events:[{id:"queue.arrive",entity:"queue",rules:[{set:{waiting:["add",["get","waiting"],1]}}]},{id:"worker.pause",entity:"worker",rules:[{set:{available:false}}]},{id:"worker.resume",entity:"worker",rules:[{set:{available:true}}]}]});
