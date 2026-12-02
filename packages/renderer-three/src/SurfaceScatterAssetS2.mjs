// Read the existing GLB visual, without taking ownership of its resources.
export function extractStaticAssetPartsS2(proxy,poseRoot,id='GLB') {
    proxy.updateMatrixWorld(true);poseRoot.updateMatrixWorld(true);
    if (!Number.isFinite(proxy.matrixWorld.determinant()) || proxy.matrixWorld.determinant()===0) throw Error('Referencial GLB singular: '+id);
    const invProxy=proxy.matrixWorld.clone().invert(), invAsset=poseRoot.matrixWorld.clone().invert();
    const parts=[];
    poseRoot.traverseVisible(mesh=>{
      if(!mesh.isMesh)return;
      if(mesh.isSkinnedMesh||mesh.isInstancedMesh||mesh.geometry?.morphAttributes?.position?.length)throw Error('Scatter S2: apenas GLB com malhas estáticas, sem skin/morph/instâncias internas.');
      if(!mesh.geometry?.getAttribute('position'))return;
      const matrix=invAsset.clone().multiply(mesh.matrixWorld),targetMatrix=invProxy.clone().multiply(mesh.matrixWorld);
      parts.push({geometry:mesh.geometry,material:mesh.material,matrix,targetMatrix});
      if(parts.length>128)throw Error('GLB com mais de 128 partes.');
    });
    if(!parts.length)throw Error('GLB sem malhas estáticas elegíveis: '+id);
    const rounded=m=>m.elements.map(x=>Math.round(x*1e7)/1e7);
    const key=JSON.stringify(parts.map(p=>[p.geometry.uuid,p.geometry.getAttribute('position').version,p.geometry.index?.version,Array.isArray(p.material)?p.material.map(m=>[m.uuid,m.version]):[p.material?.uuid,p.material?.version],rounded(p.matrix),rounded(p.targetMatrix)]));
    return {worldMatrix:poseRoot.matrixWorld.clone(),parts,key};
}
