import { useCallback, useEffect, useRef, useState } from 'react';
import type { Expression, GameProps } from '../types/arcade';
import { CHARACTERS, drawCharacterOnCanvas, preloadCharacterImages } from '../utils/assets';
import { getSafeDevicePixelRatio } from '../utils/device';
import { getCorreCorreTheme } from './correCorre/themes';
import {
  drawAmbientMotes,
  drawBgDecors,
  drawClouds,
  drawEnemies,
  drawFloatingTexts,
  drawGroundSegments,
  drawHeartItems,
  drawParallaxHills,
  drawParticles,
  drawPlatforms,
  drawRescueCloud,
  drawRings,
  drawSpikes,
  drawSprings,
  drawStarPath,
  drawTurboItems,
  drawSkyAndSun,
} from './correCorre/renderer';
import type {
  AmbientMote,
  BgCloud,
  BgDecor,
  Enemy,
  FloatingText,
  GamePhase,
  GroundSegment,
  HeartItem,
  Particle,
  Platform,
  PlayerState,
  Ring,
  Spike,
  Spring,
  TurboItem,
} from './correCorre/types';

interface HudSnapshot {
  phase: GamePhase;
  score: number;
  coinsEarned: number;
  ringsHeld: number;
  lives: number;
  maxLives: number;
  jumpsLeft: number;
  turboRatio: number;
  expression: Expression;
  speedMult: number;
  level: number;
}

const GRAVITY = 1750;
const JUMP_VELOCITY = -620;
const DOUBLE_JUMP_VELOCITY = -575;
const SPRING_VELOCITY = -880;
const BASE_WORLD_SPEED = 365;
const COYOTE_TIME = 0.12;
const JUMP_BUFFER_TIME = 0.13;
const TURBO_DURATION = 4.6;
const INVINCIBLE_TIME = 1.3;
const SCARE_COOLDOWN = 2.0;
// Intervalos longos e crescentes para corações coletáveis raros (segundos reais jogando)
const FIRST_HEART_DELAY_SEC = 5 * 60; // 5 min
const SECOND_HEART_DELAY_SEC = 10 * 60; // +10 min
const NEXT_HEART_DELAY_SEC = 15 * 60; // +15 min cada depois

function getNextHeartDelay(heartSpawnCount: number): number {
  if (heartSpawnCount === 0) return FIRST_HEART_DELAY_SEC;
  if (heartSpawnCount === 1) return SECOND_HEART_DELAY_SEC;
  return NEXT_HEART_DELAY_SEC;
}

export default function CorreCorre(props: GameProps) {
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
  const maxLives = isEasy ? 3 : 2;
  const startRings = 0;

  const charMeta = CHARACTERS[character];
  const theme = getCorreCorreTheme(charMeta?.themeId);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const playSoundRef = useRef(playSound);
  const onGameOverRef = useRef(onGameOver);
  const lastJumpTriggerRef = useRef(0);
  const lastPauseTriggerRef = useRef(0);

  playSoundRef.current = playSound;
  onGameOverRef.current = onGameOver;

  const [hud, setHud] = useState<HudSnapshot>({
    phase: 'ready',
    score: 0,
    coinsEarned: 0,
    ringsHeld: startRings,
    lives: maxLives,
    maxLives,
    jumpsLeft: 2,
    turboRatio: 0,
    expression: 'feliz',
    speedMult: isEasy ? 0.7 : 1.0,
    level: 1,
  });

  // Estado mutável de alta performance (60fps sem re-renders React por frame)
  const gameRef = useRef({
    width: 800,
    height: 480,
    viewScale: 1,
    groundY: 360,
    phase: 'ready' as GamePhase,
    time: 0,
    playTime: 0,
    scrollDist: 0,
    score: 0,
    coinsEarned: 0,
    coinCredit: 0,
    ringCoinProgress: 0,
    ringsHeld: startRings,
    lives: maxLives,
    speed: BASE_WORLD_SPEED * (isEasy ? 0.7 : 1.0),
    speedMult: isEasy ? 0.7 : 1.0,
    challengeLevel: 1,
    shakeTimer: 0,
    shakeStrength: 0,
    nextEnemyId: 1,
    segments: [] as GroundSegment[],
    platforms: [] as Platform[],
    springs: [] as Spring[],
    rings: [] as Ring[],
    spikes: [] as Spike[],
    enemies: [] as Enemy[],
    turboItems: [] as TurboItem[],
    heartItems: [] as HeartItem[],
    particles: [] as Particle[],
    floatingTexts: [] as FloatingText[],
    heartSpawnCount: 0,
    nextHeartTimer: FIRST_HEART_DELAY_SEC,
    clouds: [] as BgCloud[],
    decors: [] as BgDecor[],
    motes: [] as AmbientMote[],
    player: {
      x: 150,
      y: 320,
      vy: 0,
      radius: 28,
      grounded: true,
      jumpsLeft: 2,
      coyoteTimer: COYOTE_TIME,
      jumpBufferTimer: 0,
      spinAngle: 0,
      isSpinning: false,
      invincibleTimer: 0,
      turboTimer: 0,
      expression: 'feliz' as Expression,
      expressionTimer: 0,
      scareCooldown: 0,
      rescueCloudTimer: 0,
      trail: [],
    } as PlayerState,
    gameOverTimeout: null as number | null,
    gameOverReason: '',
    lastHudSync: 0,
    chunksSinceGap: 0,
    chunksSinceTurbo: 0,
  });

  // Pré-carrega rostos e personagem
  useEffect(() => {
    preloadCharacterImages([character]);
  }, [character]);

  const spawnParticles = useCallback(
    (
      x: number,
      y: number,
      count: number,
      colors: string[],
      shape: Particle['shape'] = 'star',
      speedMin = 90,
      speedMax = 280,
      gravity = 420
    ) => {
      const g = gameRef.current;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
        const speed = speedMin + Math.random() * (speedMax - speedMin);
        const maxLife = 0.35 + Math.random() * 0.4;
        g.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 60,
          size: shape === 'ring' ? 12 + Math.random() * 8 : 5 + Math.random() * 6,
          color: colors[i % colors.length],
          life: maxLife,
          maxLife,
          gravity,
          shape,
        });
      }
    },
    []
  );

  const spawnText = useCallback(
    (x: number, y: number, text: string, color = '#fde047', stroke = '#7c2d12', scale = 1) => {
      gameRef.current.floatingTexts.push({
        x,
        y,
        vy: -72,
        text,
        color,
        stroke,
        life: 0.9,
        maxLife: 0.9,
        scale,
      });
    },
    []
  );

  const setExpression = useCallback(
    (expr: Expression, duration: number, playScareSound = false) => {
      const p = gameRef.current.player;
      if (gameRef.current.phase === 'gameover') {
        p.expression = 'derrota';
        return;
      }
      p.expression = expr;
      p.expressionTimer = duration;
      if (expr === 'susto' && playScareSound && p.scareCooldown <= 0) {
        p.scareCooldown = SCARE_COOLDOWN;
        playSoundRef.current('scare');
      }
    },
    []
  );

  const syncHud = useCallback(
    (force = false) => {
      const g = gameRef.current;
      const now = performance.now();
      if (!force && now - g.lastHudSync < 75) return;
      g.lastHudSync = now;
      setHud({
        phase: g.phase,
        score: Math.floor(g.score),
        coinsEarned: g.coinsEarned,
        ringsHeld: g.ringsHeld,
        lives: g.lives,
        maxLives,
        jumpsLeft: g.player.jumpsLeft,
        turboRatio: Math.max(0, Math.min(1, g.player.turboTimer / TURBO_DURATION)),
        expression: g.player.expression,
        speedMult: g.speedMult,
        level: g.challengeLevel,
      });
    },
    [maxLives]
  );

  const generateNextSegment = useCallback(
    (startX: number, forceSafe = false) => {
      const g = gameRef.current;
      const gy = g.groundY;
      const lvlBoost = isEasy ? 0 : Math.min(6, g.challengeLevel - 1);
      const enemySpeedMult = 1 + lvlBoost * 0.14;

      let gapWidth = 0;
      if (!forceSafe && g.chunksSinceGap >= (isEasy ? 2 : 1)) {
        const gapChance = isEasy ? 0.36 : Math.min(0.78, 0.56 + lvlBoost * 0.045);
        if (Math.random() < gapChance) {
          gapWidth = isEasy
            ? 88 + Math.random() * 44
            : 108 + lvlBoost * 6 + Math.random() * (68 + lvlBoost * 5);
          g.chunksSinceGap = 0;
        }
      }

      if (gapWidth > 0) {
        // Marca o segmento anterior como tendo buraco depois dele
        const prev = g.segments[g.segments.length - 1];
        if (prev) {
          prev.hasGapAfter = true;
          prev.gapWidthAfter = gapWidth;
        }
        // Arco de anéis convidativos sobre o buraco
        const arcCount = isEasy ? 4 : 5;
        const arcStartX = startX + 18;
        const arcEndX = startX + gapWidth - 18;
        for (let i = 0; i < arcCount; i++) {
          const t = i / (arcCount - 1);
          const rx = arcStartX + (arcEndX - arcStartX) * t;
          const ry = gy - 72 - Math.sin(t * Math.PI) * 58;
          g.rings.push({
            x: rx,
            y: ry,
            radius: 14,
            collected: false,
            phase: i * 0.5,
          });
        }
        startX += gapWidth;
      } else {
        g.chunksSinceGap++;
      }

      const segWidth = forceSafe
        ? Math.max(g.width + 240, 920)
        : isEasy
          ? 480 + Math.random() * 340
          : Math.max(310, 400 - lvlBoost * 15) + Math.random() * Math.max(220, 300 - lvlBoost * 12);

      g.segments.push({
        x: startX,
        width: segWidth,
        hasGapBefore: gapWidth > 0,
        hasGapAfter: false,
        gapWidthAfter: 0,
      });

      if (forceSafe) {
        // Fileira alegre de boas-vindas com anéis e uma mola pra mostrar a mecânica
        for (let i = 0; i < 6; i++) {
          g.rings.push({
            x: Math.max(380, g.player.x + 190) + i * 48,
            y: gy - 48,
            radius: 14,
            collected: false,
            phase: i * 0.4,
          });
        }
        return;
      }

      const safeLeft = startX + 95;
      const safeRight = startX + segWidth - 105;
      const usableW = safeRight - safeLeft;

      // Padrão escolhido aleatoriamente para variar sempre
      const roll = Math.random();

      if (usableW > 180) {
        if (roll < 0.28) {
          // Mola vermelha/amarela + plataforma elevada com fila de anéis!
          const spX = safeLeft + 18;
          g.springs.push({
            x: spX,
            y: gy - 26,
            width: 46,
            height: 26,
            bounceAnim: 0,
            power: Math.abs(SPRING_VELOCITY),
          });
          // Arco de anéis subindo da mola
          const platX = spX + 110;
          const platY = gy - (isEasy ? 128 : 142);
          const platW = Math.min(220, Math.max(130, safeRight - platX));
          if (platW >= 120) {
            g.platforms.push({
              x: platX,
              y: platY,
              width: platW,
              height: 24,
            });
            const rCount = Math.max(3, Math.floor(platW / 44));
            for (let i = 0; i < rCount; i++) {
              g.rings.push({
                x: platX + 26 + i * 38,
                y: platY - 36,
                radius: 14,
                collected: false,
                phase: i * 0.45,
              });
            }
          }
          // Inimigo bobo ou espinho no chão abaixo da plataforma
          if (!isEasy || Math.random() < 0.45) {
            g.enemies.push({
              id: g.nextEnemyId++,
              x: spX + 165,
              y: gy - 20,
              baseX: spX + 165,
              baseY: gy - 20,
              patrolRange: 45,
              width: 40,
              height: 36,
              speed: (55 + Math.random() * 30) * enemySpeedMult,
              dir: Math.random() < 0.5 ? 1 : -1,
              kind: Math.random() < 0.5 ? 'crab' : 'slime',
              phase: Math.random() * 6,
              alive: true,
            });
          }
        } else if (roll < 0.58) {
          // Plataforma elevada com anéis + obstáculo embaixo
          const platW = Math.min(210, usableW * 0.56);
          const platX = safeLeft + (usableW - platW) * 0.5;
          const platY = gy - (isEasy ? 112 : 124);
          g.platforms.push({
            x: platX,
            y: platY,
            width: platW,
            height: 24,
          });
          const rCount = Math.max(3, Math.floor(platW / 44));
          for (let i = 0; i < rCount; i++) {
            g.rings.push({
              x: platX + 26 + i * 38,
              y: platY - 36,
              radius: 14,
              collected: false,
              phase: i * 0.4,
            });
          }
          // Espinhos no chão embaixo
          const spikeCount = isEasy
            ? 2
            : lvlBoost >= 2 && Math.random() < Math.min(0.55, 0.25 + (lvlBoost - 2) * 0.1)
              ? 4
              : 3;
          const spikeW = spikeCount * 22;
          g.spikes.push({
            x: platX + platW * 0.5 - spikeW * 0.5,
            y: gy - 32,
            width: spikeW,
            height: 32,
            count: spikeCount,
          });
        } else if (roll < 0.8) {
          // Inimigo patrulhando + anéis por cima
          const ex = safeLeft + usableW * 0.5;
          const isBee = !isEasy && Math.random() < Math.min(0.68, 0.42 + lvlBoost * 0.05);
          g.enemies.push({
            id: g.nextEnemyId++,
            x: ex,
            y: isBee ? gy - 84 : gy - 20,
            baseX: ex,
            baseY: isBee ? gy - 84 : gy - 20,
            patrolRange: Math.min(72, usableW * 0.3),
            width: 40,
            height: 34,
            speed: isEasy ? 45 : (78 + Math.random() * 35) * enemySpeedMult,
            dir: -1,
            kind: isBee
              ? 'bee'
              : (['bug', 'crab', 'slime'] as const)[Math.floor(Math.random() * 3)],
            phase: Math.random() * 6,
            alive: true,
          });
          for (let i = 0; i < 4; i++) {
            const t = i / 3;
            g.rings.push({
              x: ex - 78 + t * 156,
              y: gy - (isBee ? 42 : 76) - Math.sin(t * Math.PI) * 32,
              radius: 14,
              collected: false,
              phase: i * 0.5,
            });
          }
        } else {
          // Espinhos + fila de anéis altos + chance de inimigo extra no Challenge
          const spikeCount = isEasy
            ? 2
            : lvlBoost >= 3 && Math.random() < 0.45
              ? 4
              : Math.random() < 0.5
                ? 2
                : 3;
          const spikeW = spikeCount * 22;
          const sx = safeLeft + usableW * 0.35;
          g.spikes.push({
            x: sx,
            y: gy - 32,
            width: spikeW,
            height: 32,
            count: spikeCount,
          });
          for (let i = 0; i < 3; i++) {
            g.rings.push({
              x: sx - 12 + i * 34,
              y: gy - 92 - (i === 1 ? 18 : 0),
              radius: 14,
              collected: false,
              phase: i * 0.4,
            });
          }
          if (!isEasy && usableW > 270) {
            const ex = Math.min(safeRight - 24, sx + 155);
            g.enemies.push({
              id: g.nextEnemyId++,
              x: ex,
              y: gy - 20,
              baseX: ex,
              baseY: gy - 20,
              patrolRange: 40,
              width: 40,
              height: 36,
              speed: 75 * enemySpeedMult,
              dir: -1,
              kind: lvlBoost >= 2 && Math.random() < 0.45 ? 'crab' : 'bug',
              phase: Math.random() * 6,
              alive: true,
            });
          }
        }

        // Item de TURBO ocasional para pura diversão!
        g.chunksSinceTurbo++;
        if (g.chunksSinceTurbo >= (isEasy ? 5 : 4) && Math.random() < 0.42) {
          g.chunksSinceTurbo = 0;
          const tx = safeLeft + usableW * 0.72;
          const ty = gy - 118;
          g.turboItems.push({
            x: tx,
            y: ty,
            radius: 20,
            collected: false,
            phase: Math.random() * 6,
          });
        }
      }
    },
    [isEasy]
  );

  const seedAtmosphere = useCallback(
    (width: number, height: number, groundY: number) => {
      const g = gameRef.current;
      g.clouds = [];
      for (let i = 0; i < 6; i++) {
        g.clouds.push({
          x: (width / 5) * i + Math.random() * 60,
          y: 44 + Math.random() * Math.max(80, groundY * 0.36),
          scale: 0.7 + Math.random() * 0.65,
          speed: 18 + Math.random() * 20,
        });
      }

      g.decors = [];
      for (let x = 20; x < width + 220; x += 140 + Math.random() * 90) {
        g.decors.push({
          x,
          scale: 0.78 + Math.random() * 0.42,
          kind: Math.floor(Math.random() * 10),
        });
      }

      g.motes = [];
      const moteColors =
        theme.ambientType === 'confetti'
          ? ['#facc15', '#f472b6', '#38bdf8', '#4ade80', '#ffffff']
          : [theme.accentParticle, '#ffffff'];
      for (let i = 0; i < 24; i++) {
        g.motes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: 2.5 + Math.random() * 3.5,
          speedX:
            theme.ambientType === 'snow'
              ? -24 - Math.random() * 25
              : -35 - Math.random() * 40,
          speedY:
            theme.ambientType === 'bubbles'
              ? -22 - Math.random() * 28
              : theme.ambientType === 'snow'
                ? 28 + Math.random() * 34
                : (Math.random() - 0.5) * 18,
          alpha: 0.35 + Math.random() * 0.45,
          phase: Math.random() * Math.PI * 2,
          color: moteColors[i % moteColors.length],
        });
      }
    },
    [theme.accentParticle, theme.ambientType]
  );

  const resetWorld = useCallback(
    (startImmediately = false) => {
      const g = gameRef.current;
      if (g.gameOverTimeout !== null) {
        window.clearTimeout(g.gameOverTimeout);
        g.gameOverTimeout = null;
      }

      g.phase = startImmediately ? 'playing' : 'ready';
      g.time = 0;
      g.playTime = 0;
      g.scrollDist = 0;
      g.score = 0;
      g.coinsEarned = 0;
      g.coinCredit = 0;
      g.ringCoinProgress = 0;
      g.ringsHeld = startRings;
      g.lives = maxLives;
      g.speedMult = isEasy ? 0.7 : 1.0;
      g.speed = BASE_WORLD_SPEED * g.speedMult;
      g.challengeLevel = 1;
      g.shakeTimer = 0;
      g.shakeStrength = 0;
      g.gameOverReason = '';
      g.chunksSinceGap = 0;
      g.chunksSinceTurbo = 0;

      g.segments = [];
      g.platforms = [];
      g.springs = [];
      g.rings = [];
      g.spikes = [];
      g.enemies = [];
      g.turboItems = [];
      g.heartItems = [];
      g.particles = [];
      g.floatingTexts = [];
      g.heartSpawnCount = 0;
      g.nextHeartTimer = FIRST_HEART_DELAY_SEC;

      const isPortrait = g.height > g.width;
      const playerX = isPortrait
        ? Math.max(78, Math.min(120, g.width * 0.19))
        : Math.max(96, Math.min(185, g.width * 0.22));
      const radius = Math.max(24, Math.min(30, g.height * 0.064));
      g.player = {
        x: playerX,
        y: g.groundY - radius,
        vy: 0,
        radius,
        grounded: true,
        jumpsLeft: 2,
        coyoteTimer: COYOTE_TIME,
        jumpBufferTimer: 0,
        spinAngle: 0,
        isSpinning: false,
        invincibleTimer: 0,
        turboTimer: 0,
        expression: 'feliz',
        expressionTimer: 0,
        scareCooldown: 0,
        rescueCloudTimer: 0,
        trail: [],
      };

      generateNextSegment(-60, true);
      while (
        g.segments.length > 0 &&
        g.segments[g.segments.length - 1].x + g.segments[g.segments.length - 1].width <
          g.width + 700
      ) {
        const last = g.segments[g.segments.length - 1];
        generateNextSegment(last.x + last.width, false);
      }

      seedAtmosphere(g.width, g.height, g.groundY);
      syncHud(true);
    },
    [generateNextSegment, isEasy, maxLives, seedAtmosphere, startRings, syncHud]
  );

  const performJump = useCallback(() => {
    const g = gameRef.current;
    const p = g.player;
    if (g.phase === 'gameover' || g.phase === 'paused') return;

    if (g.phase === 'ready') {
      g.phase = 'playing';
      playSoundRef.current('button');
    }

    const canGroundJump = p.grounded || p.coyoteTimer > 0;
    if (canGroundJump) {
      p.vy = JUMP_VELOCITY;
      p.grounded = false;
      p.coyoteTimer = 0;
      p.jumpBufferTimer = 0;
      p.jumpsLeft = 1;
      p.isSpinning = false;
      p.spinAngle = 0;
      p.rescueCloudTimer = 0;
      setExpression('feliz', 0.45);
      playSoundRef.current('jump');
      spawnParticles(p.x, p.y + p.radius, 6, ['#ffffff', theme.grassHighlight], 'circle', 50, 140, 260);
      syncHud(true);
      return;
    }

    if (p.jumpsLeft > 0) {
      // Pulo duplo com giro e rastro colorido!
      p.vy = DOUBLE_JUMP_VELOCITY;
      p.jumpsLeft = 0;
      p.jumpBufferTimer = 0;
      p.isSpinning = true;
      p.spinAngle = 0;
      p.rescueCloudTimer = 0;
      setExpression('feliz', 0.55);
      playSoundRef.current('jump');
      spawnParticles(
        p.x,
        p.y + p.radius * 0.4,
        10,
        [theme.ringColor, '#38bdf8', '#ffffff'],
        'star',
        80,
        240,
        120
      );
      spawnParticles(p.x, p.y, 1, ['#38bdf8'], 'ring', 0, 10, 0);
      spawnText(p.x, p.y - p.radius - 16, 'DUPLO!', '#38bdf8', '#0c4a6e', 0.92);
      syncHud(true);
      return;
    }

    // Guarda input no buffer caso encoste no chão logo em seguida
    p.jumpBufferTimer = JUMP_BUFFER_TIME;
  }, [setExpression, spawnParticles, spawnText, syncHud, theme.grassHighlight, theme.ringColor]);

  const triggerGameOver = useCallback(
    (reason: string) => {
      const g = gameRef.current;
      if (g.phase === 'gameover') return;
      g.phase = 'gameover';
      g.gameOverReason = reason;
      g.player.expression = 'derrota';
      g.player.vy = -420;
      g.player.isSpinning = false;
      g.player.turboTimer = 0;
      g.shakeTimer = 0.3;
      g.shakeStrength = 10;
      playSoundRef.current('gameover');
      spawnParticles(g.player.x, g.player.y, 16, ['#facc15', '#f472b6', '#ffffff'], 'star', 100, 300, 360);
      syncHud(true);

      g.gameOverTimeout = window.setTimeout(() => {
        onGameOverRef.current({
          score: Math.floor(g.score),
          coins: g.coinsEarned,
          reason,
        });
      }, 880);
    },
    [spawnParticles, syncHud]
  );

  const handleHazardHit = useCallback(
    (sourceLabel: string) => {
      const g = gameRef.current;
      const p = g.player;
      if (p.invincibleTimer > 0 || g.phase !== 'playing') return;

      // TODA colisão com espinho ou animal (exceto esmagamento por cima) perde 1 coração
      g.lives -= 1;
      g.shakeTimer = 0.25;
      g.shakeStrength = 9;
      spawnParticles(p.x, p.y, 12, ['#ef4444', '#fca5a5', '#fde047'], 'star', 90, 240, 320);

      if (g.lives <= 0) {
        g.lives = 0;
        triggerGameOver(sourceLabel);
        return;
      }

      // Invencibilidade curta apenas para não perder vários corações no mesmo frame
      p.invincibleTimer = INVINCIBLE_TIME;
      p.vy = -410;
      p.grounded = false;
      p.jumpsLeft = 2;
      setExpression('susto', 0.95, false);
      playSoundRef.current('hit');
      spawnText(p.x, p.y - p.radius - 20, '-1 ❤️', '#fca5a5', '#7f1d1d', 1.15);
      syncHud(true);
    },
    [setExpression, spawnParticles, spawnText, syncHud, triggerGameOver]
  );

  const triggerJumpInput = useCallback(() => {
    const now = performance.now();
    // Previne duplo disparo acidental touch + mouse sintético no mesmo toque
    if (now - lastJumpTriggerRef.current < 75) return;
    lastJumpTriggerRef.current = now;
    performJump();
  }, [performJump]);

  const togglePause = useCallback((silent = false) => {
    const g = gameRef.current;
    if (g.phase === 'playing') {
      g.phase = 'paused';
      if (!silent) playSoundRef.current('button');
      syncHud(true);
    } else if (g.phase === 'paused' && !silent) {
      g.phase = 'playing';
      playSoundRef.current('button');
      syncHud(true);
    }
  }, [syncHud]);

  const handlePauseButton = useCallback(
    (e: React.PointerEvent<HTMLButtonElement> | React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      const now = performance.now();
      if (now - lastPauseTriggerRef.current < 180) return;
      lastPauseTriggerRef.current = now;
      togglePause();
    },
    [togglePause]
  );

  // Dimensionamento responsivo com devicePixelRatio + escala adaptativa retrato/paisagem + ResizeObserver
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const cssWidth = Math.max(300, Math.floor(rect.width));
      const cssHeight = Math.max(240, Math.floor(rect.height));
      const dpr = getSafeDevicePixelRatio();
      const targetW = Math.floor(cssWidth * dpr);
      const targetH = Math.floor(cssHeight * dpr);

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
        canvas.style.width = `${cssWidth}px`;
        canvas.style.height = `${cssHeight}px`;
      }

      // Em celular retrato estreito ou paisagem baixa, reduz levemente a escala lógica
      // para garantir boa visibilidade de abismos/espinhos à frente e espaço confortável para o pulo.
      const isPortrait = cssHeight > cssWidth;
      const widthScale = cssWidth / (isPortrait ? 560 : 640);
      const heightScale = cssHeight / (isPortrait ? 460 : 410);
      const viewScale = Math.max(0.66, Math.min(1, widthScale, heightScale));

      const logicalW = Math.round(cssWidth / viewScale);
      const logicalH = Math.round(cssHeight / viewScale);

      const g = gameRef.current;
      const oldGroundY = g.groundY;
      g.viewScale = viewScale;
      g.width = logicalW;
      g.height = logicalH;
      // Reserva espaço confortável embaixo para o botão grande PULAR + safe-area
      const bottomMargin = isPortrait ? Math.max(125, logicalH * 0.23) : Math.max(96, logicalH * 0.23);
      g.groundY = Math.round(logicalH - bottomMargin);

      const deltaY = g.groundY - oldGroundY;
      if (g.segments.length === 0) {
        resetWorld(false);
      } else {
        // Reajusta posição do jogador mais à esquerda em retrato para maximizar visão à frente
        const targetPlayerX = isPortrait
          ? Math.max(78, Math.min(120, logicalW * 0.19))
          : Math.max(96, Math.min(185, logicalW * 0.22));
        g.player.x = targetPlayerX;
        g.player.radius = Math.max(24, Math.min(30, logicalH * 0.064));
        if (Math.abs(deltaY) > 1) {
          g.player.y += deltaY;
          g.platforms.forEach((pl) => {
            pl.y += deltaY;
          });
          g.springs.forEach((sp) => {
            sp.y += deltaY;
          });
          g.spikes.forEach((sk) => {
            sk.y += deltaY;
          });
          g.enemies.forEach((en) => {
            en.y += deltaY;
            en.baseY += deltaY;
          });
          g.rings.forEach((r) => {
            r.y += deltaY;
          });
          g.turboItems.forEach((t) => {
            t.y += deltaY;
          });
          g.heartItems.forEach((h) => {
            h.y += deltaY;
          });
        }
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', resize);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('orientationchange', resize);
    };
  }, [resetWorld]);

  // Bloqueia bounce/scroll/gesto de zoom no iOS Safari e Android Chrome no canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const blockTouch = (e: TouchEvent) => {
      if (e.cancelable) {
        e.preventDefault();
      }
    };
    // Mantém touchstart livre para o iOS Safari disparar pointerdown imediatamente;
    // bloqueia bounce/scroll/zoom apenas no touchmove.
    canvas.addEventListener('touchmove', blockTouch, { passive: false });
    return () => {
      canvas.removeEventListener('touchmove', blockTouch);
    };
  }, []);

  // Pausa automática segura quando o app vai para segundo plano (ligação/notificação)
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden && gameRef.current.phase === 'playing') {
        togglePause(true);
      }
    };
    const handleBlur = () => {
      if (gameRef.current.phase === 'playing') {
        togglePause(true);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('blur', handleBlur);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('blur', handleBlur);
    };
  }, [togglePause]);

  // Reinicia quando dificuldade ou personagem mudar
  useEffect(() => {
    resetWorld(false);
  }, [difficulty, character, resetWorld]);

  // Controles de teclado
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        if (!e.repeat) {
          performJump();
        }
      } else if (e.code === 'KeyP') {
        e.preventDefault();
        togglePause();
      } else if (e.code === 'Escape') {
        e.preventDefault();
        if (gameRef.current.phase === 'playing') {
          togglePause();
        } else if (gameRef.current.phase === 'paused') {
          togglePause();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [performJump, togglePause]);

  // Loop principal 60fps
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();

    const frame = (ts: number) => {
      const rawDt = (ts - lastTs) / 1000;
      lastTs = ts;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

      const g = gameRef.current;
      const p = g.player;
      const gy = g.groundY;

      if (g.phase !== 'paused') {
        g.time += dt;

        // Nuvens & motes sempre respiram para o cenário parecer vivo
        for (const c of g.clouds) {
          const factor = g.phase === 'playing' ? 1 : 0.45;
          c.x -= c.speed * factor * dt;
          if (c.x < -90) {
            c.x = g.width + 90;
            c.y = 44 + Math.random() * Math.max(80, gy * 0.36);
          }
        }
        for (const m of g.motes) {
          m.x += m.speedX * dt;
          m.y += (m.speedY + Math.sin(g.time * 2 + m.phase) * 12) * dt;
          if (m.x < -20) m.x = g.width + 20;
          if (m.y > g.height + 20) m.y = -20;
          if (m.y < -20) m.y = g.height + 20;
        }
      }

      if (g.phase === 'ready') {
        // Corre feliz sem avançar obstáculos na tela de espera
        g.scrollDist += BASE_WORLD_SPEED * 0.48 * dt;
        for (const d of g.decors) {
          d.x -= BASE_WORLD_SPEED * 0.3 * dt;
          if (d.x < -90) {
            d.x = g.width + 100 + Math.random() * 140;
          }
        }
        p.y = gy - p.radius;
        p.expression = 'feliz';
      }

      if (g.phase === 'playing') {
        g.playTime += dt;
        // Velocidade progressiva (suave/fixa no Fácil; acelera continuamente no Desafio)
        if (isEasy) {
          g.speedMult = 0.7;
        } else {
          g.speedMult = Math.min(1.92, 1.0 + g.score / 3800 + g.playTime * 0.0045);
          const progress = g.score / 280 + g.playTime / 15;
          const nextLevel = 1 + Math.floor(progress);
          if (nextLevel > g.challengeLevel) {
            g.challengeLevel = nextLevel;
            const msg =
              nextLevel === 2
                ? 'NÍVEL 2! ⚡'
                : nextLevel === 3
                  ? 'NÍVEL 3! 🔥'
                  : `NÍVEL ${nextLevel}! 🚀`;
            spawnText(g.width * 0.5, gy * 0.42, msg, '#fde047', '#9a3412', 1.38);
            spawnParticles(p.x, p.y, 12, ['#fde047', '#fb923c', '#ffffff'], 'star', 100, 260, 220);
            playSoundRef.current('turbo');
            syncHud(true);
          }
        }
        const turboBoost = p.turboTimer > 0 ? 1.32 : 1.0;
        g.speed = BASE_WORLD_SPEED * g.speedMult * turboBoost;

        const moveX = g.speed * dt;
        g.scrollDist += moveX;
        g.score += moveX * 0.045 * (p.turboTimer > 0 ? 1.5 : 1);

        // Decoração em parallax próximo
        for (const d of g.decors) {
          d.x -= moveX * 0.62;
          if (d.x < -100) {
            d.x = g.width + 110 + Math.random() * 130;
          }
        }

        // Atualiza timers do personagem
        if (p.invincibleTimer > 0) p.invincibleTimer = Math.max(0, p.invincibleTimer - dt);
        if (p.turboTimer > 0) p.turboTimer = Math.max(0, p.turboTimer - dt);
        if (p.scareCooldown > 0) p.scareCooldown = Math.max(0, p.scareCooldown - dt);
        if (p.rescueCloudTimer > 0) p.rescueCloudTimer = Math.max(0, p.rescueCloudTimer - dt);
        if (p.expressionTimer > 0) {
          p.expressionTimer -= dt;
          if (p.expressionTimer <= 0) {
            p.expression = 'feliz';
          }
        }
        if (g.shakeTimer > 0) g.shakeTimer = Math.max(0, g.shakeTimer - dt);

        // Move segmentos do mundo
        for (const seg of g.segments) seg.x -= moveX;
        for (const pl of g.platforms) pl.x -= moveX;
        for (const sp of g.springs) {
          sp.x -= moveX;
          if (sp.bounceAnim > 0) sp.bounceAnim = Math.max(0, sp.bounceAnim - dt * 3.8);
        }
        for (const sk of g.spikes) sk.x -= moveX;
        for (const t of g.turboItems) t.x -= moveX;
        for (const h of g.heartItems) h.x -= moveX;

        // Timer dedicado para corações coletáveis raros (5min → +10min → +15min...)
        g.nextHeartTimer -= dt;
        if (g.nextHeartTimer <= 0) {
          const spawnX = g.width + 70;
          const platAhead = g.platforms.find(
            (pl) => spawnX >= pl.x && spawnX <= pl.x + pl.width
          );
          const spawnY = platAhead ? platAhead.y - 46 : gy - 92;
          g.heartItems.push({
            x: spawnX,
            y: spawnY,
            radius: 19,
            collected: false,
            phase: g.time,
          });
          g.heartSpawnCount += 1;
          g.nextHeartTimer = getNextHeartDelay(g.heartSpawnCount);
        }

        // Inimigos bobinhos se movem em patrulha
        for (const e of g.enemies) {
          e.baseX -= moveX;
          e.x = e.baseX + Math.sin(g.time * (e.speed / 35) + e.phase) * e.patrolRange;
          e.dir = Math.cos(g.time * (e.speed / 35) + e.phase) >= 0 ? 1 : -1;
          if (e.kind === 'bee') {
            e.y = e.baseY + Math.sin(g.time * 4.5 + e.phase) * 14;
          }
        }

        // Anéis (normais e espalhados quicando)
        for (const r of g.rings) {
          if (r.collected) continue;
          if (r.scattered) {
            r.x += (r.vx ?? 0) * dt;
            r.vy = (r.vy ?? 0) + 980 * dt;
            r.y += (r.vy ?? 0) * dt;
            if (r.y + r.radius > gy) {
              r.y = gy - r.radius;
              r.vy = -(Math.abs(r.vy ?? 0) * 0.68);
              r.vx = (r.vx ?? 0) * 0.92;
            }
            if (r.pickupDelay !== undefined) r.pickupDelay = Math.max(0, r.pickupDelay - dt);
            if (r.life !== undefined) {
              r.life -= dt;
              if (r.life <= 0) r.collected = true;
            }
          } else {
            r.x -= moveX;
          }

          // Imã leve quando está com TURBO!
          if (p.turboTimer > 0 && !r.scattered) {
            const dx = p.x - r.x;
            const dy = p.y - r.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 220 && dist > 1) {
              const pull = (1 - dist / 220) * 620 * dt;
              r.x += (dx / dist) * pull;
              r.y += (dy / dist) * pull;
            }
          }
        }

        // Física vertical do personagem
        const prevBottom = p.y + p.radius;
        if (p.rescueCloudTimer > 0) {
          // Nuvem fofa segura o personagem flutuando acima do chão no Fácil
          const targetY = gy - p.radius - 76;
          p.y += (targetY - p.y) * Math.min(1, dt * 6);
          p.vy = 0;
          p.jumpsLeft = 2;
        } else {
          p.vy += GRAVITY * dt;
          p.y += p.vy * dt;
        }

        const feetY = p.y + p.radius;
        const wasGrounded = p.grounded;
        p.grounded = false;

        // Colisão com chão sólido
        let overSolidGround = false;
        for (const seg of g.segments) {
          if (p.x + p.radius * 0.45 > seg.x && p.x - p.radius * 0.45 < seg.x + seg.width) {
            overSolidGround = true;
            if (p.vy >= 0 && prevBottom <= gy + 18 && feetY >= gy) {
              p.y = gy - p.radius;
              p.vy = 0;
              p.grounded = true;
              p.jumpsLeft = 2;
              p.isSpinning = false;
              p.spinAngle = 0;
            }
            break;
          }
        }

        // Colisão com plataformas elevadas (somente caindo por cima)
        if (!p.grounded && p.vy >= 0) {
          for (const pl of g.platforms) {
            if (
              p.x + p.radius * 0.48 > pl.x &&
              p.x - p.radius * 0.48 < pl.x + pl.width &&
              prevBottom <= pl.y + 16 &&
              feetY >= pl.y
            ) {
              p.y = pl.y - p.radius;
              p.vy = 0;
              p.grounded = true;
              p.jumpsLeft = 2;
              p.isSpinning = false;
              p.spinAngle = 0;
              break;
            }
          }
        }

        // Coyote time & jump buffer
        if (p.grounded) {
          p.coyoteTimer = COYOTE_TIME;
        } else if (wasGrounded && p.vy >= 0) {
          p.coyoteTimer = COYOTE_TIME;
        } else {
          p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
        }

        if (p.jumpBufferTimer > 0) {
          p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
          if (p.grounded) {
            performJump();
          }
        }

        // Giro do duplo pulo ou mola
        if (p.isSpinning && !p.grounded) {
          p.spinAngle += dt * 15;
        } else {
          p.spinAngle = 0;
        }

        // Rastro colorido durante duplo pulo ou turbo
        if (p.isSpinning || p.turboTimer > 0) {
          const trailColors =
            p.turboTimer > 0
              ? ['#facc15', '#f472b6', '#38bdf8', '#4ade80']
              : [theme.ringColor, '#38bdf8'];
          p.trail.push({
            x: p.x - 6,
            y: p.y,
            alpha: 0.72,
            color: trailColors[Math.floor(g.time * 24) % trailColors.length],
            size: p.turboTimer > 0 ? p.radius * 0.85 : p.radius * 0.62,
          });
        }
        for (const tr of p.trail) {
          tr.x -= moveX * 0.55;
          tr.alpha -= dt * 3.1;
        }
        g.player.trail = p.trail.filter((tr) => tr.alpha > 0.04);

        // Detecção de "susto" proativo (perto de abismo, caindo rápido, ou perto de espinho/inimigo)
        if (!p.grounded && p.vy > 520 && p.turboTimer <= 0) {
          setExpression('susto', 0.4, true);
        } else if (!overSolidGround && p.rescueCloudTimer <= 0 && p.y > gy - 120 && p.turboTimer <= 0) {
          setExpression('susto', 0.45, true);
        } else if (p.expression === 'feliz' && p.turboTimer <= 0) {
          // Perto da beirada antes de um abismo
          const nearGap = g.segments.some(
            (seg) =>
              seg.hasGapAfter &&
              p.x > seg.x + seg.width - 115 &&
              p.x < seg.x + seg.width + 10
          );
          const nearSpike = g.spikes.some(
            (sk) => sk.x - p.x > 0 && sk.x - p.x < 95 && Math.abs(p.y + p.radius - gy) < 35
          );
          if (nearGap || nearSpike) {
            setExpression('susto', 0.45, nearGap);
          }
        }

        // Queda no abismo: SEMPRE perde 1 coração (em Fácil e Desafio)
        if (p.y - p.radius > g.height + 24) {
          g.lives -= 1;
          g.shakeTimer = 0.28;
          g.shakeStrength = 10;
          if (g.lives <= 0) {
            g.lives = 0;
            triggerGameOver('Caiu no abismo!');
          } else {
            // Resgata o personagem em segurança com invencibilidade curta
            p.y = gy - p.radius - 96;
            p.vy = -420;
            p.jumpsLeft = 2;
            p.invincibleTimer = INVINCIBLE_TIME + 0.1;
            p.rescueCloudTimer = 1.3;
            setExpression('susto', 1.0, false);
            playSoundRef.current('hit');
            playSoundRef.current('spring');
            spawnParticles(p.x, gy - 40, 14, ['#ffffff', '#38bdf8', '#fca5a5'], 'circle', 90, 240, 80);
            spawnText(p.x, gy - 135, '-1 ❤️ RESGATADO!', '#fca5a5', '#7f1d1d', 1.05);
            syncHud(true);
          }
        }

        // Colisão com Molas
        for (const sp of g.springs) {
          if (
            p.x + p.radius * 0.65 > sp.x &&
            p.x - p.radius * 0.65 < sp.x + sp.width &&
            p.y + p.radius > sp.y - 6 &&
            p.y - p.radius < sp.y + sp.height &&
            p.vy >= -80
          ) {
            sp.bounceAnim = 1;
            p.vy = -sp.power;
            p.grounded = false;
            p.jumpsLeft = 2;
            p.isSpinning = true;
            p.spinAngle = 0;
            g.score += 25;
            setExpression('feliz', 0.7);
            playSoundRef.current('spring');
            spawnParticles(sp.x + sp.width * 0.5, sp.y, 12, ['#fde047', '#ef4444', '#ffffff'], 'star', 100, 280, 220);
            spawnText(sp.x + sp.width * 0.5, sp.y - 26, 'BOING!', '#fde047', '#991b1b', 1.1);
            syncHud(true);
          }
        }

        // Colisão com Anéis / Estrelas
        for (const r of g.rings) {
          if (r.collected) continue;
          if (r.scattered && (r.pickupDelay ?? 0) > 0) continue;
          const dist = Math.hypot(p.x - r.x, p.y - r.y);
          if (dist < p.radius + r.radius + 6) {
            r.collected = true;
            g.ringsHeld += 1;
            let gainedFromRing = 0;
            if (!r.scattered) {
              g.ringCoinProgress += 1;
              if (g.ringCoinProgress >= 3) {
                g.ringCoinProgress -= 3;
                g.coinCredit += coinMultiplier;
                const whole = Math.floor(g.coinCredit);
                if (whole > 0) {
                  g.coinCredit -= whole;
                  g.coinsEarned += whole;
                  gainedFromRing = whole;
                }
              }
              g.score += 15;
            } else {
              g.score += 5;
            }
            if (p.expression === 'susto' && p.invincibleTimer <= 0) {
              setExpression('feliz', 0.4);
            }
            playSoundRef.current('coin');
            spawnParticles(r.x, r.y, 6, [theme.ringColor, '#ffffff'], 'star', 60, 170, 180);
            if (gainedFromRing > 0) {
              spawnText(r.x, r.y - 16, `+${gainedFromRing} 🪙`, '#fde047', '#92400e', 0.82);
            }
            syncHud();
          }
        }

        // Colisão com Item Turbo
        for (const t of g.turboItems) {
          if (t.collected) continue;
          const dist = Math.hypot(p.x - t.x, p.y - t.y);
          if (dist < p.radius + t.radius + 8) {
            t.collected = true;
            p.turboTimer = TURBO_DURATION;
            g.score += 60;
            g.coinCredit += 2 * coinMultiplier;
            const turboCoins = Math.floor(g.coinCredit);
            if (turboCoins > 0) {
              g.coinCredit -= turboCoins;
              g.coinsEarned += turboCoins;
            }
            setExpression('feliz', 1.2);
            playSoundRef.current('turbo');
            spawnParticles(t.x, t.y, 16, ['#fde047', '#38bdf8', '#f472b6', '#ffffff'], 'star', 120, 340, 140);
            spawnText(p.x, p.y - p.radius - 26, 'TURBOOO! ⚡', '#38bdf8', '#1e3a8a', 1.25);
            syncHud(true);
          }
        }

        // Colisão com Coração Raro (+1 vida ou bônus se cheio)
        for (const h of g.heartItems) {
          if (h.collected) continue;
          const dist = Math.hypot(p.x - h.x, p.y - h.y);
          if (dist < p.radius + h.radius + 10) {
            h.collected = true;
            setExpression('feliz', 1.1);
            playSoundRef.current('win');
            if (g.lives < maxLives) {
              g.lives += 1;
              spawnParticles(h.x, h.y, 18, ['#fb7185', '#ef4444', '#fde047', '#ffffff'], 'star', 110, 300, 160);
              spawnText(h.x, h.y - 26, '+1 VIDA! ❤️', '#fda4af', '#881337', 1.2);
            } else {
              g.score += 100;
              g.coinCredit += 3 * coinMultiplier;
              const heartCoins = Math.floor(g.coinCredit);
              if (heartCoins > 0) {
                g.coinCredit -= heartCoins;
                g.coinsEarned += heartCoins;
              }
              spawnParticles(h.x, h.y, 18, ['#fde047', '#fb7185', '#ffffff'], 'star', 110, 300, 160);
              spawnText(h.x, h.y - 26, '+100 PTS! ❤️', '#fde047', '#881337', 1.2);
            }
            syncHud(true);
          }
        }

        // Colisão com Espinhos (sempre perde 1 coração)
        for (const sk of g.spikes) {
          const pad = 6; // hitbox gentil para crianças
          if (
            p.x + p.radius * 0.58 > sk.x + pad &&
            p.x - p.radius * 0.58 < sk.x + sk.width - pad &&
            p.y + p.radius * 0.85 > sk.y + pad &&
            p.y - p.radius < sk.y + sk.height
          ) {
            handleHazardHit('Espetou nos espinhos!');
          }
        }

        // Colisão com Inimigos Bobinhos (esmagáveis por cima; batida lateral/baixo perde 1 coração)
        for (const e of g.enemies) {
          if (!e.alive) continue;
          const dx = Math.abs(p.x - e.x);
          const dy = Math.abs(p.y - e.y);
          if (dx < p.radius * 0.72 + e.width * 0.42 && dy < p.radius * 0.75 + e.height * 0.45) {
            const isStomp = p.vy > 30 && p.y + p.radius * 0.35 < e.y + 8;
            if (isStomp) {
              e.alive = false;
              g.score += 50;
              g.coinCredit += coinMultiplier;
              const stompCoins = Math.floor(g.coinCredit);
              if (stompCoins > 0) {
                g.coinCredit -= stompCoins;
                g.coinsEarned += stompCoins;
              }
              p.vy = -520;
              p.jumpsLeft = 2;
              p.isSpinning = true;
              p.spinAngle = 0;
              setExpression('feliz', 0.8);
              playSoundRef.current('jump');
              playSoundRef.current('coin');
              spawnParticles(e.x, e.y, 14, ['#facc15', '#f472b6', '#4ade80', '#ffffff'], 'star', 100, 280, 280);
              spawnText(e.x, e.y - 22, 'POW! +50', '#fde047', '#7c2d12', 1.1);
              syncHud(true);
            } else {
              handleHazardHit('Trombou no monstrinho!');
            }
          }
        }

        // Gera novos segmentos à frente e limpa o que ficou para trás
        let lastSeg = g.segments[g.segments.length - 1];
        while (!lastSeg || lastSeg.x + lastSeg.width < g.width + 780) {
          const nextX = lastSeg ? lastSeg.x + lastSeg.width : 0;
          generateNextSegment(nextX, false);
          lastSeg = g.segments[g.segments.length - 1];
        }

        g.segments = g.segments.filter((s) => s.x + s.width > -220);
        g.platforms = g.platforms.filter((pl) => pl.x + pl.width > -140);
        g.springs = g.springs.filter((sp) => sp.x + sp.width > -100);
        g.spikes = g.spikes.filter((sk) => sk.x + sk.width > -100);
        g.enemies = g.enemies.filter((e) => e.alive && e.baseX > -160);
        g.rings = g.rings.filter((r) => !r.collected && r.x > -100);
        g.turboItems = g.turboItems.filter((t) => !t.collected && t.x > -100);
        g.heartItems = g.heartItems.filter((h) => !h.collected && h.x > -100);

        syncHud();
      } else if (g.phase === 'gameover') {
        // Saltinho dramático de derrota
        p.vy += GRAVITY * 0.72 * dt;
        p.y += p.vy * dt;
        if (g.shakeTimer > 0) g.shakeTimer = Math.max(0, g.shakeTimer - dt);
      }

      // Atualiza partículas e textos flutuantes
      if (g.phase !== 'paused') {
        for (const pt of g.particles) {
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.vy += pt.gravity * dt;
          pt.life -= dt;
        }
        g.particles = g.particles.filter((pt) => pt.life > 0);

        for (const ft of g.floatingTexts) {
          ft.y += ft.vy * dt;
          ft.vy *= 0.94;
          ft.life -= dt;
        }
        g.floatingTexts = g.floatingTexts.filter((ft) => ft.life > 0);
      }

      // ==================== RENDERIZAÇÃO ====================
      const dpr = getSafeDevicePixelRatio();
      const renderScale = dpr * g.viewScale;
      ctx.save();
      ctx.setTransform(renderScale, 0, 0, renderScale, 0, 0);

      // Tremor sutil de câmera ao levar impacto
      if (g.shakeTimer > 0) {
        const sx = (Math.random() - 0.5) * g.shakeStrength * 2;
        const sy = (Math.random() - 0.5) * g.shakeStrength * 2;
        ctx.translate(sx, sy);
      }

      drawSkyAndSun(ctx, g.width, g.height, theme, g.time);
      drawClouds(ctx, g.clouds, theme);
      drawParallaxHills(ctx, g.width, gy, g.scrollDist, theme);
      drawBgDecors(ctx, g.decors, gy, theme, g.time);
      drawAmbientMotes(ctx, g.motes, theme);
      drawGroundSegments(ctx, g.segments, gy, g.height, theme, g.time, g.scrollDist, g.width);
      drawPlatforms(ctx, g.platforms, theme);
      drawSprings(ctx, g.springs);
      drawSpikes(ctx, g.spikes);
      drawRings(ctx, g.rings, theme, g.time);
      drawTurboItems(ctx, g.turboItems, g.time);
      drawHeartItems(ctx, g.heartItems, g.time);
      drawEnemies(ctx, g.enemies, g.time);

      // Rastro do personagem (duplo pulo / turbo)
      for (const tr of p.trail) {
        ctx.save();
        ctx.globalAlpha = tr.alpha * 0.65;
        ctx.fillStyle = tr.color;
        ctx.beginPath();
        ctx.arc(tr.x, tr.y, tr.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Nuvem salvadora (modo Fácil)
      if (p.rescueCloudTimer > 0) {
        drawRescueCloud(ctx, p.x, p.y);
      }

      // Sombra no chão embaixo do personagem
      const onGroundShadow = g.segments.some(
        (s) => p.x > s.x && p.x < s.x + s.width
      );
      if (onGroundShadow && g.phase !== 'gameover') {
        const heightAbove = Math.max(0, gy - (p.y + p.radius));
        const shadowScale = Math.max(0.3, 1 - heightAbove / 220);
        ctx.fillStyle = `rgba(15, 23, 42, ${0.24 * shadowScale})`;
        ctx.beginPath();
        ctx.ellipse(p.x, gy + 3, p.radius * 0.85 * shadowScale, 6 * shadowScale, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Personagem usando helper oficial de assets
      const blinkHide =
        p.invincibleTimer > 0 &&
        g.phase === 'playing' &&
        Math.floor(p.invincibleTimer * 14) % 2 === 0;

      if (!blinkHide) {
        // Aura brilhante do Turbo
        if (p.turboTimer > 0) {
          ctx.save();
          const auraR = p.radius * (1.45 + Math.sin(g.time * 18) * 0.12);
          const grad = ctx.createRadialGradient(p.x, p.y, p.radius * 0.4, p.x, p.y, auraR);
          grad.addColorStop(0, 'rgba(255,255,255,0.65)');
          grad.addColorStop(0.55, 'rgba(250,204,21,0.55)');
          grad.addColorStop(1, 'rgba(56,189,248,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, auraR, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Anelzinho de velocidade no giro do duplo pulo
        if (p.isSpinning && !p.grounded) {
          ctx.save();
          ctx.strokeStyle = theme.ringColor;
          ctx.lineWidth = 4;
          ctx.globalAlpha = 0.78;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * 1.15, p.spinAngle, p.spinAngle + Math.PI * 1.35);
          ctx.stroke();
          ctx.restore();
        }

        drawCharacterOnCanvas(ctx, {
          characterId: character,
          expression: p.expression,
          x: p.x,
          y: p.y,
          size: p.radius * 2.1,
          angle: p.isSpinning ? p.spinAngle : p.grounded ? 0.08 : Math.max(-0.25, Math.min(0.28, p.vy / 1500)),
          animTime: g.phase === 'paused' ? 0 : g.time * (p.turboTimer > 0 ? 1.8 : 1.15),
          showBody: true,
          facing: 1,
        });

        // Estrelinhas tontas girando na cabeça em Game Over
        if (g.phase === 'gameover') {
          for (let i = 0; i < 3; i++) {
            const ang = g.time * 5 + (i * Math.PI * 2) / 3;
            const sx = p.x + Math.cos(ang) * 28;
            const sy = p.y - p.radius - 10 + Math.sin(ang) * 10;
            ctx.save();
            ctx.translate(sx, sy);
            drawStarPath(ctx, 0, 0, 5, 9, 4);
            ctx.fillStyle = '#fde047';
            ctx.fill();
            ctx.strokeStyle = '#b45309';
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.restore();
          }
        }
      }

      drawParticles(ctx, g.particles);
      drawFloatingTexts(ctx, g.floatingTexts);

      ctx.restore();
      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (gameRef.current.gameOverTimeout !== null) {
        window.clearTimeout(gameRef.current.gameOverTimeout);
        gameRef.current.gameOverTimeout = null;
      }
    };
  }, [character, coinMultiplier, generateNextSegment, handleHazardHit, isEasy, performJump, setExpression, spawnParticles, spawnText, syncHud, theme, triggerGameOver]);

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    triggerJumpInput();
  };

  return (
    <div
      ref={containerRef}
      onContextMenu={(e) => e.preventDefault()}
      className="relative w-full h-full min-h-[260px] overflow-hidden select-none bg-sky-400"
      style={{ touchAction: 'none', WebkitTouchCallout: 'none', WebkitUserSelect: 'none' }}
    >
      <canvas
        ref={canvasRef}
        onPointerDown={handleCanvasPointerDown}
        onContextMenu={(e) => e.preventDefault()}
        className="block w-full h-full cursor-pointer select-none"
        style={{ touchAction: 'none', WebkitTouchCallout: 'none' }}
      />

      {/* HUD Minimalista Superior com Safe-Area (abaixo dos controles flutuantes de tela cheia) */}
      <div className="pointer-events-none absolute top-[calc(max(0.5rem,env(safe-area-inset-top))+50px)] left-[max(0.5rem,env(safe-area-inset-left))] right-[max(0.5rem,env(safe-area-inset-right))] flex items-start justify-between gap-1.5 sm:gap-2 z-10">
        {/* Esquerda: Pontos + Dificuldade */}
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5 sm:gap-2 rounded-2xl bg-white/90 border-[3px] border-white shadow-lg px-2.5 sm:px-3.5 py-1 sm:py-1.5 backdrop-blur-xs">
            <span className="text-lg sm:text-xl leading-none">🏁</span>
            <div className="leading-tight">
              <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wide text-slate-500">
                Pontos
              </div>
              <div className="text-lg sm:text-2xl font-black text-slate-800 tabular-nums leading-none">
                {hud.score}
              </div>
            </div>
            {bestScore > 0 && (
              <div className="hidden sm:flex flex-col border-l-2 border-slate-200 pl-2.5 leading-tight">
                <span className="text-[10px] font-bold text-amber-600 uppercase">Recorde</span>
                <span className="text-sm font-black text-amber-500 tabular-nums">{bestScore}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 sm:px-2.5 py-0.5 text-[10px] sm:text-[11px] font-black border-2 border-white shadow ${
                isEasy ? 'bg-emerald-500 text-white' : 'bg-orange-500 text-white'
              }`}
            >
              {isEasy ? '⭐ Fácil' : '🔥 Desafio 1.5x'}
            </span>
            {!isEasy && (
              <span className="inline-flex items-center rounded-full bg-gradient-to-r from-rose-500 to-amber-500 px-2 py-0.5 text-[10px] sm:text-[11px] font-black text-white border-2 border-white shadow">
                NV {hud.level}
              </span>
            )}
            {hud.turboRatio > 0 && (
              <div className="flex items-center gap-1.5 rounded-full bg-sky-600 border-2 border-white px-2 py-0.5 shadow">
                <span className="text-[10px] sm:text-[11px] font-black text-yellow-300">⚡ TURBO</span>
                <div className="w-12 sm:w-16 h-2 rounded-full bg-sky-900 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-yellow-300 via-pink-300 to-cyan-300 transition-[width] duration-75"
                    style={{ width: `${Math.round(hud.turboRatio * 100)}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Direita: Anéis/Moedas + Corações + Pausa (>=48px) */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Anéis coletados */}
          <div
            className="flex items-center gap-1 sm:gap-1.5 rounded-2xl bg-white/90 border-[3px] border-white shadow-lg px-2 sm:px-3 py-1 sm:py-1.5"
            title="Anéis coletados"
          >
            <span className="text-base sm:text-lg leading-none">💛</span>
            <div className="leading-tight">
              <div className="text-[9px] sm:text-[10px] font-bold uppercase text-amber-600">Anéis</div>
              <div className="text-base sm:text-lg font-black text-amber-500 tabular-nums leading-none">
                {hud.ringsHeld}
              </div>
            </div>
            <div className="hidden sm:flex flex-col border-l-2 border-slate-200 pl-2 leading-tight">
              <span className="text-[10px] font-bold uppercase text-yellow-700">Moedas</span>
              <span className="text-sm font-black text-yellow-600 tabular-nums leading-none">
                +{hud.coinsEarned}
              </span>
            </div>
          </div>

          {/* Corações */}
          <div className="flex items-center gap-0.5 rounded-2xl bg-white/90 border-[3px] border-white shadow-lg px-2 sm:px-2.5 py-1.5 sm:py-2">
            {Array.from({ length: hud.maxLives }).map((_, i) => (
              <span
                key={i}
                className={`text-sm sm:text-lg leading-none transition-transform duration-200 ${
                  i < hud.lives ? 'scale-100 opacity-100' : 'scale-75 opacity-25 grayscale'
                }`}
              >
                ❤️
              </span>
            ))}
          </div>

          {/* Botão Pausa (>=48x48px ergonômico) */}
          <button
            type="button"
            onPointerDown={handlePauseButton}
            onClick={handlePauseButton}
            onContextMenu={(e) => e.preventDefault()}
            aria-label={hud.phase === 'paused' ? 'Continuar' : 'Pausar'}
            style={{ touchAction: 'none' }}
            className="pointer-events-auto flex items-center justify-center w-12 h-12 min-w-[48px] min-h-[48px] rounded-2xl bg-white/95 border-[3px] border-white shadow-lg text-slate-800 font-black text-xl hover:scale-105 active:scale-95 transition-transform cursor-pointer select-none"
          >
            {hud.phase === 'paused' ? '▶️' : '⏸️'}
          </button>
        </div>
      </div>

      {/* Aviso inicial antes do primeiro pulo */}
      {hud.phase === 'ready' && (
        <div className="pointer-events-none absolute inset-x-0 top-[calc(max(0.5rem,env(safe-area-inset-top))+136px)] sm:top-[calc(max(0.5rem,env(safe-area-inset-top))+128px)] flex flex-col items-center pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] z-10">
          <div className="rounded-3xl bg-white/92 border-4 border-white shadow-2xl px-5 py-2.5 sm:px-6 sm:py-3 text-center max-w-md animate-bounce">
            <p className="text-base sm:text-xl font-black text-sky-700">
              Vai, {playerName}! 💨
            </p>
            <p className="text-xs sm:text-sm font-bold text-slate-600">
              Toque na tela ou aperte <span className="text-sky-600 font-black">ESPAÇO</span> para pular e dar <span className="text-pink-600 font-black">duplo pulo</span>!
            </p>
          </div>
        </div>
      )}

      {/* Barra inferior com Safe-Area: indicador de duplo pulo + botão grande PULAR */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 flex items-end justify-between gap-3 pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] pb-[max(0.75rem,env(safe-area-inset-bottom))] z-10">
        {/* Indicador de Pulos */}
        <div className="flex flex-col gap-1 rounded-2xl bg-white/88 border-[3px] border-white shadow-lg px-3 py-2">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-black uppercase text-slate-600">Pulos</span>
            {[0, 1].map((idx) => {
              const active = idx < hud.jumpsLeft;
              return (
                <span
                  key={idx}
                  className={`inline-block w-4 h-4 rounded-full border-2 border-white shadow transition-all duration-150 ${
                    active ? 'bg-sky-500 scale-100' : 'bg-slate-300 scale-75 opacity-60'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Botão grande PULAR ergonômico (>=64px) para celular/tablet */}
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            triggerJumpInput();
          }}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
          onContextMenu={(e) => e.preventDefault()}
          aria-label="Pular"
          style={{ touchAction: 'none', WebkitTouchCallout: 'none' }}
          className="pointer-events-auto flex items-center justify-center gap-2 min-h-[64px] min-w-[144px] sm:min-w-[164px] rounded-3xl bg-gradient-to-b from-amber-300 to-orange-500 border-4 border-white shadow-[0_6px_0_rgba(154,52,18,0.85),0_10px_20px_rgba(0,0,0,0.28)] active:translate-y-1 active:shadow-[0_2px_0_rgba(154,52,18,0.85)] px-7 py-3.5 sm:px-8 sm:py-4 text-white font-black text-xl sm:text-2xl tracking-wide transition-transform cursor-pointer select-none"
        >
          <span className="text-2xl leading-none">⬆️</span>
          <span>PULAR</span>
        </button>
      </div>

      {/* Overlay de Pausa */}
      {hud.phase === 'paused' && (
        <div
          className="absolute inset-0 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] z-20"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <div className="bg-white rounded-3xl border-4 border-sky-200 shadow-2xl p-5 sm:p-6 max-w-xs w-full max-h-[88dvh] overflow-y-auto text-center flex flex-col gap-3">
            <h2 className="text-2xl sm:text-3xl font-black text-sky-700">Pausado! ⏸️</h2>
            <p className="text-sm font-bold text-slate-500">
              Pontos: <span className="text-slate-800">{hud.score}</span> · Moedas:{' '}
              <span className="text-amber-600">{hud.coinsEarned}</span>
            </p>
            <button
              type="button"
              onClick={() => togglePause()}
              className="w-full min-h-[48px] py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-lg border-[3px] border-white shadow-md active:scale-95 transition-transform cursor-pointer"
            >
              Continuar ▶️
            </button>
            <button
              type="button"
              onClick={() => {
                playSoundRef.current('button');
                resetWorld(true);
              }}
              className="w-full min-h-[46px] py-2.5 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white font-black text-base border-[3px] border-white shadow-md active:scale-95 transition-transform cursor-pointer"
            >
              Recomeçar 🔄
            </button>
            <button
              type="button"
              onClick={() => {
                playSoundRef.current('button');
                onExit();
              }}
              className="w-full min-h-[46px] py-2.5 rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-black text-base border-[3px] border-white shadow-md active:scale-95 transition-transform cursor-pointer"
            >
              Voltar ao Menu 🏠
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
