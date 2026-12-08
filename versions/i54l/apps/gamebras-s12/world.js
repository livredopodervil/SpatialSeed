class World {
 constructor(model){this.model=model;this.room=model.start;this.inventory=new Set();}
 move(id){if(!this.model.rooms[this.room].links.includes(id))throw Error('Ambiente não adjacente');this.room=id;}
 take(id){if(!this.model.resources[id]||this.model.resources[id].room!==this.room)throw Error('Recurso indisponível aqui');this.inventory.add(id);}
 can(action){return !action.item||this.inventory.has(action.item);}
}
if(typeof module!=='undefined')module.exports={World};
