// Use the existing, isolated SES worker; do not execute source in the UI thread.
import {createBrowserProgramWorker} from '../../packages/script-runtime/src/createBrowserProgramWorker.js';
import {ProgramRunController} from '../../packages/script-runtime/src/ProgramRunController.js';
export function runPolicy(request) {
  return new Promise((resolve,reject)=>{
    const controller=new ProgramRunController({workerFactory:()=>createBrowserProgramWorker(),timeoutMs:5000});
    let settled=false;
    const finish=(error,plan)=>{
      if(settled)return; settled=true; controller.dispose();
      if(error)reject(error);else resolve(plan);
    };
    controller.subscribe((s,event)=>{
      if(event.type==='completed'){
        try{finish(null,controller.takePlan());}catch(e){finish(e);}
      }else if(['failed','timed-out','cancelled'].includes(s.state))finish(Error(s.lastError||s.state));
    });
    try{controller.start(request);}catch(e){finish(e);}
  });
}
