// Real recorded HTML5 Audio for the heavy wooden palace door opening
// + lightweight Web Audio API parchment page-turn rustle for the Wedding Patrika.

const DOOR_SOUND_MP3_URL =
  'https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3';
const DOOR_SOUND_OGG_URL =
  'https://actions.google.com/sounds/v1/doors/wood_door_open.ogg';
const DOOR_SOUND_OGG_FALLBACK_URL =
  'https://actions.google.com/sounds/v1/doors/creaking_wooden_door.ogg';
const DOOR_SOUND_VOLUME = 0.9;

let primaryDoorAudio: HTMLAudioElement | null = null;
let fallbackDoorAudio: HTMLAudioElement | null = null;
let primaryDoorFailed = false;

let sharedAudioCtx: AudioContext | null = null;
let cachedNoiseBuffer: AudioBuffer | null = null;

function createMultiSourceDoorAudio(
  sources: Array<{ src: string; type: string }>
): HTMLAudioElement {
  const audio = document.createElement('audio');
  audio.preload = 'auto';
  audio.volume = DOOR_SOUND_VOLUME;
  sources.forEach(({ src, type }) => {
    const sourceEl = document.createElement('source');
    sourceEl.src = src;
    sourceEl.type = type;
    audio.appendChild(sourceEl);
  });
  return audio;
}

/**
 * Preloads the real recorded wooden door audio track on page mount with MP3 primary
 * and OGG fallbacks so iOS Safari and Android/desktop browsers buffer immediately.
 */
export function preloadDoorSound(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  if (!primaryDoorAudio) {
    const primary = createMultiSourceDoorAudio([
      { src: DOOR_SOUND_MP3_URL, type: 'audio/mpeg' },
      { src: DOOR_SOUND_OGG_URL, type: 'audio/ogg' },
      { src: DOOR_SOUND_OGG_FALLBACK_URL, type: 'audio/ogg' },
    ]);
    primary.addEventListener(
      'error',
      () => {
        primaryDoorFailed = true;
      },
      { once: true }
    );
    primary.load();
    primaryDoorAudio = primary;
  }

  if (!fallbackDoorAudio) {
    const fallback = createMultiSourceDoorAudio([
      { src: DOOR_SOUND_OGG_URL, type: 'audio/ogg' },
      { src: DOOR_SOUND_OGG_FALLBACK_URL, type: 'audio/ogg' },
      { src: DOOR_SOUND_MP3_URL, type: 'audio/mpeg' },
    ]);
    fallback.load();
    fallbackDoorAudio = fallback;
  }
}

/**
 * Synchronously triggers the preloaded real recorded heavy wooden door opening
 * audio inside the Peacock Door tap/click handler.
 */
export function playDoorCreakSound(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  if (!primaryDoorAudio && !fallbackDoorAudio) {
    preloadDoorSound();
  }

  const playElement = (el: HTMLAudioElement | null): Promise<void> | null => {
    if (!el) return null;
    try {
      el.volume = DOOR_SOUND_VOLUME;
      el.currentTime = 0;
      return el.play();
    } catch {
      return null;
    }
  };

  if (primaryDoorFailed) {
    const fbPromise = playElement(fallbackDoorAudio);
    if (fbPromise) {
      void fbPromise.catch(() => {});
    }
    return;
  }

  const primaryPromise = playElement(primaryDoorAudio);
  if (primaryPromise) {
    primaryPromise.catch(() => {
      primaryDoorFailed = true;
      const fbPromise = playElement(fallbackDoorAudio);
      if (fbPromise) {
        void fbPromise.catch(() => {});
      }
    });
  } else {
    const fbPromise = playElement(fallbackDoorAudio);
    if (fbPromise) {
      void fbPromise.catch(() => {});
    }
  }
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;

  if (!sharedAudioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      sharedAudioCtx = new AudioCtx();
    } catch {
      return null;
    }
  }

  return sharedAudioCtx;
}

function getPinkishNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (cachedNoiseBuffer && cachedNoiseBuffer.sampleRate === ctx.sampleRate) {
    return cachedNoiseBuffer;
  }

  const length = Math.floor(ctx.sampleRate * 1.4);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;

  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.969 * b2 + white * 0.153852;
    b3 = 0.8665 * b3 + white * 0.3104856;
    b4 = 0.55 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.016898;
    const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.085;
    b6 = white * 0.115926;
    data[i] = Math.max(-1, Math.min(1, pink * 0.72 + white * 0.28));
  }

  cachedNoiseBuffer = buffer;
  return buffer;
}

/**
 * Synchronously unlocks the Web AudioContext inside a user gesture so
 * automated Patrika page-turn rustle sounds play smoothly on mobile browsers.
 */
export function unlockSoundEffects(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }
}

/**
 * Plays a crisp, natural 0.45-second handmade-parchment page-turn swish/rustle
 * using bandpass-filtered pink/white noise envelope sweeps.
 */
export function playPaperTurnSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  if (ctx.state === 'suspended') {
    void ctx.resume().catch(() => {});
  }

  const now = ctx.currentTime;
  const duration = 0.45;

  try {
    const noiseBuffer = getPinkishNoiseBuffer(ctx);
    const offset = Math.random() * 0.5;

    // Layer 1: Primary parchment lift, air swish & soft stack settle
    const swishSource = ctx.createBufferSource();
    swishSource.buffer = noiseBuffer;

    const swishFilter = ctx.createBiquadFilter();
    swishFilter.type = 'bandpass';
    swishFilter.frequency.setValueAtTime(980, now);
    swishFilter.frequency.exponentialRampToValueAtTime(2450, now + 0.17);
    swishFilter.frequency.exponentialRampToValueAtTime(1120, now + duration);
    swishFilter.Q.setValueAtTime(1.35, now);

    const swishGain = ctx.createGain();
    swishGain.gain.setValueAtTime(0.0001, now);
    swishGain.gain.linearRampToValueAtTime(0.24, now + 0.055);
    swishGain.gain.linearRampToValueAtTime(0.16, now + 0.13);
    swishGain.gain.linearRampToValueAtTime(0.32, now + 0.22);
    swishGain.gain.exponentialRampToValueAtTime(0.09, now + 0.35);
    swishGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    swishSource.connect(swishFilter);
    swishFilter.connect(swishGain);
    swishGain.connect(ctx.destination);
    swishSource.start(now, offset, duration + 0.04);

    // Layer 2: Crisp handmade cotton-paper fiber edge rustle
    const crispSource = ctx.createBufferSource();
    crispSource.buffer = noiseBuffer;

    const crispFilter = ctx.createBiquadFilter();
    crispFilter.type = 'highpass';
    crispFilter.frequency.setValueAtTime(2900, now);

    const crispGain = ctx.createGain();
    crispGain.gain.setValueAtTime(0.0001, now);
    crispGain.gain.linearRampToValueAtTime(0.085, now + 0.07);
    crispGain.gain.linearRampToValueAtTime(0.11, now + 0.21);
    crispGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.41);

    crispSource.connect(crispFilter);
    crispFilter.connect(crispGain);
    crispGain.connect(ctx.destination);
    crispSource.start(now, (offset + 0.35) % 0.85, duration + 0.04);
  } catch {
    // Gracefully ignore any Web Audio playback restriction
  }
}
