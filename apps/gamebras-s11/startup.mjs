export async function startGame(api, project, {sleep=ms=>new Promise(r=>setTimeout(r,ms)), attempts=150}={}) {
  const opened=await api.execute('project.open',{text:project});
  if(!opened?.loaded) throw Error('Projeto não confirmado pelo SpatialSeed');
  const object=await api.query('scene.object.get',{id:'medico'});
  if(!object) throw Error('Médico ausente no estado canônico');
  for(let i=0;i<attempts;i++){
    const d=await api.query('performance.locality.diagnostics');
    if(d.sceneProjection.queued===0 && !d.sceneProjection.scheduled){
      const s=await api.execute('game.start',{characterId:'medico',controls:{movementReference:'camera'},camera:{distance:5,height:2.8}});
      const status=await api.query('game.status');
      if(status.state!=='running'||status.characterId!=='medico') throw Error('Sessão espacial não iniciada');
      return s;
    }
    await sleep(100);
  }
  throw Error('Projeção espacial não concluída');
}
