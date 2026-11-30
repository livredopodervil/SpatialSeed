import {numericReason191,respawnLimit191,checkFall191,copyPhysics191} from "./physics-safety-s191.mjs";
import {scaledExit190,motion190,exteriorConfig190,LAND_SECONDS,firstPerson190} from "./avatar-policy-s190.mjs";
import {movement187,follow187,yawInFrame187,angleToward187,rotateZ187} from "./character-convergence-s187.mjs?v=188";
import {stepDomain189} from "./domain-physics-s189.mjs?v=190";
import {scaleDuration175,scaleSample175} from "./scale-curve-s175.mjs?gb180r2=1";
import {localPose174,pointIn174,grownBody174,stepLocal174} from "./local-scale-s174.mjs";
import {cameraPose162,scaleAround162,rebaseCamera162,followCamera162,scaledCameraConfig162} from "./camera-continuity-s162.mjs";
import {createJump,advanceJump,cancelJump,jumpStatus} from "./scale-jump-s157.mjs";
import {
  SimulationClock
} from "../../runtime-layers/src/index.js?build=20260810-0054f";
import {
  aroundPivot,
  multiplyMatrices,
  translationMatrix
} from "../../math-affine/src/index.js?build=20260810-0054f";
import {
  characterWorldBounds,
  createCharacterPhysicsState,
  normalizeCharacterGameConfig,
  stepCharacterPhysics
} from "./CharacterPhysics.js?build=20260818-0054my";
import {
  characterBodyHorizontalSupport,
  characterBodyWorldObb
} from "./CharacterBodyFrame.js?build=20260818-0054my";
import {
  castCollisionSegment,
  normalizeCollisionWorld,
  queryCharacterBodyOverlaps,
  queryCharacterOverlaps
} from "./CollisionWorld.js?build=20260819-0054nb";
import {
  applyKinematicSupportMotion,
  mergeKinematicCollisionWorld
} from "./KinematicCollisionWorld.js?build=20260818-0054my";

export const GAME_RUNTIME_VERSION = "game-runtime-v9-sensors-triggers";

// v9 preserves the kinematic-platform capability introduced by v8.
// Keep the historical capability marker for architecture/audit compatibility.
const GAME_RUNTIME_COMPATIBILITY_MARKERS = Object.freeze([
  "game-runtime-v8-kinematic-platforms"
]);
void GAME_RUNTIME_COMPATIBILITY_MARKERS;

const DEFAULT_CONTROLS = Object.freeze({
  movementReference: "camera",
  surfacePitch: true,
  surfaceHeight: true,
  surfaceRoll: false
});

const CHARACTER_SURFACE_PITCH_RESPONSE = 6;
const CHARACTER_SURFACE_AIRBORNE_RESPONSE = 3;
const CHARACTER_SURFACE_HEIGHT_RESPONSE = 12;
const CHARACTER_SURFACE_MAXIMUM_PITCH = 35 * Math.PI / 180;
const CHARACTER_SURFACE_MAXIMUM_PITCH_RATE = 2.2;

const DEFAULT_CAMERA = Object.freeze({
  distance: 6,
  height: 2.2,
  targetHeightRatio: 0.35,
  lag: 10,
  pitch: -0.12,
  minimumPitch: -0.75,
  maximumPitch: 0.55,
  lookSensitivity: 0.004,
  invertYaw: false,
  collisionEnabled: true,
  collisionProbeRadius: 0.18,
  collisionMinimumDistance: 0.35,
  collisionCharacterPadding: 0.08,
  minimumBaseClearance: 0.25
});

export class GameRuntime {
  #listeners = new Set();
  #unsubscribeFrame = () => {};
  #frameDemandToken = null;
  #targets = null;
  #physics = null;
  #domain183 = null;
  #bodyScale190 = 1;
  #safety191 = null;
  #fall191 = 0;
  #checkpoint191 = null;
  haltScale191(reason){
    if(this.scaleJump157?.local174&&this.scaleJump157.phase==="escala")cancelJump(this.scaleJump157,this.#physics,c=>{this.cameraConfig=c;},String(reason));
    this.#safety191={reason:String(reason),position:[...this.#physics.position],velocity:[...this.#physics.velocity]};
    this.#jumpQueued=false;this.#input=initialInput();
    console.warn('Proteção S1.91:',this.#safety191);return this.status();
  }
  #land190 = 0;
  #cameraUpAngle187 = 0;
  #cameraTarget190 = null;
  #projection190 = null;
  #cameraElapsed188 = 0;
  #domainShell184 = null;
  #domainShellRecords184 = Object.freeze([]);
  setDomainShell184(provider){this.#domainShell184=provider;this.#refreshDomainShell184();}
  #refreshDomainShell184(){
    const records=this.#domainShell184?.()??null;
    if(records===this.#domainShellRecords184)return;
    this.#domainShellRecords184=records;
    this.#colliders=normalizeCollisionWorld([...this.#colliders.filter(c=>!String(c.id).startsWith("domain184|")),...(records??[])]);
  }
  get domainAvatar183(){return this.#domain183?.controller??null;}
  // Campaign placement: no destructive edits to the current scenario. Check
  // the actual native collision geometry, and require a supporting floor.
  domainPlacement186(bounds,foot,scale){
    this.#refreshKinematicCollisionFrame();this.#refreshDomainShell184();
    const solids=this.#colliders.filter(c=>!String(c.id).startsWith("domain184|"));
    if(queryCharacterOverlaps(bounds,solids,0).length)return false;
    for(const x of [bounds.min[0]+.08*scale,bounds.max[0]-.08*scale])for(const z of [bounds.min[2]+.08*scale,bounds.max[2]-.08*scale]){
      const hit=castCollisionSegment([x,foot+.08*scale,z],[x,foot-.12*scale,z],solids);
      if(!hit||Math.abs(hit.point[1]-foot)>.035*scale||hit.normal[1]<.7)return false;
    }return true;
  }
  domainContacts186(controller,position,half){
    const pose=controller.pose(),s=pose.roomScale,center=pose.center.map((v,i)=>v+(position[i]-controller.position[i])*s);
    const h=half.map(v=>Math.max(v*s*.5,v*s-1e-6*s));
    const b={min:center.map((v,i)=>v-h[i]),max:center.map((v,i)=>v+h[i])};
    return queryCharacterOverlaps(b,this.#colliders.filter(c=>!String(c.id).startsWith("domain184|")&&c.broadBounds.min.every((v,i)=>v<b.max[i]&&c.broadBounds.max[i]>b.min[i])),0).length>0;
  }

  #baseColliders = Object.freeze([]);
  #colliders = Object.freeze([]);
  #scaleExtra161 = Object.freeze([]);
  #scaleOwners172 = new Set();
  #baseSensors = Object.freeze([]);
  #sensors = Object.freeze([]);
  #activeSensorIds = new Set();
  #lastTriggerEvent = null;
  #collisionModeForObject = () => "solid";
  #kinematicRevision = null;
  #kinematicOwnerIds = Object.freeze([]);
  #initialCamera = null;
  #cameraPosition = null;
  #cameraFreePosition = null;
  #cameraPose162 = null;
  #freeCamera168 = false;
  #cameraYaw = 0;
  #cameraPitch = DEFAULT_CAMERA.pitch;
  #visualSurfacePitch = 0;
  #visualSurfaceOffsetY = 0;
  #visualFootPivot = null;
  #visualSupport = null;
  #input = initialInput();
  #jumpQueued = false;
  #collisionDebugEnabled = false;
  #disposed = false;
  #lastPublishedTick = -1;

  constructor({
    surface,
    cameraController,
    clock = new SimulationClock(),
    config = {},
    camera = {},
    controls = {},
    events = null,
    characterAnimation = null,
    collisionModeForObject = null
  } = {}) {
    validateSurface(surface);
    if (!cameraController?.snapshot || !cameraController?.execute) {
      throw new TypeError("GameRuntime requires a camera controller.");
    }
    if (!clock?.advance || !clock?.reset) {
      throw new TypeError("GameRuntime requires a simulation clock.");
    }
    this.surface = surface;
    this.cameraController = cameraController;
    this.clock = clock;
    this.events = events;
    this.characterAnimation = characterAnimation;
    if (collisionModeForObject !== null && typeof collisionModeForObject !== "function") {
      throw new TypeError("collisionModeForObject must be a function.");
    }
    this.#collisionModeForObject = collisionModeForObject ?? (() => "solid");
    this.config = normalizeCharacterGameConfig(config);
    this.cameraConfig = normalizeCameraConfig(camera);
    this.controlConfig = normalizeControlConfig(controls);
    this.state = "idle";
    this.characterId = null;
    this.statistics = initialStatistics();
    this.#unsubscribeFrame = surface.subscribeFrame(frame => this.advance(frame));
  }

  start({ characterId, config = {}, camera = {}, controls = {} } = {}) {
    this.clearScaleJump157();
    this.streamingGuard147=null;this.streamingSafe147=null;this.#safety191=null;this.#fall191=0;this.#checkpoint191=null;
    this.#assertActive();
    const id = String(characterId ?? "").trim();
    if (!id) throw new TypeError("Game mode requires a character object.");
    if (this.state === "running") this.stop("replaced");
    this.config = normalizeCharacterGameConfig({ ...this.config, ...config });
    this.cameraConfig = normalizeCameraConfig({ ...this.cameraConfig, ...camera });
    this.controlConfig = normalizeControlConfig({ ...this.controlConfig, ...controls });

    const world = this.surface.readGameCollisionWorld(id);
    if (!world?.character?.bounds) {
      throw new Error(`Character has no renderable bounds: ${id}.`);
    }
    const targets = this.surface.captureAnimationTargets([id], {
      targetMode: "selection",
      overlayId: `game-character:${id}`
    });
    if (!targets?.units?.length) {
      this.surface.restoreAnimationTargets(targets, {
        overlayId: `game-character:${id}`
      });
      throw new Error("Character selection has no renderable geometry.");
    }

    try {
      const pivot = targets.units[0].pivot;
      this.#targets = targets;
      const collisionSets = this.#partitionCollisionWorld(world.colliders);
      this.#baseColliders = collisionSets.solids;
      this.#baseSensors = collisionSets.sensors;
      this.#colliders = this.#baseColliders;
      this.#sensors = this.#baseSensors;
      this.#activeSensorIds.clear();
      this.#lastTriggerEvent = null;
      this.#kinematicRevision = null;
      this.#kinematicOwnerIds = Object.freeze([]);
      this.#physics = createCharacterPhysicsState({
        pivot,
        bounds: world.character.bounds,
        bodyFrame: world.character.bodyFrame ?? null,
        config: this.config
      });
      this.#visualSurfacePitch = 0;
      this.#visualSurfaceOffsetY = 0;
      this.#visualFootPivot = characterVisualFootPivot(pivot, world.character.bounds);
      this.#visualSupport = null;
      this.characterId = id;
      this.#initialCamera = this.cameraController.snapshot();
      this.#projection190=this.surface.getCameraProjection?.()??null;
      this.#cameraTarget190=null;
      const target = characterCameraTarget(this.#physics, this.cameraConfig);
      this.#cameraYaw = yawFromCamera(this.#initialCamera.position, target);
      this.#cameraPitch = this.cameraConfig.pitch;
      const initialDesired = desiredCameraPosition(
        target,
        this.#cameraYaw,
        this.#cameraPitch,
        this.cameraConfig,
        this.#physics
      );
      this.#cameraFreePosition = [...initialDesired];
      this.#cameraPosition = this.cameraConfig.collisionEnabled
        ? cameraCollisionPosition(
            target,
            initialDesired,
            this.#colliders,
            this.cameraConfig,
            this.#physics
          )
        : [...initialDesired];
      this.#input = initialInput();
      this.#jumpQueued = false;
      this.clock.reset();
      this.state = "running";
      this.characterAnimation?.activate?.(id);
      this.statistics.starts += 1;
      this.statistics.lastStopReason = null;
      this.surface.setRuntimePresentationMode("game");
      this.#frameDemandToken = this.surface.acquireFrameDemand(
        `game-runtime:${id}`
      );
      this.#applyFrame();
      this.#notify("started");
      this.#emitEvent("game.start", { objectId: id });
      return this.status();
    } catch (error) {
      this.#releaseFrameDemand();
      if (this.#targets) {
        this.surface.restoreAnimationTargets(this.#targets, {
          overlayId: this.#targets.overlayId
        });
      }
      this.surface.setRuntimePresentationMode("authoring");
      this.#resetSession();
      throw error;
    }
  }

  stop(reason = "stopped", { restoreCamera = true } = {}) {
    this.clearScaleJump157();
    const projection183=this.#projection190??this.#domain183?.projection;if(this.characterId){this.surface.setCharacterVisualScale187?.(this.characterId,1);this.surface.setCharacterFirstPerson190?.(this.characterId,false);}this.#domain183=null;
    if(this.#cameraUpAngle187!==0){this.surface.orientGameCamera187?.([0,1,0]);this.#cameraUpAngle187=0;}
    if(projection183)this.surface.setCameraProjection?.(projection183);
    if (this.state === "idle") return this.status();
    const targets = this.#targets;
    const initialCamera = this.#initialCamera;
    const stoppedCharacterId = this.characterId;
    this.#releaseFrameDemand();
    try {
      if (targets) this.surface.restoreAnimationTargets(targets, {
        overlayId: targets.overlayId
      });
    } finally {
      this.surface.setGameCollisionDebug?.(null);
      this.surface.setRuntimePresentationMode("authoring");
      if (restoreCamera && initialCamera) {
        this.cameraController.execute("viewer.camera.restore", {
          camera: initialCamera
        });
      }
      this.characterAnimation?.deactivate?.(stoppedCharacterId);
      this.statistics.stops += 1;
      this.statistics.lastStopReason = String(reason);
      this.#resetSession();
      this.#notify("stopped");
      this.#emitEvent("game.stop", { objectId: stoppedCharacterId, reason: String(reason) });
    }
    return this.status();
  }

  #clearDomainVisual187(){
    if(this.characterId) this.surface.setCharacterVisualScale187?.(this.characterId,this.#bodyScale190);
  }
  enterDomain183(controller){
    if(this.#safety191||this.state!=="running"||!this.#physics||this.#freeCamera168||this.#domain183||!["inativo","transferido","cancelado"].includes(this.scaleJumpStatus157().phase))throw Error("Use a câmera do personagem e aguarde o fim da transição");
    if(controller.id!==this.characterId)throw Error("Identidade do personagem divergente");
    const p=this.#physics,b=characterWorldBounds(p),pivot=this.#targets.units[0].pivot;
    const original=characterWorldBounds({...p,position:[...pivot],yaw:p.baseYaw,halfExtents:p.halfExtents.map(x=>x/this.#bodyScale190),centerOffset:p.centerOffset.map(x=>x/this.#bodyScale190)}),baseCenter=original.min.map((x,i)=>(x+original.max[i])/2);
    const entryPose=controller.pose(); // validate target before taking ownership
    if(typeof this.surface.setCharacterVisualScale187!=="function")throw Error("Renderer S187 não disponível");
    const view187=this.cameraController.snapshot();
    controller.yaw=Number(p.yaw??0);
    controller.nativeBody189={baseYaw:p.baseYaw??0,halfExtents:p.halfExtents.map(v=>v/p.halfExtents[1])};
    this.#domain183={controller,baseCenter,camera:this.cameraController.snapshot(),projection:this.surface.getCameraProjection?.(),yaw:this.#cameraYaw,pitch:this.#cameraPitch,follow187:{angle:this.#cameraUpAngle187,position:[...view187.position],target:[...view187.target]}};
    // Keep the existing orbital heading in the CURRENT camera frame.
    this.#cameraYaw=yawInFrame187(view187.position,view187.target,this.#cameraUpAngle187);
    this.#cameraElapsed188=0;
    this.#cameraPose162=null;this.streamingSafe147=null;
    try{this.#applyFrame();}catch(e){this.#clearDomainVisual187();this.#domain183=null;this.surface.orientGameCamera187?.([0,1,0]);this.#cameraUpAngle187=0;try{this.#applyFrame();}catch{}throw e;}return this.status();
  }
  leaveDomain183(){
    const d=this.#domain183;if(!d)return this.status();this.#clearDomainVisual187();this.#domain183=null;
    this.#cameraYaw=d.yaw;this.#cameraPitch=d.pitch;this.#jumpQueued=false;this.streamingSafe147=null;
    this.#visualSupport=null;this.#visualSurfacePitch=0;this.#visualSurfaceOffsetY=0;
    // Exterior physics was suspended, not duplicated. Resume from the entry state.
    if(this.#physics){this.#physics.grounded=false;this.#physics.supportColliderId=null;this.#physics.contacts=[];this.#physics.coyoteRemaining=0;}
    this.cameraController.execute("viewer.camera.restore",{camera:d.camera});
    this.#cameraUpAngle187=0;this.surface.orientGameCamera187?.([0,1,0]);
    if(d.projection)this.surface.setCameraProjection?.(d.projection);
    this.#applyFrame();return this.status();
  }
  // Natural exit: scale body state, not the canonical exterior document.
  exitDomain185(){
    const d=this.#domain183;if(!d||!this.#physics)throw Error("Sem personagem regional");
    const pose=d.controller.pose();if(pose.resizing)throw Error("Aguarde o fim da alteração de tamanho");
    const p=this.#physics,old={position:p.position,halfExtents:p.halfExtents,centerOffset:p.centerOffset,yaw:p.yaw,facingYaw:p.facingYaw};
    const factor=this.#bodyScale190*pose.scale;
    if(!(factor>=1e-5&&factor<=1e5))throw Error("Tamanho fora da faixa de precisão exterior deste marco");
    // Keep the exterior document/reference frame unchanged. Transport the body,
    // then validate the upright shape in the destination before committing.
    const trial=scaledExit190({...p,yaw:pose.yaw,facingYaw:pose.yaw},pose.center,pose.scale,characterWorldBounds);
    Object.assign(p,{position:trial.position,halfExtents:trial.halfExtents,centerOffset:trial.centerOffset,yaw:trial.yaw,facingYaw:trial.facingYaw});
    try{this.#refreshKinematicCollisionFrame();this.#refreshDomainShell184();const hits=queryCharacterBodyOverlaps(characterBodyWorldObb(p),this.#colliders,0);if(hits.length)throw Error("Saída obstruída: "+hits[0].id);}
    catch(e){Object.assign(p,old);throw e;}
    p.velocity=[...pose.velocity];p.grounded=false;p.supportColliderId=null;p.contacts=[];p.coyoteRemaining=0;
    this.#bodyScale190=factor;this.#checkpoint191=null;this.#fall191=0;this.#clearDomainVisual187();this.#domain183=null;this.#jumpQueued=false;this.streamingSafe147=null;this.#visualSupport=null;this.#visualSurfacePitch=0;this.#visualSurfaceOffsetY=0;
    const view=this.cameraController.snapshot();this.#cameraPosition=[...view.position];this.#cameraFreePosition=[...view.position];this.#cameraYaw=yawInFrame187(view.position,view.target,this.#cameraUpAngle187);this.#cameraPose162=null;this.#cameraTarget190=[...view.target];
    this.#applyFrame();return this.status();
  }
  #applyDomain183(){
    const d=this.#domain183,p=d.controller.pose(),c=d.baseCenter;
    const rotation=multiplyMatrices(rotationZMatrix(p.angle),rotationYMatrix(p.yaw-(this.#physics.baseYaw??0)));
    const f190=p.scale*this.#bodyScale190,scale=[f190,0,0,0,0,f190,0,0,0,0,f190,0,0,0,0,1];
    const matrix=multiplyMatrices(translationMatrix(p.center),multiplyMatrices(multiplyMatrices(rotation,scale),translationMatrix(c.map(v=>-v))));
    const applied=this.surface.applyAnimationFrame(this.#targets,Object.freeze(this.#targets.units.map(unit=>Object.freeze({unitId:unit.unitId,matrix:Object.freeze(matrix),color:null}))),{overlayId:this.#targets.overlayId});
    // The proxy is already transformed by the animation overlay. Only the
    // omitted uniform physical factor is restored on the skeletal pose root.
    this.surface.setCharacterVisualScale187(this.characterId,p.scale*this.#bodyScale190);
    if(!this.#freeCamera168){
      const first=firstPerson190(this.cameraConfig.distance),factor=p.scale*this.#bodyScale190;
      const focus=p.center.map((v,i)=>v+(first?.72:0)*p.up[i]*Math.max(...p.half));
      d.follow187=follow187(d.follow187,focus,this.#cameraYaw,this.#cameraPitch,first?Math.max(.00000001,.04*factor):this.cameraConfig.distance*factor,p.angle,Math.min(4,this.cameraConfig.lag),this.#cameraElapsed188);
      this.surface.setCharacterFirstPerson190?.(this.characterId,first);
      this.#cameraElapsed188=0;
      this.#cameraUpAngle187=d.follow187.angle;
      this.cameraController.execute("viewer.camera.look-at",{position:d.follow187.position,target:d.follow187.target});
      this.surface.orientGameCamera187?.(d.follow187.up);
    }
    const near=Math.max(1e-9,Math.min(p.roomScale*.04,Math.max(...p.half)*(firstPerson190(this.cameraConfig.distance)?.005:.04))),far=Math.max(near*100,200*p.roomScale,100*this.cameraConfig.distance,d.projection?.far??0);
    const old=this.surface.getCameraProjection?.();if(!this.#freeCamera168&&old&&(Math.abs(old.near-near)>near*1e-6||Math.abs(old.far-far)>far*1e-6))this.surface.setCameraProjection?.({near,far});
    return Boolean(applied?.changed);
  }
  setInput(patch = {}) {
    this.#assertActive();
    const next = normalizeInputPatch(patch, this.#input);
    if (next.jump && !this.#input.jump) this.#jumpQueued = true;
    this.#input = next;
    this.#cameraYaw += next.lookYawDelta;
    this.#cameraPitch = clamp(
      this.#cameraPitch + next.lookPitchDelta,
      this.cameraConfig.minimumPitch,
      this.cameraConfig.maximumPitch
    );
    this.#input.lookYawDelta = 0;
    this.#input.lookPitchDelta = 0;
    return this.status();
  }

  configure({ character = {}, camera = {}, controls = {} } = {}) {
    const previousConfig = this.config;
    this.config = normalizeCharacterGameConfig({ ...this.config, ...character });
    this.cameraConfig = normalizeCameraConfig({ ...this.cameraConfig, ...camera });
    this.controlConfig = normalizeControlConfig({ ...this.controlConfig, ...controls });
    if (this.#physics &&
        this.config.colliderHorizontalScale !==
          previousConfig.colliderHorizontalScale) {
      const ratio = this.config.colliderHorizontalScale /
        previousConfig.colliderHorizontalScale;
      this.#physics.halfExtents[0] *= ratio;
      this.#physics.halfExtents[2] *= ratio;
    }
    if (Object.hasOwn(camera, "pitch")) {
      this.#cameraPitch = this.cameraConfig.pitch;
    }
    this.#notify("configured");
    return this.status();
  }

  setCollisionDebug({ enabled = true } = {}) {
    this.#collisionDebugEnabled = Boolean(enabled);
    if (this.#collisionDebugEnabled && this.state === "running") {
      this.#publishCollisionDebug();
    } else {
      this.surface.setGameCollisionDebug?.(null);
    }
    this.#notify("collision-debug");
    return this.status();
  }

  respawn() {
    const checkpoint191=this.#safety191&&this.#checkpoint191&&this.#colliders.some(c=>c.id===this.#checkpoint191.support)?this.#checkpoint191:null;
    this.#safety191=null;this.#fall191=0;this.#checkpoint191=null;
    if(this.#domain183){this.#domain183.controller.portal();this.#domain183.controller.nativeState189=null;this.#applyFrame();return this.status();}
    this.clearScaleJump157();
    this.streamingSafe147=null;
    if (!this.#physics) return this.status();
    this.#physics.position = [...(checkpoint191?.position??this.#physics.spawnPosition)];
    this.#physics.velocity = [0, 0, 0];
    this.#physics.grounded = false;
    this.#physics.supportColliderId = null;
    this.#physics.contacts = [];
    this.#physics.coyoteRemaining = 0;
    this.#physics.respawns += 1;
    this.#applyFrame();
    this.#emitEvent("character.respawn", { objectId: this.characterId });
    this.#notify("respawned");
    return this.status();
  }

  armScaleJump157({target,targetId,groundY,visualFactory,marker=target,ratio=.1,destinationOffset=[0,0,0]}) {
    if(this.#domain183)throw Error("Saia da caixa para usar saltos dirigidos do exterior");
    if(this.state!=='running'||!this.#physics?.grounded)throw Error('Personagem não está no chão');
    if(this.scaleJump157&&!['cancelado','transferido'].includes(this.scaleJump157.phase))throw Error('Salto já ativo');
    this.scaleJump157=null;this.streamingSafe147=null;
    const loaded=this.characterAnimation?.status?.(this.characterId);
    if(!loaded?.loaded)throw Error('Aguarde o humanoide GLB');
    const j=createJump({physics:this.#physics,target,groundY,marker,ratio,destinationOffset,camera:this.cameraConfig,visual:visualFactory(this.characterId,this.#physics.position)});
    j.targetId=targetId;this.scaleJump157=j;this.#jumpQueued=true;
    return jumpStatus(j);
  }
  requestScaleTransfer158(targetId,destination){
    const j=this.scaleJump157;if(!j||!['impulso','subida','descida','aterrissagem','pronto'].includes(j.phase)||j.targetId!==targetId||!Array.isArray(destination)||destination.length!==3||!destination.every(Number.isFinite))throw Error('Transferência não autorizada');
    j.transfer158=[...destination];return jumpStatus(j);
  }
  cancelScaleTransfer158(){
    const j=this.scaleJump157;if(j&&this.#physics&&!['transferido','cancelado'].includes(j.phase)){
      if(j.local174){cancelJump(j,this.#physics,c=>{this.cameraConfig=c;},"Mudança de tamanho cancelada");this.#jumpQueued=false;}
      else cancelJump(j,this.#physics,c=>{this.cameraConfig=c;},'Transferência cancelada',{recover:['descida','aterrissagem','pronto'].includes(j.phase)});this.streamingSafe147=null;
    }return jumpStatus(j);
  }
  resetInput172() {
    if (this.state !== "running") return this.status();
    this.#input = initialInput();
    // Never cancel an already armed scale jump.
    if (["inativo","transferido","cancelado"].includes(this.scaleJumpStatus157().phase)) this.#jumpQueued = false;
    return this.status();
  }
  setFreeCamera168(enabled) {
    if(this.state!=="running")throw Error("Jogo não iniciado");
    const next=Boolean(enabled);
    if(next===this.#freeCamera168)return;
    if(!["inativo","transferido","cancelado"].includes(this.scaleJumpStatus157().phase))throw Error("Aguarde o fim do salto");
    const view=this.cameraController.snapshot();
    if(!Array.isArray(view.position)||!Array.isArray(view.target))throw Error("Pose da câmera indisponível");
    this.resetInput172();
    this.#cameraPose162=null;
    if(!next){
      this.#cameraPosition=[...view.position];this.#cameraFreePosition=[...view.position];this.#cameraTarget190=[...view.target];
      if(this.#domain183){const d=this.#domain183;this.#cameraYaw=yawInFrame187(view.position,view.target,d.controller.pose().angle);d.follow187={angle:this.#cameraUpAngle187,position:[...view.position],target:[...view.target]};}
      else this.#cameraYaw=yawFromCamera(view.position,view.target);
    }
    this.#freeCamera168=next;
    if(next)this.surface.setCharacterFirstPerson190?.(this.characterId,false);
  }
  armScaleWindow160(options,rebase){
    if(this.#safety191)throw Error("Física protegida: reposicione o personagem antes de mudar escala");
    if(this.#freeCamera168)throw Error("Selecione Câmera: Personagem antes do salto de escala");
    // Seed from the last native camera frame; subsequent ascent frames refresh it.
    this.#cameraPose162=null;
    if(typeof rebase!=='function')throw Error('Transferência local inválida');
    this.armScaleJump157(options);this.scaleJump157.rebase160=rebase;this.scaleJump157.transfer158=[0,0,0];this.scaleJump157.lockSteer173=Boolean(options.lockSteer173);
    return jumpStatus(this.scaleJump157);
  }
  armLocalScale174({direction,frame,targetId,visualFactory,acceleration175}, rebase) {
    if(this.#safety191)throw Error("Física protegida: reposicione o personagem antes de mudar escala");
    if(this.#domain183)throw Error("Use a escala local da caixa");
    if(this.#freeCamera168||this.state!=="running"||!this.#physics)throw Error("Use a câmera do personagem para mudar de tamanho");
    if(!["inativo","transferido","cancelado"].includes(this.scaleJumpStatus157().phase))throw Error("Mudança de escala em curso");
    if(!["in","out"].includes(direction)||Math.abs(frame?.scale-(direction==="in"?.1:10))>1e-8||typeof rebase!=="function")throw Error("Referencial local inválido");
    pointIn174(frame,this.#physics.position);
    const p=this.#physics,b=characterWorldBounds(p),height=b.max[1]-b.min[1];
    // Conservative expansion check in the OLD coordinates; the supporting surface
    // below the feet is not an obstruction. No horizontal relocation on failure.
    if(direction==="out"){
      const body=grownBody174(characterBodyWorldObb(p),p.position,b.min[1],frame.scale);
      const hits=queryCharacterBodyOverlaps(body,this.#colliders.filter(c=>c.broadBounds.max[1]>b.min[1]+.005),0);
      if(hits.length)throw Error("Sem espaço para crescer aqui: "+hits[0].id);
    }
    const duration175=scaleDuration175(acceleration175);
    if(typeof visualFactory!=="function")throw Error("Visual do personagem indisponível");
    const visual=visualFactory(this.characterId,[p.position[0],b.min[1],p.position[2]]);
    if(typeof visual?.setScale!=="function")throw Error("Visual de escala indisponível");
    this.#cameraPose162=null;this.streamingSafe147=null;
    const j={local174:true,direct180:true,direction,frame,targetId,ratio:frame.scale,camera:this.cameraConfig,
      rebase160:rebase,visual,duration175,phase:"escala",elapsed:0,scale:1,start:[...p.position],height};
    this.scaleJump157=j;
    return jumpStatus(j);
  }
  #advanceScale175(j,dt){
    const p=this.#physics;
    j.elapsed+=dt;
    const sample=scaleSample175(j.ratio,j.elapsed,j.duration175);
    j.scale=sample.scale;
    j.visual.setScale(j.scale);
    if(!sample.done)return;
    if(j.direction==="out"){
      const foot=characterWorldBounds(p).min[1];
      const hits=queryCharacterBodyOverlaps(grownBody174(characterBodyWorldObb(p),p.position,foot,j.ratio),this.#colliders.filter(c=>c.broadBounds.max[1]>foot+.005),0);
      if(hits.length)throw Error("Sem espaço para crescer aqui: "+hits[0].id);
    }
    // Reset the visual only when the coordinate change commits. No second avatar.
    j.visual.setScale(1);
    this.#commitLocal174(j,[...p.position]);
  }
  #commitLocal174(j,apex){
    const p=this.#physics,before191=copyPhysics191(p),oldVelocity=[...p.velocity],oldGrounded=p.grounded,oldSupport=p.supportColliderId;
    const foot=characterWorldBounds(p).min[1]+apex[1]-p.position[1];
    const next=localPose174(j.frame,apex,foot);
    const unsafe191=numericReason191(next,oldVelocity.map(v=>v/j.frame.scale));if(unsafe191)throw Error("Transferência protegida: "+unsafe191);
    const view=this.cameraController.snapshot(),map=v=>pointIn174(j.frame,v);
    // Transport the actual view before easing toward the new character rig.
    const cam=cameraPose162({eye:map(this.#cameraPosition??view.position),free:map(this.#cameraFreePosition??view.position),target:map(view.target),pivot:next});
    p.grounded=false;p.supportColliderId=null;
    try{j.rebase160({supportColliderId:oldSupport,grounded:oldGrounded});}catch(e){Object.assign(p,before191);throw e;}
    // The room root and native objects are now in new units. Avatar retains the
    // canonical body dimensions in those units, i.e. changed physical size.
    p.position=next;p.velocity=oldVelocity.map(v=>v/j.frame.scale);p.grounded=false;p.supportColliderId=null;p.contacts=[];p.coyoteRemaining=0;
    if(Array.isArray(p.spawnPosition))p.spawnPosition=localPose174(j.frame,p.spawnPosition,p.spawnPosition[1]-(apex[1]-foot));
    j.phase="transferido";j.scale=1;j.elapsed=0;j.reason=null;this.#fall191=0;this.#checkpoint191=null;
    this.#cameraPose162={...cam,pending:true,recovery:0};this.#cameraPosition=cam.eye;this.#cameraFreePosition=cam.free;this.#cameraTarget190=cam.target;
    this.streamingSafe147=null;
    // Clear old-frame contacts during refresh. Reuse the support identity only
    // after rebuilding the world, never as a kinematic carry across a rebase.
    try{this.refreshCollisionWorld();}catch(e){this.haltScale191("Colisões pós-transferência: "+String(e.message||e));throw e;}
    const support=oldGrounded&&oldSupport!=null&&this.#colliders.some(c=>String(c.id)===String(oldSupport));
    if(support){p.grounded=true;p.supportColliderId=oldSupport;}
    j.contact180={oldSupport:oldSupport??null,supportRetained:!!support,wasGrounded:oldGrounded,
      oldFoot:foot,newFoot:characterWorldBounds(p).min[1],expectedFoot:(foot-j.frame.offset[1])/j.frame.scale};
  }
  scaleJumpStatus157(){const j=this.scaleJump157;return {...jumpStatus(j),local174:!!j?.local174,direction:j?.direction??null,contact180:j?.contact180??null};}
  clearScaleJump157(){
    this.#cameraPose162=null;
    if(this.scaleJump157&&this.#physics&&this.scaleJump157.phase!=='transferido')cancelJump(this.scaleJump157,this.#physics,c=>{this.cameraConfig=c;},'Sessão reiniciada');
    this.scaleJump157=null;
  }
  setStreamingGuard147({enabled=true,loading=false}={}) {
    this.streamingGuard147 = {enabled:Boolean(enabled),loading:Boolean(loading)};
    if (!enabled) this.streamingSafe147=null;
    return this.status();
  }

  refreshCollisionWorld() {
    if (!this.characterId || this.state !== "running") return this.status();
    const world = this.surface.readGameCollisionWorld(this.characterId);
    const collisionSets = this.#partitionCollisionWorld(world.colliders);
    this.#baseColliders = collisionSets.solids;
    this.#baseSensors = collisionSets.sensors;
    this.#replaceCollisionWorld(this.#baseColliders);
    this.#sensors = this.#baseSensors;
    this.#refreshKinematicCollisionFrame({ force: true, rebuildBase: false });
    this.#refreshSensorOverlaps();
    this.statistics.worldRefreshes += 1;
    this.#notify("world-refreshed");
    return this.status();
  }

  sceneChanged(changes = []) {
    if (this.state !== "running" || !this.characterId) return false;
    const records = Array.isArray(changes) ? changes : [];
    const replaced = records.some(change => [
      "sandbox-undo",
      "sandbox-discard",
      "sandbox-rebased",
      "sandbox-state-replaced"
    ].includes(String(change?.type ?? "")));
    const characterChanged = records.some(change =>
      String(change?.objectId ?? change?.object?.id ?? "") === this.characterId
    );
    if (replaced || characterChanged) {
      this.stop(replaced ? "scene-replaced" : "character-changed");
      return true;
    }
    return false;
  }

  advance({ deltaSeconds = 0 } = {}) {
    if (this.#disposed || this.state !== "running" || !this.#physics) {
      return Object.freeze({ changed: false, continue: false });
    }
    if(this.#safety191)return Object.freeze({changed:false,continue:true});
    if(this.#domain183){try{this.#domain183.controller.pose();}catch(e){console.error("Domínio S183 indisponível",e);this.leaveDomain183();}}
    this.#refreshKinematicCollisionFrame();this.#refreshDomainShell184();
    const result = this.clock.advance(deltaSeconds, step => this.#step(step));
    this.statistics.steps += result.executed;
    this.statistics.droppedSteps += result.dropped;
    if (result.executed > 0 && !this.#safety191) {
      this.#cameraElapsed188=Math.min(.1,result.executed*this.clock.stepSeconds);
      this.#applyFrame();
      this.statistics.frames += 1;
      if (result.tick - this.#lastPublishedTick >= 6) {
        this.#lastPublishedTick = result.tick;
        this.#notify("frame");
      }
    }
    return Object.freeze({
      changed: result.executed > 0,
      continue: true,
      ...result
    });
  }

  status() {
    const physics = this.#physics;
    let domain=null;try{domain=this.#domain183?.controller.pose()??null;}catch{}
    return Object.freeze({
      apiVersion: GAME_RUNTIME_VERSION,
      state: this.state,
      characterId: this.characterId,
      animationState: physics?.animationState ?? "idle",
      position: Object.freeze([...(physics?.position ?? [0, 0, 0])]),
      velocity: Object.freeze([...(physics?.velocity ?? [0, 0, 0])]),
      yaw: Number(physics?.yaw ?? 0),
      visualYaw: Number(physics?.facingYaw ?? physics?.yaw ?? 0),
      visualPitch: Number(this.#visualSurfacePitch ?? 0),
      visualGroundOffsetY: Number(this.#visualSurfaceOffsetY ?? 0),
      grounded: Boolean(physics?.grounded),
      supportColliderId: physics?.supportColliderId ?? null,
      triggers: Object.freeze({
        sensorCount: this.#sensors.length,
        activeSensorIds: Object.freeze([...this.#activeSensorIds].sort()),
        lastEvent: this.#lastTriggerEvent
      }),
      debug: Object.freeze({
        collision: this.#collisionDebugEnabled,
        contacts: Object.freeze((physics?.contacts ?? []).map(contact =>
          Object.freeze({ ...contact })
        )),
        visualSurface: this.#visualSupport
          ? Object.freeze({
              colliderId: this.#visualSupport.colliderId,
              point: Object.freeze([...this.#visualSupport.point]),
              normal: Object.freeze([...this.#visualSupport.normal]),
              targetPitch: this.#visualSupport.targetPitch,
              targetOffsetY: this.#visualSupport.targetOffsetY
            })
          : null
      }),
      body: physics ? Object.freeze({
        baseYaw: Number(physics.baseYaw ?? 0),
        halfExtents: Object.freeze([...physics.halfExtents]),
        bounds: characterWorldBounds(physics)
      }) : null,
      colliderCount: this.#colliders.length,
      kinematics: Object.freeze({
        revision: this.#kinematicRevision,
        activeOwnerIds: this.#kinematicOwnerIds,
        activeColliderCount: this.#colliders.filter(entry =>
          this.#kinematicOwnerIds.includes(entry.ownerId)
        ).length
      }),
      respawns: Number(physics?.respawns ?? 0),
      input: Object.freeze({
        forward: this.#input.forward,
        strafe: this.#input.strafe,
        sprint: this.#input.sprint,
        jump: this.#input.jump
      }),
      config: this.config,
      controls: this.controlConfig,
      camera: Object.freeze({
        ...this.cameraConfig,
        yaw: this.#cameraYaw,
        pitch: this.#cameraPitch
      }),
      safety191:this.#safety191?Object.freeze({...this.#safety191}):null,
      bodyScale190:this.#bodyScale190*(domain?.scale??1), landingRemaining190:this.#land190,
      visualScale187: this.characterId ? this.surface.readCharacterVisualScale187?.(this.characterId)??null : null,
      skeletalAnimation: this.characterId
        ? this.characterAnimation?.status?.(this.characterId) ?? null
        : null,
      statistics: Object.freeze({ ...this.statistics }),
      ...(domain?{domain183:domain.domain,position:Object.freeze(domain.center),velocity:Object.freeze(domain.velocity),grounded:domain.grounded,supportColliderId:this.#domain183.controller.nativeState189?.supportColliderId??null,animationState:this.#domain183.controller.nativeState189?.animationState??(domain.grounded?"idle":"fall"),physicsKernel189:"CharacterPhysics",body:Object.freeze({halfExtents:Object.freeze(domain.half),bounds:Object.freeze({min:domain.center.map((v,i)=>v-domain.half[i]),max:domain.center.map((v,i)=>v+domain.half[i])})})}:{domain183:null})
    });
  }

  subscribe(listener) {
    if (typeof listener !== "function") {
      throw new TypeError("GameRuntime listener must be a function.");
    }
    this.#listeners.add(listener);
    listener(this.status(), Object.freeze({ type: "initial" }));
    return () => this.#listeners.delete(listener);
  }

  dispose() {
    if (this.#disposed) return false;
    if (this.state === "running") this.stop("disposed");
    this.#disposed = true;
    this.#unsubscribeFrame();
    this.#listeners.clear();
    return true;
  }

  #step({ deltaSeconds }) {
    if(this.#safety191)return;
    if(this.#domain183){
      const c=this.#domain183.controller,view=this.cameraController.snapshot();
      const yaw=yawInFrame187(view.position,view.target,c.pose().angle);
      const motion=movement187(this.controlConfig.movementReference,yaw,this.#input);
      const brake=this.#land190>0&&c.grounded&&!this.#jumpQueued;
      if(brake){motion.worldX=0;motion.worldZ=0;const up=c.basis().up,vertical=c.velocity.reduce((n,v,i)=>n+v*up[i],0);c.velocity=up.map(v=>v*vertical);}
      const p=stepDomain189(c,this.#colliders,this.config,deltaSeconds,{...this.#input,...motion},this.#jumpQueued);
      this.#observeAnimation190(motion190({grounded:p.grounded,horizontalSpeed:p.horizontalSpeed*c.readRoom().domain.rate,verticalSpeed:p.verticalSpeed,sprint:Boolean(this.#input.sprint)},p.scale*this.#bodyScale190),deltaSeconds);
      this.#jumpQueued=false;return;
    }
    const guard147=['descida','aterrissagem','pronto'].includes(this.scaleJump157?.phase)?null:this.streamingGuard147;
    if (guard147?.enabled && this.#physics.grounded) this.streamingSafe147=[...this.#physics.position];
    if (guard147?.enabled && this.streamingSafe147 && this.#physics.position[1]<this.streamingSafe147[1]-.35 && this.#physics.velocity[1]<0) {
      this.#physics.position=[...this.streamingSafe147];
      this.#physics.velocity=[0,0,0];
    }
    if (guard147?.enabled && guard147.loading) deltaSeconds *= .2;
    const wasGrounded = Boolean(this.#physics?.grounded);
    const previousAnimationState = this.#physics?.animationState ?? null;
    const jumpRequested = this.#jumpQueued;
    let {worldX,worldZ}=movement187(this.controlConfig.movementReference,this.#cameraYaw,this.#input);
    if(this.#land190>0&&this.#physics.grounded&&!this.#jumpQueued){worldX=worldZ=0;this.#physics.velocity[0]=this.#physics.velocity[2]=0;}
    let beforeMotion = [...this.#physics.position];
    const local174=this.scaleJump157?.local174&&this.scaleJump157.phase==="escala";
    // Scaling is orthogonal to locomotion. Always advance the native physics
    // and consume the same input; the physical collider changes at commit.
    const guarded191=this.#scaleExtra161.length>0&&!['descida','aterrissagem','pronto'].includes(this.scaleJump157?.phase);
    const previous191=guarded191?copyPhysics191(this.#physics):null;
    const cfg191=exteriorConfig190(this.config,this.#bodyScale190);
    if(guarded191){
      const reason=numericReason191(this.#physics.position,this.#physics.velocity);
      if(reason){this.haltScale191(reason);return;}
      if(this.#physics.grounded&&this.#physics.supportColliderId)this.#checkpoint191={position:[...this.#physics.position],support:this.#physics.supportColliderId};
    }
    try{stepCharacterPhysics(
      this.#physics,
      {worldX,worldZ,sprint:this.#input.sprint,jump:this.#jumpQueued},
      this.#colliders,guarded191?{...cfg191,respawnBelow:respawnLimit191(cfg191.respawnBelow,this.#colliders)}:cfg191,deltaSeconds
    );}catch(e){if(!guarded191)throw e;Object.assign(this.#physics,previous191);this.haltScale191('Falha do núcleo físico: '+String(e.message||e));console.error(e);return;}
    if(guarded191){const test=checkFall191({previous:previous191,physics:this.#physics,bounds:characterWorldBounds(this.#physics),colliders:this.#colliders,elapsed:this.#fall191,dt:deltaSeconds});this.#fall191=test.elapsed;
      if(test.reason){Object.assign(this.#physics,previous191);if(local174)cancelJump(this.scaleJump157,this.#physics,c=>{this.cameraConfig=c;},test.reason);this.haltScale191(test.reason);return;}
    }
    if(local174){
      const j=this.scaleJump157,oldAfter=[...this.#physics.position];
      try{this.#advanceScale175(j,deltaSeconds);}
      catch(e){if(j.phase!=="transferido"){cancelJump(j,this.#physics,c=>{this.cameraConfig=c;},String(e.message||e));}else{j.reason="Colisões: "+String(e.message||e);}console.error("Escala local S1.80",e);}
      // Motion sampling must not count a coordinate rebase as running speed.
      if(j.phase==="transferido")beforeMotion=this.#physics.position.map((v,i)=>v-(oldAfter[i]-beforeMotion[i])/j.frame.scale);
    }else if (this.scaleJump157&&!this.scaleJump157.local174) {
      const phase157=this.scaleJump157.phase;
      advanceJump(this.scaleJump157,this.#physics,deltaSeconds,c=>{this.cameraConfig=c;},this.scaleJump157.lockSteer173?{x:0,z:0}:{x:worldX,z:worldZ});
      if(phase157!=='transferido'&&this.scaleJump157.phase==='transferido'){
        this.streamingSafe147=null;this.#fall191=0;this.#checkpoint191=null;
        if(this.scaleJump157.rebase160&&this.#cameraPose162){
          this.#cameraPose162=rebaseCamera162(this.#cameraPose162,this.scaleJump157);
          this.#cameraPosition=this.#cameraPose162.eye;
          this.#cameraFreePosition=this.#cameraPose162.free;
        }
      }
      if (phase157!=='cancelado'&&this.scaleJump157.phase==='cancelado') this.streamingSafe147=null;
    }
    if(this.#safety191)return;
    if(this.#scaleExtra161.length){const reason=numericReason191(this.#physics.position,this.#physics.velocity);if(reason){this.haltScale191(reason);return;}}
    this.#observeAnimation190(motion190(characterMotionSnapshot(this.#physics,this.#input,beforeMotion,deltaSeconds),this.#bodyScale190),deltaSeconds);
    this.#jumpQueued = false;
    if (jumpRequested && this.#physics.velocity[1] > 0) {
      this.#emitEvent("character.jump", { objectId: this.characterId });
    }
    if (!wasGrounded && this.#physics.grounded) {
      this.#emitEvent("character.land", { objectId: this.characterId });
    }
    this.#refreshSensorOverlaps();
    if (previousAnimationState !== this.#physics.animationState) {
      this.#emitEvent("character.state", {
        objectId: this.characterId,
        state: this.#physics.animationState,
        previousState: previousAnimationState
      });
    }
    if (this.events?.has?.("game.tick")) {
      this.#emitEvent("game.tick", {
        objectId: this.characterId,
        deltaSeconds,
        position: [...this.#physics.position],
        velocity: [...this.#physics.velocity]
      });
    }
  }

  #observeAnimation190(motion,dt){
    const a=this.characterAnimation,id=this.characterId;if(!a)return;
    const before=a.status?.(id),wasLand=before?.activeState==='land';
    if(wasLand&&this.#land190<=0){
      // activate resets the automatic state lock; next observation selects the actual motion.
      // Only use the public API; no private mixer or GLB mutation.
      a.activate?.(id);
    }
    a.observeMotion?.(id,motion);
    const current=a.status?.(id);
    if(!wasLand&&current?.activeState==='land'){
      this.#land190=LAND_SECONDS;
      const clip=current.clips?.find(c=>c.name===current.bindings?.land?.clip);
      if(clip?.duration>LAND_SECONDS){try{a.play?.(id,{state:'land',speed:clip.duration/LAND_SECONDS,fadeSeconds:.04,reset:true});}catch(e){console.warn('Aceleração de landing indisponível:',e);}}
    }
    a.advance?.(dt);this.#land190=Math.max(0,this.#land190-dt);
    if(!motion.grounded)this.#land190=0;
  }

  #refreshKinematicCollisionFrame({
    force = false,
    rebuildBase = true
  } = {}) {
    if (typeof this.surface.readGameKinematicCollisionFrame !== "function" ||
        !this.characterId || !this.#physics) return false;
    const startedAt = nowMilliseconds();
    const frame = this.surface.readGameKinematicCollisionFrame(
      this.characterId,
      { sinceRevision: force ? null : this.#kinematicRevision }
    );
    if (!frame || (!force && frame.changed === false)) return false;
    const ownerIds = Object.freeze([
      ...new Set((frame.activeOwnerIds ?? []).map(String).filter(Boolean))
    ].sort());
    const ownerSignature = ownerIds.join("\u0000");
    const previousSignature = this.#kinematicOwnerIds.join("\u0000");
    if (rebuildBase && ownerSignature !== previousSignature) {
      const world = this.surface.readGameCollisionWorld(this.characterId);
      const collisionSets = this.#partitionCollisionWorld(world.colliders);
      this.#baseColliders = collisionSets.solids;
      this.#baseSensors = collisionSets.sensors;
      this.statistics.worldRefreshes += 1;
    }
    const dynamicSets = this.#partitionCollisionWorld(frame.colliders ?? []);
    const next = mergeKinematicCollisionWorld(this.#baseColliders, {
      ...frame,
      colliders: dynamicSets.solids
    });
    const nextSensors = mergeKinematicCollisionWorld(this.#baseSensors, {
      ...frame,
      colliders: dynamicSets.sensors
    });
    const carried = this.#replaceCollisionWorld(next);
    this.#sensors = nextSensors;
    this.#kinematicRevision = frame.revision ?? null;
    this.#kinematicOwnerIds = ownerIds;
    this.statistics.kinematicRefreshes += 1;
    if (carried.changed) this.statistics.platformCarries += 1;
    const elapsed = nowMilliseconds() - startedAt;
    this.statistics.lastKinematicRefreshMs = elapsed;
    this.statistics.maximumKinematicRefreshMs = Math.max(
      this.statistics.maximumKinematicRefreshMs,
      elapsed
    );
    return true;
  }

  setScaleWindowColliders161(extra, {rebase=false, replaceOwners=[]}={}) {
    if(this.state!=="running"||!this.#physics)throw Error("Jogo não iniciado");
    if(!Array.isArray(extra)||extra.length>768||extra.some(c=>!String(c?.id).startsWith("scale161|")))throw Error("Colisores de escala inválidos");
    const normalized=normalizeCollisionWorld(extra);
    if(!Array.isArray(replaceOwners)||replaceOwners.some(id=>typeof id!=="string"||!/^adj-0-[\w-]+-s160$/.test(id)))throw Error("Âncoras de escala inválidas");
    const owners=new Set(replaceOwners);
    const base=this.#colliders.filter(c=>!String(c.id).startsWith("scale161|")&&!owners.has(String(c.ownerId??c.id)));
    const next=normalizeCollisionWorld([...base,...normalized]);
    this.#scaleOwners172=owners;
    this.#scaleExtra161=normalized;
    this.#colliders=next;
    // Rebase is a coordinate change, not kinematic support motion.
    if(rebase){this.#checkpoint191=null;this.#fall191=0;this.#physics.supportColliderId=null;this.#physics.contacts=[];this.#physics.coyoteRemaining=0;this.#visualSupport=null;this.#visualSurfaceOffsetY=0;this.#visualSurfacePitch=0;}
    return this.status();
  }
  #replaceCollisionWorld(nextColliders) {
    const next = normalizeCollisionWorld(this.#scaleExtra161.length ?
      [...nextColliders.filter(c=>!String(c.id).startsWith("scale161|")&&!this.#scaleOwners172.has(String(c.ownerId??c.id))),...this.#scaleExtra161] : nextColliders);
    const carried = this.#domain183?{changed:false}:applyKinematicSupportMotion(
      this.#physics,
      this.#colliders,
      next
    );
    this.#colliders = next;
    this.#domainShellRecords184=undefined;this.#refreshDomainShell184();
    return carried;
  }

  #partitionCollisionWorld(colliders) {
    const normalized = normalizeCollisionWorld((colliders ?? []).filter(c=>!this.#scaleOwners172.has(String(c.ownerId??c.id))));
    const solids = [];
    const sensors = [];
    for (const collider of normalized) {
      const mode = normalizeCollisionMode(
        this.#collisionModeForObject(collider.ownerId)
      );
      if (mode === "sensor") sensors.push(collider);
      else if (mode === "solid") solids.push(collider);
    }
    return Object.freeze({
      solids: normalizeCollisionWorld(solids),
      sensors: normalizeCollisionWorld(sensors)
    });
  }

  #refreshSensorOverlaps() {
    if (this.#domain183||!this.#physics) return false;
    const body = characterBodyWorldObb(this.#physics);
    const hits = queryCharacterBodyOverlaps(body, this.#sensors, 0);
    const byOwner = new Map();
    for (const hit of hits) {
      const sensorId = String(hit.ownerId ?? hit.id);
      const colliderIds = byOwner.get(sensorId) ?? [];
      colliderIds.push(String(hit.id));
      byOwner.set(sensorId, colliderIds);
    }
    const next = new Set(byOwner.keys());
    for (const sensorId of next) {
      if (this.#activeSensorIds.has(sensorId)) continue;
      this.statistics.triggerEnters += 1;
      this.#lastTriggerEvent = Object.freeze({
        type: "trigger.enter",
        objectId: sensorId
      });
      this.#emitEvent("trigger.enter", {
        objectId: sensorId,
        sensorId,
        characterId: this.characterId,
        colliderIds: Object.freeze([...(byOwner.get(sensorId) ?? [])])
      });
    }
    for (const sensorId of this.#activeSensorIds) {
      if (next.has(sensorId)) continue;
      this.statistics.triggerExits += 1;
      this.#lastTriggerEvent = Object.freeze({
        type: "trigger.exit",
        objectId: sensorId
      });
      this.#emitEvent("trigger.exit", {
        objectId: sensorId,
        sensorId,
        characterId: this.characterId,
        colliderIds: Object.freeze([])
      });
    }
    const changed = next.size !== this.#activeSensorIds.size ||
      [...next].some(id => !this.#activeSensorIds.has(id));
    this.#activeSensorIds = next;
    return changed;
  }

  #emitEvent(type, payload) {
    try {
      const pending = this.events?.emit?.(type, payload);
      pending?.catch?.(error => console.error("Game event failed", type, error));
    } catch (error) {
      console.error("Game event failed", type, error);
    }
  }

  #applyFrame() {
    if (!this.#physics || !this.#targets) return false;
    if(this.#domain183)return this.#applyDomain183();
    const pivot = this.#targets.units[0].pivot;
    const time = this.clock.simulationTime;
    const moving = this.#physics.animationState === "walk";
    const skeletal = this.characterAnimation?.status?.(this.characterId);
    const bob = skeletal?.loaded
      ? 0
      : this.#physics.animationState === "idle"
        ? Math.sin(time * 2.5) * 0.012
        : moving
          ? Math.abs(Math.sin(time * 10)) * 0.045
          : 0;
    this.#visualSupport = sampleVisualSupport(
      this.#physics,
      this.#colliders,
      this.config
    );
    const targetPitch = this.controlConfig.surfacePitch && this.#visualSupport
      ? this.#visualSupport.targetPitch
      : 0;
    const targetOffsetY = this.controlConfig.surfaceHeight && this.#visualSupport
      ? this.#visualSupport.targetOffsetY
      : 0;
    this.#visualSurfacePitch = nextVisualSurfacePitch(
      this.#visualSurfacePitch,
      targetPitch,
      this.#physics.grounded,
      this.clock.stepSeconds
    );
    this.#visualSurfaceOffsetY = nextVisualSurfaceOffset(
      this.#visualSurfaceOffsetY,
      targetOffsetY,
      this.#physics.grounded,
      this.clock.stepSeconds,
      characterWorldBounds(this.#physics)
    );
    const translation = this.#physics.position.map(
      (value, axis) => value - pivot[axis] +
        (axis === 1 ? bob + this.#visualSurfaceOffsetY : 0)
    );
    const yawDelta = this.#physics.yaw -
      (this.#physics.baseYaw ?? 0);
    const visualPivot = this.#visualFootPivot ?? pivot;
    const rotation = aroundPivot(
      multiplyMatrices(
        rotationYMatrix(yawDelta),
        rotationZMatrix(this.#visualSurfacePitch)
      ),
      visualPivot
    );
    const factor=this.#bodyScale190;
    const scaledRotation=factor===1?rotation:aroundPivot(multiplyMatrices(rotationYMatrix(yawDelta),[factor,0,0,0,0,factor,0,0,0,0,factor,0,0,0,0,1]),pivot);
    const matrix = multiplyMatrices(translationMatrix(translation), scaledRotation);
    const frame = this.#targets.units.map(unit => Object.freeze({
      unitId: unit.unitId,
      matrix: unit.unitId === this.#targets.units[0].unitId
        ? Object.freeze(matrix)
        : Object.freeze(translationMatrix(translation)),
      color: null
    }));
    const applied = this.surface.applyAnimationFrame(
      this.#targets,
      Object.freeze(frame),
      { overlayId: this.#targets.overlayId }
    );
    this.surface.setCharacterVisualScale187?.(this.characterId,this.#bodyScale190);
    this.surface.setCharacterFirstPerson190?.(this.characterId,!this.#freeCamera168&&firstPerson190(this.cameraConfig.distance));
    this.#updateCamera();
    this.#publishCollisionDebug();
    return Boolean(applied?.changed);
  }

  #publishCollisionDebug() {
    if (!this.#collisionDebugEnabled || !this.#physics) return false;
    return Boolean(this.surface.setGameCollisionDebug?.({
      enabled: true,
      revision: this.statistics.worldRefreshes,
      grounded: Boolean(this.#physics.grounded),
      characterBody: characterBodyWorldObb(this.#physics),
      characterBounds: characterWorldBounds(this.#physics),
      contacts: this.#physics.contacts ?? [],
      colliders: this.#colliders
    }));
  }

  // Opt-in to the resident scale window only. Ordinary jumps use the old rig.
  #updateScaleCamera162() {
    const j=this.scaleJump157;
    if(!j?.rebase160 || j.phase==='cancelado') {this.#cameraPose162=null;return false;}
    let s=this.#cameraPose162;
    if(s?.pending) {
      // The scene root, humanoid and camera are now in the same new units.
      // Publish the exact transported view once, without lag or collision snap.
      s.pending=false;this.#cameraPosition=s.eye;this.#cameraFreePosition=s.free;this.#cameraTarget190=s.target;
      this.cameraController.execute("viewer.camera.look-at",{position:s.eye,target:s.target});
      return true;
    }
    const resizing175=j.local174&&j.phase==="escala";
    const guided=resizing175||['descida','aterrissagem','pronto'].includes(j.phase);
    const recover=j.phase==='transferido' && s!==null;
    if(!guided&&!recover)return false;
    const scale=guided?j.scale:1,pivot=resizing175?[this.#physics.position[0],characterWorldBounds(this.#physics).min[1],this.#physics.position[2]]:this.#physics.position;
    const raw=guided?j.camera:this.cameraConfig,bodyScale=this.#bodyScale190;
    const base=bodyScale===1?raw:scaledCameraConfig162(raw,bodyScale);
    const nativeTarget=characterCameraTarget(this.#physics,base);
    // Compute the nominal full-size rig first (including the body's clearance),
    // then scale ALL of its length offsets about the physical pivot.
    const nominal=desiredCameraPosition(nativeTarget,this.#cameraYaw,this.#cameraPitch,base,this.#physics);
    const target=scaleAround162(nativeTarget,pivot,scale),desired=scaleAround162(nominal,pivot,scale);
    if(!s)s=cameraPose162({eye:this.#cameraPosition??desired,free:this.#cameraFreePosition??desired,target:resizing175?this.cameraController.snapshot().target:target,pivot,scale:resizing175?1:scale});
    const dt=this.clock.stepSeconds,alpha=1-Math.exp(-base.lag*dt);
    const camera=guided?scaledCameraConfig162(base,scale):base;
    s=followCamera162(s,{pivot,scale,target,desired,alpha,dt,recover,
      resolve:(look,free)=>camera.collisionEnabled?cameraCollisionPosition(look,free,this.#colliders,camera,guided?null:this.#physics):free});
    this.#cameraPosition=s.eye;this.#cameraFreePosition=s.free;this.#cameraTarget190=s.target;
    this.cameraController.execute("viewer.camera.look-at",{position:s.eye,target:s.target});
    this.#cameraPose162=s.finished?null:s;
    return true;
  }

  #updateCamera() {
    if(this.#freeCamera168)return;
    if(this.#updateScaleCamera162())return;
    const first=firstPerson190(this.cameraConfig.distance),cam190={...this.cameraConfig,distance:this.cameraConfig.distance*this.#bodyScale190,height:this.cameraConfig.height*this.#bodyScale190,minimumBaseClearance:this.cameraConfig.minimumBaseClearance*this.#bodyScale190,collisionProbeRadius:this.cameraConfig.collisionProbeRadius*this.#bodyScale190,collisionMinimumDistance:this.cameraConfig.collisionMinimumDistance*this.#bodyScale190,collisionCharacterPadding:this.cameraConfig.collisionCharacterPadding*this.#bodyScale190};
    const target = characterCameraTarget(this.#physics, first?{...cam190,targetHeightRatio:.78}:cam190);
    const desired = first?[target[0]-.04*this.#bodyScale190*Math.sin(this.#cameraYaw)*Math.cos(this.#cameraPitch),target[1]+.04*this.#bodyScale190*Math.sin(this.#cameraPitch),target[2]+.04*this.#bodyScale190*Math.cos(this.#cameraYaw)*Math.cos(this.#cameraPitch)]:desiredCameraPosition(
      target,
      this.#cameraYaw,
      this.#cameraPitch,
      cam190,
      this.#physics
    );
    const dt190=Math.max(0,this.#cameraElapsed188);this.#cameraElapsed188=0;
    const alpha = 1 - Math.exp(-this.cameraConfig.lag * dt190);
    const targetStart=this.#cameraTarget190??target;
    const look=targetStart.map((v,i)=>v+(target[i]-v)*alpha);
    this.#cameraTarget190=look;
    const deltaUp=Math.atan2(Math.sin(-this.#cameraUpAngle187),Math.cos(-this.#cameraUpAngle187));
    this.#cameraUpAngle187+=Math.sign(deltaUp)*Math.min(Math.abs(deltaUp)*alpha,Math.PI/2*dt190);
    const orbit=rotateZ187(desired.map((v,i)=>v-target[i]),this.#cameraUpAngle187).map((v,i)=>v+look[i]);
    const freeStart = this.#cameraFreePosition ?? this.#cameraPosition ?? orbit;
    const candidate = freeStart.map(
      (value, axis) => value + (orbit[axis] - value) * alpha
    );
    // The unconstrained camera has its own state. Collision resolution never
    // feeds back into the lag integrator, avoiding the wall push/snap cycle.
    this.#cameraFreePosition = candidate;
    this.#cameraPosition = !first&&cam190.collisionEnabled
      ? cameraCollisionPosition(
          look,
          candidate,
          this.#colliders,
          cam190,
          this.#physics
        )
      : candidate;
    this.cameraController.execute("viewer.camera.look-at", {
      position: this.#cameraPosition,
      target:look
    });
    if(Math.abs(Math.sin(this.#cameraUpAngle187/2))<1e-5)this.#cameraUpAngle187=0;
    if(deltaUp!==0)this.surface.orientGameCamera187?.(rotateZ187([0,1,0],this.#cameraUpAngle187));
    if(this.#projection190){const near=Math.max(1e-9,Math.min(this.#projection190.near,this.#bodyScale190*(first?.002:.04))),far=Math.max(this.#projection190.far,this.cameraConfig.distance*this.#bodyScale190*2);const old=this.surface.getCameraProjection?.();if(old&&(Math.abs(old.near-near)>near*1e-6||Math.abs(old.far-far)>far*1e-6))this.surface.setCameraProjection?.({near,far});}
    if(this.scaleJump157?.rebase160&&['impulso','subida'].includes(this.scaleJump157.phase)){
      this.#cameraPose162=cameraPose162({eye:this.#cameraPosition,free:this.#cameraFreePosition,target,pivot:this.#physics.position});
    }
  }

  #notify(type) {
    const snapshot = this.status();
    const event = Object.freeze({ type: String(type) });
    for (const listener of this.#listeners) {
      try { listener(snapshot, event); }
      catch (error) { console.error("GameRuntime subscriber failed", error); }
    }
  }

  #releaseFrameDemand() {
    if (this.#frameDemandToken !== null) {
      this.surface.releaseFrameDemand(this.#frameDemandToken);
      this.#frameDemandToken = null;
    }
  }

  #resetSession() {
    this.#domain183=null;this.#bodyScale190=1;this.#land190=0;this.#cameraTarget190=null;this.#projection190=null;this.#cameraUpAngle187=0;this.#cameraElapsed188=0;
    this.#domainShellRecords184=undefined;
    this.#freeCamera168=false;
    this.#cameraPose162=null;
    this.#scaleExtra161 = Object.freeze([]);
    this.#scaleOwners172.clear();
    this.state = "idle";
    this.characterId = null;
    this.#targets = null;
    this.#physics = null;
    this.#baseColliders = Object.freeze([]);
    this.#colliders = Object.freeze([]);
    this.#baseSensors = Object.freeze([]);
    this.#sensors = Object.freeze([]);
    this.#activeSensorIds.clear();
    this.#lastTriggerEvent = null;
    this.#kinematicRevision = null;
    this.#kinematicOwnerIds = Object.freeze([]);
    this.#initialCamera = null;
    this.#cameraPosition = null;
    this.#cameraFreePosition = null;
    this.#visualSurfacePitch = 0;
    this.#visualSurfaceOffsetY = 0;
    this.#visualFootPivot = null;
    this.#visualSupport = null;
    this.#input = initialInput();
    this.#jumpQueued = false;
    this.#lastPublishedTick = -1;
    this.clock.reset();
  }

  #assertActive() {
    if (this.#disposed) throw new Error("GameRuntime has been disposed.");
  }
}

function validateSurface(surface) {
  const required = [
    "subscribeFrame",
    "acquireFrameDemand",
    "releaseFrameDemand",
    "readGameCollisionWorld",
    "captureAnimationTargets",
    "applyAnimationFrame",
    "restoreAnimationTargets",
    "setRuntimePresentationMode"
  ];
  const missing = required.filter(name => typeof surface?.[name] !== "function");
  if (missing.length) {
    throw new TypeError(`GameRuntime surface is missing: ${missing.join(", ")}.`);
  }
}

function normalizeControlConfig(source = {}) {
  const value = source && typeof source === "object" ? source : {};
  const movementReference = String(
    value.movementReference ?? DEFAULT_CONTROLS.movementReference
  ).trim().toLowerCase();
  if (!["world", "camera"].includes(movementReference)) {
    throw new RangeError("controls.movementReference must be world or camera.");
  }
  return Object.freeze({
    movementReference,
    surfacePitch: value.surfacePitch === undefined
      ? DEFAULT_CONTROLS.surfacePitch
      : Boolean(value.surfacePitch),
    surfaceHeight: value.surfaceHeight === undefined
      ? DEFAULT_CONTROLS.surfaceHeight
      : Boolean(value.surfaceHeight),
    surfaceRoll: value.surfaceRoll === undefined
      ? DEFAULT_CONTROLS.surfaceRoll
      : Boolean(value.surfaceRoll)
  });
}

function normalizeCameraConfig(source = {}) {
  const value = source && typeof source === "object" ? source : {};
  const minimumPitch = finite(value.minimumPitch ?? DEFAULT_CAMERA.minimumPitch, "camera.minimumPitch");
  const maximumPitch = finite(value.maximumPitch ?? DEFAULT_CAMERA.maximumPitch, "camera.maximumPitch");
  if (!(maximumPitch > minimumPitch)) {
    throw new RangeError("camera.maximumPitch must exceed camera.minimumPitch.");
  }
  return Object.freeze({
    distance: positive(value.distance ?? DEFAULT_CAMERA.distance, "camera.distance"),
    height: finite(value.height ?? DEFAULT_CAMERA.height, "camera.height"),
    targetHeightRatio: ranged(
      value.targetHeightRatio ?? DEFAULT_CAMERA.targetHeightRatio,
      -1,
      1,
      "camera.targetHeightRatio"
    ),
    lag: positive(value.lag ?? DEFAULT_CAMERA.lag, "camera.lag"),
    pitch: ranged(
      value.pitch ?? DEFAULT_CAMERA.pitch,
      minimumPitch,
      maximumPitch,
      "camera.pitch"
    ),
    minimumPitch,
    maximumPitch,
    lookSensitivity: positive(
      value.lookSensitivity ?? DEFAULT_CAMERA.lookSensitivity,
      "camera.lookSensitivity"
    ),
    invertYaw: Boolean(value.invertYaw ?? DEFAULT_CAMERA.invertYaw),
    collisionEnabled: value.collisionEnabled === undefined
      ? DEFAULT_CAMERA.collisionEnabled
      : Boolean(value.collisionEnabled),
    collisionProbeRadius: nonNegative(
      value.collisionProbeRadius ?? DEFAULT_CAMERA.collisionProbeRadius,
      "camera.collisionProbeRadius"
    ),
    collisionMinimumDistance: nonNegative(
      value.collisionMinimumDistance ?? DEFAULT_CAMERA.collisionMinimumDistance,
      "camera.collisionMinimumDistance"
    ),
    collisionCharacterPadding: nonNegative(
      value.collisionCharacterPadding ?? DEFAULT_CAMERA.collisionCharacterPadding,
      "camera.collisionCharacterPadding"
    ),
    minimumBaseClearance: nonNegative(
      value.minimumBaseClearance ?? DEFAULT_CAMERA.minimumBaseClearance,
      "camera.minimumBaseClearance"
    )
  });
}


function desiredCameraPosition(target, yaw, pitch, camera, physics = null) {
  const bodySupport = physics
    ? characterBodyHorizontalSupport(
        physics,
        -Math.sin(yaw),
        Math.cos(yaw)
      )
    : 0;
  // `distance` is clearance from the physical body, not from its center.
  // Scaling the authoring body therefore moves the nominal camera rig too.
  const orbitDistance = camera.distance + bodySupport;
  const horizontal = orbitDistance * Math.cos(pitch);
  const desired = [
    target[0] - Math.sin(yaw) * horizontal,
    target[1] + camera.height + Math.sin(pitch) * orbitDistance,
    target[2] + Math.cos(yaw) * horizontal
  ];
  if (physics) {
    const body = characterWorldBounds(physics);
    desired[1] = Math.max(
      desired[1],
      body.min[1] + camera.minimumBaseClearance
    );
  }
  return desired;
}

function cameraCollisionPosition(target, desired, colliders, camera, physics = null) {
  const delta = desired.map((value, axis) => value - target[axis]);
  const requestedDistance = Math.hypot(...delta);
  if (requestedDistance <= 1e-9) return [...desired];
  const hit = castCollisionSegment(target, desired, colliders);
  const wallDistance = hit
    ? Math.max(0, hit.distance - camera.collisionProbeRadius)
    : requestedDistance;
  const characterClearance = physics
    ? cameraCharacterClearance(
        physics,
        target,
        delta,
        camera.collisionCharacterPadding + camera.collisionProbeRadius
      )
    : 0;
  const preferredMinimum = Math.max(
    camera.collisionMinimumDistance,
    characterClearance
  );
  // If a wall leaves enough room, never enter the physical character volume.
  // If there is genuinely no gap, the wall remains authoritative rather than
  // pushing the camera through it. Enlarging the proxy enlarges this clearance.
  const safeDistance = wallDistance >= preferredMinimum
    ? Math.max(preferredMinimum, Math.min(requestedDistance, wallDistance))
    : wallDistance;
  const scale = Math.min(1, safeDistance / requestedDistance);
  return target.map((value, axis) => value + delta[axis] * scale);
}

function cameraCharacterClearance(physics, _target, delta, padding = 0) {
  const length = Math.hypot(...delta);
  const horizontalLength = Math.hypot(delta[0], delta[2]);
  if (length <= 1e-9 || horizontalLength <= 1e-9) return 0;
  const support = characterBodyHorizontalSupport(
    physics,
    delta[0],
    delta[2]
  );
  const horizontalFraction = horizontalLength / length;
  const bodyExitDistance = support / Math.max(horizontalFraction, 1e-6);
  return Math.max(
    0,
    bodyExitDistance + Math.max(0, Number(padding) || 0)
  );
}

function normalizeInputPatch(patch, previous) {
  const source = patch && typeof patch === "object" ? patch : {};
  return {
    forward: ranged(source.forward ?? previous.forward, -1, 1, "input.forward"),
    strafe: ranged(source.strafe ?? previous.strafe, -1, 1, "input.strafe"),
    sprint: source.sprint === undefined ? previous.sprint : Boolean(source.sprint),
    jump: source.jump === undefined ? previous.jump : Boolean(source.jump),
    lookYawDelta: finite(source.lookYawDelta ?? 0, "input.lookYawDelta"),
    lookPitchDelta: finite(source.lookPitchDelta ?? 0, "input.lookPitchDelta")
  };
}

function initialInput() {
  return {
    forward: 0,
    strafe: 0,
    sprint: false,
    jump: false,
    lookYawDelta: 0,
    lookPitchDelta: 0
  };
}

function characterCameraTarget(physics, camera) {
  const body = characterWorldBounds(physics);
  const center = body.min.map(
    (value, axis) => (value + body.max[axis]) * 0.5
  );
  return [
    center[0],
    center[1] + (body.max[1] - body.min[1]) * 0.5 * camera.targetHeightRatio,
    center[2]
  ];
}

function yawFromCamera(position, target) {
  const x = target[0] - position[0];
  const z = target[2] - position[2];
  return Math.hypot(x, z) <= 1e-9 ? 0 : Math.atan2(x, -z);
}


function characterVisualFootPivot(pivot, bounds) {
  const minimumY = Number(bounds?.min?.[1]);
  return Number.isFinite(minimumY)
    ? [pivot[0], minimumY, pivot[2]]
    : [...pivot];
}

function sampleVisualSupport(physics, colliders, config) {
  if (!physics?.grounded) return null;
  const bounds = characterWorldBounds(physics);
  const centerX = (bounds.min[0] + bounds.max[0]) * 0.5;
  const centerZ = (bounds.min[2] + bounds.max[2]) * 0.5;
  const footY = bounds.min[1];
  const bodyHeight = Math.max(0.05, bounds.max[1] - bounds.min[1]);
  const rise = Math.max(config.stepHeight, config.groundProbe, 0.05) +
    config.collisionSkin * 2;
  const drop = Math.max(
    config.groundSnapDistance,
    config.stepHeight,
    config.groundProbe,
    bodyHeight * 0.75
  );
  const hit = castCollisionSegment(
    [centerX, footY + rise, centerZ],
    [centerX, footY - drop, centerZ],
    colliders
  );
  if (!hit || !Array.isArray(hit.normal)) return null;
  const normal = normalizedVector3(hit.normal);
  if (!normal) return null;
  const minimumNormalY = Math.cos(config.maximumSlopeDegrees * Math.PI / 180);
  if (normal[1] < minimumNormalY) return null;
  const yaw = Number(physics.facingYaw ?? physics.yaw ?? 0);
  const forwardX = Math.cos(yaw);
  const forwardZ = -Math.sin(yaw);
  const dot = forwardX * normal[0] + forwardZ * normal[2];
  const tangentX = forwardX - normal[0] * dot;
  const tangentY = -normal[1] * dot;
  const tangentZ = forwardZ - normal[2] * dot;
  const horizontal = Math.hypot(tangentX, tangentZ);
  const targetPitch = horizontal <= 1e-9
    ? 0
    : clamp(
        Math.atan2(tangentY, horizontal),
        -CHARACTER_SURFACE_MAXIMUM_PITCH,
        CHARACTER_SURFACE_MAXIMUM_PITCH
      );
  const maximumOffset = bodyHeight * 0.75;
  const targetOffsetY = clamp(
    hit.point[1] + config.collisionSkin - footY,
    -maximumOffset,
    maximumOffset
  );
  return Object.freeze({
    colliderId: hit.colliderId ?? null,
    point: Object.freeze([...hit.point]),
    normal: Object.freeze(normal),
    targetPitch,
    targetOffsetY
  });
}

function nextVisualSurfacePitch(current, target, grounded, deltaSeconds) {
  const safeCurrent = Number.isFinite(current) ? current : 0;
  const safeTarget = Number.isFinite(target) ? target : 0;
  const dt = clamp(Number(deltaSeconds) || 0, 0, 0.25);
  if (dt <= 0) return safeCurrent;
  const response = grounded
    ? CHARACTER_SURFACE_PITCH_RESPONSE
    : CHARACTER_SURFACE_AIRBORNE_RESPONSE;
  const alpha = 1 - Math.exp(-response * dt);
  const maximumStep = CHARACTER_SURFACE_MAXIMUM_PITCH_RATE * dt;
  return safeCurrent + clamp(
    (safeTarget - safeCurrent) * alpha,
    -maximumStep,
    maximumStep
  );
}

function nextVisualSurfaceOffset(current, target, grounded, deltaSeconds, bounds) {
  const safeCurrent = Number.isFinite(current) ? current : 0;
  const safeTarget = Number.isFinite(target) ? target : 0;
  const dt = clamp(Number(deltaSeconds) || 0, 0, 0.25);
  if (dt <= 0) return safeCurrent;
  const response = grounded ? CHARACTER_SURFACE_HEIGHT_RESPONSE : CHARACTER_SURFACE_AIRBORNE_RESPONSE;
  const alpha = 1 - Math.exp(-response * dt);
  const bodyHeight = Math.max(0.05, Number(bounds?.max?.[1]) - Number(bounds?.min?.[1]));
  const maximumStep = Math.max(0.25, bodyHeight * 4) * dt;
  return safeCurrent + clamp(
    (safeTarget - safeCurrent) * alpha,
    -maximumStep,
    maximumStep
  );
}

function normalizedVector3(source) {
  const x = Number(source?.[0]) || 0;
  const y = Number(source?.[1]) || 0;
  const z = Number(source?.[2]) || 0;
  const length = Math.hypot(x, y, z);
  return length > 1e-9 ? [x / length, y / length, z / length] : null;
}

function rotationYMatrix(angle) {
  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  return [
    cosine, 0, -sine, 0,
    0, 1, 0, 0,
    sine, 0, cosine, 0,
    0, 0, 0, 1
  ];
}

function rotationZMatrix(angle) {
  const cosine = Math.cos(angle);
  const sine = Math.sin(angle);
  return [
    cosine, sine, 0, 0,
    -sine, cosine, 0, 0,
    0, 0, 1, 0,
    0, 0, 0, 1
  ];
}

function characterMotionSnapshot(physics, input, before, dt) {
  return Object.freeze({
    grounded: Boolean(physics?.grounded),
    horizontalSpeed: Math.hypot(
      physics.position[0] - before[0],
      physics.position[2] - before[2]
    ) / Math.max(dt, 1e-9),
    verticalSpeed: Number(physics?.velocity?.[1]) || 0,
    sprint: Boolean(input?.sprint)
  });
}

function initialStatistics() {
  return {
    starts: 0,
    stops: 0,
    frames: 0,
    steps: 0,
    droppedSteps: 0,
    worldRefreshes: 0,
    kinematicRefreshes: 0,
    platformCarries: 0,
    triggerEnters: 0,
    triggerExits: 0,
    lastKinematicRefreshMs: 0,
    maximumKinematicRefreshMs: 0,
    lastStopReason: null
  };
}

function normalizeCollisionMode(value) {
  const mode = String(value ?? "solid").trim().toLowerCase();
  return mode === "sensor" || mode === "none" ? mode : "solid";
}

function nowMilliseconds() {
  return globalThis.performance?.now?.() ?? Date.now();
}

function finite(value, label) {
  const number = Number(value);
  if (!Number.isFinite(number)) throw new TypeError(`${label} must be finite.`);
  return number;
}

function positive(value, label) {
  const number = finite(value, label);
  if (!(number > 0)) throw new RangeError(`${label} must be positive.`);
  return number;
}

function nonNegative(value, label) {
  const number = finite(value, label);
  if (number < 0) throw new RangeError(`${label} must be non-negative.`);
  return number;
}

function ranged(value, minimum, maximum, label) {
  const number = finite(value, label);
  if (number < minimum || number > maximum) {
    throw new RangeError(`${label} must be between ${minimum} and ${maximum}.`);
  }
  return number;
}

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}
