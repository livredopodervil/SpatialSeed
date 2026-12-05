import {movableJ32,mergeFurnitureWorldJ32,furnitureMoveAllowedJ32,furniturePushRatioJ32,furnitureBoundsJ33,furnitureMatrixJ33,furnitureTorqueJ33,furnitureAnchorJ33,furniturePointJ33,furniturePropertiesJ33} from "./demo-furniture-j32.mjs";
import {poseSolidsJ29,playerSolidsJ29} from "./demo-collision-j29.mjs";
import {nominalTargetJ27,sweptCapsuleJ27} from "./demo-combat-j27.mjs";
import {CROUCH_RATIO,postureJ22,seatPoseJ22} from "./demo-posture-j22.mjs";
import {numericReason191,respawnLimit191,checkFall191,copyPhysics191} from "./physics-safety-s191.mjs";
import {scaledExit190,motion190,exteriorConfig190,LAND_SECONDS,firstPerson190} from "./avatar-policy-s190.mjs";
import {movement187,followBodyJ13c,yawInFrame187,angleToward187,rotateZ187} from "./character-convergence-s187.mjs?v=191-j13c";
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
  composeCollisionWorldJ30,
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
  #inputLockedJ21 = false;
  #stageRolesR8b2=null;
  #dragJ32=null;
  #furnitureJ32=new Map();
  #demoLocalScaleJ21 = false;
  #demoScaleJ23 = null;
  #demoScaleBaseJ27 = null;
  #crouchJ22 = false;
  #seatJ22 = null;
  #attackJ22 = 0;
  #enemyJ27 = null;
  #enemyBaseJ29 = null;
  #enemySolidsJ29 = Object.freeze([]);
  #enemyMergedJ29 = null;
  #punchJ27 = null;
  #pickupJ24 = null;
  #looseBookJ25 = null;
  #pickupMessageJ24 = null;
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
  #directPosition = null;
  #directEdges = {jump:false,sprint:false};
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

  startDirect({characterId, position}={}) {
    this.#assertActive();const id=String(characterId??'').trim();
    if(!id||!Array.isArray(position)||position.length!==3||!position.every(Number.isFinite))throw Error('Entidade/posição direta inválida');
    if(this.state==='running')this.stop('replaced');
    this.characterId=id;this.#initialCamera=this.cameraController.snapshot();this.#directPosition=[...position];this.#inputLockedJ21=false;this.#input=initialInput();this.#directEdges={jump:false,sprint:false};
    this.state='running';this.statistics.starts+=1;this.statistics.lastStopReason=null;
    try{this.surface.setRuntimePresentationMode('game');this.#notify('started');this.#emitEvent('game.start',{objectId:id});return this.status();}
    catch(e){this.stop('direct-start-failed');throw e;}
  }

  setDirectPosition(position){
    if(!this.#directPosition||!Array.isArray(position)||position.length!==3||!position.every(Number.isFinite))throw Error('Pose direta inválida');
    this.#directPosition=[...position];
  }

  takeDirectInput(){
    if(!this.#directPosition)throw Error('Modo direto não está ativo');
    const out={forward:this.#input.forward,strafe:this.#input.strafe,jump:this.#input.jump,sprint:this.#input.sprint,jumpPressed:this.#directEdges.jump,sprintPressed:this.#directEdges.sprint};
    this.#directEdges={jump:false,sprint:false};return out;
  }

  stop(reason = "stopped", { restoreCamera = true } = {}) {
    if(this.#enemyJ27){const e=this.#enemyJ27;this.characterAnimation?.deactivate?.(e.id);if(e.targets)this.surface.restoreAnimationTargets(e.targets,{overlayId:e.targets.overlayId});}
    this.#dragJ32=null;for(const f of this.#furnitureJ32.values())this.surface.restoreAnimationTargets(f.targets,{overlayId:f.targets.overlayId});this.#furnitureJ32.clear();
    this.#clearPickupJ24();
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
      if(this.#crouchJ22)this.characterAnimation?.backend?.setCrouchJ22?.(stoppedCharacterId,false);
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
    const entryAuditJ13c={kind:"enter",tick:this.clock.tick,exterior:{position:[...p.position],velocity:[...p.velocity],bodyScale:this.#bodyScale190,support:p.supportColliderId},regional:{domain:entryPose.domain,center:entryPose.center,velocity:entryPose.velocity,roomScale:entryPose.roomScale,entryRelativeScale:entryPose.scale,localPosition:[...controller.position],localVelocity:[...controller.velocity],factor:controller.factor}};
    if(typeof this.surface.setCharacterVisualScale187!=="function")throw Error("Renderer S187 não disponível");
    const view187=this.cameraController.snapshot();
    controller.yaw=Number(p.yaw??0);
    controller.nativeBody189={baseYaw:p.baseYaw??0,halfExtents:p.halfExtents.map(v=>v/p.halfExtents[1])};
    this.#domain183={controller,baseCenter,camera:this.cameraController.snapshot(),projection:this.surface.getCameraProjection?.(),yaw:this.#cameraYaw,pitch:this.#cameraPitch,follow187:{angle:this.#cameraUpAngle187,position:[...view187.position],target:[...view187.target]}};
    // Keep the existing orbital heading in the CURRENT camera frame.
    this.#cameraYaw=yawInFrame187(view187.position,view187.target,this.#cameraUpAngle187);
    this.#cameraElapsed188=0;
    this.#cameraPose162=null;this.streamingSafe147=null;
    try{this.#applyFrame();}catch(e){this.#clearDomainVisual187();this.#domain183=null;this.surface.orientGameCamera187?.([0,1,0]);this.#cameraUpAngle187=0;try{this.#applyFrame();}catch{}throw e;}
    this.statistics.transferJ13c=entryAuditJ13c;return this.status();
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
    this.statistics.transferJ13c={kind:"exit",tick:this.clock.tick,regional:{domain:pose.domain,center:pose.center,velocity:pose.velocity,roomScale:pose.roomScale,entryRelativeScale:pose.scale,localPosition:[...d.controller.position],localVelocity:[...d.controller.velocity],factor:d.controller.factor},exterior:{position:[...p.position],velocity:[...p.velocity],bodyScale:factor}};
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
      const next=followBodyJ13c(d.follow187,focus,this.#cameraYaw,this.#cameraPitch,first?Math.max(.00000001,.04*factor):this.cameraConfig.distance*factor,p.angle,Math.min(4,this.cameraConfig.lag),this.#cameraElapsed188,{cast:!first&&this.cameraConfig.collisionEnabled?(from,to)=>castCollisionSegment(from,to,this.#colliders):null,padding:this.cameraConfig.collisionProbeRadius*factor});
      this.statistics.regionalCameraJ13c={domain:p.domain,requestedDistance:next.requestedDistance,resolvedDistance:next.resolvedDistance,colliderId:next.colliderId,blocked:next.blocked,target:[...next.target],desiredAngle:p.angle,actualAngle:next.angle};
      this.#cameraElapsed188=0;
      if(!next.blocked){
        d.follow187=next;
        this.#cameraUpAngle187=next.angle;
        // When compressed against a wall, hide the mesh rather than look through it.
        this.surface.setCharacterFirstPerson190?.(this.characterId,first||next.resolvedDistance<Math.max(...p.half)+this.cameraConfig.collisionProbeRadius*factor);
        this.cameraController.execute("viewer.camera.look-at",{position:next.position,target:next.target});
        this.surface.orientGameCamera187?.(next.up);
      }
    }
    const near=Math.max(1e-9,Math.min(p.roomScale*.04,Math.max(...p.half)*(firstPerson190(this.cameraConfig.distance)?.005:.04))),far=Math.max(near*100,200*p.roomScale,100*this.cameraConfig.distance,d.projection?.far??0);
    const old=this.surface.getCameraProjection?.();if(!this.#freeCamera168&&old&&(Math.abs(old.near-near)>near*1e-6||Math.abs(old.far-far)>far*1e-6))this.surface.setCameraProjection?.({near,far});
    return Boolean(applied?.changed);
  }
  setLoadingInputJ21({locked}={}) {
    if(typeof locked!=="boolean")throw Error("Informe locked booleano");
    this.#inputLockedJ21=locked;this.#input=initialInput();this.#jumpQueued=false;
    return {locked:this.#inputLockedJ21};
  }
  // A stage opts into the native behaviors by binding its own generated IDs.
  // The legacy Gamebras path keeps its original identifiers and defaults.
  configureStageRolesR8b2({floor,stairs=[],furniture=[],enemy=null}={}){
    if(this.state!=="running"||!this.#physics||this.#stageRolesR8b2)throw Error("Papéis espaciais indisponíveis");
    const solid=id=>typeof id==='string'&&id!==this.characterId&&this.#colliders.some(c=>c.ownerId===id);
    if(!solid(floor)||!Array.isArray(stairs)||stairs.length>16||!stairs.every(solid)||!Array.isArray(furniture)||furniture.length>24)throw Error("Papéis espaciais inválidos");
    const ids=new Set([floor,...stairs]);if(ids.size!==stairs.length+1)throw Error("Papéis duplicados");
    const properties=Object.create(null);
    for(const f of furniture){if(!solid(f.id)||ids.has(f.id)||!Object.hasOwn(furniturePropertiesJ33,f.profile))throw Error("Móvel inválido");ids.add(f.id);properties[f.id]=furniturePropertiesJ33[f.profile];}
    if(enemy&&(!enemy.id||ids.has(enemy.id)||enemy.id===this.characterId||!Array.isArray(enemy.route)||enemy.route.length<2||enemy.route.length>16||!enemy.route.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))))throw Error("Patrulha inválida");
    this.#stageRolesR8b2={floor,stairs:new Set(stairs),properties:Object.freeze(properties),enemy:enemy?structuredClone(enemy):null};
  }
  #demoFloorR8b2(){return this.#stageRolesR8b2?.floor??'floor-demo';}
  #demoFurnitureR8b2(){return this.#stageRolesR8b2?.properties??furniturePropertiesJ33;}
  setupDemoEnemyJ27({id,bounds,autonomous=false,seats=[]}={}){
    if(this.#enemyJ27||!this.#isDemoJ26()||this.state!=="running"||id!==(this.#stageRolesR8b2?this.#stageRolesR8b2.enemy?.id:"demo-enemy")||!bounds?.min||!bounds?.max||![...bounds.min,...bounds.max].every(Number.isFinite)||!bounds.min.every((v,i)=>v<bounds.max[i]))throw Error("Adversário inválido");
    const a=this.characterAnimation;
    if(!a?.status?.(id)?.loaded||!["Idle_No_Loop","Hit_Knockback","LayToIdle"].every(name=>a.clips(id).some(c=>c.name===name))||typeof a.backend?.combatBodyJ27!=="function"||typeof a.backend?.combatHandsJ27!=="function")throw Error("Rig do adversário incompleto");
    const previousColliders=this.#colliders;let captured=null;
    try{
    a.activate(id);a.play(id,{clip:"Idle_No_Loop",loop:true,fadeSeconds:0});
    const pivot=bounds.min.map((v,i)=>(v+bounds.max[i])/2);
    const e={id,bounds:structuredClone(bounds),hp:3,phase:"ready",remaining:0,hits:0,behavior:"idle",actionTime:2,routeIndex:0,autonomous:Boolean(autonomous),seats:structuredClone(seats),seat:null};
    if(autonomous){
      e.targets=captured=this.surface.captureAnimationTargets([id],{overlayId:"demo-enemy-j28"});
      if(!e.targets.units.length)throw Error("Projeção do Dummy ausente");
      e.pivot=[...e.targets.units[0].pivot];e.physics=createCharacterPhysicsState({pivot:e.pivot,bounds,config:this.config});
      // The authored proxy faces pi at spawn; keep rotation relative to the first pose.
      e.physics.yaw=e.physics.facingYaw=e.physics.baseYaw=Math.PI;
      e.config=normalizeCharacterGameConfig({...this.config,walkSpeed:1.1,demoStepAssistJ26:true});
      e.route=this.#stageRolesR8b2?structuredClone(this.#stageRolesR8b2.enemy.route):[[2,1.8],[2,3.7],[5.3,3.7],[2,3.7],[2,-1],[5.8,-1],[2,-1]];
    }
    this.#enemyJ27=e;this.#syncEnemyCollisionJ29();return this.status().demoEnemyJ27;
    }catch(error){if(captured)this.surface.restoreAnimationTargets(captured,{overlayId:captured.overlayId});a.deactivate?.(id);this.#enemyJ27=null;this.#enemyBaseJ29=null;this.#enemySolidsJ29=Object.freeze([]);this.#enemyMergedJ29=null;this.#colliders=previousColliders;throw error;}
  }
  #enemyClipJ28(e,name,loop=true){
    const a=this.characterAnimation;if(!a.clips(e.id).some(c=>c.name===name))return false;
    a.play(e.id,{clip:name,loop,fadeSeconds:0});return true;
  }
  #drawEnemyJ28(e){
    if(!e.targets||!e.physics)return;
    const p=e.physics,delta=p.position.map((v,i)=>v-e.pivot[i]);
    const matrix=multiplyMatrices(translationMatrix(delta),aroundPivot(rotationYMatrix(p.yaw-Math.PI),e.pivot));
    this.surface.applyAnimationFrame(e.targets,e.targets.units.map(u=>({unitId:u.unitId,matrix,color:null})),{overlayId:e.targets.overlayId});
  }
  #syncEnemyCollisionJ29(){
    const e=this.#enemyJ27;if(!e?.physics)return;
    // The editor proxy deliberately stays non-solid. Only the posed body is solid.
    if(this.#colliders!==this.#enemyMergedJ29){
      // Native kinematic merge already separates fixed and moved furniture. Do not flatten it.
      const base=this.#colliders.some(c=>c.ownerId===e.id)?normalizeCollisionWorld(this.#colliders.filter(c=>c.ownerId!==e.id)):this.#colliders;
      if(this.#enemyBaseJ29!==base){this.#enemyBaseJ29=base;this.statistics.enemyBaseChangesJ30=(this.statistics.enemyBaseChangesJ30??0)+1;}
    }
    const parts=this.characterAnimation.backend.combatBodyJ27(e.id,e.bounds.max[1]-e.bounds.min[1]);
    let records=poseSolidsJ29(e.id,parts);
    if(!records.length){
      // A missing pose must not silently remove collision. Approximate the actual state.
      const body=characterBodyWorldObb(e.physics),r=Math.min(...body.halfExtents),h=Math.max(0,body.halfExtents[1]-r),c=[...body.center];
      const down=e.phase==='defeated',axis=down?[Math.cos(e.physics.yaw),0,-Math.sin(e.physics.yaw)]:[0,1,0];
      if(down)c[1]=characterWorldBounds(e.physics).min[1]+r;
      records=poseSolidsJ29(e.id,[{a:c.map((v,i)=>v-axis[i]*h),b:c.map((v,i)=>v+axis[i]*h),radius:r}]);
    }
    const previous=this.#enemySolidsJ29;
    const same=records.length===previous.length&&records.every((c,i)=>c.id===previous[i].id&&c.collider.radius===previous[i].collider.radius&&c.collider.center.every((v,j)=>v===previous[i].collider.center[j]));
    if(same&&this.#colliders===this.#enemyMergedJ29)return;
    if(!same)this.#enemySolidsJ29=normalizeCollisionWorld(records);
    this.#enemyMergedJ29=composeCollisionWorldJ30(this.#enemyBaseJ29,this.#enemySolidsJ29);
    this.statistics.enemyPoseUpdatesJ30=(this.statistics.enemyPoseUpdatesJ30??0)+1;
    this.#colliders=this.#enemyMergedJ29;
  }
  #enemyMovementWorldJ29(e){
    const world=this.#colliders===this.#enemyMergedJ29?this.#enemyBaseJ29:normalizeCollisionWorld(this.#colliders.filter(c=>c.ownerId!==e.id));
    if(!e.physics||!this.#physics)return world;
    // Reciprocal collision: do not include Dummy's own articulated solids.
    const player=characterBodyWorldObb(this.#physics),p=e.physics.position;
    const reach=player.halfExtents.map((v,i)=>v+e.physics.halfExtents[i]+.5);
    if(!p.every((v,i)=>Math.abs(v-player.center[i])<=reach[i]))return world;
    return composeCollisionWorldJ30(world,playerSolidsJ29(player));
  }
  #stepEnemyJ27(dt){
    const e=this.#enemyJ27;if(!e)return;
    const a=this.characterAnimation;
    if(e.phase!=="ready"){
      e.remaining=Math.max(0,e.remaining-dt);if(e.remaining>1e-9)return;
      if(e.phase==="hit"){
        if(!e.hp){e.phase="defeated";e.remaining=10;
          // Hold the opening pose of LayToIdle for the entire ten-second down interval.
          this.#enemyClipJ28(e,"LayToIdle",false);a.backend?.holdPoseJ28?.(e.id,0);return;}
        e.phase="recover";const c=a.clips(e.id).find(c=>c.name==="LayToIdle");e.remaining=c.duration;this.#enemyClipJ28(e,c.name,false);return;
      }
      if(e.phase==="defeated"){e.phase="recover";e.remaining=a.clips(e.id).find(c=>c.name==="LayToIdle").duration;this.#enemyClipJ28(e,"LayToIdle",false);return;}
      if(e.phase==="recover"){if(e.hp===0){e.hp=3;this.#emitEvent("character.recover.j28",{objectId:e.id,hp:3});}e.phase="ready";e.behavior="idle";e.actionTime=2;this.#enemyClipJ28(e,"Idle_No_Loop");}return;
    }
    if(!e.autonomous||!e.physics)return;
    const p=e.physics;
    if(e.behavior==="seated"){
      e.actionTime-=dt;if(e.actionTime>0)return;
      const trial=e.seat.standing,world=this.#enemyMovementWorldJ29(e);
      if(queryCharacterBodyOverlaps(characterBodyWorldObb(trial),world,0).length){e.actionTime=1;return;}
      Object.assign(p,trial);e.seat=null;e.behavior="idle";e.actionTime=1;this.#enemyClipJ28(e,"Idle_No_Loop");this.#drawEnemyJ28(e);return;
    }
    if(e.behavior!=="walk"){
      e.actionTime-=dt;
      if(e.actionTime>0)return;
      e.behavior="walk";e.actionTime=0;
      if(!this.#enemyClipJ28(e,"Walk"))this.#enemyClipJ28(e,"Walk_Carry_Loop");
    }
    const world=this.#enemyMovementWorldJ29(e);
    const target=e.route[e.routeIndex],dx=target[0]-p.position[0],dz=target[1]-p.position[2],distance=Math.hypot(dx,dz);
    if(distance<.20){
      const reached=e.routeIndex;e.routeIndex=(e.routeIndex+1)%e.route.length;p.velocity=[0,0,0];e.behavior="idle";e.actionTime=1.5;
      const originalSeat=e.seats.find(x=>x.id===(this.#stageRolesR8b2?.enemy?.seat??"demo-bench")),seat=originalSeat&&furnitureAnchorJ33(originalSeat,this.#furnitureJ32.get(originalSeat.id));
      if(reached===2&&seat&&Math.hypot(p.position[0]-seat.position[0],p.position[2]-seat.position[2])<1.8&&this.#dragJ32?.id!==seat.id&&this.#seatJ22?.id!==seat.id&&a.clips(e.id).some(c=>c.name==="Sit")){
        const trial=seatPoseJ22(p,seat,characterWorldBounds),solid=world.filter(c=>String(c.ownerId??c.id)!==seat.id&&String(c.id)!==seat.id);
        if(!queryCharacterBodyOverlaps(characterBodyWorldObb(trial),solid,0).length){e.seat={id:seat.id,standing:structuredClone(p)};Object.assign(p,trial);e.behavior="seated";e.actionTime=5;this.#enemyClipJ28(e,"Sit",false);this.#drawEnemyJ28(e);return;}
      }
      if(reached%2===1&&this.#enemyClipJ28(e,reached===3?"Idle_FoldArms_Loop":"Idle_TalkingPhone_Loop")){e.behavior="gesture";e.actionTime=3;}
      else this.#enemyClipJ28(e,"Idle_No_Loop");return;
    }
    // Same native body solver as the player, independent position and velocity.
    const before=[...p.position];stepCharacterPhysics(p,{worldX:dx/distance,worldZ:dz/distance,sprint:false,jump:false},world,e.config,dt);
    e.actionTime=Math.hypot(p.position[0]-before[0],p.position[2]-before[2])<.0001?e.actionTime+dt:0;
    if(e.actionTime>1){e.routeIndex=(e.routeIndex+1)%e.route.length;e.behavior="idle";e.actionTime=1;this.#enemyClipJ28(e,"Idle_No_Loop");}
    this.#drawEnemyJ28(e);
  }
  #samplePunchJ27(){
    const p=this.#punchJ27,e=this.#enemyJ27;if(!p||!e||p.hit)return;
    // Read actual posed hand bones AFTER the visual transform of this frame.
    const hands=this.characterAnimation?.backend?.combatHandsJ27?.(this.characterId)??{};
    if(!Object.keys(hands).length)return;
    if(e.phase==="ready"&&this.#attackJ22>0){
      const radius=.075*this.#bodyScale190;const body=this.characterAnimation.backend.combatBodyJ27(e.id,e.bounds.max[1]-e.bounds.min[1]);
      for(const [key,point] of Object.entries(hands)){
        const before=p.previous[key];if(!before||Math.hypot(...point.map((v,i)=>v-before[i]))<1e-5*this.#bodyScale190)continue;
        if(!body.some(part=>sweptCapsuleJ27(before,point,part.a,part.b,radius+part.radius)))continue;
        if(e.seat){const trial=e.seat.standing;if(queryCharacterBodyOverlaps(characterBodyWorldObb(trial),this.#enemyMovementWorldJ29(e),0).length)continue;Object.assign(e.physics,trial);e.seat=null;this.#drawEnemyJ28(e);}
        if(e.physics)e.physics.velocity=[0,0,0];p.hit=true;e.hp=Math.max(0,e.hp-1);e.hits++;e.phase="hit";
        const a=this.characterAnimation,clip=a.clips(e.id).find(c=>c.name==="Hit_Knockback");e.remaining=Math.max(.15,clip.duration);a.play(e.id,{clip:clip.name,loop:false,fadeSeconds:0});
        this.#emitEvent("character.hit.j27",{objectId:e.id,hp:e.hp,hand:key});break;
      }
    }
    p.previous=hands;
    if(this.#attackJ22<=0)this.#punchJ27=null;
  }
  #toggleDragJ32(anchors){
    if(this.#dragJ32){this.#dragJ32=null;return {dragging:null};}
    const p=this.#physics;if(!this.#isDemoJ26()||!p.grounded||this.#seatJ22||this.#crouchJ22||this.#bodyScale190!==1||this.#demoScaleJ23?.phase==='escala'||this.#pickupJ24||this.#attackJ22>0)throw Error('Arrastar: fique em pé, no chão, em tamanho 1× e com as mãos livres');
    const near=anchors.filter(x=>movableJ32(x.id,this.#demoFurnitureR8b2())&&furniturePushRatioJ32(x.id,1,this.#demoFurnitureR8b2())>0&&this.#enemyJ27?.seat?.id!==x.id).map(x=>{const f=this.#furnitureJ32.get(x.id),position=furnitureAnchorJ33(x,f).position;return {...x,position,d:Math.hypot(p.position[0]-position[0],p.position[2]-position[2])};}).filter(x=>x.d<=1.15+Math.max(x.size[0],x.size[2])/2).sort((a,b)=>a.d-b.d)[0];
    if(!near)throw Error('Aproxime-se de uma cadeira ou banco livre');
    const handHeight=characterWorldBounds(p).min[1]+.8;const target=[near.position[0],Math.min(handHeight,near.position[1]+near.size[1]/2),near.position[2]];if(castCollisionSegment([p.position[0],handHeight,p.position[2]],target,normalizeCollisionWorld(this.#colliders.filter(c=>c.ownerId!==near.id&&c.ownerId!==this.#demoFloorR8b2()))))throw Error('Móvel inacessível');const records=this.#colliders.filter(c=>c.ownerId===near.id);if(!records.length||records.some(c=>c.collider.type!=='local-box'))throw Error('Colisor composto indisponível');
    const floor=this.#colliders.find(c=>c.ownerId===this.#demoFloorR8b2());if(!floor||Math.abs(characterWorldBounds(p).min[1]-floor.broadBounds.max[1])>.08)throw Error('Arraste apenas sobre o piso');
    let f=this.#furnitureJ32.get(near.id);if(!f){const targets=this.surface.captureAnimationTargets([near.id],{overlayId:'demo-furniture-j32:'+near.id});if(!targets.units.length){this.surface.restoreAnimationTargets(targets,{overlayId:targets.overlayId});throw Error('Móvel sem projeção');}f={id:near.id,targets,offset:[0,0,0],yaw:0,center:furnitureBoundsJ33(records).center};this.#furnitureJ32.set(near.id,f);}this.#dragJ32=f;return {dragging:f.id};
  }
  #pushFurnitureJ32(worldX,worldZ,cfg,dt){
    const p=this.#physics;if(!this.#isDemoJ26()||this.#dragJ32||!p.grounded||this.#seatJ22||this.#jumpQueued||this.#inputLockedJ21)return;
    const input=[worldX,0,worldZ],length=Math.hypot(worldX,worldZ);if(length<1e-5)return;
    const floor=this.#colliders.find(c=>c.ownerId===this.#demoFloorR8b2());if(!floor||Math.abs(characterWorldBounds(p).min[1]-floor.broadBounds.max[1])>Math.max(.002,.06*this.#bodyScale190))return;
    // Only a horizontal contact opposing the actual movement can push.
    // Never move a chair occupied by the autonomous agent.
    const attempted=new Set();for(const c of p.contacts){const axis=c.axis;if(c.kind!=='blocked'||axis===1||input[axis]*c.normal[axis]>=-1e-5)continue;
      const hit=this.#colliders.find(x=>x.id===c.colliderId),id=hit?.ownerId;
      if(!movableJ32(id,this.#demoFurnitureR8b2())||this.#enemyJ27?.seat?.id===id||attempted.has(id))continue;
      attempted.add(id);const ratio=furniturePushRatioJ32(id,this.#bodyScale190,this.#demoFurnitureR8b2());if(ratio<=0)continue;
      const records=this.#colliders.filter(x=>x.ownerId===id);if(!records.length||records.some(x=>x.collider.type!=='local-box'))continue;
      const speed=cfg.walkSpeed*(this.#input.sprint?cfg.sprintMultiplier:1),delta=[0,0,0];
      delta[axis]=Math.sign(input[axis])*Math.min(.06*this.#demoFurnitureR8b2()[id].mobility,speed*dt*ratio*Math.abs(input[axis])/Math.max(1,length));
      if(Math.abs(delta[axis])<1e-6)continue;
      const existing=this.#furnitureJ32.get(id),center=existing?existing.center.map((v,i)=>v+existing.offset[i]):furnitureBoundsJ33(records).center;
      const torque=furnitureTorqueJ33(records,center,c.point??p.position,delta,id,this.#demoFurnitureR8b2()),other=this.#worldWithoutFurnitureJ32(id),body=characterBodyWorldObb(p);
      // If rotating into an obstacle, try translation alone; no teleport or penetration.
      let yaw=torque;if(!furnitureMoveAllowedJ32(records,delta,other,body,yaw,center,this.#demoFloorR8b2())){yaw=0;if(!torque||!furnitureMoveAllowedJ32(records,delta,other,body,0,[0,0,0],this.#demoFloorR8b2()))continue;}
      let f=this.#furnitureJ32.get(id);if(!f){const targets=this.surface.captureAnimationTargets([id],{overlayId:'demo-furniture-j32:'+id});if(!targets.units.length){this.surface.restoreAnimationTargets(targets,{overlayId:targets.overlayId});return;}f={id,targets,offset:[0,0,0],yaw:0,center:[...center]};this.#furnitureJ32.set(id,f);}
      this.#moveFurnitureJ33(f,delta,yaw);
      // Keep the input velocity alive rather than accelerating from zero on every contact.
      p.velocity[axis]=delta[axis]/dt;this.statistics.furniturePushesJ32=(this.statistics.furniturePushesJ32??0)+1;return;
    }
  }
  #moveFurnitureJ33(f,delta,yaw){
    const center=f.center.map((v,i)=>v+f.offset[i]),increment=furnitureMatrixJ33(delta,yaw,center);
    // Preserve the book resting on the desk, and previously dropped books on other furniture.
    // Original book dimensions come from demo-estacao-j21.json; capture its actual canonical pivot.
    if(f.id==='demo-desk-a'&&!this.#pickupJ24&&!this.#looseBookJ25){
      const targets=this.surface.captureAnimationTargets(['demo-book'],{overlayId:'demo-book-support-j33'}),unit=targets.units.find(u=>u.unitId==='demo-book');
      if(unit){const base=[...unit.pivot];this.#looseBookJ25={id:'demo-book',base,position:[...base],halfExtents:[.13,.06,.09],targets,velocity:0,falling:false,support:f.id,dirty:true};}
      else this.surface.restoreAnimationTargets(targets,{overlayId:targets.overlayId});
    }
    const l=this.#looseBookJ25;
    if(l&&!l.falling&&(l.support===f.id||this.#colliders.some(c=>c.id===l.support&&c.ownerId===f.id))){l.position=furniturePointJ33(increment,l.position);l.dirty=true;}
    f.offset=f.offset.map((v,i)=>v+delta[i]);f.yaw=(f.yaw+yaw)%(2*Math.PI);
    const matrix=furnitureMatrixJ33(f.offset,f.yaw,f.center);
    this.surface.applyAnimationFrame(f.targets,f.targets.units.map(u=>({unitId:u.unitId,matrix,color:null})),{overlayId:f.targets.overlayId});this.#refreshKinematicCollisionFrame();
    if(yaw)this.statistics.furnitureTurnsJ33=(this.statistics.furnitureTurnsJ33??0)+1;
  }
  #worldWithoutFurnitureJ32(id){
    const owners=new Set([...this.#kinematicOwnerIds,id]);if(this.#enemyJ27)owners.add(this.#enemyJ27.id);
    const dynamic=this.#colliders.filter(c=>owners.has(c.ownerId)&&c.ownerId!==id);
    return mergeFurnitureWorldJ32(this.#baseColliders,dynamic,owners);
  }
  #stepFurnitureJ32(before){
    const f=this.#dragJ32,p=this.#physics;if(!f)return;const delta=[p.position[0]-before.position[0],0,p.position[2]-before.position[2]];
    if(!p.grounded||Math.abs(p.position[1]-before.position[1])>.06){Object.assign(p,before);p.velocity=[0,0,0];return;}
    if(Math.hypot(...delta)<1e-8)return;
    const records=this.#colliders.filter(c=>c.ownerId===f.id),other=this.#worldWithoutFurnitureJ32(f.id);
    if(!records.length||!furnitureMoveAllowedJ32(records,delta,other,characterBodyWorldObb(p),0,[0,0,0],this.#demoFloorR8b2())){Object.assign(p,before);p.velocity=[0,0,0];return;}
    this.#moveFurnitureJ33(f,delta,0);
  }
  demoActionJ22({op,anchors=[]}={}) {
    const p=this.#physics,a=this.characterAnimation,id=this.characterId;
    if(this.#inputLockedJ21||this.state!=="running"||!p||this.#domain183||this.#scaleExtra161.length||this.#freeCamera168||this.#safety191)throw Error("Ação indisponível");
    if(!a?.status?.(id)?.loaded)throw Error("Rig indisponível");
    if(op==="drag")return this.#toggleDragJ32(anchors);
    if(this.#dragJ32&&op==="attack")this.#dragJ32=null;
    if(this.#dragJ32)throw Error("Solte o móvel primeiro");
    // Largar independe da locomoção, postura e transformação de escala.
    if(op==="pickup"&&this.#pickupJ24?.phase==="held")return this.#dropBookJ25();
    if(this.#demoScaleJ23?.phase==="escala"&&op!=="pickup"&&op!=="attack")throw Error("Aguarde a mudança de tamanho");
    if(this.#attackJ22>0)throw Error("Aguarde o fim do soco");
    if(this.#pickupJ24?.phase==="reach")throw Error("Aguarde a ação de pegar");
    if(op==="pickup")return this.#startPickupJ24(anchors);
    const result=()=>({seated:this.#seatJ22?.id??null,crouched:this.#crouchJ22,attacking:this.#attackJ22>0});
    this.#refreshKinematicCollisionFrame();
    if(op==="seat"&&this.#seatJ22){
      const old=this.#seatJ22,trial={...p,...old.standing,velocity:[0,0,0],contacts:[]};
      if(queryCharacterBodyOverlaps(characterBodyWorldObb(trial),this.#colliders,0).length)throw Error("Saída do assento obstruída");
      Object.assign(p,trial);this.#seatJ22=null;this.resetInput172();a.play(id,{cancelPreview:true});this.#applyFrame();return result();
    }
    if(this.#seatJ22)throw Error("Levante-se primeiro");
    if(op==="attack"){
      if(!a.clips(id).some(c=>c.name==="Melee_Hook"))throw Error("Clipe de soco indisponível neste avatar");
      const clip=a.clips(id).find(c=>c.name==="Melee_Hook");// Preserve directional input and physical velocity.
      this.#punchJ27=this.#enemyJ27?{hit:false,previous:a.backend?.combatHandsJ27?.(id)??{}}:null;
      a.play(id,{clip:clip.name,loop:false,fadeSeconds:0});this.#attackJ22=Math.max(.1,clip.duration||.5);this.#emitEvent("character.attack",{objectId:id,clip:clip.name});return result();
    }
    if(!p.grounded)throw Error("Aguarde o apoio no chão");
    if(op==="crouch"){
      const next=!this.#crouchJ22,trial=postureJ22(p,next?CROUCH_RATIO:1/CROUCH_RATIO);
      if(!next&&queryCharacterBodyOverlaps(characterBodyWorldObb(trial),this.#colliders,0).length)throw Error("Sem espaço para levantar");
      if(typeof a.backend?.setCrouchJ22!=="function")throw Error("Rig sem suporte a agachar");
      a.backend.setCrouchJ22(id,next);Object.assign(p,{halfExtents:trial.halfExtents,centerOffset:trial.centerOffset});this.#crouchJ22=next;this.#jumpQueued=false;this.#input.sprint=false;this.#input.jump=false;this.#applyFrame();return result();
    }
    if(this.#crouchJ22)throw Error("Levante-se primeiro");
    if(op!=="seat")throw Error("Ação desconhecida");
    if(this.#bodyScale190!==1)throw Error("Volte ao tamanho 1× para sentar");
    if(!a.clips(id).some(c=>c.name==="Sit"))throw Error("Clipe Sit indisponível");
    anchors=anchors.map(x=>furnitureAnchorJ33(x,this.#furnitureJ32.get(x.id)));
    const near=anchors.filter(x=>Array.isArray(x.position)&&Array.isArray(x.size)&&x.size.every(v=>Number.isFinite(v)&&v>0)).map(x=>({a:x,d:Math.hypot(p.position[0]-x.position[0],p.position[2]-x.position[2])})).filter(x=>x.d<=1.15+Math.max(x.a.size[0],x.a.size[2])/2).sort((x,y)=>x.d-y.d)[0]?.a;
    if(!near)throw Error("Aproxime-se de uma cadeira, banco ou sofá");
    if(this.#enemyJ27?.seat?.id===near.id)throw Error("Assento ocupado pelo Dummy");
    if(Math.abs(characterWorldBounds(p).min[1]-(near.position[1]-near.size[1]/2))>.25)throw Error("Aproxime-se pelo piso do assento");
    const solid=this.#colliders.filter(c=>String(c.ownerId??c.id)!==near.id&&String(c.id)!==near.id);
    const trial=seatPoseJ22(p,near,characterWorldBounds);
    if(queryCharacterBodyOverlaps(characterBodyWorldObb(trial),solid,0).length)throw Error("Assento obstruído");
    const start=[...p.position],end=[...trial.position];
    if(castCollisionSegment(start,end,solid))throw Error("Caminho até o assento obstruído");
    const standing={position:[...p.position],halfExtents:[...p.halfExtents],centerOffset:[...p.centerOffset],yaw:p.yaw,facingYaw:p.facingYaw,grounded:p.grounded,supportColliderId:p.supportColliderId,animationState:"idle"};
    a.play(id,{clip:"Sit",loop:false,fadeSeconds:0});this.resetInput172();Object.assign(p,trial);this.#seatJ22={id:near.id,standing};this.#visualSurfaceOffsetY=0;this.#visualSurfacePitch=0;this.#applyFrame();return result();
  }
  #startPickupJ24(anchors){
    const p=this.#physics,a=this.characterAnimation,id=this.characterId,backend=a?.backend;
    if(this.#seatJ22||!p.grounded)throw Error("Aproxime-se do objeto com apoio no chão");
    const loose=this.#looseBookJ25;
    if(loose?.falling)throw Error("Aguarde o objeto cair");
    const source=anchors.find(x=>x.id==="demo-book"&&x.position?.length===3&&x.position.every(Number.isFinite));
    const book=source&&{...source,position:loose?.position??source.position};
    if(!book)throw Error("Livros indisponíveis");
    if(Math.hypot(p.position[0]-book.position[0],p.position[2]-book.position[2])>1.0*this.#bodyScale190||Math.abs(characterWorldBounds(p).min[1]-book.position[1])>1.4*this.#bodyScale190)throw Error("Aproxime-se dos livros");
    if(this.#pickupJ24)throw Error("Aguarde a ação de pegar");
    if(typeof backend?.handJ24!=="function")throw Error("Rig sem mão direita compatível");
    const hand=backend.handJ24(id);if(!hand)throw Error("Rig sem mão direita compatível");
    const clip=a.clips(id).find(x=>x.name==="Interact");if(!clip)throw Error("Clipe Interact indisponível");
    this.#pickupMessageJ24=null;this.resetInput172();p.velocity=[0,0,0];a.play(id,{clip:clip.name,loop:false,fadeSeconds:0});
    this.#pickupJ24={phase:"reach",origin:[...book.position],base:[...source.position],halfExtents:source.halfExtents?.length===3&&source.halfExtents.every(x=>Number.isFinite(x)&&x>0)?[...source.halfExtents]:[.13,.06,.09],id:book.id,elapsed:0,duration:Math.max(.35,Math.min(1.4,clip.duration*.65)),targets:null};
    return {pickup:"reach"};
  }
  #clearPickupJ24({resetLoose=true}={}){
    const j=this.#pickupJ24,l=this.#looseBookJ25;this.#pickupJ24=null;
    try{if(j)this.characterAnimation?.backend?.clearHandJ24?.(this.characterId);}
    finally{
      if(j?.targets&&j.targets!==l?.targets)this.surface.restoreAnimationTargets(j.targets,{overlayId:j.targets.overlayId});
      if(resetLoose&&l){this.surface.restoreAnimationTargets(l.targets,{overlayId:l.targets.overlayId});this.#looseBookJ25=null;}
    }
  }
  #drawBookJ25(j){
    const matrix=translationMatrix(j.position.map((x,i)=>x-j.base[i]));
    this.surface.applyAnimationFrame(j.targets,j.targets.units.map(unit=>({unitId:unit.unitId,matrix,color:null})),{overlayId:j.targets.overlayId});
  }
  #dropBookJ25(){
    const j=this.#pickupJ24;if(!j?.targets||!j.position)throw Error("Objeto ainda não está na mão");
    // Runtime-only placement: keep the overlay and continue from its actual pose.
    this.#looseBookJ25={id:j.id,base:j.base,position:[...j.position],halfExtents:j.halfExtents,targets:j.targets,velocity:0,falling:true,support:null,dirty:true};
    this.#pickupJ24=null;this.characterAnimation?.backend?.clearHandJ24?.(this.characterId);
    this.#emitEvent("character.drop",{objectId:j.id,position:[...j.position]});return {pickup:"drop"};
  }
  #stepBookJ25(dt){
    const l=this.#looseBookJ25;if(!l?.falling)return;
    const [hx,hy,hz]=l.halfExtents;
    l.velocity-=9.8*dt;
    let support=null;
    // Sweep the centre and four corners of the bottom footprint through
    // the actual collision world, retaining the earliest upward contact.
    for(const [dx,dz] of [[0,0],[-hx,-hz],[-hx,hz],[hx,-hz],[hx,hz]]){
      const from=[l.position[0]+dx,l.position[1]-hy+.0001,l.position[2]+dz];
      const to=[from[0],from[1]+l.velocity*dt,from[2]];
      const hit=castCollisionSegment(from,to,this.#colliders);
      if(hit&&hit.normal[1]>.2&&(!support||hit.point[1]>support.point[1]))support=hit;
    }
    if(support){l.position[1]=support.point[1]+hy+.0001;l.velocity=0;l.falling=false;l.support=support.colliderId;}
    else l.position[1]+=l.velocity*dt;
    l.dirty=true;
    // Recover if an object falls outside the playable floor. No infinite coordinates.
    if(l.position[1]<this.config.respawnBelow){l.position=[...l.base];l.velocity=0;l.falling=false;l.support=null;}
  }
  #updatePickupJ24(){
    const j=this.#pickupJ24;if(!j){if(this.#looseBookJ25?.dirty){this.#drawBookJ25(this.#looseBookJ25);this.#looseBookJ25.dirty=false;}return;}const a=this.characterAnimation,backend=a.backend;
    try{
      if(j.phase==="reach"){
        const u=Math.min(1,j.elapsed/j.duration),weight=u*u*(3-2*u);const hand=backend.handJ24(this.characterId,j.origin,weight);
        if(u<1)return;
        if(!hand||Math.hypot(...hand.map((x,i)=>x-j.origin[i]))>.22*this.#bodyScale190){this.#clearPickupJ24({resetLoose:false});this.#pickupMessageJ24="Fora do alcance da mão — aproxime-se do objeto";a.play(this.characterId,{cancelPreview:true});this.#emitEvent("character.pickup.failed",{objectId:j.id,reason:"Fora do alcance da mão"});return;}
        const targets=this.#looseBookJ25?.targets??this.surface.captureAnimationTargets([j.id],{overlayId:"demo-held-j24"});j.targets=targets;if(!targets.units.length)throw Error("Objeto sem projeção");this.#looseBookJ25=null;j.phase="held";backend.clearHandJ24(this.characterId);a.play(this.characterId,{cancelPreview:true});this.#emitEvent("character.pickup",{objectId:j.id});
      }
      const hand=backend.handJ24(this.characterId);if(!hand)throw Error("Mão indisponível");j.position=[...hand];this.#drawBookJ25(j);
    }catch(e){this.#clearPickupJ24({resetLoose:false});this.#pickupMessageJ24=String(e.message??e);a.play(this.characterId,{cancelPreview:true});console.warn("Pegar J24",e);}
  }
  // Non-recursive demo: change the physical body in the SAME reference frame.
  #demoScaleTrialJ23(factor) {
    const p=this.#physics;
    if(!this.#demoScaleBaseJ27){const stand=this.#crouchJ22?postureJ22(p,1/CROUCH_RATIO):p;this.#demoScaleBaseJ27={halfExtents:stand.halfExtents.map(v=>v/this.#bodyScale190),centerOffset:stand.centerOffset.map(v=>v/this.#bodyScale190)};}
    const base=this.#demoScaleBaseJ27,body=this.#crouchJ22?postureJ22(base,CROUCH_RATIO):base;
    const next={...p,halfExtents:body.halfExtents.map(v=>v*factor),centerOffset:body.centerOffset.map(v=>v*factor)};
    const b=characterWorldBounds(p),q=characterWorldBounds(next);
    next.position=p.position.map((v,i)=>v+(i===1?b.min[i]-q.min[i]:(b.min[i]+b.max[i]-q.min[i]-q.max[i])/2));return next;
  }
  resizeDemoJ21({direction,acceleration=.5}={}) {
    const p=this.#physics;
    if(this.#inputLockedJ21||this.state!=="running"||!p||this.#domain183||this.#scaleExtra161.length||this.#freeCamera168||this.#safety191)throw Error("Escala local indisponível");
    if(this.#demoScaleJ23?.phase==="escala")throw Error("Mudança de tamanho em curso");
    if(this.#seatJ22)throw Error("Levante-se primeiro: assento ancorado ao móvel");
    if(this.#stageRolesR8b2&&this.#dragJ32)throw Error("Solte o móvel primeiro");
    if(!["in","out"].includes(direction))throw Error("Direção inválida");
    const from=this.#bodyScale190,{level:targetLevel,factor:target}=nominalTargetJ27(from,direction),duration=scaleDuration175(acceleration)/2;
    if(target===from)throw Error("Limite: 1/1024× a 256×");
    this.#refreshKinematicCollisionFrame();
    // Test each intermediate size at the actual moving pose, not the final size at the old position.
    // Do not clear input, velocity, jump or animation. The physics step continues.
    this.#demoScaleJ23={phase:"escala",direction,from,target,targetLevel,duration,elapsed:0};
    this.#emitEvent("character.scale.j27",{objectId:this.characterId,direction,targetLevel});
    return {bodyScale:from,target,phase:"escala",duration};
  }
  #advanceDemoScaleJ23(dt){
    const j=this.#demoScaleJ23,p=this.#physics;
    j.elapsed=Math.min(j.duration,j.elapsed+dt);
    // Reuse S175's logarithmic smoothstep, with a local factor rather than a decade rebase.
    const sample=scaleSample175(j.direction==="in"?.1:10,j.elapsed,j.duration);
    const u=Math.log10(sample.scale)/(j.direction==="in"?-1:1);
    const factor=sample.done?j.target:j.from*Math.exp(Math.log(j.target/j.from)*u);
    const trial=this.#demoScaleTrialJ23(factor);
    const hits=queryCharacterBodyOverlaps(characterBodyWorldObb(trial),this.#colliders,0);
    if(hits.length){j.phase="cancelado";j.reason="Sem espaço: "+hits[0].id;
      // Restore the lower nominal level where safe; never teleport through an obstacle.
      const safe=2**Math.max(-10,Math.min(8,Math.floor(Math.log2(this.#bodyScale190)+1e-10)));
      if(safe!==this.#bodyScale190){const back=this.#demoScaleTrialJ23(safe);if(!queryCharacterBodyOverlaps(characterBodyWorldObb(back),this.#colliders,0).length){const r=safe/this.#bodyScale190;const dy=back.position[1]-p.position[1];Object.assign(p,{position:back.position,halfExtents:back.halfExtents,centerOffset:back.centerOffset,velocity:p.velocity.map(v=>v*r)});if(Array.isArray(p.spawnPosition))p.spawnPosition=p.spawnPosition.map((v,i)=>i===1?v+dy:v);this.#bodyScale190=safe;this.#visualSupport=null;this.#visualSurfaceOffsetY=0;this.#visualSurfacePitch=0;}}
      return;}
    const deltaY=trial.position[1]-p.position[1];
    const ratio=factor/this.#bodyScale190;
    Object.assign(p,{position:trial.position,halfExtents:trial.halfExtents,centerOffset:trial.centerOffset,velocity:p.velocity.map(v=>v*ratio)});
    if(Array.isArray(p.spawnPosition))p.spawnPosition=p.spawnPosition.map((v,i)=>i===1?v+deltaY:v);
    this.#bodyScale190=factor;this.#demoLocalScaleJ21=true;this.#checkpoint191=null;this.#visualSupport=null;this.#visualSurfaceOffsetY=0;this.#visualSurfacePitch=0;
    if(sample.done)j.phase="transferido";
  }
  setInput(patch = {}) {
    this.#assertActive();
    if(this.#inputLockedJ21)return this.status();
    const next = normalizeInputPatch(patch, this.#input);
    if(this.#directPosition){for(const k of ['jump','sprint'])if(next[k]&&!this.#input[k])this.#directEdges[k]=true;this.#input=next;return this.status();}
    if(this.#pickupJ24?.phase==="reach"||this.#seatJ22){next.forward=0;next.strafe=0;next.sprint=false;next.jump=false;}
    if(this.#crouchJ22){next.sprint=false;next.jump=false;}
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
      this.#demoScaleBaseJ27=null;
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
    if(this.#pickupJ24||this.#looseBookJ25){this.#clearPickupJ24();this.characterAnimation?.play?.(this.characterId,{cancelPreview:true});}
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
    this.#directEdges={jump:false,sprint:false};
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
    this.statistics.transferJ13c={kind:"rebase",tick:this.clock.tick,direction:j.direction,targetId:j.targetId,frame:{offset:[...j.frame.offset],scale:j.frame.scale},before:{position:[...before191.position],velocity:oldVelocity,bodyScale:this.#bodyScale190,support:oldSupport},after:{position:[...p.position],velocity:[...p.velocity],support:p.supportColliderId}};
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
    if (this.#directPosition || !this.characterId || this.state !== "running") return this.status();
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
    if (replaced || characterChanged || (this.#directPosition && records.length)) {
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
    this.#refreshKinematicCollisionFrame();this.#refreshDomainShell184();if(this.#enemyJ27&&this.#colliders!==this.#enemyMergedJ29)this.#syncEnemyCollisionJ29();
    const startedJ13b=nowMilliseconds();
    const result = this.clock.advance(deltaSeconds, step => this.#step(step));
    // Keep counters in real seconds so a slow renderer cannot masquerade as a scale law.
    this.statistics.wallSecondsJ13b=(this.statistics.wallSecondsJ13b??0)+Math.max(0,Number(deltaSeconds)||0);
    this.statistics.simSecondsJ13b=(this.statistics.simSecondsJ13b??0)+result.executed*this.clock.stepSeconds;
    this.statistics.lastFrameSecondsJ13b=deltaSeconds;
    this.statistics.lastPhysicsMsJ13b=nowMilliseconds()-startedJ13b;
    this.statistics.steps += result.executed;
    this.statistics.droppedSteps += result.dropped;
    if (result.executed > 0 && !this.#safety191) {
      this.#cameraElapsed188=Math.min(.1,result.executed*this.clock.stepSeconds);
      const presentStartedJ30=nowMilliseconds();
      this.#applyFrame();
      this.statistics.lastPresentationMsJ30=nowMilliseconds()-presentStartedJ30;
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
      controlMode: this.#directPosition?"direct":"character",
      characterId: this.characterId,
      animationState: physics?.animationState ?? "idle",
      position: Object.freeze([...(this.#directPosition ?? physics?.position ?? [0, 0, 0])]),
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
      demoEnemyJ27:this.#enemyJ27?{id:this.#enemyJ27.id,hp:this.#enemyJ27.hp,maxHp:3,phase:this.#enemyJ27.phase,hits:this.#enemyJ27.hits,behavior:this.#enemyJ27.behavior,remaining:this.#enemyJ27.remaining,position:this.#enemyJ27.physics?.position.slice()??null,seat:this.#enemyJ27.seat?.id??null,solidCount:this.#enemySolidsJ29.length}:null,
      demoScaleJ23:this.#demoScaleJ23?{...this.#demoScaleJ23,bodyScale:this.#bodyScale190}:null,
      demoActionJ22:{dragging:this.#dragJ32?.id??null,seated:this.#seatJ22?.id??null,crouched:this.#crouchJ22,attackRemaining:this.#attackJ22,pickup:this.#pickupJ24?.phase??null,pickupMessage:this.#pickupMessageJ24,looseBook:this.#looseBookJ25?{position:[...this.#looseBookJ25.position],falling:this.#looseBookJ25.falling,support:this.#looseBookJ25.support}:null},
      inputLockedJ21:this.#inputLockedJ21,bodyScale190:this.#bodyScale190*(domain?.scale??1), landingRemaining190:this.#land190,
      spatialAuditJ13c:{exteriorBodyScale:this.#bodyScale190,domain:domain?{id:domain.domain,roomScale:domain.roomScale,entryRelativeScale:domain.scale,localFactor:this.#domain183.controller.factor,localPosition:[...this.#domain183.controller.position],localVelocity:[...this.#domain183.controller.velocity],gravityAngle:domain.angle,gravity:this.#domain183.controller.readRoom().domain.gravity,rate:this.#domain183.controller.readRoom().domain.rate}:null,scaleTransition:this.scaleJump157?{phase:this.scaleJump157.phase,direction:this.scaleJump157.direction,visualFactor:this.scaleJump157.scale,targetId:this.scaleJump157.targetId}:null,camera:{mode:this.#freeCamera168?"free":"follow",eye:this.#cameraPosition??null,actual:this.cameraController.snapshot(),upAngle:this.#cameraUpAngle187,projection:this.surface.getCameraProjection?.()??null}},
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
    this.#stepBookJ25(deltaSeconds);
    this.#stepEnemyJ27(deltaSeconds);
    if(this.#demoScaleJ23?.phase==="escala")this.#advanceDemoScaleJ23(deltaSeconds);
    if(this.#pickupJ24?.phase==="reach"){this.#pickupJ24.elapsed+=deltaSeconds;this.characterAnimation?.advance?.(deltaSeconds);return;}
    if(this.#seatJ22){this.#physics.velocity=[0,0,0];this.characterAnimation?.advance?.(deltaSeconds);return;}
    // Attack owns presentation only; physics continues, including gravity.
    if(this.#domain183){
      const c=this.#domain183.controller,view=this.cameraController.snapshot();
      const yaw=yawInFrame187(view.position,view.target,c.pose().angle);
      const motion=movement187(this.controlConfig.movementReference,yaw,this.#input);
      const groundedBefore=c.grounded,jump=this.#jumpQueued;
      const cfg=exteriorConfig190(this.config,this.#bodyScale190);
      const p=stepDomain189(c,this.#colliders,cfg,deltaSeconds,{...this.#input,...motion},jump);
      if(jump)this.statistics.lastJumpJ13b={domain:p.domain,groundedBefore,groundedAfter:p.grounded,verticalSpeed:p.verticalSpeed,support:c.nativeState189?.supportColliderId??null};
      // Pose horizontal speed is spatial velocity; apply the domain rate once.
      const regionalMotion=motion190({grounded:p.grounded,horizontalSpeed:p.horizontalSpeed*c.readRoom().domain.rate,verticalSpeed:p.verticalSpeed,sprint:Boolean(this.#input.sprint)},p.scale*this.#bodyScale190);
      this.statistics.motionJ13b={...regionalMotion,domain:p.domain,domainRate:c.readRoom().domain.rate,gravity:c.readRoom().domain.gravity,scale:p.scale*this.#bodyScale190,contacts:c.contact186??null};
      this.#observeAnimation190(regionalMotion,deltaSeconds);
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
    // Landing animation is presentation, never a physical movement lock.
    let beforeMotion = [...this.#physics.position];
    const local174=this.scaleJump157?.local174&&this.scaleJump157.phase==="escala";
    // Scaling is orthogonal to locomotion. Always advance the native physics
    // and consume the same input; the physical collider changes at commit.
    const guarded191=this.#scaleExtra161.length>0&&!['descida','aterrissagem','pronto'].includes(this.scaleJump157?.phase);
    const previous191=guarded191?copyPhysics191(this.#physics):null;
    const guided=!!this.scaleJump157&&!this.scaleJump157.local174&&!["cancelado","transferido"].includes(this.scaleJump157.phase);
    const cfg191={...exteriorConfig190(this.config,this.#bodyScale190,{guided,gameplay:this.#scaleExtra161.length>0||this.#demoLocalScaleJ21})};
    if(this.#isDemoJ26()){cfg191.demoStepAssistJ26=true;cfg191.demoCompoundJ32=true;cfg191.demoHeavyPushJ33=true;cfg191.demoFloorJ32=this.#demoFloorR8b2();cfg191.demoFurnitureJ32=this.#demoFurnitureR8b2();}
    if(this.#dragJ32&&(this.#jumpQueued||this.#demoScaleJ23?.phase==="escala"))this.#dragJ32=null;
    const dragBefore=this.#dragJ32?structuredClone(this.#physics):null;
    const physicsWorld=this.#dragJ32?this.#worldWithoutFurnitureJ32(this.#dragJ32.id):this.#colliders;
    if(this.#dragJ32)cfg191.walkSpeed=Math.min(cfg191.walkSpeed,1.25);
    if(this.#crouchJ22)cfg191.walkSpeed*=.40;
    if(guarded191){
      const reason=numericReason191(this.#physics.position,this.#physics.velocity);
      if(reason){this.haltScale191(reason);return;}
      if(this.#physics.grounded&&this.#physics.supportColliderId)this.#checkpoint191={position:[...this.#physics.position],support:this.#physics.supportColliderId};
    }
    try{stepCharacterPhysics(
      this.#physics,
      {worldX,worldZ,sprint:this.#input.sprint&&!this.#dragJ32,jump:this.#jumpQueued},
      physicsWorld,guarded191?{...cfg191,respawnBelow:respawnLimit191(cfg191.respawnBelow,this.#colliders)}:cfg191,deltaSeconds
    );}catch(e){if(!guarded191)throw e;Object.assign(this.#physics,previous191);this.haltScale191('Falha do núcleo físico: '+String(e.message||e));console.error(e);return;}
    if(dragBefore)this.#stepFurnitureJ32(dragBefore);else if(cfg191.demoCompoundJ32)this.#pushFurnitureJ32(worldX,worldZ,cfg191,deltaSeconds);
    if(cfg191.demoCompoundJ32){this.statistics.bisectionsJ32=this.#physics.bisectionsJ32??0;this.statistics.contactCacheHitsJ32=this.#physics.contactCacheHitsJ32??0;}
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
    const exteriorMotion=motion190(characterMotionSnapshot(this.#physics,this.#input,beforeMotion,deltaSeconds),this.#bodyScale190);
    this.statistics.motionJ13b={...exteriorMotion,domain:null,domainRate:1,gravity:cfg191.gravity,scale:this.#bodyScale190,streamingSlow:!!(guard147?.enabled&&guard147.loading)};
    if(jumpRequested)this.statistics.lastJumpJ13b={domain:null,groundedBefore:wasGrounded,groundedAfter:this.#physics.grounded,verticalSpeed:this.#physics.velocity[1],support:this.#physics.supportColliderId};
    if(this.#attackJ22>0){
      this.#attackJ22=Math.max(0,this.#attackJ22-deltaSeconds);
      if(this.#attackJ22>0)this.characterAnimation?.advance?.(deltaSeconds);
      else this.#observeAnimation190(exteriorMotion,deltaSeconds);
    }else this.#observeAnimation190(exteriorMotion,deltaSeconds);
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
    a.observeMotion?.(id,{...motion,landingSeconds:LAND_SECONDS,
      walkReferenceSpeed:this.config.walkSpeed,
      runReferenceSpeed:this.config.walkSpeed*this.config.sprintMultiplier});
    a.advance?.(dt);
    // Observe the visual landing interval; never use it to block physics.
    this.#land190=motion.grounded?Math.max(0,a.landingRemaining?.(id)??a.status?.(id)?.landingRemaining??0):0;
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
    const next = this.#isDemoJ26()?mergeFurnitureWorldJ32(this.#baseColliders,dynamicSets.solids,ownerIds):mergeKinematicCollisionWorld(this.#baseColliders, {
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
    this.#domainShellRecords184=undefined;this.#refreshDomainShell184();this.#syncEnemyCollisionJ29();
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

  #isDemoJ26(){return !this.#domain183&&!this.#scaleExtra161.length&&this.#colliders.some(c=>c.ownerId===this.#demoFloorR8b2());}
  #applyStairFeetJ26(){
    if(!this.#isDemoJ26())return;
    const backend=this.characterAnimation?.backend,p=this.#physics;
    if(!backend?.applyStairFeetJ26)return;
    if(!p.grounded||this.#seatJ22||this.#crouchJ22||this.#attackJ22>0){backend.applyStairFeetJ26(this.characterId,null);return;}
    const scale=this.#bodyScale190,bounds=characterWorldBounds(p),baseY=bounds.min[1],step=this.config.stepHeight*scale,skin=this.config.collisionSkin*scale;
    const isStair=id=>this.#stageRolesR8b2?this.#stageRolesR8b2.stairs.has(id):["demo-step1","demo-step2","demo-platform"].includes(id);
    // Avoid skinning corrections and raycasts while the avatar is far from the stair course.
    const reach=.5*scale;
    const near=this.#colliders.some(c=>isStair(c.ownerId)&&[0,1,2].every(i=>c.broadBounds.max[i]>=bounds.min[i]-reach&&c.broadBounds.min[i]<=bounds.max[i]+reach));
    if(!near){backend.applyStairFeetJ26(this.characterId,null);return;}
    const owner=id=>this.#colliders.find(c=>c.id===id)?.ownerId??id;
    const onStair=isStair(owner(p.supportColliderId));
    backend.applyStairFeetJ26(this.characterId,{baseY,scale,probe:(x,z)=>{
      const hit=castCollisionSegment([x,baseY+step+2*skin,z],[x,baseY-step-4*skin,z],this.#colliders);
      if(!hit||hit.normal[1]<.7||(!onStair&&!isStair(owner(hit.colliderId))))return null;
      return hit.point[1]+skin;
    }});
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
    this.#visualSupport = this.#seatJ22 ? null : sampleVisualSupport(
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
    this.#applyStairFeetJ26();
    this.#updatePickupJ24();
    this.#samplePunchJ27();
    this.#syncEnemyCollisionJ29();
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
    const look=[...target];
    this.#cameraTarget190=look;
    const deltaUp=Math.atan2(Math.sin(-this.#cameraUpAngle187),Math.cos(-this.#cameraUpAngle187));
    this.#cameraUpAngle187+=Math.sign(deltaUp)*Math.min(Math.abs(deltaUp)*alpha,Math.PI/2*dt190);
    const orbit=rotateZ187(desired.map((v,i)=>v-target[i]),this.#cameraUpAngle187).map((v,i)=>v+look[i]);
    const oldFree = this.#cameraFreePosition ?? this.#cameraPosition ?? orbit;
    const freeStart=oldFree.map((v,i)=>v+look[i]-targetStart[i]);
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
    this.#stageRolesR8b2=null;
    this.#directPosition=null;this.#directEdges={jump:false,sprint:false};
    this.#dragJ32=null;this.#furnitureJ32.clear();
    this.#enemyJ27=null;this.#punchJ27=null;this.#enemyBaseJ29=null;this.#enemySolidsJ29=Object.freeze([]);this.#enemyMergedJ29=null;
    this.#pickupJ24=null;this.#pickupMessageJ24=null;this.#looseBookJ25=null;
    this.#demoScaleJ23=null;this.#demoScaleBaseJ27=null;this.#seatJ22=null;this.#crouchJ22=false;this.#attackJ22=0;
    this.#domain183=null;this.#bodyScale190=1;this.#demoLocalScaleJ21=false;this.#land190=0;this.#cameraTarget190=null;this.#projection190=null;this.#cameraUpAngle187=0;this.#cameraElapsed188=0;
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
