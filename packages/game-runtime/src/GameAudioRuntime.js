export const GAME_AUDIO_RUNTIME_VERSION = "game-audio-runtime-v1";

export class GameAudioRuntime {
  #music = null;
  #effects = new Map();
  #activeEffects = new Set();

  constructor({ createAudio = defaultAudioFactory } = {}) {
    if (typeof createAudio !== "function") throw new TypeError("createAudio must be a function.");
    this.createAudio = createAudio;
  }

  configure({ music = null, effects = {} } = {}) {
    this.stopEffects();
    if (music) this.musicConfig = normalizeClip(music, { loop: true });
    this.#effects = new Map(Object.entries(effects ?? {}).map(([name, clip]) => [
      String(name), normalizeClip(clip, { loop: false })
    ]));
    return this.status();
  }

  async playMusic(override = null) {
    const config = override ? normalizeClip(override, { loop: true }) : this.musicConfig;
    if (!config?.src) return false;
    this.stopMusic();
    const audio = this.createAudio(config.src);
    applyClip(audio, config);
    audio.loop = config.loop !== false;
    this.#music = audio;
    await safePlay(audio);
    return true;
  }

  stopMusic() {
    if (!this.#music) return false;
    this.#music.pause?.();
    this.#music.currentTime = 0;
    this.#music = null;
    return true;
  }

  async playEffect(name, override = null) {
    const config = override ? normalizeClip(override, { loop: false }) : this.#effects.get(String(name));
    if (!config?.src) return false;
    const voice = {audio:null,delay:null,cut:null,cancelled:false,dispose:null};
    this.#activeEffects.add(voice);
    const finish=()=>{
      voice.cancelled=true;clearTimeout(voice.delay);clearTimeout(voice.cut);voice.dispose?.();
      voice.audio?.pause?.();this.#activeEffects.delete(voice);
    };
    voice.finish=finish;
    const start=async()=>{
      if(voice.cancelled)return false;
      try{
        const audio=voice.audio=this.createAudio(config.src);applyClip(audio,config);audio.loop=false;
        // Negative offsets advance the source cursor, not an unknowable future event.
        const from=config.startSeconds+Math.max(0,-config.offsetSeconds),end=config.endSeconds;
        if(end!==null&&from>=end){finish();return false;}
        if(from>0||end!==null){
          await awaitMetadata(audio,voice);
          if(voice.cancelled)return false;
          if(Number.isFinite(audio.duration)&&from>=audio.duration){finish();return false;}
          audio.currentTime=from;
        }
        const stopAtEnd=()=>{if(end!==null&&audio.currentTime>=end-.004)finish();};
        const armCut=()=>{clearTimeout(voice.cut);if(end!==null)voice.cut=setTimeout(stopAtEnd,Math.max(0,(end-audio.currentTime)*1000));};
        const onTime=()=>{stopAtEnd();if(!voice.cancelled&&end!==null)armCut();};
        audio.addEventListener?.('ended',finish,{once:true});audio.addEventListener?.('error',finish,{once:true});
        if(end!==null){audio.addEventListener?.('timeupdate',onTime);audio.addEventListener?.('playing',armCut);}
        voice.dispose=()=>{audio.removeEventListener?.('ended',finish);audio.removeEventListener?.('error',finish);audio.removeEventListener?.('timeupdate',onTime);audio.removeEventListener?.('playing',armCut);};
        await safePlay(audio);if(voice.cancelled)return false;
        armCut();if(!audio.addEventListener&&end===null) this.#activeEffects.delete(voice);
        return true;
      }catch(error){finish();throw error;}
    };
    if(config.offsetSeconds>0){voice.delay=setTimeout(()=>{start().catch(error=>console.warn('Efeito sonoro:',error));},config.offsetSeconds*1000);return true;}
    return start();
  }

  stopEffects() {
    for(const voice of [...this.#activeEffects])voice.finish();
  }

  stopAll() {
    this.stopEffects();
    this.stopMusic();
    return true;
  }

  status() {
    return Object.freeze({
      version: GAME_AUDIO_RUNTIME_VERSION,
      music: this.musicConfig ?? null,
      musicPlaying: Boolean(this.#music),
      effects: Object.freeze([...this.#effects.keys()])
    });
  }
}

function normalizeClip(value, defaults) {
  const source = typeof value === "string" ? { src: value } : value ?? {};
  return Object.freeze({
    src: String(source.src ?? ""),
    volume: clamp(Number(source.volume ?? 1), 0, 1),
    loop: source.loop === undefined ? defaults.loop : Boolean(source.loop),
    ...(defaults.loop ? {} : {
      offsetSeconds: clamp(Number(source.offsetSeconds ?? 0), -2, 2),
      startSeconds: clamp(Number(source.startSeconds ?? 0), 0, 8),
      endSeconds: source.endSeconds == null ? null : clamp(Number(source.endSeconds), 0, 8)
    })
  });
}

function applyClip(audio, clip) {
  audio.volume = clip.volume;
  audio.loop = clip.loop;
}

async function safePlay(audio) {
  const result = audio.play?.();
  if (result?.then) await result;
}

function defaultAudioFactory(src) {
  if (typeof globalThis.Audio !== "function") {
    throw new Error("Audio is unavailable in this runtime.");
  }
  return new globalThis.Audio(src);
}

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, Number.isFinite(value) ? value : minimum));
}

// MediaRecorder WebM can have an indefinite duration, but still expose metadata.
function awaitMetadata(audio,voice){
 if(!audio.addEventListener||audio.readyState>=1)return Promise.resolve();
 return new Promise((resolve,reject)=>{
  let timer;const clear=()=>{clearTimeout(timer);audio.removeEventListener('loadedmetadata',ok);audio.removeEventListener('error',bad);voice.dispose=null;};
  const ok=()=>{clear();resolve();},bad=()=>{clear();reject(Error('Metadados do efeito indisponíveis'));};
  voice.dispose=()=>{clear();resolve();};
  audio.addEventListener('loadedmetadata',ok,{once:true});audio.addEventListener('error',bad,{once:true});timer=setTimeout(bad,4000);audio.load?.();
 });
}
