export async function startGame(api, project, {sleep=ms=>new Promise(r=>setTimeout(r,ms)), attempts=150,prepareCharacter=null}={}) {
  const step=globalThis.gbStep??((_,fn)=>fn());
  const opened=await step("project.open",()=>api.execute('project.open',{text:project}));
  if(!opened?.loaded) throw Error('Projeto não confirmado pelo SpatialSeed');
  const object=await step('scene.object.get medico',()=>api.query('scene.object.get',{id:'medico'}));
  if(!object) throw Error('Médico ausente no estado canônico');
  let prepared=false;
  for(let i=0;i<attempts;i++){
    const d=await api.query('performance.locality.diagnostics');
    if(i%10===0)globalThis.gbDiag?.('projeção',JSON.stringify(d.sceneProjection));
    if(d.sceneProjection.queued===0 && !d.sceneProjection.scheduled){
      if(prepareCharacter&&!prepared){
        await prepareCharacter(api);prepared=true;i=-1;continue;
      }
      const s=await step('game.start',()=>api.execute('game.start',{characterId:'medico',controls:{movementReference:'camera'},camera:{distance:5,height:2.8}}));
      const status=await api.query('game.status');
      if(status.state!=='running'||status.characterId!=='medico') throw Error('Sessão espacial não iniciada');
      return s;
    }
    await sleep(100);
  }
  throw Error('Projeção espacial não concluída');
}
