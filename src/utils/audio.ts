import type { SoundEffect } from '../types/arcade';

type ExtendedAudioContextState = AudioContextState | 'interrupted';

let audioCtx: AudioContext | null = null;
let globalSoundEnabled = true;
let listenersInstalled = false;
let silentUnlockPlayed = false;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      audioCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  return audioCtx;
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
    silentUnlockPlayed = true;
  } catch {
    // Silencioso
  }
}

export function unlockAudio(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const wasPaused = isContextPaused(ctx);
  if (wasPaused) {
    ctx.resume().catch(() => {
      // Ignora erro caso o navegador ainda exija interação do usuário
    });
  }

  // No iOS Safari, tocar um buffer silencioso de 1 sample no primeiro gesto
  // (ou após interrupção do sistema) destrava o AudioContext de vez.
  if (!silentUnlockPlayed || wasPaused) {
    playSilentBuffer(ctx);
  }
}

function handleGestureUnlock(): void {
  const ctx = getAudioContext();
  if (!ctx || !silentUnlockPlayed || isContextPaused(ctx)) {
    unlockAudio();
  }
}

function handleVisibilityChange(): void {
  if (typeof document === 'undefined' || document.hidden) return;
  const ctx = audioCtx;
  if (ctx && isContextPaused(ctx)) {
    ctx.resume().catch(() => {});
  }
}

function handlePageShow(): void {
  const ctx = audioCtx;
  if (ctx && isContextPaused(ctx)) {
    ctx.resume().catch(() => {});
  }
}

function installGlobalAudioListeners(): void {
  if (listenersInstalled || typeof window === 'undefined') return;
  listenersInstalled = true;

  const passiveOpts: AddEventListenerOptions = { passive: true };
  window.addEventListener('touchstart', handleGestureUnlock, passiveOpts);
  window.addEventListener('touchend', handleGestureUnlock, passiveOpts);
  window.addEventListener('pointerdown', handleGestureUnlock, passiveOpts);
  window.addEventListener('click', handleGestureUnlock, passiveOpts);
  window.addEventListener('pageshow', handlePageShow, passiveOpts);

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityChange, passiveOpts);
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
  vol.connect(ctx.destination);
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
  vol.connect(ctx.destination);
  noise.start(now);
  noise.stop(now + opts.duration + 0.02);
}

export function playSfx(sfx: SoundEffect, enabled?: boolean): void {
  const isEnabled = enabled !== undefined ? enabled : globalSoundEnabled;
  if (!isEnabled) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  if (isContextPaused(ctx)) {
    ctx.resume().catch(() => {});
  }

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
