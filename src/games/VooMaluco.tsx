import { useCallback, useEffect, useRef, useState } from 'react';
import type { Expression, GameProps } from '../types/arcade';
import {
  CHARACTERS,
  drawCharacterOnCanvas,
  preloadCharacterImages,
} from '../utils/assets';
import { getSafeDevicePixelRatio } from '../utils/device';
import {
  drawCollectibleCoin,
  drawThemeBackground,
  drawThemeGround,
  drawThemeObstacle,
  getThemePalette,
  resolveThemeId,
} from './vooMaluco/themes';

type GamePhase = 'ready' | 'playing' | 'paused' | 'dying';

interface Obstacle {
  id: number;
  x: number;
  width: number;
  gapY: number;
  baseGapY: number;
  gapHeight: number;
  moveAmp: number;
  moveSpeed: number;
  movePhase: number;
  passed: boolean;
  scaredForThis: boolean;
}

interface Coin {
  x: number;
  y: number;
  radius: number;
  collected: boolean;
  value: number;
  followObstacleId?: number;
  followOffsetY?: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  shape: 'circle' | 'star' | 'puff';
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

interface EngineState {
  phase: GamePhase;
  width: number;
  height: number;
  groundHeight: number;
  time: number;
  scroll: number;

  // Jogador
  playerX: number;
  playerY: number;
  vy: number;
  playerSize: number;
  angle: number;
  expression: Expression;
  expressionHoldTimer: number;
  scareHoldTimer: number;
  invincibleTimer: number;
  scareCooldown: number;
  happyBoostTimer: number;
  hitFreezeTimer: number;

  // Partida
  score: number;
  coins: number;
  coinCredit: number;
  lives: number;
  maxLives: number;
  combo: number;
  challengeTime: number;
  challengeLevel: number;
  beatRecordNotified: boolean;
  dyingTimer: number;
  gameOverSent: boolean;

  // Mundo
  obstacles: Obstacle[];
  coinItems: Coin[];
  particles: Particle[];
  floatingTexts: FloatingText[];
  nextObstacleId: number;
  spawnTimer: number;
  shakeTimer: number;
  shakeMagnitude: number;
}

function computeLayout(width: number, height: number) {
  const isLandscapeShort = height < 420 && width > height;
  const isNarrowPortrait = width < 480;
  const groundHeight = isLandscapeShort
    ? Math.max(36, Math.min(54, height * 0.13))
    : Math.max(52, Math.min(78, height * 0.12));
  const horizonY = Math.max(120, height - groundHeight);
  const playerSize = Math.max(
    42,
    Math.min(70, Math.min(width * 0.145, horizonY * 0.155))
  );
  const playerX = isNarrowPortrait
    ? Math.max(66, Math.min(width * 0.24, 130))
    : Math.max(96, Math.min(width * 0.25, 260));
  const gravityScale = Math.max(0.66, Math.min(1.2, horizonY / 500));
  const horizScale = Math.max(0.76, Math.min(1.08, width / 460));

  return {
    isLandscapeShort,
    isNarrowPortrait,
    groundHeight,
    horizonY,
    playerSize,
    playerX,
    gravityScale,
    horizScale,
  };
}

function drawHeartIcon(filled: boolean) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`h-5 w-5 sm:h-6 sm:w-6 drop-shadow-sm transition-transform duration-200 ${
        filled ? 'scale-100 text-rose-500' : 'scale-90 text-white/35'
      }`}
      fill={filled ? 'currentColor' : 'none'}
      stroke="white"
      strokeWidth={filled ? 1.6 : 2}
    >
      <path d="M12 20.5s-7.5-4.7-9.6-9C.9 8.2 2.8 4.5 6.8 4.5c2.1 0 3.7 1.1 5.2 2.9 1.5-1.8 3.1-2.9 5.2-2.9 4 0 5.9 3.7 4.4 7-2.1 4.3-9.6 9-9.6 9z" />
    </svg>
  );
}

function drawSpinningStars(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  time: number
) {
  ctx.save();
  ctx.translate(x, y);
  for (let i = 0; i < 4; i++) {
    const a = time * 5.2 + (i * Math.PI) / 2;
    const sx = Math.cos(a) * radius;
    const sy = Math.sin(a) * (radius * 0.42);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(time * 4 + i);
    ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#ffffff';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let s = 0; s < 5; s++) {
      const ang = (s * Math.PI * 2) / 5 - Math.PI / 2;
      const inner = ang + Math.PI / 5;
      if (s === 0) ctx.moveTo(Math.cos(ang) * 7, Math.sin(ang) * 7);
      else ctx.lineTo(Math.cos(ang) * 7, Math.sin(ang) * 7);
      ctx.lineTo(Math.cos(inner) * 3.2, Math.sin(inner) * 3.2);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

export default function VooMaluco(props: GameProps) {
  const {
    playerName,
    character,
    difficulty,
    playSound,
    onGameOver,
    onExit,
    bestScore,
  } = props;

  const isEasy = difficulty === 'easy';
  const coinMultiplier = isEasy ? 1 : 1.5;
  const maxLives = isEasy ? 3 : 1;

  const charMeta = CHARACTERS[character];
  const themeId = resolveThemeId(charMeta?.themeId);
  const palette = getThemePalette(themeId);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number>(0);
  const gameOverSfxTimeoutRef = useRef<number | null>(null);

  // Refs para callbacks/props sempre atualizados no loop 60fps
  const playSoundRef = useRef(playSound);
  const onGameOverRef = useRef(onGameOver);
  const bestScoreRef = useRef(bestScore);

  useEffect(() => {
    playSoundRef.current = playSound;
  }, [playSound]);

  useEffect(() => {
    onGameOverRef.current = onGameOver;
  }, [onGameOver]);

  useEffect(() => {
    bestScoreRef.current = bestScore;
  }, [bestScore]);

  // Estado React mínimo para o HUD (atualiza apenas quando muda!)
  const [hud, setHud] = useState({
    phase: 'ready' as GamePhase,
    score: 0,
    coins: 0,
    lives: maxLives,
    expression: 'feliz' as Expression,
    newBest: false,
    level: 1,
  });

  const engineRef = useRef<EngineState>({
    phase: 'ready',
    width: 800,
    height: 540,
    groundHeight: 68,
    time: 0,
    scroll: 0,
    playerX: 200,
    playerY: 240,
    vy: 0,
    playerSize: 64,
    angle: 0,
    expression: 'feliz',
    expressionHoldTimer: 0,
    scareHoldTimer: 0,
    invincibleTimer: 0,
    scareCooldown: 0,
    happyBoostTimer: 0,
    hitFreezeTimer: 0,
    score: 0,
    coins: 0,
    coinCredit: 0,
    lives: maxLives,
    maxLives,
    combo: 0,
    challengeTime: 0,
    challengeLevel: 1,
    beatRecordNotified: false,
    dyingTimer: 0,
    gameOverSent: false,
    obstacles: [],
    coinItems: [],
    particles: [],
    floatingTexts: [],
    nextObstacleId: 1,
    spawnTimer: 1.1,
    shakeTimer: 0,
    shakeMagnitude: 0,
  });

  const syncHud = useCallback((state: EngineState) => {
    setHud((prev) => {
      if (
        prev.phase === state.phase &&
        prev.score === state.score &&
        prev.coins === state.coins &&
        prev.lives === state.lives &&
        prev.expression === state.expression &&
        prev.newBest === state.beatRecordNotified &&
        prev.level === state.challengeLevel
      ) {
        return prev;
      }
      return {
        phase: state.phase,
        score: state.score,
        coins: state.coins,
        lives: state.lives,
        expression: state.expression,
        newBest: state.beatRecordNotified,
        level: state.challengeLevel,
      };
    });
  }, []);

  const spawnParticles = useCallback(
    (
      state: EngineState,
      x: number,
      y: number,
      count: number,
      colors: string[],
      shape: Particle['shape'] = 'circle',
      speedScale = 1
    ) => {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const speed = (60 + Math.random() * 140) * speedScale;
        state.particles.push({
          x,
          y,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed - 20,
          size: shape === 'puff' ? 6 + Math.random() * 7 : 4 + Math.random() * 5,
          color: colors[i % colors.length],
          life: 0,
          maxLife: shape === 'puff' ? 0.35 + Math.random() * 0.2 : 0.45 + Math.random() * 0.35,
          shape,
        });
      }
    },
    []
  );

  const addFloatingText = useCallback(
    (
      state: EngineState,
      x: number,
      y: number,
      text: string,
      color = '#fde047',
      scale = 1
    ) => {
      state.floatingTexts.push({
        x,
        y,
        vy: -78,
        text,
        color,
        life: 0,
        maxLife: 0.78,
        scale,
      });
    },
    []
  );

  const resetGame = useCallback(
    (keepSize = true) => {
      if (gameOverSfxTimeoutRef.current !== null) {
        window.clearTimeout(gameOverSfxTimeoutRef.current);
        gameOverSfxTimeoutRef.current = null;
      }
      const s = engineRef.current;
      const w = keepSize ? s.width : 800;
      const h = keepSize ? s.height : 540;
      const layout = computeLayout(w, h);

      s.phase = 'ready';
      s.width = w;
      s.height = h;
      s.groundHeight = layout.groundHeight;
      s.time = 0;
      s.scroll = 0;
      s.playerX = layout.playerX;
      s.playerY = layout.horizonY * 0.46;
      s.vy = 0;
      s.playerSize = layout.playerSize;
      s.angle = 0;
      s.expression = 'feliz';
      s.expressionHoldTimer = 0;
      s.scareHoldTimer = 0;
      s.invincibleTimer = 0;
      s.scareCooldown = 0;
      s.happyBoostTimer = 0;
      s.hitFreezeTimer = 0;
      s.score = 0;
      s.coins = 0;
      s.coinCredit = 0;
      s.lives = maxLives;
      s.maxLives = maxLives;
      s.combo = 0;
      s.challengeTime = 0;
      s.challengeLevel = 1;
      s.beatRecordNotified = false;
      s.dyingTimer = 0;
      s.gameOverSent = false;
      s.obstacles = [];
      s.coinItems = [];
      s.particles = [];
      s.floatingTexts = [];
      s.nextObstacleId = 1;
      s.spawnTimer = 0.85;
      s.shakeTimer = 0;
      s.shakeMagnitude = 0;

      syncHud(s);
    },
    [maxLives, syncHud]
  );

  const getChallengeProgress = useCallback(
    (score: number, challengeTime: number) => score + challengeTime * 0.2,
    []
  );

  const getSpeedFactor = useCallback(
    (score: number, challengeTime = 0) => {
      if (isEasy) {
        return Math.min(0.84, 0.7 + score * 0.004);
      }
      // Começa exatamente em 1.0 e acelera de forma contínua até 1.92x
      const progress = getChallengeProgress(score, challengeTime);
      return Math.min(1.92, 1.0 + progress * 0.0155);
    },
    [getChallengeProgress, isEasy]
  );

  const spawnObstacle = useCallback(
    (state: EngineState, xOffset = 0) => {
      const layout = computeLayout(state.width, state.height);
      const horizonY = layout.horizonY;
      const obsWidth = Math.max(46, Math.min(78, state.width * 0.135));
      const progress = isEasy
        ? 0
        : getChallengeProgress(state.score, state.challengeTime);

      // Abertura generosa no Fácil (6 anos). No Desafio começa igual ao padrão atual
      // e fecha gradualmente conforme pontos/tempo aumentam (mantendo piso justo).
      const easyGap = Math.max(state.playerSize * 3.15, horizonY * 0.38);
      const shrink = Math.min(1, progress / 55);
      const challengeSizeMult = 2.45 - 0.53 * shrink; // 2.45 -> 1.92
      const challengeHorizonMult = 0.29 - 0.065 * shrink; // 0.29 -> 0.225
      const challengeGap = Math.max(
        state.playerSize * challengeSizeMult,
        horizonY * challengeHorizonMult
      );
      const gapHeight = Math.min(
        horizonY * 0.54,
        isEasy ? easyGap : challengeGap
      );

      const minMargin = Math.max(layout.isLandscapeShort ? 28 : 52, gapHeight * 0.54);
      const minGapY = Math.min(minMargin, horizonY * 0.42);
      const maxGapY = Math.max(minGapY + 14, horizonY - minGapY);

      // Suaviza variação vertical no Fácil; no Desafio aumenta amplitude com o tempo
      let gapY: number;
      const last = state.obstacles[state.obstacles.length - 1];
      if (last && isEasy) {
        const delta = (Math.random() - 0.5) * (horizonY * 0.38);
        gapY = Math.max(minGapY, Math.min(maxGapY, last.gapY + delta));
      } else if (last && progress >= 16) {
        // Favorece trocas de altura mais dinâmicas sem ficar impossível
        const mid = (minGapY + maxGapY) * 0.5;
        const preferOpposite = Math.random() < Math.min(0.7, 0.25 + progress * 0.01);
        if (preferOpposite) {
          const targetTop = last.baseGapY > mid;
          gapY = targetTop
            ? minGapY + Math.random() * ((maxGapY - minGapY) * 0.45)
            : maxGapY - Math.random() * ((maxGapY - minGapY) * 0.45);
        } else {
          gapY = minGapY + Math.random() * (maxGapY - minGapY);
        }
      } else {
        gapY = minGapY + Math.random() * (maxGapY - minGapY);
      }

      // Obstáculos móveis no Modo Difícil a partir do progresso ~12 (Nível 2+)
      let moveAmp = 0;
      let moveSpeed = 0;
      let movePhase = 0;
      if (!isEasy && progress >= 12) {
        const moveChance = Math.min(0.68, 0.22 + (progress - 12) * 0.012);
        if (Math.random() < moveChance) {
          const availableRoom = Math.max(0, Math.min(gapY - minGapY, maxGapY - gapY));
          const maxDesiredAmp = Math.min(68, 22 + (progress - 12) * 1.15, (horizonY - gapHeight) * 0.32);
          if (availableRoom >= 14 && maxDesiredAmp >= 14) {
            moveAmp = Math.min(availableRoom, 14 + Math.random() * Math.max(4, maxDesiredAmp - 14));
            const speedBase = 1.05 + Math.min(1.35, (progress - 12) * 0.028);
            moveSpeed = speedBase + Math.random() * 0.35;
            movePhase = Math.random() * Math.PI * 2;
          }
        }
      }

      const x = state.width + 32 + xOffset;
      const obsId = state.nextObstacleId++;
      state.obstacles.push({
        id: obsId,
        x,
        width: obsWidth,
        gapY,
        baseGapY: gapY,
        gapHeight,
        moveAmp,
        moveSpeed,
        movePhase,
        passed: false,
        scaredForThis: false,
      });

      // Moeda/anel dourado flutuante no meio da abertura (acompanha se o obstáculo se mover)
      const coinRadius = Math.max(13, Math.min(20, state.playerSize * 0.28));
      const coinOffsetY = (Math.random() - 0.5) * (gapHeight * 0.18);
      state.coinItems.push({
        x: x + obsWidth / 2,
        y: gapY + coinOffsetY,
        radius: coinRadius,
        collected: false,
        value: coinMultiplier,
        followObstacleId: moveAmp > 0 ? obsId : undefined,
        followOffsetY: coinOffsetY,
      });

      // Chance de moeda bônus entre obstáculos (aumenta um pouco em níveis mais difíceis!)
      const bonusChance = isEasy ? 0.55 : Math.min(0.68, 0.45 + progress * 0.005);
      if (Math.random() < bonusChance) {
        const nextX = x + obsWidth + (isEasy ? 132 : 112) * layout.horizScale;
        const safeBonusMargin = Math.max(36, coinRadius * 2.2);
        const bonusY = Math.max(
          safeBonusMargin,
          Math.min(
            horizonY - safeBonusMargin,
            gapY + (Math.random() - 0.5) * Math.min(120, horizonY * 0.35)
          )
        );
        state.coinItems.push({
          x: nextX,
          y: bonusY,
          radius: Math.max(12, Math.min(18, state.playerSize * 0.25)),
          collected: false,
          value: coinMultiplier,
        });
      }
    },
    [coinMultiplier, getChallengeProgress, isEasy]
  );

  const triggerFlap = useCallback(() => {
    const s = engineRef.current;
    if (s.phase === 'paused' || s.phase === 'dying') return;

    if (s.phase === 'ready') {
      s.phase = 'playing';
      // Primeiro obstáculo já preparado a uma distância amigável
      spawnObstacle(s, 70);
      s.spawnTimer = isEasy ? 2.45 : 1.78;
      syncHud(s);
    }

    const layout = computeLayout(s.width, s.height);
    const flapStrength = isEasy
      ? -395 * layout.gravityScale
      : -470 * layout.gravityScale;

    s.vy = flapStrength;
    s.angle = -0.38;
    if (s.invincibleTimer <= 0) {
      s.expression = 'feliz';
      s.happyBoostTimer = 0.28;
    }

    playSoundRef.current('jump');
    spawnParticles(
      s,
      s.playerX - s.playerSize * 0.28,
      s.playerY + s.playerSize * 0.22,
      6,
      ['#ffffff', ...palette.particleColors.slice(0, 2)],
      'puff',
      0.55
    );
  }, [isEasy, palette.particleColors, spawnObstacle, spawnParticles, syncHud]);

  const pauseIfPlaying = useCallback(() => {
    const s = engineRef.current;
    if (s.phase === 'playing') {
      s.phase = 'paused';
      syncHud(s);
    }
  }, [syncHud]);

  const togglePause = useCallback(() => {
    const s = engineRef.current;
    if (s.phase === 'playing') {
      s.phase = 'paused';
      playSoundRef.current('button');
      syncHud(s);
    } else if (s.phase === 'paused') {
      s.phase = 'playing';
      lastFrameRef.current = performance.now();
      playSoundRef.current('button');
      syncHud(s);
    }
  }, [syncHud]);

  const triggerCrash = useCallback(
    (state: EngineState, hitObstacle: Obstacle | null, reason: string) => {
      if (state.phase === 'dying' || state.invincibleTimer > 0) return;

      const horizonY = state.height - state.groundHeight;
      state.lives -= 1;
      state.combo = 0;
      state.shakeTimer = 0.26;
      state.shakeMagnitude = state.lives > 0 ? 7 : 12;

      if (state.lives > 0) {
        // Modo Fácil: perde 1 coração, pisca e ganha recuo gentil!
        state.invincibleTimer = 1.65;
        state.expression = 'susto';
        state.expressionHoldTimer = 0.6;
        state.hitFreezeTimer = 0.1;

        const layout = computeLayout(state.width, state.height);
        const safeMargin = Math.max(36, Math.min(60, horizonY * 0.2));
        const safeY = hitObstacle
          ? hitObstacle.gapY
          : Math.max(
              safeMargin,
              Math.min(horizonY - safeMargin * 1.35, state.playerY - horizonY * 0.2)
            );
        state.playerY = Math.max(safeMargin, Math.min(horizonY - safeMargin, safeY));
        state.vy = -260 * layout.gravityScale;

        playSoundRef.current('hit');
        spawnParticles(
          state,
          state.playerX,
          state.playerY,
          12,
          ['#fda4af', '#fef08a', '#ffffff'],
          'star',
          0.95
        );
        addFloatingText(state, state.playerX, state.playerY - 38, 'OPA! ❤️', '#fda4af', 1.1);
        syncHud(state);
      } else {
        // Game Over com pausa dramática ~650ms mostrando expressão derrota e estrelinhas!
        state.phase = 'dying';
        state.dyingTimer = 0.68;
        state.expression = 'derrota';
        state.vy = Math.min(state.vy, -180);
        state.angle = 0.55;

        playSoundRef.current('hit');
        spawnParticles(
          state,
          state.playerX,
          state.playerY,
          18,
          ['#fde047', '#fb7185', '#ffffff', ...palette.particleColors],
          'star',
          1.2
        );
        syncHud(state);

        if (gameOverSfxTimeoutRef.current !== null) {
          window.clearTimeout(gameOverSfxTimeoutRef.current);
        }
        gameOverSfxTimeoutRef.current = window.setTimeout(() => {
          gameOverSfxTimeoutRef.current = null;
          playSoundRef.current('gameover');
        }, 140);

        // Guardamos razão no state se precisar futuramente
        void reason;
      }
    },
    [addFloatingText, palette.particleColors, spawnParticles, syncHud]
  );

  // Pré-carregamento dos rostos/sprites do personagem selecionado
  useEffect(() => {
    preloadCharacterImages([character]);
  }, [character]);

  // Reinicia partida se personagem ou dificuldade mudar
  useEffect(() => {
    resetGame(true);
  }, [character, difficulty, resetGame]);

  // Controles de teclado + pausa automática em troca de aba/ligação/blur no celular
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        triggerFlap();
      } else if (e.code === 'KeyP' || e.code === 'Escape') {
        e.preventDefault();
        togglePause();
      }
    };
    const onVisibilityChange = () => {
      if (document.hidden) {
        pauseIfPlaying();
      }
    };
    const onWindowBlur = () => {
      pauseIfPlaying();
    };
    window.addEventListener('keydown', onKeyDown, { passive: false });
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('blur', onWindowBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('blur', onWindowBlur);
    };
  }, [triggerFlap, togglePause, pauseIfPlaying]);

  // Refs estáveis para o loop 60fps nunca reiniciar nem disparar resize() durante a partida
  const loopDepsRef = useRef({
    addFloatingText,
    capeColor: charMeta?.primaryColor || palette.capeFallback,
    character,
    getChallengeProgress,
    getSpeedFactor,
    isEasy,
    palette,
    spawnObstacle,
    spawnParticles,
    syncHud,
    themeId,
    triggerCrash,
  });
  loopDepsRef.current = {
    addFloatingText,
    capeColor: charMeta?.primaryColor || palette.capeFallback,
    character,
    getChallengeProgress,
    getSpeedFactor,
    isEasy,
    palette,
    spawnObstacle,
    spawnParticles,
    syncHud,
    themeId,
    triggerCrash,
  };

  // Redimensionamento responsivo + loop 60fps (efeito único e estável)
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    // Bloqueia bounce/scroll/pull-to-refresh no iOS Safari e Android Chrome
    const preventTouchMove = (e: TouchEvent) => {
      if (e.cancelable) {
        e.preventDefault();
      }
    };
    canvas.addEventListener('touchmove', preventTouchMove, { passive: false });

    const render = () => {
      const deps = loopDepsRef.current;
      const s = engineRef.current;
      const { width, height, groundHeight, scroll, time } = s;
      const horizonY = height - groundHeight;

      ctx.save();
      // Garante fundo opaco cobrindo inclusive área de screen shake
      ctx.globalAlpha = 1;
      ctx.fillStyle = deps.palette.skyTop;
      ctx.fillRect(-24, -24, width + 48, height + 48);

      if (s.shakeTimer > 0) {
        const intensity = s.shakeMagnitude * (s.shakeTimer / 0.26);
        const sx = (Math.random() - 0.5) * intensity * 2;
        const sy = (Math.random() - 0.5) * intensity * 2;
        ctx.translate(sx, sy);
      }

      // 1. Cenário temático em parallax
      drawThemeBackground(ctx, deps.themeId, width, height, groundHeight, scroll, time);

      // 2. Obstáculos temáticos
      for (const obs of s.obstacles) {
        drawThemeObstacle(ctx, deps.themeId, obs, horizonY, time);
      }

      // 3. Moedas / anéis dourados flutuantes
      for (const coin of s.coinItems) {
        if (!coin.collected) {
          drawCollectibleCoin(ctx, deps.themeId, coin.x, coin.y, coin.radius, time);
        }
      }

      // 4. Chão temático
      drawThemeGround(ctx, deps.themeId, width, height, groundHeight, scroll);

      // 5. Partículas atrás/ao redor do personagem
      for (const p of s.particles) {
        const progress = p.life / p.maxLife;
        const alpha = Math.max(0, 1 - progress);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        if (p.shape === 'star') {
          ctx.translate(p.x, p.y);
          ctx.rotate(progress * 5);
          ctx.beginPath();
          for (let i = 0; i < 5; i++) {
            const ang = (i * Math.PI * 2) / 5;
            const inner = ang + Math.PI / 5;
            const r = p.size * (1 - progress * 0.3);
            if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
            else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
            ctx.lineTo(Math.cos(inner) * r * 0.45, Math.sin(inner) * r * 0.45);
          }
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (p.shape === 'puff' ? 1 + progress * 0.5 : 1 - progress * 0.35), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 6. Personagem com expressão em tempo real + capa colorida (piscar suave por alpha)
      const isDimmed =
        s.invincibleTimer > 0 && Math.floor(s.invincibleTimer * 10) % 2 === 0;

      // Sombra suave no chão
      const distGround = Math.max(0, horizonY - s.playerY);
      const shadowScale = Math.max(0.28, 1 - distGround / Math.max(220, horizonY));
      ctx.save();
      ctx.fillStyle = `rgba(15, 23, 42, ${(0.22 * shadowScale).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(s.playerX, horizonY + 8, s.playerSize * 0.42 * shadowScale, 8 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = isDimmed ? 0.45 : 1;

      // Brilho alegre quando pega moeda ou pula
      if (s.happyBoostTimer > 0 && s.phase === 'playing') {
        ctx.save();
        ctx.globalAlpha = Math.min(0.45, s.happyBoostTimer) * (isDimmed ? 0.5 : 1);
        const aura = ctx.createRadialGradient(
          s.playerX,
          s.playerY,
          s.playerSize * 0.25,
          s.playerX,
          s.playerY,
          s.playerSize * 0.85
        );
        aura.addColorStop(0, '#fef08a');
        aura.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(s.playerX, s.playerY, s.playerSize * 0.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      drawCharacterOnCanvas(ctx, {
        characterId: deps.character,
        expression: s.expression,
        x: s.playerX,
        y: s.playerY,
        size: s.playerSize,
        angle: s.angle,
        animTime: s.time * (s.phase === 'playing' ? 1.5 : 0.9),
        showBody: true,
        capeColor: deps.capeColor,
        facing: 1,
      });

      // Estrelinhas girando na derrota
      if (s.phase === 'dying') {
        drawSpinningStars(
          ctx,
          s.playerX,
          s.playerY - s.playerSize * 0.62,
          s.playerSize * 0.45,
          s.time
        );
      }
      ctx.restore();

      // 7. Textos flutuantes (+1, +2, UFA!, BOOOA!)
      for (const ft of s.floatingTexts) {
        const progress = ft.life / ft.maxLife;
        const alpha = progress < 0.7 ? 1 : Math.max(0, 1 - (progress - 0.7) / 0.3);
        const popScale = progress < 0.15 ? 0.7 + (progress / 0.15) * 0.45 : 1.05;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(ft.x, ft.y);
        ctx.scale(ft.scale * popScale, ft.scale * popScale);
        ctx.font = '800 22px "Fredoka", "Baloo 2", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 5;
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.78)';
        ctx.strokeText(ft.text, 0, 0);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, 0, 0);
        ctx.restore();
      }

      ctx.restore();
    };

    const resize = (forceRender = false) => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(260, Math.floor(rect.width));
      const height = Math.max(200, Math.floor(rect.height));
      const dpr = getSafeDevicePixelRatio();
      const targetW = Math.floor(width * dpr);
      const targetH = Math.floor(height * dpr);

      const s = engineRef.current;
      const bufferChanged = canvas.width !== targetW || canvas.height !== targetH;
      const sizeChanged = s.width !== width || s.height !== height;

      // Só zera o buffer do canvas se o tamanho real realmente mudou (evita flicker!)
      if (!bufferChanged && !sizeChanged) {
        if (forceRender) {
          render();
        }
        return;
      }

      if (bufferChanged) {
        canvas.width = targetW;
        canvas.height = targetH;
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const oldHorizon = s.height - s.groundHeight;
      const layout = computeLayout(width, height);
      const ratioY = oldHorizon > 0 ? layout.horizonY / oldHorizon : 1;

      s.width = width;
      s.height = height;
      s.groundHeight = layout.groundHeight;
      s.playerSize = layout.playerSize;
      s.playerX = layout.playerX;
      if (s.phase === 'ready') {
        s.playerY = layout.horizonY * 0.46;
      } else {
        s.playerY = Math.max(
          s.playerSize * 0.5,
          Math.min(layout.horizonY - s.playerSize * 0.5, s.playerY * ratioY)
        );
      }

      // Redesenha no mesmo tick para nunca exibir frame vazio após resize
      render();
    };

    resize(true);
    const ro = new ResizeObserver(() => resize(false));
    ro.observe(container);

    const update = (dt: number) => {
      const deps = loopDepsRef.current;
      const s = engineRef.current;
      const horizonY = s.height - s.groundHeight;

      if (s.phase === 'paused') {
        return;
      }

      s.time += dt;

      if (s.shakeTimer > 0) {
        s.shakeTimer = Math.max(0, s.shakeTimer - dt);
      }

      // Atualiza partículas e textos flutuantes sempre (inclusive na pausa dramática)
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const p = s.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          s.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.shape !== 'puff') {
          p.vy += 260 * dt;
        } else {
          p.vx *= 0.94;
          p.vy *= 0.94;
        }
      }

      for (let i = s.floatingTexts.length - 1; i >= 0; i--) {
        const ft = s.floatingTexts[i];
        ft.life += dt;
        if (ft.life >= ft.maxLife) {
          s.floatingTexts.splice(i, 1);
          continue;
        }
        ft.y += ft.vy * dt;
        ft.vy *= 0.95;
      }

      // Pausa dramática mostrando expressão `derrota` e estrelinhas girando
      if (s.phase === 'dying') {
        s.dyingTimer -= dt;
        s.expression = 'derrota';
        s.vy += 760 * dt;
        s.playerY = Math.min(horizonY - s.playerSize * 0.42, s.playerY + s.vy * dt);
        s.angle = Math.min(1.05, s.angle + dt * 2.2);

        if (s.dyingTimer <= 0 && !s.gameOverSent) {
          s.gameOverSent = true;
          onGameOverRef.current({ score: s.score, coins: s.coins });
        }
        return;
      }

      // Velocidade horizontal do cenário (ajustada para celular retrato e paisagem)
      const layout = computeLayout(s.width, s.height);
      const speedFactor = deps.getSpeedFactor(s.score, s.challengeTime);
      const baseSpeed = 235 * speedFactor * layout.horizScale;

      if (s.phase === 'ready') {
        s.scroll += 110 * layout.horizScale * dt;
        const bobAmp = Math.min(14, horizonY * 0.04);
        s.playerY = horizonY * 0.46 + Math.sin(s.time * 3.8) * bobAmp;
        s.angle = Math.sin(s.time * 3.8) * 0.08;
        s.expression = 'feliz';
        return;
      }

      // Breve hit-freeze no recuo do modo Fácil
      if (s.hitFreezeTimer > 0) {
        s.hitFreezeTimer -= dt;
        return;
      }

      // Timers
      if (s.invincibleTimer > 0) s.invincibleTimer = Math.max(0, s.invincibleTimer - dt);
      if (s.scareCooldown > 0) s.scareCooldown = Math.max(0, s.scareCooldown - dt);
      if (s.expressionHoldTimer > 0) s.expressionHoldTimer = Math.max(0, s.expressionHoldTimer - dt);
      if (s.scareHoldTimer > 0) s.scareHoldTimer = Math.max(0, s.scareHoldTimer - dt);
      if (s.happyBoostTimer > 0) s.happyBoostTimer = Math.max(0, s.happyBoostTimer - dt);

      // Atualiza tempo e nível progressivo do Modo Difícil
      if (!deps.isEasy) {
        s.challengeTime += dt;
        const progress = deps.getChallengeProgress(s.score, s.challengeTime);
        const nextLevel = 1 + Math.floor(progress / 9);
        if (nextLevel > s.challengeLevel) {
          s.challengeLevel = nextLevel;
          playSoundRef.current('turbo');
          const levelMsg =
            nextLevel === 2
              ? 'NÍVEL 2! ⚡'
              : nextLevel === 3
                ? 'NÍVEL 3! 🔥'
                : `NÍVEL ${nextLevel}! 🚀`;
          deps.addFloatingText(s, s.width * 0.5, horizonY * 0.28, levelMsg, '#fb923c', 1.32);
          deps.spawnParticles(s, s.playerX, s.playerY, 12, ['#fb923c', '#fde047', '#ffffff'], 'star', 1.1);
          deps.syncHud(s);
        }
      }

      s.scroll += baseSpeed * dt;

      // Física vertical do jogador proporcional à altura real da tela
      const gravity = (deps.isEasy ? 940 : 1260) * layout.gravityScale;
      const maxFallVy = (deps.isEasy ? 540 : 690) * layout.gravityScale;

      s.vy = Math.min(maxFallVy, s.vy + gravity * dt);
      s.playerY += s.vy * dt;

      const targetAngle = Math.max(
        -0.42,
        Math.min(0.68, s.vy / (640 * layout.gravityScale))
      );
      s.angle += (targetAngle - s.angle) * Math.min(1, dt * 11);

      // Spawn de obstáculos (mantém distância horizontal desafiadora, porém sempre justa)
      s.spawnTimer -= dt;
      if (s.spawnTimer <= 0) {
        deps.spawnObstacle(s, 0);
        const minInterval = deps.isEasy ? 1.88 : 0.86;
        const baseInterval = deps.isEasy ? 2.48 : 1.72;
        s.spawnTimer = Math.max(
          minInterval,
          baseInterval / (deps.isEasy ? Math.max(0.82, speedFactor * 0.92) : speedFactor)
        );
      }

      // Raio de colisão generoso (menor que o círculo visual para ser justo com crianças!)
      const hitRadius = s.playerSize * 0.34;
      let isNearDanger = false;

      // Atualiza obstáculos & colisão
      for (let i = s.obstacles.length - 1; i >= 0; i--) {
        const obs = s.obstacles[i];
        obs.x -= baseSpeed * dt;
        if (obs.moveAmp > 0) {
          obs.gapY = obs.baseGapY + Math.sin(s.time * obs.moveSpeed + obs.movePhase) * obs.moveAmp;
        }

        // Passou do obstáculo = ponto!
        if (!obs.passed && obs.x + obs.width < s.playerX - hitRadius * 0.6) {
          obs.passed = true;
          s.score += 1;
          s.combo += 1;
          s.happyBoostTimer = 0.45;
          if (s.invincibleTimer <= 0 && s.scareHoldTimer <= 0) {
            s.expression = 'feliz';
          }

          const cheer =
            s.combo > 0 && s.combo % 5 === 0
              ? 'UAAAU!'
              : s.combo > 0 && s.combo % 3 === 0
                ? 'BOOOA!'
                : '+1';
          deps.addFloatingText(
            s,
            s.playerX + 18,
            s.playerY - 40,
            cheer,
            cheer === '+1' ? '#ffffff' : '#fde047',
            cheer === '+1' ? 1 : 1.2
          );

          // Novo recorde durante a partida!
          if (
            !s.beatRecordNotified &&
            bestScoreRef.current > 0 &&
            s.score > bestScoreRef.current
          ) {
            s.beatRecordNotified = true;
            playSoundRef.current('win');
            deps.addFloatingText(s, s.width * 0.5, 118, 'NOVO RECORDE! 🏆', '#fde047', 1.35);
            deps.spawnParticles(s, s.playerX, s.playerY, 16, deps.palette.particleColors, 'star', 1.15);
          }

          deps.syncHud(s);
        }

        // Checagem de proximidade ("susto"!) e colisão
        const topBottom = obs.gapY - obs.gapHeight / 2;
        const botTop = obs.gapY + obs.gapHeight / 2;

        const withinX = s.playerX + hitRadius > obs.x && s.playerX - hitRadius < obs.x + obs.width;
        const hitTop = withinX && s.playerY - hitRadius < topBottom;
        const hitBot = withinX && s.playerY + hitRadius > botTop;

        if (hitTop || hitBot) {
          deps.triggerCrash(s, obs, 'obstacle');
          break;
        }

        // Quase colisão para expressão `susto`!
        const horizAhead = obs.x - s.playerX;
        const closeHoriz = horizAhead < 115 && horizAhead + obs.width > -18;
        const closeToTop = s.playerY - topBottom < s.playerSize * 0.92;
        const closeToBot = botTop - s.playerY < s.playerSize * 0.92;

        if (closeHoriz && (closeToTop || closeToBot)) {
          isNearDanger = true;
          if (!obs.scaredForThis && s.scareCooldown <= 0 && s.invincibleTimer <= 0) {
            obs.scaredForThis = true;
            s.scareCooldown = 1.9;
            playSoundRef.current('scare');
            deps.addFloatingText(s, s.playerX + 10, s.playerY - 46, 'UFA!', '#fef08a', 0.95);
          }
        }

        if (obs.x + obs.width < -120) {
          s.obstacles.splice(i, 1);
        }
      }

      // Atualiza moedas e coleta
      for (let i = s.coinItems.length - 1; i >= 0; i--) {
        const coin = s.coinItems[i];
        coin.x -= baseSpeed * dt;
        if (coin.followObstacleId !== undefined) {
          const parentObs = s.obstacles.find((o) => o.id === coin.followObstacleId);
          if (parentObs) {
            coin.y = parentObs.gapY + (coin.followOffsetY ?? 0);
          }
        }

        if (!coin.collected) {
          const dx = s.playerX - coin.x;
          const dy = s.playerY - coin.y;
          const collectRadius = s.playerSize * 0.56 + coin.radius;
          if (dx * dx + dy * dy <= collectRadius * collectRadius) {
            coin.collected = true;
            s.coinCredit += coin.value;
            const wholeCoins = Math.floor(s.coinCredit);
            if (wholeCoins > 0) {
              s.coinCredit -= wholeCoins;
              s.coins += wholeCoins;
            }
            s.happyBoostTimer = 0.5;
            if (s.invincibleTimer <= 0) {
              s.expression = 'feliz';
              s.scareHoldTimer = 0;
            }
            playSoundRef.current('coin');
            deps.spawnParticles(
              s,
              coin.x,
              coin.y,
              10,
              ['#fde047', '#facc15', '#ffffff', '#fb923c'],
              'star',
              0.95
            );
            if (wholeCoins > 0) {
              deps.addFloatingText(
                s,
                coin.x,
                coin.y - 18,
                `+${wholeCoins} 🪙`,
                '#fde047',
                wholeCoins > 1 ? 1.18 : 1
              );
            }
            deps.syncHud(s);
          }
        }

        if (coin.collected || coin.x < -60) {
          s.coinItems.splice(i, 1);
        }
      }

      // Colisão com o teto ou chão
      if (s.playerY - hitRadius < 4) {
        s.playerY = 4 + hitRadius;
        s.vy = Math.max(0, s.vy);
        isNearDanger = true;
      }
      if (s.playerY + hitRadius >= horizonY) {
        s.playerY = horizonY - hitRadius;
        deps.triggerCrash(s, null, 'ground');
      }

      // Queda rápida ou muito perto do teto/chão -> susto com histerese (0.35s)!
      const fallingFast = s.vy > (deps.isEasy ? 360 : 410);
      const nearGround = horizonY - s.playerY < s.playerSize * 1.15;
      const nearCeiling = s.playerY < s.playerSize * 0.85;

      if (s.phase === 'playing') {
        const prevExpr = s.expression;
        if (s.expressionHoldTimer > 0) {
          // Mantém expressão temporária (ex.: após bater no modo fácil)
        } else if (isNearDanger || fallingFast || nearGround || nearCeiling) {
          s.expression = 'susto';
          s.scareHoldTimer = 0.35;
          if ((fallingFast || nearGround) && s.scareCooldown <= 0 && s.invincibleTimer <= 0) {
            s.scareCooldown = 2.2;
            playSoundRef.current('scare');
          }
        } else if (s.scareHoldTimer <= 0) {
          s.expression = 'feliz';
        }
        if (prevExpr !== s.expression) {
          deps.syncHud(s);
        }
      }
    };

    lastFrameRef.current = performance.now();
    const loop = (now: number) => {
      const rawDt = (now - lastFrameRef.current) / 1000;
      lastFrameRef.current = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));

      update(dt);
      render();
      rafRef.current = window.requestAnimationFrame(loop);
    };

    rafRef.current = window.requestAnimationFrame(loop);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (gameOverSfxTimeoutRef.current !== null) {
        window.clearTimeout(gameOverSfxTimeoutRef.current);
        gameOverSfxTimeoutRef.current = null;
      }
      canvas.removeEventListener('touchmove', preventTouchMove);
      ro.disconnect();
    };
  }, []);

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    triggerFlap();
  };

  return (
    <div
      ref={containerRef}
      onContextMenu={(e) => e.preventDefault()}
      className="relative h-full w-full min-h-0 overflow-hidden select-none rounded-none"
      style={{
        fontFamily: '"Fredoka", "Baloo 2", system-ui, sans-serif',
        backgroundColor: palette.skyTop,
        touchAction: 'none',
        WebkitUserSelect: 'none',
        WebkitTouchCallout: 'none',
      }}
    >
      <canvas
        ref={canvasRef}
        onPointerDown={handleCanvasPointerDown}
        onContextMenu={(e) => e.preventDefault()}
        className="block h-full w-full cursor-pointer select-none"
        style={{
          touchAction: 'none',
          WebkitUserSelect: 'none',
          WebkitTouchCallout: 'none',
          transform: 'translateZ(0)',
          WebkitTransform: 'translateZ(0)',
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
        }}
        aria-label="Área do jogo Voo Maluco"
      />

      {/* HUD minimalista e alegre com safe-areas e espaço para controles flutuantes de tela cheia */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] pt-[calc(max(0.5rem,env(safe-area-inset-top))+50px)] sm:px-4">
        {/* Esquerda: Corações e Moedas */}
        <div className="flex flex-col gap-1.5 sm:gap-2">
          <div className="flex items-center gap-0.5 sm:gap-1 rounded-full border-2 border-white bg-slate-900/65 px-2.5 py-1 sm:px-3 sm:py-1.5 shadow-md">
            {Array.from({ length: maxLives }).map((_, idx) => (
              <span key={idx}>{drawHeartIcon(idx < hud.lives)}</span>
            ))}
          </div>

          <div className="inline-flex items-center gap-1 sm:gap-1.5 self-start rounded-full border-2 border-white bg-amber-400/95 px-2.5 py-0.5 sm:px-3 sm:py-1 text-sm sm:text-base font-bold text-amber-950 shadow-md">
            <span className="text-base sm:text-lg leading-none">🪙</span>
            <span>{hud.coins}</span>
            {coinMultiplier > 1 && (
              <span className="ml-0.5 rounded-full bg-orange-600 px-1.5 py-0.5 text-[10px] sm:text-[11px] font-extrabold text-white">
                {coinMultiplier}x
              </span>
            )}
          </div>
        </div>

        {/* Centro: Pontuação grande */}
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-1.5 sm:gap-2 rounded-3xl border-[3px] border-white bg-slate-900/65 px-4 py-1 sm:px-5 sm:py-1.5 text-3xl font-extrabold leading-none text-white shadow-lg sm:text-5xl">
            {hud.newBest && <span className="text-xl sm:text-3xl">👑</span>}
            <span>{hud.score}</span>
          </div>
          {bestScore > 0 && (
            <div className="mt-1 rounded-full bg-white/85 px-2.5 py-0.5 text-[11px] sm:text-xs font-bold text-slate-700 shadow">
              Recorde: {Math.max(bestScore, hud.score)}
            </div>
          )}
          {!isEasy && hud.phase !== 'ready' && (
            <div className="mt-1 rounded-full border border-white/80 bg-gradient-to-r from-orange-500 to-rose-500 px-2.5 py-0.5 text-[11px] font-extrabold text-white shadow">
              Nível {hud.level} {hud.level >= 3 ? '🔥' : '⚡'}
            </div>
          )}
        </div>

        {/* Direita: Tema + Botão Pausa (>=48x48px sem disparar pulo) */}
        <div className="flex flex-col items-end gap-2">
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              togglePause();
            }}
            className="pointer-events-auto flex h-12 w-12 min-h-[48px] min-w-[48px] items-center justify-center rounded-2xl border-[3px] border-white bg-sky-500 text-white shadow-lg transition-transform active:scale-90 hover:scale-105 cursor-pointer"
            style={{ touchAction: 'manipulation' }}
            aria-label={hud.phase === 'paused' ? 'Continuar jogo' : 'Pausar jogo'}
          >
            {hud.phase === 'paused' ? (
              <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current">
                <path d="M8 5v14l11-7z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current">
                <rect x="6" y="5" width="4.5" height="14" rx="1.5" />
                <rect x="13.5" y="5" width="4.5" height="14" rx="1.5" />
              </svg>
            )}
          </button>

          <span
            className="hidden rounded-full border-2 border-white/90 px-2.5 py-0.5 text-xs font-bold shadow sm:inline-block"
            style={{ backgroundColor: palette.badgeBg, color: palette.badgeText }}
          >
            {palette.accentLabel}
          </span>
        </div>
      </div>

      {/* Aviso antes do primeiro impulso */}
      {hud.phase === 'ready' && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[max(3rem,calc(env(safe-area-inset-bottom)+2.25rem))] flex flex-col items-center justify-center px-[max(1rem,env(safe-area-inset-left))] text-center sm:bottom-20 md:bottom-28">
          <div className="animate-bounce rounded-full border-[4px] border-white bg-gradient-to-r from-sky-500 via-cyan-400 to-emerald-400 px-5 py-2.5 text-lg font-extrabold text-white shadow-xl sm:px-6 sm:py-3 sm:text-2xl">
            Toque para voar!
          </div>
          <div className="mt-2 rounded-full bg-slate-900/65 px-3.5 py-1 text-xs font-semibold text-white sm:px-4 sm:text-sm">
            {isEasy
              ? `Vai, ${playerName}! 3 corações no Modo Fácil ⭐`
              : `Boa sorte, ${playerName}! Moedas em 1.5x 🔥`}
          </div>
        </div>
      )}

      {/* Overlay de Pausa suave com safe-areas e ajuste para paisagem baixa */}
      {hud.phase === 'paused' && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute inset-0 flex items-center justify-center overflow-y-auto bg-slate-900/65 pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]"
        >
          <div className="my-auto flex w-full max-w-xs flex-col items-center gap-2.5 rounded-3xl border-[4px] border-white bg-gradient-to-b from-sky-100 to-white p-4 text-center shadow-2xl sm:gap-3 sm:p-6">
            <div className="text-2xl font-extrabold text-sky-700 sm:text-3xl">Pausado ⏸️</div>
            <p className="text-xs font-semibold text-slate-600 sm:text-sm">
              {playerName}, sua pontuação está salva: <strong className="text-sky-700">{hud.score}</strong>
            </p>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={togglePause}
              className="w-full min-h-[48px] rounded-2xl border-[3px] border-white bg-emerald-500 py-2.5 text-base font-extrabold text-white shadow-md transition hover:scale-[1.02] active:scale-95 cursor-pointer sm:py-3 sm:text-lg"
              style={{ touchAction: 'manipulation' }}
            >
              Continuar ▶️
            </button>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => {
                playSoundRef.current('button');
                resetGame(true);
              }}
              className="w-full min-h-[48px] rounded-2xl border-[3px] border-white bg-amber-400 py-2.5 text-base font-extrabold text-amber-950 shadow-md transition hover:scale-[1.02] active:scale-95 cursor-pointer sm:py-3 sm:text-lg"
              style={{ touchAction: 'manipulation' }}
            >
              Recomeçar 🔄
            </button>
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => {
                playSoundRef.current('button');
                onExit();
              }}
              className="w-full min-h-[48px] rounded-2xl border-[3px] border-white bg-rose-500 py-2 text-sm font-extrabold text-white shadow-md transition hover:scale-[1.02] active:scale-95 cursor-pointer sm:py-2.5 sm:text-base"
              style={{ touchAction: 'manipulation' }}
            >
              Voltar ao Menu
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
