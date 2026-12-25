import type { SoundEffect } from '../types/arcade';

type ExtendedAudioContextState = AudioContextState | 'interrupted';

interface NavigatorWithAudioSession extends Navigator {
  audioSession?: {
    type: 'auto' | 'playback' | 'transient' | 'transient-solo' | 'ambient' | 'play-and-record';
  };
}

// WAV PCM silencioso mínimo para forçar o canal "playback" no iOS Safari (ignora chave de silêncio)
const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let globalSoundEnabled = true;
let listenersInstalled = false;
let silentUnlockPlayed = false;
let htmlAudioUnlocked = false;
let silentHtmlAudio: HTMLAudioElement | null = null;

function setIosAudioSessionPlayback(): void {
  if (typeof navigator === 'undefined') return;
  try {
    const nav = navigator as NavigatorWithAudioSession;
    if (nav.audioSession && nav.audioSession.type !== 'playback') {
      nav.audioSession.type = 'playback';
    }
  } catch {
    // Navegador sem suporte a AudioSession API
  }
}

function playSilentHtmlAudio(): void {
  if (typeof Audio === 'undefined' || htmlAudioUnlocked) return;
  try {
    if (!silentHtmlAudio) {
      silentHtmlAudio = new Audio(SILENT_WAV_DATA_URI);
      silentHtmlAudio.setAttribute('playsinline', '');
      silentHtmlAudio.preload = 'auto';
      silentHtmlAudio.volume = 0.01;
    }
    const promise = silentHtmlAudio.play();
    if (promise && typeof promise.then === 'function') {
      promise
        .then(() => {
          htmlAudioUnlocked = true;
          try {
            silentHtmlAudio?.pause();
            if (silentHtmlAudio) silentHtmlAudio.currentTime = 0;
          } catch {
            // Silencioso
          }
        })
        .catch(() => {
          // Tenta novamente no próximo gesto do usuário
        });
    }
  } catch {
    // Silencioso
  }
}

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      audioCtx = new AudioCtx();
      // Bus master com leve reforço e compressor para soar alto e limpo no alto-falante do iPhone
      const compressor = audioCtx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-16, audioCtx.currentTime);
      compressor.knee.setValueAtTime(12, audioCtx.currentTime);
      compressor.ratio.setValueAtTime(4, audioCtx.currentTime);
      compressor.attack.setValueAtTime(0.003, audioCtx.currentTime);
      compressor.release.setValueAtTime(0.15, audioCtx.currentTime);

      masterGain = audioCtx.createGain();
      masterGain.gain.setValueAtTime(1.55, audioCtx.currentTime);
      masterGain.connect(compressor);
      compressor.connect(audioCtx.destination);
    } catch {
      return null;
    }
  }
  return audioCtx;
}

function getOutputNode(ctx: AudioContext): AudioNode {
  return masterGain ?? ctx.destination;
}

function isContextPaused(ctx: AudioContext): boolean {
  const state = ctx.state as ExtendedAudioContextState;
  return state === 'suspended' || state === 'interrupted';
}

function playSilentBuffer(ctx: AudioContext): void {
  try {
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
    if (ctx.state === 'running') {
      silentUnlockPlayed = true;
    }
  } catch {
    // Silencioso
  }
}

export function unlockAudio(): void {
  setIosAudioSessionPlayback();
  playSilentHtmlAudio();

  const ctx = getAudioContext();
  if (!ctx) return;

  const wasPaused = isContextPaused(ctx);
  if (wasPaused) {
    ctx
      .resume()
      .then(() => {
        playSilentBuffer(ctx);
      })
      .catch(() => {
        // Ignora erro caso o navegador ainda exija interação do usuário
      });
  }

  // No iOS Safari, só marca como destravado quando o contexto realmente entrar em "running"
  if (!silentUnlockPlayed || wasPaused) {
    playSilentBuffer(ctx);
  }
}

function handleGestureUnlock(): void {
  const ctx = getAudioContext();
  if (!ctx || !silentUnlockPlayed || !htmlAudioUnlocked || isContextPaused(ctx)) {
    unlockAudio();
  }
}

function handleVisibilityChange(): void {
  if (typeof document === 'undefined' || document.hidden) return;
  setIosAudioSessionPlayback();
  const ctx = audioCtx;
  if (ctx && isContextPaused(ctx)) {
    ctx.resume().catch(() => {});
  }
}

function handlePageShow(): void {
  setIosAudioSessionPlayback();
  const ctx = audioCtx;
  if (ctx && isContextPaused(ctx)) {
    ctx.resume().catch(() => {});
  }
}

function installGlobalAudioListeners(): void {
  if (listenersInstalled || typeof window === 'undefined') return;
  listenersInstalled = true;

  setIosAudioSessionPlayback();

  const passiveOpts: AddEventListenerOptions = { passive: true, capture: true };
  window.addEventListener('touchstart', handleGestureUnlock, passiveOpts);
  window.addEventListener('touchend', handleGestureUnlock, passiveOpts);
  window.addEventListener('pointerup', handleGestureUnlock, passiveOpts);
  window.addEventListener('click', handleGestureUnlock, passiveOpts);
  window.addEventListener('keydown', handleGestureUnlock, passiveOpts);
  window.addEventListener('pageshow', handlePageShow, { passive: true });

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityChange, { passive: true });
  }
}

// Registra listeners leves automaticamente para destravar áudio no iOS Safari / Android Chrome
installGlobalAudioListeners();

export function setSoundEnabled(enabled: boolean): void {
  globalSoundEnabled = enabled;
}

function playTone(
  ctx: AudioContext,
  opts: {
    type?: OscillatorType;
    freq: number;
    endFreq?: number;
    duration: number;
    startTime?: number;
    gain?: number;
    attack?: number;
  }
): void {
  const now = opts.startTime ?? ctx.currentTime;
  const osc = ctx.createOscillator();
  const vol = ctx.createGain();
  const peak = opts.gain ?? 0.16;
  const attack = opts.attack ?? 0.01;

  osc.type = opts.type ?? 'sine';
  osc.frequency.setValueAtTime(opts.freq, now);
  if (opts.endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.endFreq), now + opts.duration);
  }

  vol.gain.setValueAtTime(0.0001, now);
  vol.gain.linearRampToValueAtTime(peak, now + attack);
  vol.gain.exponentialRampToValueAtTime(0.0001, now + opts.duration);

  osc.connect(vol);
  vol.connect(getOutputNode(ctx));
  osc.start(now);
  osc.stop(now + opts.duration + 0.03);
}

function playNoiseBurst(
  ctx: AudioContext,
  opts: {
    duration: number;
    startTime?: number;
    gain?: number;
    filterFreq?: number;
    endFilterFreq?: number;
    filterType?: BiquadFilterType;
  }
): void {
  const now = opts.startTime ?? ctx.currentTime;
  const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * opts.duration));
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = opts.filterType ?? 'bandpass';
  filter.frequency.setValueAtTime(opts.filterFreq ?? 1800, now);
  if (opts.endFilterFreq !== undefined) {
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(80, opts.endFilterFreq),
      now + opts.duration
    );
  }
  filter.Q.setValueAtTime(1.4, now);

  const vol = ctx.createGain();
  vol.gain.setValueAtTime(opts.gain ?? 0.14, now);
  vol.gain.exponentialRampToValueAtTime(0.0001, now + opts.duration);

  noise.connect(filter);
  filter.connect(vol);
  vol.connect(getOutputNode(ctx));
  noise.start(now);
  noise.stop(now + opts.duration + 0.02);
}

export function playSfx(sfx: SoundEffect, enabled?: boolean): void {
  const isEnabled = enabled !== undefined ? enabled : globalSoundEnabled;
  if (!isEnabled) return;

  setIosAudioSessionPlayback();
  const ctx = getAudioContext();
  if (!ctx) return;

  if (isContextPaused(ctx)) {
    const requestedAt = Date.now();
    ctx
      .resume()
      .then(() => {
        playSilentBuffer(ctx);
        // Só dispara se o resume completou rápido para não tocar som atrasado
        if (Date.now() - requestedAt < 400) {
          dispatchSfx(ctx, sfx);
        }
      })
      .catch(() => {});
    return;
  }

  dispatchSfx(ctx, sfx);
}

function dispatchSfx(ctx: AudioContext, sfx: SoundEffect): void {
  const now = ctx.currentTime;

  try {
    switch (sfx) {
      case 'jump': {
        playTone(ctx, {
          type: 'triangle',
          freq: 260,
          endFreq: 610,
          duration: 0.16,
          gain: 0.16,
          attack: 0.008,
        });
        playTone(ctx, {
          type: 'sine',
          freq: 390,
          endFreq: 780,
          duration: 0.12,
          startTime: now + 0.02,
          gain: 0.09,
        });
        break;
      }

      case 'coin': {
        playTone(ctx, {
          type: 'sine',
          freq: 988, // B5
          duration: 0.09,
          gain: 0.15,
          attack: 0.005,
        });
        playTone(ctx, {
          type: 'sine',
          freq: 1319, // E6
          duration: 0.22,
          startTime: now + 0.065,
          gain: 0.16,
          attack: 0.005,
        });
        playTone(ctx, {
          type: 'triangle',
          freq: 1976, // B6 brilho
          duration: 0.14,
          startTime: now + 0.09,
          gain: 0.06,
        });
        break;
      }

      case 'slice': {
        playNoiseBurst(ctx, {
          duration: 0.11,
          gain: 0.16,
          filterFreq: 3200,
          endFilterFreq: 650,
          filterType: 'bandpass',
        });
        playTone(ctx, {
          type: 'sawtooth',
          freq: 640,
          endFreq: 210,
          duration: 0.09,
          gain: 0.07,
        });
        break;
      }

      case 'scare': {
        // Susto divertido de desenho animado ("uiii!")
        playTone(ctx, {
          type: 'triangle',
          freq: 420,
          endFreq: 860,
          duration: 0.11,
          gain: 0.15,
        });
        playTone(ctx, {
          type: 'sine',
          freq: 820,
          endFreq: 520,
          duration: 0.13,
          startTime: now + 0.09,
          gain: 0.11,
        });
        break;
      }

      case 'gameover': {
        // Descida amigável estilo cartoon ("tã-tã-tã-tããã")
        const notes = [392, 349, 311, 261];
        notes.forEach((f, idx) => {
          playTone(ctx, {
            type: idx === 3 ? 'triangle' : 'sine',
            freq: f,
            endFreq: idx === 3 ? f * 0.92 : f * 0.98,
            duration: idx === 3 ? 0.36 : 0.16,
            startTime: now + idx * 0.13,
            gain: 0.15,
          });
        });
        break;
      }

      case 'win': {
        // Fanfarra alegre de recorde / vitória
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((f, idx) => {
          playTone(ctx, {
            type: 'triangle',
            freq: f,
            duration: idx === 3 ? 0.42 : 0.14,
            startTime: now + idx * 0.095,
            gain: 0.16,
          });
        });
        playTone(ctx, {
          type: 'sine',
          freq: 1318.5,
          duration: 0.35,
          startTime: now + 0.3,
          gain: 0.08,
        });
        break;
      }

      case 'unlock': {
        // Brilho mágico de boneco desbloqueado
        const notes = [587.33, 739.99, 880, 1174.66, 1479.98];
        notes.forEach((f, idx) => {
          playTone(ctx, {
            type: 'sine',
            freq: f,
            duration: 0.24,
            startTime: now + idx * 0.06,
            gain: 0.12,
          });
        });
        playTone(ctx, {
          type: 'triangle',
          freq: 1760,
          duration: 0.32,
          startTime: now + 0.28,
          gain: 0.08,
        });
        break;
      }

      case 'turbo': {
        playTone(ctx, {
          type: 'sawtooth',
          freq: 220,
          endFreq: 980,
          duration: 0.32,
          gain: 0.11,
        });
        playTone(ctx, {
          type: 'triangle',
          freq: 440,
          endFreq: 1320,
          duration: 0.28,
          startTime: now + 0.04,
          gain: 0.11,
        });
        playNoiseBurst(ctx, {
          duration: 0.25,
          startTime: now + 0.02,
          gain: 0.09,
          filterFreq: 700,
          endFilterFreq: 3500,
        });
        break;
      }

      case 'spring': {
        // Mola boing clássica!
        playTone(ctx, {
          type: 'sine',
          freq: 210,
          endFreq: 760,
          duration: 0.18,
          gain: 0.17,
        });
        playTone(ctx, {
          type: 'triangle',
          freq: 360,
          endFreq: 920,
          duration: 0.2,
          startTime: now + 0.06,
          gain: 0.12,
        });
        playTone(ctx, {
          type: 'sine',
          freq: 620,
          endFreq: 1080,
          duration: 0.16,
          startTime: now + 0.12,
          gain: 0.08,
        });
        break;
      }

      case 'hit': {
        playTone(ctx, {
          type: 'square',
          freq: 190,
          endFreq: 70,
          duration: 0.16,
          gain: 0.13,
        });
        playNoiseBurst(ctx, {
          duration: 0.12,
          gain: 0.14,
          filterFreq: 900,
          endFilterFreq: 200,
          filterType: 'lowpass',
        });
        break;
      }

      case 'button': {
        playTone(ctx, {
          type: 'sine',
          freq: 560,
          endFreq: 740,
          duration: 0.065,
          gain: 0.11,
          attack: 0.005,
        });
        break;
      }
    }
  } catch {
    // Evita que falhas de áudio quebrem os jogos
  }
}
