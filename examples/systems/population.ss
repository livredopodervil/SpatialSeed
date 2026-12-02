program
const get=k=>["get",k];
const delta=["mul",["mul",get("r"),get("n")],["sub",1,["div",get("n"),get("K")]]];
system.define({version:"spatialseed.system/1",id:"population",timeUnit:"step",
 entities:[{id:"population",state:{n:10,r:0.05,K:100}}],
 derived:[{entity:"population",field:"fraction",expr:["div",get("n"),get("K")]}],
 operators:[{id:"growth",entity:"population",set:{n:["add",get("n"),delta]}}],
 events:[{id:"population.reset",entity:"population",rules:[{set:{n:10}}]}]});
