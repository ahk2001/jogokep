import { useEffect, useRef, useState, useCallback } from 'react';
import type { Expression, GameProps } from '../types/arcade';
import { CHARACTERS, preloadCharacterImages } from '../utils/assets';
import { getSafeDevicePixelRatio } from '../utils/device';
import { CharacterAvatar } from '../components/CharacterAvatar';
import {
  ITEM_CONFIGS,
  type ActiveItem,
  type FloatingText,
  type FlyingCoin,
  type ItemKind,
  type MissMarker,
  type Particle,
  type SlashFlash,
  type SlicedHalf,
  type TrailPoint,
} from './cortaTudo/types';
import { drawThemedBackground, THEME_STYLES } from './cortaTudo/themes';
import { drawItem, drawSlicedHalf } from './cortaTudo/drawItems';

const EASY_DURATION = 60;
const CHALLENGE_LIVES = 3;
const COMBO_WINDOW = 0.65;
const TRAIL_MAX_AGE = 0.18;
const MAX_TRAIL_POINTS = 22;
const SCARE_SOUND_COOLDOWN = 2.0;

const GOOD_ITEM_KINDS: ItemKind[] = [
  'melancia',
  'abacaxi',
  'morango',
  'laranja',
  'estrela',
  'cupcake',
  'rosquinha',
  'futebol',
  'bloco',
  'anel',
];

function distPointToSegmentSq(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) {
    const ex = px - x1;
    const ey = py - y1;
    return ex * ex + ey * ey;
  }
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  if (t < 0) t = 0;
  else if (t > 1) t = 1;
  const cx = x1 + t * dx;
  const cy = y1 + t * dy;
  const ex = px - cx;
  const ey = py - cy;
  return ex * ex + ey * ey;
}

function pickWeightedGoodKind(themeId: string): ItemKind {
  // Give a playful thematic boost so players see items matching their hero!
  const weights = GOOD_ITEM_KINDS.map((kind) => {
    let w = ITEM_CONFIGS[kind].weight;
    if (themeId === 'campo' && kind === 'futebol') w *= 2.2;
    if (themeId === 'minecraft' && kind === 'bloco') w *= 2.2;
    if (themeId === 'rosa' && (kind === 'cupcake' || kind === 'estrela' || kind === 'rosquinha'))
      w *= 1.6;
    if (themeId === 'magico' && (kind === 'estrela' || kind === 'anel')) w *= 1.7;
    if (themeId === 'velocidade' && kind === 'anel') w *= 2.1;
    if (themeId === 'praia' && (kind === 'abacaxi' || kind === 'melancia')) w *= 1.6;
    return { kind, w };
  });

  const total = weights.reduce((acc, item) => acc + item.w, 0);
  let r = Math.random() * total;
  for (const item of weights) {
    r -= item.w;
    if (r <= 0) return item.kind;
  }
  return 'melancia';
}

interface GameHudState {
  score: number;
  coins: number;
  timeLeft: number;
  lives: number;
  combo: number;
  paused: boolean;
  ending: boolean;
  endBanner: string;
  showHint: boolean;
  expression: Expression;
  avatarMood: 'idle' | 'combo' | 'scare' | 'derrota';
  bubble: string | null;
  coinPulse: number;
  scorePulse: number;
  dangerFlash: boolean;
  level: number;
}

export default function CortaTudo({
  player,
  playerName,
  character,
  difficulty,
  soundEnabled,
  playSound,
  onGameOver,
  onExit,
  bestScore,
}: GameProps) {
  const isEasy = difficulty === 'easy';
  const coinMultiplier = isEasy ? 1 : 1.5;
  const charMeta = CHARACTERS[character];
  const theme = THEME_STYLES[charMeta.themeId] ?? THEME_STYLES.default;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const coinBadgeRef = useRef<HTMLDivElement | null>(null);

  // Keep latest callbacks/props in refs so the 60fps loop never restarts unnecessarily
  const playSoundRef = useRef(playSound);
  const onGameOverRef = useRef(onGameOver);
  const soundEnabledRef = useRef(soundEnabled);
  useEffect(() => {
    playSoundRef.current = playSound;
  }, [playSound]);
  useEffect(() => {
    onGameOverRef.current = onGameOver;
  }, [onGameOver]);
  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const [hud, setHud] = useState<GameHudState>({
    score: 0,
    coins: 0,
    timeLeft: EASY_DURATION,
    lives: CHALLENGE_LIVES,
    combo: 0,
    paused: false,
    ending: false,
    endBanner: '',
    showHint: true,
    expression: 'feliz',
    avatarMood: 'idle',
    bubble: null,
    coinPulse: 0,
    scorePulse: 0,
    dangerFlash: false,
    level: 1,
  });
  const [isCompact, setIsCompact] = useState(false);

  // Mutable simulation state inside ref
  const simRef = useRef({
    width: 800,
    height: 600,
    dpr: 1,
    time: 0,
    elapsedPlay: 0,
    challengeLevel: 1,
    score: 0,
    coins: 0,
    coinCredit: 0,
    sliceCoinProgress: 0,
    timeLeft: EASY_DURATION,
    lives: CHALLENGE_LIVES,
    nextId: 1,
    spawnTimer: 0.65,
    items: [] as ActiveItem[],
    halves: [] as SlicedHalf[],
    particles: [] as Particle[],
    trailsByPointer: new Map<number, TrailPoint[]>(),
    pointers: new Map<number, { x: number; y: number; t: number; isDown: boolean }>(),
    floatingTexts: [] as FloatingText[],
    flyingCoins: [] as FlyingCoin[],
    slashFlashes: [] as SlashFlash[],
    missMarkers: [] as MissMarker[],
    comboCount: 0,
    comboTimer: 0,
    shakeTime: 0,
    shakeMagnitude: 0,
    hitFlashAlpha: 0,
    bombFlashAlpha: 0,
    expression: 'feliz' as Expression,
    avatarMood: 'idle' as 'idle' | 'combo' | 'scare' | 'derrota',
    moodTimer: 0,
    scareSoundCooldown: 0,
    lastDisplayedSec: EASY_DURATION,
    paused: false,
    ending: false,
    finished: false,
    hintDismissed: false,
    coinPulse: 0,
    scorePulse: 0,
    bubbleText: null as string | null,
    bubbleTimer: 0,
    gameoverTimeoutId: null as number | null,
    lastHudSyncTime: 0,
    bombPresentPrev: false,
  });

  // Preload images for the player & selected hero
  useEffect(() => {
    preloadCharacterImages([player, character]);
  }, [player, character]);

  const togglePause = useCallback(() => {
    const sim = simRef.current;
    if (sim.ending || sim.finished) return;
    sim.paused = !sim.paused;
    sim.pointers.clear();
    sim.trailsByPointer.clear();
    playSoundRef.current('button');
    setHud((prev) => ({ ...prev, paused: sim.paused }));
  }, []);

  // Keyboard pause support (P / Escape) + safe auto-pause on app hide / blur
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
        togglePause();
      }
    };

    const autoPauseIfActive = () => {
      const sim = simRef.current;
      if (!sim.paused && !sim.ending && !sim.finished) {
        sim.paused = true;
        sim.pointers.clear();
        sim.trailsByPointer.clear();
        setHud((prev) => ({ ...prev, paused: true }));
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        autoPauseIfActive();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('blur', autoPauseIfActive);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('blur', autoPauseIfActive);
    };
  }, [togglePause]);

  // Main game loop and pointer interactions
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const sim = simRef.current;
    let cachedRect: DOMRect = canvas.getBoundingClientRect();

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      cachedRect = canvas.getBoundingClientRect();
      const w = Math.max(280, Math.floor(rect.width));
      const h = Math.max(260, Math.floor(rect.height));
      const dpr = getSafeDevicePixelRatio();
      const targetW = Math.floor(w * dpr);
      const targetH = Math.floor(h * dpr);
      const bufferChanged = canvas.width !== targetW || canvas.height !== targetH;
      const sizeChanged = sim.width !== w || sim.height !== h || sim.dpr !== dpr;

      if (bufferChanged || sizeChanged) {
        sim.width = w;
        sim.height = h;
        sim.dpr = dpr;
        if (bufferChanged) {
          canvas.width = targetW;
          canvas.height = targetH;
          canvas.style.width = `${w}px`;
          canvas.style.height = `${h}px`;
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        setIsCompact(w < 540 || h < 460);
      }
    };

    const getGravity = (h: number, elapsedPlay: number, challengeLevel = 1) => {
      // Scale gravity proportionally to viewport height so arcs feel crisp in portrait & landscape
      const heightFactor = Math.max(0.68, Math.min(1.22, h / 620));
      if (isEasy) {
        return 600 * heightFactor;
      }
      // Começa mais suave (próximo ao Fácil) e acelera progressivamente com tempo e nível
      const base = 620 + Math.min(440, elapsedPlay * 5.2 + (challengeLevel - 1) * 32);
      return base * heightFactor;
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);

    const getCoinTarget = () => {
      const badge = coinBadgeRef.current;
      if (!badge) return { x: sim.width * 0.35, y: 34 };
      const bRect = badge.getBoundingClientRect();
      return {
        x: bRect.left - cachedRect.left + bRect.width * 0.5,
        y: bRect.top - cachedRect.top + bRect.height * 0.5,
      };
    };

    const setExpressionMood = (
      expr: Expression,
      mood: 'idle' | 'combo' | 'scare' | 'derrota',
      duration: number,
      bubble?: string
    ) => {
      if (sim.ending && expr !== 'derrota') return;
      sim.expression = expr;
      sim.avatarMood = mood;
      sim.moodTimer = duration;
      if (bubble) {
        sim.bubbleText = bubble;
        sim.bubbleTimer = Math.max(duration, 0.9);
      }
      setHud((prev) => ({
        ...prev,
        expression: expr,
        avatarMood: mood,
        bubble: bubble ?? sim.bubbleText,
      }));
    };

    const triggerScare = (playAudio: boolean, bubble = 'CUIDADO!') => {
      if (sim.ending) return;
      setExpressionMood('susto', 'scare', 1.05, bubble);
      if (playAudio && sim.scareSoundCooldown <= 0) {
        sim.scareSoundCooldown = SCARE_SOUND_COOLDOWN;
        playSoundRef.current('scare');
      }
    };

    const addFloatingText = (
      x: number,
      y: number,
      text: string,
      color: string,
      size = 26,
      strokeColor = '#0f172a'
    ) => {
      sim.floatingTexts.push({
        x: Math.max(58, Math.min(sim.width - 58, x)),
        y: Math.max(115, Math.min(sim.height - 60, y)),
        vy: -78,
        text,
        color,
        strokeColor,
        size,
        life: 0,
        maxLife: 0.95,
        scale: 0.65,
      });
    };

    const spawnBurstParticles = (
      x: number,
      y: number,
      colors: string[],
      count: number,
      speedScale = 1,
      starBoost = false
    ) => {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const speed = (110 + Math.random() * 240) * speedScale;
        const col = colors[i % colors.length];
        const shapeRoll = Math.random();
        const shape =
          starBoost && shapeRoll < 0.45
            ? 'star'
            : shapeRoll < 0.72
              ? 'circle'
              : 'spark';
        sim.particles.push({
          x,
          y,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed - 60,
          size: 5 + Math.random() * 8,
          color: col,
          alpha: 1,
          life: 0,
          maxLife: 0.48 + Math.random() * 0.42,
          gravity: shape === 'star' ? 280 : 540,
          shape,
          rotation: Math.random() * Math.PI * 2,
          vRotation: (Math.random() - 0.5) * 10,
        });
      }
      // Expanding splash ring
      sim.particles.push({
        x,
        y,
        vx: 0,
        vy: 0,
        size: 16,
        color: colors[0] ?? '#ffffff',
        alpha: 0.9,
        life: 0,
        maxLife: 0.3,
        gravity: 0,
        shape: 'ring',
        rotation: 0,
        vRotation: 0,
      });
    };

    const spawnFlyingCoins = (x: number, y: number, count: number) => {
      const target = getCoinTarget();
      const visualCount = Math.min(6, Math.max(1, count));
      for (let i = 0; i < visualCount; i++) {
        const spreadX = (Math.random() - 0.5) * 120;
        sim.flyingCoins.push({
          startX: x + (Math.random() - 0.5) * 20,
          startY: y + (Math.random() - 0.5) * 20,
          targetX: target.x,
          targetY: target.y,
          ctrlX: (x + target.x) * 0.5 + spreadX,
          ctrlY: Math.min(y, target.y) - 60 - Math.random() * 80,
          t: -i * 0.08,
          duration: 0.52 + i * 0.04,
        });
      }
    };

    const triggerEndGame = (banner: string, reason: string, isTimeWin: boolean) => {
      if (sim.ending || sim.finished) return;
      sim.ending = true;
      sim.pointers.clear();
      sim.trailsByPointer.clear();
      sim.expression = 'derrota';
      sim.avatarMood = 'derrota';
      sim.bubbleText = isTimeWin ? 'ACABOU!' : 'OPS!';
      sim.bubbleTimer = 1.5;

      playSoundRef.current(isTimeWin ? 'win' : 'gameover');

      setHud((prev) => ({
        ...prev,
        ending: true,
        endBanner: banner,
        expression: 'derrota',
        avatarMood: 'derrota',
        bubble: sim.bubbleText,
        score: sim.score,
        coins: sim.coins,
        lives: sim.lives,
        timeLeft: Math.max(0, Math.ceil(sim.timeLeft)),
      }));

      sim.gameoverTimeoutId = window.setTimeout(() => {
        if (sim.finished) return;
        sim.finished = true;
        onGameOverRef.current({
          score: sim.score,
          coins: sim.coins,
          reason,
        });
      }, 900);
    };

    const spawnItem = (kind: ItemKind, idx: number, total: number) => {
      const cfg = ITEM_CONFIGS[kind];
      const w = sim.width;
      const h = sim.height;
      const isLandscape = w > h * 1.25;
      const scale = Math.max(0.72, Math.min(1.16, Math.min(w, h) / 600));
      const radius = Math.max(24, cfg.baseRadius * scale);

      const safeMarginX = Math.max(radius + 20, w * (w < 460 ? 0.1 : 0.12));
      const usableW = Math.max(100, w - safeMarginX * 2);
      const laneFrac = total === 1 ? 0.5 + (Math.random() - 0.5) * 0.5 : idx / (total - 1);
      const jitter = (Math.random() - 0.5) * Math.min(w * 0.18, usableW * 0.24);
      const x = Math.max(safeMarginX, Math.min(w - safeMarginX, safeMarginX + laneFrac * usableW + jitter));
      const y = h + radius + 20 + Math.random() * Math.min(44, h * 0.08);

      // Launch proportionally into the sweet middle zone of both portrait and landscape viewports
      const gravity = getGravity(h, sim.elapsedPlay, sim.challengeLevel);
      const minPeakFrac = isLandscape ? (isEasy ? 0.28 : 0.24) : (isEasy ? 0.24 : 0.2);
      const maxPeakFrac = isLandscape ? (isEasy ? 0.48 : 0.44) : (isEasy ? 0.44 : 0.4);
      const peakY = h * (minPeakFrac + Math.random() * (maxPeakFrac - minPeakFrac));
      const riseDist = Math.max(120, y - peakY);
      const vy = -Math.sqrt(2 * gravity * riseDist);

      // Gentle arc scaled to viewport width so items stay easily sliceable on narrow phones
      const lvlBoost = isEasy ? 0 : Math.min(6, sim.challengeLevel - 1);
      const centerBias = (w * 0.5 - x) * (0.42 + Math.random() * 0.4);
      const randomVx = (Math.random() - 0.5) * Math.min(w * 0.28, isEasy ? 90 : 95 + lvlBoost * 10);
      const maxVx = w * (isEasy ? 0.28 : Math.min(0.38, 0.28 + lvlBoost * 0.016));
      const vx = Math.max(-maxVx, Math.min(maxVx, centerBias + randomVx));

      const item: ActiveItem = {
        id: sim.nextId++,
        kind,
        x,
        y,
        vx,
        vy,
        radius,
        angle: (Math.random() - 0.5) * 0.6,
        vAngle: (Math.random() < 0.5 ? -1 : 1) * (1.1 + Math.random() * (isEasy ? 1.8 : 1.7 + lvlBoost * 0.28)),
        sliced: false,
        missed: false,
        hasEnteredScreen: false,
        spawnTime: sim.time,
        sparklePhase: Math.random() * Math.PI * 2,
        points: cfg.points,
        coins: cfg.coins,
        splashColors: cfg.splashColors,
        label: cfg.label,
      };
      sim.items.push(item);

      if (kind === 'bomba') {
        triggerScare(true, 'BOMBA!');
      }
    };

    const spawnWave = () => {
      const lvl = isEasy ? 1 : sim.challengeLevel;
      const lvlBoost = isEasy ? 0 : Math.min(6, lvl - 1);
      const progress = Math.min(1, (sim.elapsedPlay + lvlBoost * 8) / 75);
      // No Desafio também dá um respiro inicial antes das primeiras bombas (4.5s)
      const allowBomb = sim.elapsedPlay > 4.5;

      let count = 1;
      const roll = Math.random();
      if (isEasy) {
        if (roll < 0.32) count = 1;
        else if (roll < 0.8) count = 2;
        else count = 3;
      } else if (lvl === 1) {
        // Começo mais leve e gostoso: 1 ou 2 itens
        count = roll < 0.48 ? 1 : 2;
      } else if (lvl === 2) {
        count = roll < 0.18 ? 1 : roll < 0.72 ? 2 : 3;
      } else if (lvl === 3) {
        count = roll < 0.35 ? 2 : roll < 0.82 ? 3 : 4;
      } else {
        count = roll < 0.2 ? 2 : roll < 0.58 ? 3 : roll < 0.88 ? 4 : 5;
      }

      const kinds: ItemKind[] = [];
      let bombCount = 0;
      const bombChance = isEasy ? 0.12 : Math.min(0.28, 0.1 + progress * 0.18);
      const maxBombs = isEasy
        ? 1
        : lvl <= 2
          ? 1
          : count >= 5 && lvl >= 5
            ? 3
            : count >= 4
              ? 2
              : 1;

      for (let i = 0; i < count; i++) {
        if (allowBomb && bombCount < maxBombs && Math.random() < bombChance) {
          kinds.push('bomba');
          bombCount++;
        } else {
          kinds.push(pickWeightedGoodKind(theme.id));
        }
      }

      // Guarantee at least one fun cuttable item per wave (2+ when waves are huge)
      const goodCount = kinds.filter((k) => k !== 'bomba').length;
      if (goodCount === 0) {
        kinds[0] = pickWeightedGoodKind(theme.id);
      } else if (!isEasy && count >= 4 && goodCount < 2) {
        const bombIdx = kinds.indexOf('bomba');
        if (bombIdx !== -1) kinds[bombIdx] = pickWeightedGoodKind(theme.id);
      }

      // Shuffle order slightly
      kinds.sort(() => Math.random() - 0.5);
      kinds.forEach((k, i) => spawnItem(k, i, kinds.length));

      // Schedule next wave (começa suave e acelera continuamente no Desafio)
      if (isEasy) {
        sim.spawnTimer = 1.45 + Math.random() * 0.55;
      } else {
        const base = Math.max(0.62, 1.55 - progress * 0.82 - lvlBoost * 0.04);
        const jitter = Math.max(0.22, 0.45 - progress * 0.18);
        sim.spawnTimer = base + Math.random() * jitter;
      }
    };

    const handleSliceItem = (item: ActiveItem, sliceAngle: number) => {
      item.sliced = true;
      if (!sim.hintDismissed) {
        sim.hintDismissed = true;
        setHud((prev) => ({ ...prev, showHint: false }));
      }

      // BOMB HIT!
      if (item.kind === 'bomba') {
        sim.comboCount = 0;
        sim.comboTimer = 0;
        sim.shakeTime = 0.42;
        sim.shakeMagnitude = isEasy ? 12 : 18;
        sim.bombFlashAlpha = 0.6;
        spawnBurstParticles(
          item.x,
          item.y,
          ['#ef4444', '#f97316', '#fde047', '#1e293b', '#ffffff'],
          34,
          1.35,
          true
        );

        if (isEasy) {
          // Friendly mode: NO instant death! Lose 10 pts & 3s with scare reaction
          sim.score = Math.max(0, sim.score - 10);
          sim.timeLeft = Math.max(0, sim.timeLeft - 3);
          sim.scareSoundCooldown = SCARE_SOUND_COOLDOWN;
          playSoundRef.current('scare');
          playSoundRef.current('hit');
          addFloatingText(item.x, item.y - 12, 'OPA! BOMBA!', '#fde047', 30, '#991b1b');
          addFloatingText(item.x, item.y + 24, '-10 pts • -3s', '#fca5a5', 22, '#450a0a');
          setExpressionMood('susto', 'scare', 1.35, 'OPA!');
          if (sim.timeLeft <= 0) {
            triggerEndGame('FIM DO TEMPO!', `O tempo acabou! Mandou bem, ${playerName}!`, true);
          }
        } else {
          // Challenge mode: Lose 1 heart!
          sim.lives = Math.max(0, sim.lives - 1);
          playSoundRef.current('hit');
          addFloatingText(item.x, item.y - 10, 'BUM! -1 VIDA', '#fecaca', 32, '#7f1d1d');
          setExpressionMood('susto', 'scare', 1.15, 'CUIDADO!');
          if (sim.lives <= 0) {
            triggerEndGame(
              'BUM! BOMBA!',
              `As vidas acabaram! Você mandou super bem, ${playerName}!`,
              false
            );
          }
        }
        return;
      }

      // GOOD ITEM SLICED!
      sim.comboCount += 1;
      sim.comboTimer = COMBO_WINDOW;

      // Split into two rotating halves perpendicular to swipe direction
      const nx = -Math.sin(sliceAngle);
      const ny = Math.cos(sliceAngle);
      const splitSpeed = 120 + Math.random() * 55;
      for (const side of [-1, 1] as const) {
        sim.halves.push({
          kind: item.kind,
          side,
          x: item.x + nx * side * 8,
          y: item.y + ny * side * 8,
          vx: item.vx * 0.5 + nx * side * splitSpeed,
          vy: item.vy * 0.35 - 110 + ny * side * 40,
          radius: item.radius,
          angle: item.angle,
          vAngle: side * (3.2 + Math.random() * 2.5),
          sliceAngle: sliceAngle - item.angle,
          alpha: 1,
        });
      }

      // Slash flash & juicy burst particles
      sim.slashFlashes.push({
        x: item.x,
        y: item.y,
        angle: sliceAngle,
        length: item.radius * 3.1,
        color: item.splashColors[0] ?? '#ffffff',
        life: 0,
        maxLife: 0.24,
      });

      const isBonusRing = item.kind === 'anel';
      const isStar = item.kind === 'estrela';
      spawnBurstParticles(
        item.x,
        item.y,
        item.splashColors,
        isBonusRing ? 24 : 18,
        isBonusRing ? 1.2 : 1.0,
        isBonusRing || isStar
      );

      // Score & coins calculation (1 moeda a cada 4 frutas; anel especial paga direto)
      const basePts = item.points;
      sim.score += basePts;
      let earnedCoins = 0;
      if (isBonusRing) {
        sim.coinCredit += coinMultiplier;
      } else {
        sim.sliceCoinProgress += 1;
        if (sim.sliceCoinProgress >= 4) {
          sim.sliceCoinProgress -= 4;
          sim.coinCredit += coinMultiplier;
        }
      }
      const wholeItemCoins = Math.floor(sim.coinCredit);
      if (wholeItemCoins > 0) {
        sim.coinCredit -= wholeItemCoins;
        sim.coins += wholeItemCoins;
        earnedCoins = wholeItemCoins;
      }
      sim.scorePulse = 1;
      if (earnedCoins > 0) {
        sim.coinPulse = 1;
      }

      if (isBonusRing) {
        playSoundRef.current('coin');
        addFloatingText(item.x, item.y - 18, `+${basePts} ANEL!`, '#fef08a', 28, '#92400e');
        if (earnedCoins > 0) {
          addFloatingText(
            item.x,
            item.y + 18,
            `+${earnedCoins} ${earnedCoins === 1 ? 'moeda' : 'moedas'}`,
            '#fde047',
            20,
            '#78350f'
          );
        }
      } else {
        playSoundRef.current('slice');
        addFloatingText(item.x, item.y - 6, `+${basePts}`, '#ffffff', 26, '#0f172a');
      }

      if (earnedCoins > 0) {
        spawnFlyingCoins(item.x, item.y, earnedCoins);
      }

      // Combo celebration (3+!)
      if (sim.comboCount >= 3) {
        const comboBonus = sim.comboCount * 5;
        sim.coinCredit += (sim.comboCount >= 5 ? 2 : 1) * coinMultiplier;
        const comboCoins = Math.floor(sim.coinCredit);
        if (comboCoins > 0) {
          sim.coinCredit -= comboCoins;
          sim.coins += comboCoins;
          sim.coinPulse = 1;
        }
        sim.score += comboBonus;
        sim.shakeTime = Math.max(sim.shakeTime, 0.2);
        sim.shakeMagnitude = Math.max(sim.shakeMagnitude, Math.min(10, 4 + sim.comboCount));
        sim.hitFlashAlpha = Math.max(sim.hitFlashAlpha, 0.14);

        const label =
          sim.comboCount >= 6
            ? `LENDÁRIO! x${sim.comboCount}`
            : sim.comboCount >= 4
              ? `UAAAU! x${sim.comboCount}`
              : `COMBO x${sim.comboCount}!`;

        addFloatingText(
          item.x,
          item.y - 46,
          label,
          sim.comboCount >= 5 ? '#f472b6' : '#fde047',
          32 + Math.min(10, sim.comboCount * 2),
          '#1e1b4b'
        );
        addFloatingText(
          item.x,
          item.y + 30,
          `+${comboBonus} pts • +${comboCoins} 🪙`,
          '#a7f3d0',
          20,
          '#064e3b'
        );
        spawnFlyingCoins(item.x, item.y, comboCoins);
        playSoundRef.current('coin');
        setExpressionMood(
          'feliz',
          'combo',
          1.05,
          sim.comboCount >= 5 ? 'UAAAU!' : `x${sim.comboCount}!`
        );
      } else if (isBonusRing || isStar) {
        setExpressionMood('feliz', 'combo', 0.75, 'ISSAA!');
      } else if (sim.expression === 'susto' && sim.moodTimer < 0.35) {
        setExpressionMood('feliz', 'idle', 0.4);
      }
    };

    const checkSliceSegment = (
      x1: number,
      y1: number,
      x2: number,
      y2: number
    ) => {
      if (sim.paused || sim.ending) return;
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dist = Math.hypot(dx, dy);
      if (dist < 1) return;
      const sliceAngle = Math.atan2(dy, dx);
      const goodHitboxMult = isEasy ? 1.45 : 1.28;
      const bombHitboxMult = 0.95;

      for (const item of sim.items) {
        if (item.sliced) continue;
        const dSq = distPointToSegmentSq(item.x, item.y, x1, y1, x2, y2);
        const mult = item.kind === 'bomba' ? bombHitboxMult : goodHitboxMult;
        const hitR = item.radius * mult;
        if (dSq <= hitR * hitR) {
          handleSliceItem(item, sliceAngle);
        } else if (item.kind === 'bomba') {
          // Near-miss scare reaction!
          const scareR = item.radius * 2.45;
          if (dSq <= scareR * scareR) {
            triggerScare(true, 'UFA!');
          }
        }
      }
    };

    const checkInstantTapSlice = (x: number, y: number) => {
      if (sim.paused || sim.ending) return;
      const goodHitboxMult = isEasy ? 1.38 : 1.22;
      for (const item of sim.items) {
        if (item.sliced || item.kind === 'bomba') continue;
        const dx = item.x - x;
        const dy = item.y - y;
        const hitR = item.radius * goodHitboxMult;
        if (dx * dx + dy * dy <= hitR * hitR) {
          handleSliceItem(item, -Math.PI / 4);
        }
      }
    };

    const getCanvasPos = (clientX: number, clientY: number) => {
      return {
        x: clientX - cachedRect.left,
        y: clientY - cachedRect.top,
      };
    };

    const addTrailAndSlice = (
      pointerId: number,
      x: number,
      y: number,
      intensity: number,
      isDown: boolean,
      eventNowSec: number
    ) => {
      const prev = sim.pointers.get(pointerId);
      if (prev && eventNowSec - prev.t < 0.25) {
        const dx = x - prev.x;
        const dy = y - prev.y;
        const moveDist = Math.hypot(dx, dy);
        if (moveDist >= 1.2) {
          checkSliceSegment(prev.x, prev.y, x, y);
          // Emit tiny spark glitter along fast blade strokes
          if (moveDist > 14 && Math.random() < 0.55) {
            const col =
              theme.trailColors[Math.floor(Math.random() * theme.trailColors.length)];
            sim.particles.push({
              x,
              y,
              vx: (Math.random() - 0.5) * 90,
              vy: (Math.random() - 0.5) * 90,
              size: 3 + Math.random() * 4,
              color: col,
              alpha: 0.95,
              life: 0,
              maxLife: 0.22 + Math.random() * 0.16,
              gravity: 80,
              shape: Math.random() < 0.5 ? 'star' : 'circle',
              rotation: Math.random() * Math.PI * 2,
              vRotation: 4,
            });
          }
        }
      }

      let pts = sim.trailsByPointer.get(pointerId);
      if (!pts) {
        pts = [];
        sim.trailsByPointer.set(pointerId, pts);
      }
      pts.push({ x, y, t: eventNowSec, intensity });
      if (pts.length > MAX_TRAIL_POINTS) pts.shift();
      sim.pointers.set(pointerId, { x, y, t: eventNowSec, isDown });
    };

    const onPointerDown = (e: PointerEvent) => {
      if (sim.paused || sim.ending) return;
      // Refresh cached rect once per stroke (no layout thrashing during pointermove!)
      cachedRect = canvas.getBoundingClientRect();
      try {
        canvas.setPointerCapture?.(e.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported or already lost
      }
      const eventNowSec = performance.now() / 1000;
      const pos = getCanvasPos(e.clientX, e.clientY);
      sim.pointers.set(e.pointerId, { x: pos.x, y: pos.y, t: eventNowSec, isDown: true });
      sim.trailsByPointer.set(e.pointerId, [
        { x: pos.x, y: pos.y, t: eventNowSec, intensity: 1 },
      ]);
      // Slice good items immediately on direct tap/touchdown!
      checkInstantTapSlice(pos.x, pos.y);
      if (!sim.hintDismissed) {
        sim.hintDismissed = true;
        setHud((prev) => ({ ...prev, showHint: false }));
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (sim.paused || sim.ending) return;
      const existing = sim.pointers.get(e.pointerId);
      const isDown = existing?.isDown ?? false;
      const isMouseHover = e.pointerType === 'mouse' && !isDown;
      if (!isDown && !isMouseHover) return;

      // Process all coalesced 60–120Hz touch samples in a single frame
      const events =
        typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : null;
      const sampleList = events && events.length > 0 ? events : [e];
      const baseNowSec = performance.now() / 1000;

      for (let i = 0; i < sampleList.length; i++) {
        const sample = sampleList[i];
        const pos = getCanvasPos(sample.clientX, sample.clientY);
        if (isMouseHover) {
          const prevPtr = sim.pointers.get(e.pointerId);
          const moveDist = prevPtr
            ? Math.hypot(pos.x - prevPtr.x, pos.y - prevPtr.y)
            : 99;
          const intensity = moveDist > 4 ? 0.94 : 0.5;
          addTrailAndSlice(e.pointerId, pos.x, pos.y, intensity, false, baseNowSec);
        } else {
          addTrailAndSlice(e.pointerId, pos.x, pos.y, 1, true, baseNowSec);
        }
      }
    };

    const endPointer = (e: PointerEvent) => {
      sim.pointers.delete(e.pointerId);
      const pts = sim.trailsByPointer.get(e.pointerId);
      if (pts && pts.length === 0) {
        sim.trailsByPointer.delete(e.pointerId);
      }
    };

    // Keep touchstart FREE of preventDefault() so iOS/Android fire pointerdown immediately;
    // block page scroll/bounce strictly in touchmove.
    const preventTouchMove = (e: TouchEvent) => {
      if (e.cancelable) e.preventDefault();
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', endPointer);
    canvas.addEventListener('pointercancel', endPointer);
    canvas.addEventListener('pointerleave', endPointer);
    canvas.addEventListener('touchmove', preventTouchMove, { passive: false });

    // Start animation loop
    let rafId = 0;
    let lastTs = performance.now();

    const drawBladeTrail = () => {
      const nowSec = performance.now() / 1000;
      if (sim.trailsByPointer.size === 0) return;

      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      let trailIdx = 0;
      for (const [pointerId, pts] of sim.trailsByPointer.entries()) {
        if (pts.length < 2) {
          trailIdx++;
          continue;
        }
        const liveTip = sim.pointers.get(pointerId);
        const colorOffset = trailIdx * 1.7;
        // Fast 2-layer glowing neon blade per finger (stays glued to fingertip)
        for (let i = 1; i < pts.length; i++) {
          const p0 = pts[i - 1];
          const p1 = pts[i];
          const age = nowSec - p1.t;
          if (age > TRAIL_MAX_AGE || p1.t - p0.t > 0.25) continue;
          const lifeFrac = Math.max(0, 1 - age / TRAIL_MAX_AGE);
          const taper = lifeFrac * (0.4 + 0.6 * (i / pts.length)) * p1.intensity;

          const color =
            theme.trailColors[
              Math.floor((i * 0.8 + nowSec * 14 + colorOffset) % theme.trailColors.length)
            ];

          // Vivid neon blade aura/core
          ctx.strokeStyle = color;
          ctx.globalAlpha = lifeFrac * 0.85 * p1.intensity;
          ctx.lineWidth = Math.max(2, 18 * taper);
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();

          // Crisp bright white inner edge
          ctx.strokeStyle = '#ffffff';
          ctx.globalAlpha = lifeFrac * 0.98 * p1.intensity;
          ctx.lineWidth = Math.max(1, 5.5 * taper);
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }

        // Connect live tip immediately so the blade never lags behind the finger
        if (liveTip && pts.length > 0) {
          const tail = pts[pts.length - 1];
          if (Math.hypot(liveTip.x - tail.x, liveTip.y - tail.y) > 0.5) {
            ctx.strokeStyle = '#ffffff';
            ctx.globalAlpha = 1;
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.moveTo(tail.x, tail.y);
            ctx.lineTo(liveTip.x, liveTip.y);
            ctx.stroke();
          }
        }
        trailIdx++;
      }
      ctx.restore();
    };

    const drawParticle = (p: Particle) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);

      if (p.shape === 'ring') {
        ctx.strokeStyle = p.color;
        ctx.lineWidth = Math.max(1, 6 * p.alpha);
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.shape === 'star') {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        let rot = -Math.PI / 2;
        for (let i = 0; i < 4; i++) {
          ctx.lineTo(Math.cos(rot) * p.size, Math.sin(rot) * p.size);
          rot += Math.PI / 4;
          ctx.lineTo(Math.cos(rot) * p.size * 0.35, Math.sin(rot) * p.size * 0.35);
          rot += Math.PI / 4;
        }
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === 'spark') {
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size * 0.9, -p.size * 0.25, p.size * 1.8, p.size * 0.5);
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.58, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawFlyingCoinIcon = (x: number, y: number, scale: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      ctx.fillStyle = '#facc15';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(-3, -3, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const loop = (now: number) => {
      const rawDt = (now - lastTs) / 1000;
      lastTs = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));

      if (!sim.paused) {
        sim.time += dt;
        sim.scareSoundCooldown = Math.max(0, sim.scareSoundCooldown - dt);
        sim.shakeTime = Math.max(0, sim.shakeTime - dt);
        sim.hitFlashAlpha = Math.max(0, sim.hitFlashAlpha - dt * 1.2);
        sim.bombFlashAlpha = Math.max(0, sim.bombFlashAlpha - dt * 1.9);
        sim.coinPulse = Math.max(0, sim.coinPulse - dt * 4);
        sim.scorePulse = Math.max(0, sim.scorePulse - dt * 4);

        // Trim old trail points using real-time monotonic clock matching pointer timestamps
        const nowSec = performance.now() / 1000;
        for (const [pointerId, pts] of sim.trailsByPointer.entries()) {
          while (pts.length > 0 && nowSec - pts[0].t > TRAIL_MAX_AGE) {
            pts.shift();
          }
          if (pts.length === 0 && !sim.pointers.has(pointerId)) {
            sim.trailsByPointer.delete(pointerId);
          }
        }

        // Combo decay
        if (sim.comboTimer > 0) {
          sim.comboTimer -= dt;
          if (sim.comboTimer <= 0) {
            sim.comboCount = 0;
          }
        }

        // Avatar mood decay back to happy idle
        if (!sim.ending) {
          if (sim.moodTimer > 0) {
            sim.moodTimer -= dt;
            if (sim.moodTimer <= 0) {
              sim.expression = 'feliz';
              sim.avatarMood = 'idle';
            }
          }
          if (sim.bubbleTimer > 0) {
            sim.bubbleTimer -= dt;
            if (sim.bubbleTimer <= 0) {
              sim.bubbleText = null;
            }
          }
        }

        // Gameplay progression & spawning
        if (!sim.ending) {
          sim.elapsedPlay += dt;

          if (isEasy) {
            sim.timeLeft = Math.max(0, sim.timeLeft - dt);
            if (sim.timeLeft <= 0) {
              triggerEndGame('FIM DO TEMPO!', `Parabéns, ${playerName}! Você cortou tudo!`, true);
            }
          } else {
            // Sobe de nível progressivamente no Desafio (tempo + pontuação)
            const lvlProgress = sim.elapsedPlay / 14 + sim.score / 220;
            const nextLevel = 1 + Math.floor(lvlProgress);
            if (nextLevel > sim.challengeLevel) {
              sim.challengeLevel = nextLevel;
              const msg =
                nextLevel === 2
                  ? 'NÍVEL 2! ⚡'
                  : nextLevel === 3
                    ? 'NÍVEL 3! 🔥'
                    : `NÍVEL ${nextLevel}! 🚀`;
              addFloatingText(sim.width * 0.5, sim.height * 0.28, msg, '#fde047', 34, '#9a3412');
              spawnBurstParticles(
                sim.width * 0.5,
                sim.height * 0.28,
                ['#fde047', '#fb923c', '#f472b6', '#ffffff'],
                16,
                1.05,
                true
              );
              playSoundRef.current('turbo');
              setHud((prev) => ({ ...prev, level: nextLevel }));
            }
          }

          sim.spawnTimer -= dt;
          if (sim.spawnTimer <= 0) {
            spawnWave();
          }
        }

        // Update active items with proportional gravity
        const gravity = getGravity(sim.height, sim.elapsedPlay, sim.challengeLevel);
        let bombVisibleNow = false;

        for (let i = sim.items.length - 1; i >= 0; i--) {
          const item = sim.items[i];
          if (item.sliced) {
            sim.items.splice(i, 1);
            continue;
          }
          item.vy += gravity * dt;
          item.x += item.vx * dt;
          item.y += item.vy * dt;
          item.angle += item.vAngle * dt;

          if (item.y < sim.height - item.radius) {
            item.hasEnteredScreen = true;
          }

          if (
            item.kind === 'bomba' &&
            item.y < sim.height + item.radius * 0.4 &&
            item.y > -item.radius
          ) {
            bombVisibleNow = true;
          }

          // Fell below bottom edge
          if (item.hasEnteredScreen && item.vy > 0 && item.y > sim.height + item.radius + 36) {
            if (!isEasy && !sim.ending && item.kind !== 'bomba' && item.kind !== 'anel') {
              sim.lives = Math.max(0, sim.lives - 1);
              sim.missMarkers.push({
                x: Math.max(44, Math.min(sim.width - 44, item.x)),
                y: sim.height - 46,
                life: 0,
                maxLife: 0.9,
              });
              setExpressionMood('susto', 'scare', 0.85, 'OPS!');
              playSoundRef.current('hit');
              if (sim.lives <= 0) {
                triggerEndGame(
                  'FIM DAS VIDAS!',
                  `Que partida incrível, ${playerName}!`,
                  false
                );
              }
            }
            sim.items.splice(i, 1);
          }
        }

        // React with `susto` when a bomb newly enters view
        if (bombVisibleNow && !sim.bombPresentPrev && !sim.ending) {
          triggerScare(true, 'BOMBA!');
        }
        sim.bombPresentPrev = bombVisibleNow;

        // Update sliced halves
        for (let i = sim.halves.length - 1; i >= 0; i--) {
          const half = sim.halves[i];
          half.vy += 880 * dt;
          half.x += half.vx * dt;
          half.y += half.vy * dt;
          half.angle += half.vAngle * dt;
          half.alpha -= dt * 0.42;
          if (half.y > sim.height + 120 || half.alpha <= 0) {
            sim.halves.splice(i, 1);
          }
        }

        // Update particles
        for (let i = sim.particles.length - 1; i >= 0; i--) {
          const p = sim.particles[i];
          p.life += dt;
          const frac = p.life / p.maxLife;
          if (frac >= 1) {
            sim.particles.splice(i, 1);
            continue;
          }
          if (p.shape === 'ring') {
            p.size += dt * 195;
            p.alpha = 1 - frac;
          } else {
            p.vy += p.gravity * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.rotation += p.vRotation * dt;
            p.alpha = 1 - frac;
          }
        }

        // Update slash flashes
        for (let i = sim.slashFlashes.length - 1; i >= 0; i--) {
          const f = sim.slashFlashes[i];
          f.life += dt;
          if (f.life >= f.maxLife) sim.slashFlashes.splice(i, 1);
        }

        // Update flying coins
        for (let i = sim.flyingCoins.length - 1; i >= 0; i--) {
          const c = sim.flyingCoins[i];
          c.t += dt / c.duration;
          if (c.t >= 1) sim.flyingCoins.splice(i, 1);
        }

        // Update floating texts
        for (let i = sim.floatingTexts.length - 1; i >= 0; i--) {
          const ft = sim.floatingTexts[i];
          ft.life += dt;
          ft.y += ft.vy * dt;
          ft.vy *= 0.94;
          ft.scale = Math.min(1.08, ft.scale + dt * 3.8);
          if (ft.life >= ft.maxLife) sim.floatingTexts.splice(i, 1);
        }

        // Update miss markers
        for (let i = sim.missMarkers.length - 1; i >= 0; i--) {
          const mm = sim.missMarkers[i];
          mm.life += dt;
          if (mm.life >= mm.maxLife) sim.missMarkers.splice(i, 1);
        }

        // Periodically sync HUD state (smooth & lightweight for React)
        const secDisplay = Math.max(0, Math.ceil(sim.timeLeft));
        const shouldSync =
          sim.time - sim.lastHudSyncTime > 0.08 || secDisplay !== sim.lastDisplayedSec;
        if (shouldSync) {
          sim.lastHudSyncTime = sim.time;
          sim.lastDisplayedSec = secDisplay;
          setHud((prev) => ({
            ...prev,
            score: sim.score,
            coins: sim.coins,
            timeLeft: secDisplay,
            lives: sim.lives,
            combo: sim.comboCount,
            expression: sim.expression,
            avatarMood: sim.avatarMood,
            bubble: sim.bubbleText,
            coinPulse: sim.coinPulse,
            scorePulse: sim.scorePulse,
            dangerFlash: sim.bombFlashAlpha > 0.15,
          }));
        }
      }

      // ===== RENDER =====
      const w = sim.width;
      const h = sim.height;
      ctx.save();

      if (sim.shakeTime > 0) {
        const mag = sim.shakeMagnitude * (sim.shakeTime / 0.42);
        ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
      }

      // Background
      drawThemedBackground(ctx, w, h, theme, sim.time);

      // Sliced halves behind active items
      for (const half of sim.halves) {
        drawSlicedHalf(
          ctx,
          half.kind,
          half.side,
          half.x,
          half.y,
          half.radius,
          half.angle,
          half.sliceAngle,
          half.alpha
        );
      }

      // Whole flying items
      for (const item of sim.items) {
        if (!item.sliced) {
          drawItem(ctx, item.kind, item.x, item.y, item.radius, item.angle, sim.time);
        }
      }

      // Slash flash lines
      for (const f of sim.slashFlashes) {
        const frac = f.life / f.maxLife;
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.angle);
        ctx.globalAlpha = 1 - frac;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(0, 0, f.length * (0.65 + frac * 0.4), Math.max(1, 7 * (1 - frac)), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = f.color;
        ctx.lineWidth = Math.max(1, 4 * (1 - frac));
        ctx.stroke();
        ctx.restore();
      }

      // Splash & sparkle particles
      for (const p of sim.particles) {
        drawParticle(p);
      }

      // Glowing blade trail
      drawBladeTrail();

      // Flying coins curving toward HUD counter
      for (const c of sim.flyingCoins) {
        if (c.t < 0 || c.t > 1) continue;
        const u = 1 - c.t;
        const cx = u * u * c.startX + 2 * u * c.t * c.ctrlX + c.t * c.t * c.targetX;
        const cy = u * u * c.startY + 2 * u * c.t * c.ctrlY + c.t * c.t * c.targetY;
        const sc = 0.72 + Math.sin(c.t * Math.PI) * 0.5;
        drawFlyingCoinIcon(cx, cy, sc);
      }

      // Miss X markers (Challenge mode)
      for (const mm of sim.missMarkers) {
        const frac = mm.life / mm.maxLife;
        ctx.save();
        ctx.globalAlpha = 1 - frac;
        ctx.translate(mm.x, mm.y - frac * 18);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 13;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-18, -18);
        ctx.lineTo(18, 18);
        ctx.moveTo(18, -18);
        ctx.lineTo(-18, 18);
        ctx.stroke();
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(-18, -18);
        ctx.lineTo(18, 18);
        ctx.moveTo(18, -18);
        ctx.lineTo(-18, 18);
        ctx.stroke();
        ctx.restore();
      }

      // Floating juicy texts
      for (const ft of sim.floatingTexts) {
        const frac = ft.life / ft.maxLife;
        ctx.save();
        ctx.globalAlpha = frac < 0.7 ? 1 : (1 - frac) / 0.3;
        ctx.translate(ft.x, ft.y);
        ctx.scale(ft.scale, ft.scale);
        ctx.font = `900 ${ft.size}px "Fredoka", "Baloo 2", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 7;
        ctx.strokeText(ft.text, 0, 0);
        ctx.strokeStyle = ft.strokeColor;
        ctx.lineWidth = 3.5;
        ctx.strokeText(ft.text, 0, 0);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, 0, 0);
        ctx.restore();
      }

      // Screen flashes (combo celebration / bomb alert)
      if (sim.hitFlashAlpha > 0.01) {
        ctx.fillStyle = `rgba(254, 240, 138, ${sim.hitFlashAlpha})`;
        ctx.fillRect(0, 0, w, h);
      }
      if (sim.bombFlashAlpha > 0.01) {
        ctx.fillStyle = `rgba(239, 68, 68, ${sim.bombFlashAlpha})`;
        ctx.fillRect(0, 0, w, h);
      }

      ctx.restore();
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', endPointer);
      canvas.removeEventListener('pointercancel', endPointer);
      canvas.removeEventListener('pointerleave', endPointer);
      canvas.removeEventListener('touchmove', preventTouchMove);
      if (sim.gameoverTimeoutId !== null) {
        window.clearTimeout(sim.gameoverTimeoutId);
      }
    };
  }, [isEasy, coinMultiplier, playerName, theme]);

  const timePct = Math.max(0, Math.min(100, (hud.timeLeft / EASY_DURATION) * 100));
  const avatarContainerAnim =
    hud.avatarMood === 'combo'
      ? 'scale-110 -translate-y-2 ring-4 ring-yellow-300 shadow-[0_0_24px_rgba(253,224,71,0.9)]'
      : hud.avatarMood === 'scare'
        ? 'scale-105 ring-4 ring-red-500 animate-pulse shadow-[0_0_24px_rgba(239,68,68,0.9)]'
        : hud.avatarMood === 'derrota'
          ? 'scale-95 rotate-[-6deg] ring-4 ring-purple-400 shadow-[0_0_24px_rgba(192,132,252,0.85)]'
          : 'ring-4 ring-white/90 shadow-xl';

  return (
    <div
      ref={containerRef}
      onContextMenu={(e) => e.preventDefault()}
      className="relative h-full w-full flex-1 min-h-0 overflow-hidden select-none"
      style={{
        backgroundColor: theme.bgMid,
        touchAction: 'none',
        WebkitTouchCallout: 'none',
        WebkitUserSelect: 'none',
      }}
    >
      {/* 60fps Game Canvas (GPU-accelerated, zero alpha blending overhead) */}
      <canvas
        ref={canvasRef}
        onContextMenu={(e) => e.preventDefault()}
        className="block w-full h-full cursor-crosshair select-none"
        style={{
          touchAction: 'none',
          WebkitTouchCallout: 'none',
          WebkitUserSelect: 'none',
          transform: 'translateZ(0)',
          backfaceVisibility: 'hidden',
        }}
      />

      {/* Minimalist Top HUD with safe-area padding below App floating fullscreen controls */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-2"
        style={{
          paddingTop: 'calc(max(0.5rem, env(safe-area-inset-top)) + 50px)',
          paddingLeft: 'max(0.6rem, env(safe-area-inset-left))',
          paddingRight: 'max(0.6rem, env(safe-area-inset-right))',
        }}
      >
        {/* Left: Score & Coins */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <div
            className="flex items-center gap-1.5 sm:gap-2 rounded-full border-[3px] border-white bg-gradient-to-b from-amber-400 to-orange-500 px-2.5 sm:px-3.5 py-1 sm:py-1.5 shadow-lg transition-transform duration-150"
            style={{ transform: `scale(${1 + hud.scorePulse * 0.14})` }}
          >
            <span className="text-lg sm:text-xl leading-none">🏆</span>
            <div className="leading-none">
              <div className="hidden sm:block text-[10px] font-bold uppercase tracking-wider text-amber-100">
                Pontos
              </div>
              <div className="font-['Fredoka',sans-serif] text-lg sm:text-2xl font-black text-white drop-shadow">
                {hud.score}
              </div>
            </div>
          </div>

          <div
            ref={coinBadgeRef}
            className="flex items-center gap-1 sm:gap-1.5 rounded-full border-[3px] border-white bg-gradient-to-b from-yellow-300 to-amber-500 px-2.5 sm:px-3 py-1 sm:py-1.5 shadow-lg transition-transform duration-150"
            style={{ transform: `scale(${1 + hud.coinPulse * 0.18})` }}
          >
            <span className="text-lg sm:text-xl leading-none">🪙</span>
            <span className="font-['Fredoka',sans-serif] text-base sm:text-xl font-black text-amber-950">
              {hud.coins}
            </span>
            {!isEasy && (
              <>
                <span className="rounded-full bg-orange-600 px-1.5 py-0.5 text-[10px] font-black text-white">
                  1.5x
                </span>
                <span className="rounded-full bg-gradient-to-r from-rose-500 to-amber-500 px-1.5 py-0.5 text-[10px] font-black text-white">
                  NV {hud.level}
                </span>
              </>
            )}
          </div>

          {hud.combo >= 2 && (
            <div className="animate-bounce rounded-full border-[3px] border-white bg-gradient-to-r from-pink-500 via-rose-500 to-amber-400 px-2.5 sm:px-3 py-1 font-['Fredoka',sans-serif] text-xs sm:text-base font-black text-white shadow-lg">
              🔥 x{hud.combo}
            </div>
          )}
        </div>

        {/* Center/Right: Timer (Easy) or Hearts (Challenge) + Pause */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {isEasy ? (
            <div className="flex items-center gap-1.5 sm:gap-2 rounded-full border-[3px] border-white bg-slate-900/75 px-2.5 sm:px-3 py-1 sm:py-1.5 shadow-lg">
              <span className="text-base sm:text-lg leading-none">
                {hud.timeLeft <= 10 ? '⏰' : '⏱️'}
              </span>
              <div className="flex flex-col gap-0.5">
                <span
                  className={`font-['Fredoka',sans-serif] text-base sm:text-xl font-black leading-none ${
                    hud.timeLeft <= 10 ? 'text-rose-300 animate-pulse' : 'text-white'
                  }`}
                >
                  {hud.timeLeft}s
                </span>
                <div className="h-1.5 w-11 sm:w-20 overflow-hidden rounded-full bg-white/25">
                  <div
                    className={`h-full rounded-full transition-all duration-200 ${
                      hud.timeLeft <= 10
                        ? 'bg-rose-400'
                        : hud.timeLeft <= 20
                          ? 'bg-amber-300'
                          : 'bg-emerald-400'
                    }`}
                    style={{ width: `${timePct}%` }}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div
              className="flex items-center gap-0.5 sm:gap-1 rounded-full border-[3px] border-white bg-slate-900/75 px-2 sm:px-3 py-1 sm:py-1.5 shadow-lg"
              aria-label={`Vidas: ${hud.lives}`}
            >
              {Array.from({ length: CHALLENGE_LIVES }).map((_, idx) => (
                <span
                  key={idx}
                  className={`text-lg sm:text-2xl leading-none transition-transform duration-200 ${
                    idx < hud.lives ? 'scale-100 opacity-100' : 'scale-75 opacity-25 grayscale'
                  }`}
                >
                  ❤️
                </span>
              ))}
            </div>
          )}

          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              togglePause();
            }}
            aria-label={hud.paused ? 'Continuar jogo' : 'Pausar jogo'}
            className="pointer-events-auto flex h-12 w-12 min-h-[48px] min-w-[48px] items-center justify-center rounded-full border-[3px] border-white bg-sky-500 text-xl font-black text-white shadow-lg transition hover:scale-105 hover:bg-sky-400 active:scale-95"
          >
            {hud.paused ? '▶' : '⏸'}
          </button>
        </div>
      </div>

      {/* Subtle Best Score Pill */}
      {bestScore > 0 && (
        <div
          className="pointer-events-none absolute z-10 rounded-full border-2 border-white/70 bg-black/55 px-2.5 py-0.5 text-[11px] font-bold text-amber-200"
          style={{
            top: 'calc(max(0.5rem, env(safe-area-inset-top)) + 104px)',
            left: 'max(0.6rem, env(safe-area-inset-left))',
          }}
        >
          Recorde: {bestScore}
        </div>
      )}

      {/* Initial Friendly Hint */}
      {hud.showHint && !hud.paused && !hud.ending && (
        <div className="pointer-events-none absolute inset-x-0 top-[26%] z-10 flex justify-center px-4">
          <div className="animate-bounce rounded-3xl border-[4px] border-white bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 px-4 sm:px-5 py-2 sm:py-2.5 text-center shadow-2xl">
            <p className="font-['Fredoka',sans-serif] text-base sm:text-2xl font-black text-white drop-shadow">
              ✨ Deslize o dedo para cortar tudo! 🍉
            </p>
            <p className="text-[11px] sm:text-sm font-bold text-emerald-50">
              {isEasy
                ? 'Modo Fácil: 60s • Bombas só tiram 3s!'
                : 'Modo Desafio: 3 corações • 1.5x moedas!'}
            </p>
          </div>
        </div>
      )}

      {/* Real-time Reactive Player Avatar (bottom-left, compact on phones, non-blocking) */}
      <div
        className="pointer-events-none absolute z-10 flex items-end gap-1.5 sm:gap-2"
        style={{
          bottom: 'max(0.65rem, env(safe-area-inset-bottom))',
          left: 'max(0.65rem, env(safe-area-inset-left))',
        }}
      >
        <div className="relative">
          {hud.bubble && (
            <div className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-2xl border-2 border-white bg-white px-2 py-0.5 font-['Fredoka',sans-serif] text-[11px] sm:text-sm font-black text-slate-900 shadow-lg">
              {hud.bubble}
            </div>
          )}
          <div
            className={`relative rounded-full bg-white/30 p-0.5 sm:p-1 transition-all duration-200 ${avatarContainerAnim}`}
          >
            <CharacterAvatar
              characterId={character}
              expression={hud.expression}
              size={isCompact ? 48 : 72}
              alt={`${playerName} - ${hud.expression}`}
            />
            {hud.avatarMood === 'combo' && (
              <span className="absolute -right-1 -top-1 text-base sm:text-xl animate-spin">✨</span>
            )}
            {hud.avatarMood === 'scare' && (
              <span className="absolute -right-1 -top-1 text-base sm:text-xl animate-bounce">❗</span>
            )}
            {hud.avatarMood === 'derrota' && (
              <span className="absolute -right-1 -top-1 text-base sm:text-xl animate-pulse">💫</span>
            )}
          </div>
        </div>
        <div className="mb-1 hidden sm:block rounded-full border-2 border-white/80 bg-slate-900/75 px-2.5 py-0.5 text-xs font-extrabold text-white">
          {playerName}
        </div>
      </div>

      {/* Mode Badge (bottom-right, subtle with safe-area) */}
      <div
        className="pointer-events-none absolute z-10 rounded-full border-2 border-white/80 bg-slate-900/70 px-2.5 sm:px-3 py-0.5 sm:py-1 text-[10px] sm:text-[11px] font-bold text-white/95"
        style={{
          bottom: 'max(0.65rem, env(safe-area-inset-bottom))',
          right: 'max(0.65rem, env(safe-area-inset-right))',
        }}
      >
        {charMeta.emoji} {charMeta.name} • {isEasy ? 'Fácil ⭐' : 'Desafio 🔥'}
      </div>

      {/* Pause Overlay */}
      {hud.paused && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xs rounded-[2rem] border-4 border-white bg-gradient-to-b from-sky-400 to-blue-600 p-6 text-center shadow-2xl">
            <div className="mb-2 text-5xl">⏸️</div>
            <h2 className="font-['Fredoka',sans-serif] text-3xl font-black text-white drop-shadow">
              Jogo Pausado
            </h2>
            <p className="mt-1 text-sm font-bold text-sky-100">
              Pontos: {hud.score} • Moedas: {hud.coins}
            </p>
            <div className="mt-5 flex flex-col gap-3">
              <button
                type="button"
                onClick={togglePause}
                className="w-full rounded-2xl border-[3px] border-white bg-emerald-400 py-3 font-['Fredoka',sans-serif] text-xl font-black text-emerald-950 shadow-lg transition hover:scale-105 hover:bg-emerald-300 active:scale-95"
              >
                ▶ Continuar
              </button>
              <button
                type="button"
                onClick={() => {
                  playSoundRef.current('button');
                  onExit();
                }}
                className="w-full rounded-2xl border-[3px] border-white bg-rose-500 py-3 font-['Fredoka',sans-serif] text-lg font-black text-white shadow-lg transition hover:scale-105 hover:bg-rose-400 active:scale-95"
              >
                🏠 Voltar ao Menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Brief Ending Overlay showcasing `derrota` expression before GameOverModal */}
      {hud.ending && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[2px]">
          <div className="animate-bounce rounded-[2rem] border-4 border-white bg-gradient-to-b from-purple-500 to-pink-600 px-8 py-5 text-center shadow-2xl">
            <div className="mx-auto mb-2 flex w-fit items-center justify-center rounded-full border-4 border-white bg-white/25 p-1">
              <CharacterAvatar
                characterId={character}
                expression="derrota"
                size={84}
                alt={`${playerName} fim de partida`}
              />
            </div>
            <h2 className="font-['Fredoka',sans-serif] text-3xl sm:text-4xl font-black text-white drop-shadow">
              {hud.endBanner}
            </h2>
          </div>
        </div>
      )}
    </div>
  );
}
