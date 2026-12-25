import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import type { Expression, GameProps } from '../types/arcade';
import { CHARACTERS, preloadCharacterImages } from '../utils/assets';
import { getSafeDevicePixelRatio, isMobileDevice } from '../utils/device';
import { CharacterAvatar } from '../components/CharacterAvatar';
import { getRunnerTheme } from './corridaTurbo/themes';
import { createThemeTextures } from './corridaTurbo/textures';
import {
  LANE_WIDTH,
  NUM_SEGMENTS,
  SEGMENT_LENGTH,
  createEntityFactory,
  createPlayerRig,
  createPool,
  createSkyDome,
  createTrackSegment,
} from './corridaTurbo/sceneBuilders';

type EntityKind = 'high' | 'low' | 'coin' | 'turbo';

interface WorldEntity {
  id: number;
  kind: EntityKind;
  lane: number;
  x: number;
  z: number; // nasce em -SPAWN_Z e anda até +12
  baseY: number;
  collected: boolean;
  hit: boolean;
  scared: boolean;
  phase: number;
  moveAmp?: number;
  moveSpeed?: number;
  mesh: THREE.Group;
}

interface Particle3D {
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  rotSpeed: number;
}

interface FloatingBanner {
  id: number;
  text: string;
  color: string;
  xPercent: number;
  yPercent: number;
}

interface GameState {
  phase: 'playing' | 'paused' | 'dying' | 'over';
  time: number;
  distance: number;
  score: number;
  coins: number;
  coinCredit: number;
  trackCoins: number;
  lives: number;
  maxLives: number;
  lane: number; // 0, 1, 2
  lanePos: number; // 0..2 suavizado
  laneTilt: number;
  jumpY: number; // metros 3D
  jumpVy: number;
  jumpBuffer: number;
  onGround: boolean;
  invulnTimer: number;
  turboTimer: number;
  turboMax: number;
  expression: Expression;
  exprTimer: number;
  scareCooldown: number;
  scareBubbleTimer: number;
  scareBubbleText: string;
  deathTimer: number;
  shakeTimer: number;
  shakeIntensity: number;
  speedFactor: number;
  challengeLevel: number;
  spawnTimer: number;
  turboSpawnTimer: number;
  nextId: number;
  hasInteracted: boolean;
  dustTimer: number;
}

interface HudSnapshot {
  score: number;
  meters: number;
  coins: number;
  lives: number;
  maxLives: number;
  turboRatio: number;
  paused: boolean;
  showHint: boolean;
  dying: boolean;
  expression: Expression;
  scareText: string;
  showScare: boolean;
  level: number;
}

const SPAWN_Z = 122;
const GRAVITY = 38;
const JUMP_VELOCITY = 14.8;
const TURBO_DURATION = 5.4;
const DEATH_DELAY_MS = 820;

export default function CorridaTurbo({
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
  const theme = getRunnerTheme(charMeta?.themeId);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const deathTimeoutRef = useRef<number | null>(null);
  const lastFrameRef = useRef<number>(0);
  const hudSyncRef = useRef<number>(0);
  const sizeRef = useRef({ w: 800, h: 600 });
  const swipeRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    handled: boolean;
  }>({ active: false, pointerId: -1, startX: 0, startY: 0, handled: false });

  const playSoundRef = useRef(playSound);
  const onGameOverRef = useRef(onGameOver);
  const soundEnabledRef = useRef(soundEnabled);
  useEffect(() => {
    playSoundRef.current = playSound;
    onGameOverRef.current = onGameOver;
    soundEnabledRef.current = soundEnabled;
  }, [playSound, onGameOver, soundEnabled]);

  const createInitialState = useCallback((): GameState => {
    const maxLives = isEasy ? 3 : 2;
    return {
      phase: 'playing',
      time: 0,
      distance: 0,
      score: 0,
      coins: 0,
      coinCredit: 0,
      trackCoins: 0,
      lives: maxLives,
      maxLives,
      lane: 1,
      lanePos: 1,
      laneTilt: 0,
      jumpY: 0,
      jumpVy: 0,
      jumpBuffer: 0,
      onGround: true,
      invulnTimer: 0,
      turboTimer: 0,
      turboMax: TURBO_DURATION,
      expression: 'feliz',
      exprTimer: 0,
      scareCooldown: 0,
      scareBubbleTimer: 0,
      scareBubbleText: 'UFA!',
      deathTimer: 0,
      shakeTimer: 0,
      shakeIntensity: 0,
      speedFactor: isEasy ? 0.7 : 1.0,
      challengeLevel: 1,
      spawnTimer: isEasy ? 1.15 : 0.85,
      turboSpawnTimer: isEasy ? 9.5 : 11.5,
      nextId: 1,
      hasInteracted: false,
      dustTimer: 0,
    };
  }, [isEasy]);

  const stateRef = useRef<GameState>(createInitialState());
  const restartSignalRef = useRef<(() => void) | null>(null);

  const [webglError, setWebglError] = useState(false);
  const [banners, setBanners] = useState<FloatingBanner[]>([]);
  const bannerIdRef = useRef(1);
  const bannerTimersRef = useRef<number[]>([]);

  const [hud, setHud] = useState<HudSnapshot>(() => ({
    score: 0,
    meters: 0,
    coins: 0,
    lives: isEasy ? 3 : 2,
    maxLives: isEasy ? 3 : 2,
    turboRatio: 0,
    paused: false,
    showHint: true,
    dying: false,
    expression: 'feliz',
    scareText: 'UFA!',
    showScare: false,
    level: 1,
  }));

  useEffect(() => {
    preloadCharacterImages([character]);
  }, [character]);

  const pushBanner = useCallback((text: string, color: string, lane = 1, yPercent = 42) => {
    const id = bannerIdRef.current++;
    const xPercent = lane === 0 ? 32 : lane === 2 ? 68 : 50;
    setBanners((prev) => [...prev.slice(-3), { id, text, color, xPercent, yPercent }]);
    const tid = window.setTimeout(() => {
      setBanners((prev) => prev.filter((b) => b.id !== id));
    }, 760);
    bannerTimersRef.current.push(tid);
  }, []);

  const moveLane = useCallback((dir: -1 | 1) => {
    const s = stateRef.current;
    if (s.phase !== 'playing') return;
    s.hasInteracted = true;
    const next = Math.max(0, Math.min(2, s.lane + dir));
    if (next !== s.lane) {
      s.lane = next;
      s.laneTilt = -dir * 0.28;
      playSoundRef.current('button');
    }
  }, []);

  const triggerJump = useCallback(() => {
    const s = stateRef.current;
    if (s.phase !== 'playing') return;
    s.hasInteracted = true;
    s.jumpBuffer = 0.14;
    if (s.onGround) {
      s.jumpVy = JUMP_VELOCITY;
      s.onGround = false;
      s.jumpBuffer = 0;
      if (s.expression !== 'derrota') {
        s.expression = 'feliz';
      }
      playSoundRef.current('jump');
    }
  }, []);

  const togglePause = useCallback(() => {
    const s = stateRef.current;
    if (s.phase === 'dying' || s.phase === 'over') return;
    swipeRef.current.active = false;
    swipeRef.current.handled = false;
    s.phase = s.phase === 'paused' ? 'playing' : 'paused';
    lastFrameRef.current = performance.now();
    playSoundRef.current('button');
    setHud((prev) => ({ ...prev, paused: s.phase === 'paused' }));
  }, []);

  const pauseIfPlaying = useCallback(() => {
    const s = stateRef.current;
    if (s.phase !== 'playing') return;
    swipeRef.current.active = false;
    swipeRef.current.handled = false;
    s.phase = 'paused';
    setHud((prev) => ({ ...prev, paused: true }));
  }, []);

  const restartGame = useCallback(() => {
    if (deathTimeoutRef.current !== null) {
      window.clearTimeout(deathTimeoutRef.current);
      deathTimeoutRef.current = null;
    }
    const fresh = createInitialState();
    stateRef.current = fresh;
    lastFrameRef.current = performance.now();
    restartSignalRef.current?.();
    setBanners([]);
    playSoundRef.current('button');
    setHud({
      score: 0,
      meters: 0,
      coins: 0,
      lives: fresh.maxLives,
      maxLives: fresh.maxLives,
      turboRatio: 0,
      paused: false,
      showHint: true,
      dying: false,
      expression: 'feliz',
      scareText: 'UFA!',
      showScare: false,
      level: 1,
    });
  }, [createInitialState]);

  // Teclado + pausa automática em visibilitychange/blur (Android/iOS)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        if (!e.repeat) moveLane(-1);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        if (!e.repeat) moveLane(1);
      } else if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') {
        e.preventDefault();
        if (!e.repeat) triggerJump();
      } else if (e.code === 'KeyP' || e.code === 'Escape') {
        e.preventDefault();
        if (!e.repeat) togglePause();
      }
    };
    const onVisibilityChange = () => {
      if (document.hidden) pauseIfPlaying();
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
  }, [moveLane, triggerJump, togglePause, pauseIfPlaying]);

  // Cena e loop 3D Three.js
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const mobile = isMobileDevice();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !mobile,
        alpha: false,
        powerPreference: mobile ? 'default' : 'high-performance',
        preserveDrawingBuffer: false,
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.setPixelRatio(getSafeDevicePixelRatio());
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = mobile ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    const glCanvas = renderer.domElement;
    glCanvas.style.display = 'block';
    glCanvas.style.width = '100%';
    glCanvas.style.height = '100%';
    glCanvas.style.touchAction = 'none';
    glCanvas.style.userSelect = 'none';
    (glCanvas.style as CSSStyleDeclaration & { webkitTouchCallout?: string }).webkitTouchCallout =
      'none';
    container.appendChild(glCanvas);

    // Bloqueia bounce/scroll/pull-to-refresh no iOS Safari e Android Chrome
    const preventTouchMove = (e: TouchEvent) => {
      if (e.cancelable) e.preventDefault();
    };
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const onContextRestored = () => {
      setWebglError(false);
    };
    glCanvas.addEventListener('touchmove', preventTouchMove, { passive: false });
    glCanvas.addEventListener('webglcontextlost', onContextLost, false);
    glCanvas.addEventListener('webglcontextrestored', onContextRestored, false);

    // Cena, névoa atmosférica e câmera
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(theme.fogColor);
    scene.fog = new THREE.Fog(theme.fogColor, theme.fogNear, theme.fogFar);

    const camera = new THREE.PerspectiveCamera(58, 16 / 9, 0.2, 320);
    camera.position.set(0, 5.4, 9.2);
    camera.lookAt(0, 1.8, -14);

    // Iluminação cinematográfica
    const hemiLight = new THREE.HemisphereLight(
      theme.hemiSky,
      theme.hemiGround,
      theme.hemiIntensity
    );
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(theme.sunColor, theme.sunIntensity);
    sunLight.position.set(16, 26, 12);
    sunLight.castShadow = true;
    const shadowSize = mobile ? 512 : 1024;
    sunLight.shadow.mapSize.set(shadowSize, shadowSize);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 90;
    sunLight.shadow.camera.left = -22;
    sunLight.shadow.camera.right = 22;
    sunLight.shadow.camera.top = 24;
    sunLight.shadow.camera.bottom = -24;
    sunLight.shadow.bias = -0.0006;
    scene.add(sunLight);

    // Pool compartilhado de geometrias/materiais e texturas
    const pool = createPool();
    const textures = createThemeTextures(theme);
    const factory = createEntityFactory(theme, textures, pool);

    // Domo de céu + sol + nuvens
    const skyDome = createSkyDome(theme, textures, pool);
    scene.add(skyDome);

    // Segmentos da pista infinita
    const segments: THREE.Group[] = [];
    for (let i = 0; i < NUM_SEGMENTS; i++) {
      const seg = createTrackSegment(theme, textures, pool);
      seg.position.z = 12 - i * SEGMENT_LENGTH;
      scene.add(seg);
      segments.push(seg);
    }

    // Neve 3D no tema Gelo da Elsa
    let snowPoints: THREE.Points | null = null;
    if (theme.hasSnow) {
      const snowCount = 240;
      const positions = new Float32Array(snowCount * 3);
      for (let i = 0; i < snowCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 44;
        positions[i * 3 + 1] = Math.random() * 22;
        positions[i * 3 + 2] = -Math.random() * 90 + 12;
      }
      const sGeo = new THREE.BufferGeometry();
      sGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const sMat = new THREE.PointsMaterial({
        color: '#FFFFFF',
        size: 0.36,
        transparent: true,
        opacity: 0.85,
      });
      snowPoints = new THREE.Points(sGeo, sMat);
      pool.geometries.push(sGeo);
      pool.materials.push(sMat);
      scene.add(snowPoints);
    }

    // Personagem 3D articulado
    const playerRig = createPlayerRig(character);
    scene.add(playerRig.root);

    // Partículas 3D recicláveis
    const particleGeo = new THREE.BoxGeometry(0.28, 0.28, 0.28);
    pool.geometries.push(particleGeo);
    const particleMats = {
      gold: new THREE.MeshBasicMaterial({ color: '#FDE047' }),
      white: new THREE.MeshBasicMaterial({ color: '#FFFFFF' }),
      pink: new THREE.MeshBasicMaterial({ color: '#FF5E7E' }),
      cyan: new THREE.MeshBasicMaterial({ color: '#38BDF8' }),
      orange: new THREE.MeshBasicMaterial({ color: '#FF9F1C' }),
      purple: new THREE.MeshBasicMaterial({ color: '#A855F7' }),
    };
    Object.values(particleMats).forEach((m) => pool.materials.push(m));
    const rainbowKeys: Array<keyof typeof particleMats> = [
      'pink',
      'orange',
      'gold',
      'cyan',
      'purple',
    ];

    const particles: Particle3D[] = [];
    const spawnBurst = (
      x: number,
      y: number,
      z: number,
      matKey: keyof typeof particleMats,
      count: number,
      speed = 9
    ) => {
      for (let i = 0; i < count; i++) {
        if (particles.length > 90) {
          const old = particles.shift()!;
          scene.remove(old.mesh);
        }
        const m = new THREE.Mesh(particleGeo, particleMats[matKey]);
        m.position.set(x, y, z);
        const s = 0.65 + Math.random() * 1.1;
        m.scale.set(s, s, s);
        scene.add(m);
        particles.push({
          mesh: m,
          vx: (Math.random() - 0.5) * speed * 1.4,
          vy: 2.5 + Math.random() * speed,
          vz: (Math.random() - 0.5) * speed * 0.9,
          life: 0.48 + Math.random() * 0.28,
          maxLife: 0.76,
          rotSpeed: (Math.random() - 0.5) * 14,
        });
      }
    };

    // Entidades dinâmicas (obstáculos, moedas, turbo)
    const entitiesGroup = new THREE.Group();
    scene.add(entitiesGroup);
    let entities: WorldEntity[] = [];

    const laneToX = (laneFloat: number) => (laneFloat - 1) * LANE_WIDTH;

    const clearEntities = () => {
      for (const e of entities) {
        entitiesGroup.remove(e.mesh);
      }
      entities = [];
      for (const p of particles) {
        scene.remove(p.mesh);
      }
      particles.length = 0;
    };

    restartSignalRef.current = () => {
      clearEntities();
      playerRig.updateFace('feliz', true);
      playerRig.setTurbo(false, 0);
      playerRig.root.position.set(0, 0, 0);
      playerRig.bodyGroup.visible = true;
    };

    const spawnWave = (s: GameState) => {
      const lanes = [0, 1, 2];
      for (let i = lanes.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [lanes[i], lanes[j]] = [lanes[j], lanes[i]];
      }

      const obsCount = isEasy
        ? s.distance > 180 && Math.random() < 0.25
          ? 2
          : 1
        : Math.random() < Math.min(0.86, 0.58 + (s.challengeLevel - 1) * 0.06)
        ? 2
        : 1;

      const used = new Set<number>();
      for (let i = 0; i < obsCount; i++) {
        const lane = lanes[i];
        used.add(lane);
        const lowChance = isEasy
          ? 0.42
          : Math.min(0.48, 0.36 + (s.challengeLevel - 1) * 0.025);
        const kind: EntityKind = Math.random() < lowChance ? 'low' : 'high';
        const mesh =
          kind === 'high'
            ? factory.createHighObstacle(s.nextId)
            : factory.createLowObstacle();

        // No Modo Desafio a partir do Nível 3, ondas com 1 obstáculo alto podem deslizar
        // entre as faixas (nunca em ondas duplas, para sempre manter uma rota justa!)
        let moveAmp = 0;
        let moveSpeed = 0;
        const canSlide =
          !isEasy &&
          s.challengeLevel >= 3 &&
          obsCount === 1 &&
          kind === 'high' &&
          Math.random() < Math.min(0.68, 0.32 + (s.challengeLevel - 3) * 0.1);
        if (canSlide) {
          moveAmp = LANE_WIDTH;
          moveSpeed = 1.25 + Math.min(1.15, (s.challengeLevel - 3) * 0.22) + Math.random() * 0.25;
        }

        const startX = canSlide ? 0 : laneToX(lane);
        mesh.position.set(startX, 0, -SPAWN_Z);
        entitiesGroup.add(mesh);
        entities.push({
          id: s.nextId++,
          kind,
          lane,
          x: startX,
          z: -SPAWN_Z,
          baseY: 0,
          collected: false,
          hit: false,
          scared: false,
          phase: Math.random() * Math.PI * 2,
          moveAmp,
          moveSpeed,
          mesh,
        });

        // Arco de moedas sobre barreira baixa para recompensar o pulo
        if (kind === 'low' && Math.random() < 0.7) {
          for (let m = -1; m <= 1; m++) {
            const coinZ = -SPAWN_Z + m * 3.4;
            const coinY = m === 0 ? 2.75 : 1.85;
            const cm = factory.createCoin();
            cm.position.set(laneToX(lane), coinY, coinZ);
            entitiesGroup.add(cm);
            entities.push({
              id: s.nextId++,
              kind: 'coin',
              lane,
              x: laneToX(lane),
              z: coinZ,
              baseY: coinY,
              collected: false,
              hit: false,
              scared: false,
              phase: m * 0.7,
              mesh: cm,
            });
          }
        }
      }

      const freeLanes = lanes.filter((l) => !used.has(l));
      if (freeLanes.length > 0 && Math.random() < 0.88) {
        const coinLane = freeLanes[Math.floor(Math.random() * freeLanes.length)];
        const count = isEasy ? 3 : 4;
        for (let k = 0; k < count; k++) {
          const cz = -SPAWN_Z + 4 - k * 3.8;
          const cm = factory.createCoin();
          cm.position.set(laneToX(coinLane), 1.05, cz);
          entitiesGroup.add(cm);
          entities.push({
            id: s.nextId++,
            kind: 'coin',
            lane: coinLane,
            x: laneToX(coinLane),
            z: cz,
            baseY: 1.05,
            collected: false,
            hit: false,
            scared: false,
            phase: k * 0.5,
            mesh: cm,
          });
        }
      }

      if (s.turboSpawnTimer <= 0 && freeLanes.length > 0) {
        const tLane = freeLanes[0];
        const tm = factory.createTurbo();
        tm.position.set(laneToX(tLane), 1.35, -SPAWN_Z - 6);
        entitiesGroup.add(tm);
        entities.push({
          id: s.nextId++,
          kind: 'turbo',
          lane: tLane,
          x: laneToX(tLane),
          z: -SPAWN_Z - 6,
          baseY: 1.35,
          collected: false,
          hit: false,
          scared: false,
          phase: 0,
          mesh: tm,
        });
        s.turboSpawnTimer = isEasy ? 10.5 + Math.random() * 4 : 12 + Math.random() * 5;
      }
    };

    const triggerHit = (s: GameState, px: number, py: number) => {
      s.lives -= 1;
      s.shakeTimer = 0.36;
      s.shakeIntensity = 0.52;
      spawnBurst(px, py + 1.2, 0, 'pink', 16, 11);

      if (s.lives <= 0) {
        s.phase = 'dying';
        s.deathTimer = 0;
        s.expression = 'derrota';
        s.turboTimer = 0;
        s.scareBubbleTimer = 0;
        playerRig.updateFace('derrota', true);
        playerRig.setTurbo(false, s.time);
        playSoundRef.current('hit');
        playSoundRef.current('gameover');
        setHud((prev) => ({
          ...prev,
          lives: 0,
          turboRatio: 0,
          dying: true,
          expression: 'derrota',
          showScare: false,
          score: Math.floor(s.score),
          coins: s.coins,
        }));

        const finalScore = Math.floor(s.score);
        const finalCoins = s.coins;
        deathTimeoutRef.current = window.setTimeout(() => {
          s.phase = 'over';
          onGameOverRef.current({
            score: finalScore,
            coins: finalCoins,
            reason: isEasy ? 'Fim da corrida!' : 'Bateu no obstáculo!',
          });
        }, DEATH_DELAY_MS);
      } else {
        s.invulnTimer = isEasy ? 1.85 : 1.3;
        s.expression = 'susto';
        s.exprTimer = 0.9;
        s.scareBubbleTimer = 0.85;
        s.scareBubbleText = 'AI!';
        s.turboTimer = 0;
        playerRig.updateFace('susto', true);
        playSoundRef.current('hit');
        pushBanner('CUIDADO!', '#FF5E7E', s.lane, 38);
        setHud((prev) => ({
          ...prev,
          lives: s.lives,
          turboRatio: 0,
          expression: 'susto',
          showScare: true,
          scareText: 'AI!',
        }));
      }
    };

    // Dimensionamento responsivo (retrato e paisagem)
    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(260, Math.floor(rect.width));
      const h = Math.max(240, Math.floor(rect.height));
      sizeRef.current = { w, h };
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Retrato precisa de FOV um pouco mais aberto para enxergar as 3 faixas com folga
      const baseFov = w < h ? 68 : 56;
      camera.fov = baseFov;
      camera.updateProjectionMatrix();
    };
    updateSize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateSize) : null;
    if (ro) ro.observe(container);
    window.addEventListener('resize', updateSize);
    window.addEventListener('orientationchange', updateSize);

    // Loop 60fps
    const tick = (now: number) => {
      const rawDt = (now - lastFrameRef.current) / 1000;
      lastFrameRef.current = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));

      const s = stateRef.current;
      const { w, h } = sizeRef.current;
      const isPortrait = w < h;

      if (s.phase === 'playing') {
        s.time += dt;

        // Tenta recarregar foto real caso tenha terminado de carregar após o mount
        if (!playerRig.faceLoaded) {
          playerRig.updateFace(s.expression);
        }

        const baseTarget = isEasy
          ? Math.min(0.88, 0.7 + s.distance * 0.00018)
          : Math.min(2.15, 1.0 + s.distance * 0.00048 + s.time * 0.0045);

        const turboActive = s.turboTimer > 0;
        s.speedFactor = baseTarget * (turboActive ? 1.44 : 1.0);
        const worldSpeed = 28 * s.speedFactor;

        s.distance += worldSpeed * dt;
        s.score += (turboActive ? 18 : 11) * s.speedFactor * dt;

        // Nível progressivo no Modo Desafio (baseado em distância + tempo)
        if (!isEasy) {
          const progress = s.distance / 260 + s.time / 14;
          const nextLevel = 1 + Math.floor(progress);
          if (nextLevel > s.challengeLevel) {
            s.challengeLevel = nextLevel;
            const msg =
              nextLevel === 2
                ? 'NÍVEL 2! ⚡'
                : nextLevel === 3
                ? 'NÍVEL 3! 🔥'
                : `NÍVEL ${nextLevel}! 🚀`;
            pushBanner(msg, '#FDE047', 1, 30);
            spawnBurst(laneToX(s.lanePos), s.jumpY + 1.5, 0, 'gold', 10, 9);
            playSoundRef.current('turbo');
          }
        }

        if (s.invulnTimer > 0) s.invulnTimer = Math.max(0, s.invulnTimer - dt);
        if (s.turboTimer > 0) s.turboTimer = Math.max(0, s.turboTimer - dt);
        if (s.scareCooldown > 0) s.scareCooldown = Math.max(0, s.scareCooldown - dt);
        if (s.scareBubbleTimer > 0) s.scareBubbleTimer = Math.max(0, s.scareBubbleTimer - dt);
        if (s.shakeTimer > 0) s.shakeTimer = Math.max(0, s.shakeTimer - dt);
        if (s.jumpBuffer > 0) s.jumpBuffer = Math.max(0, s.jumpBuffer - dt);
        s.turboSpawnTimer -= dt;

        if (s.exprTimer > 0) {
          s.exprTimer = Math.max(0, s.exprTimer - dt);
          if (s.exprTimer === 0 && s.phase === 'playing') {
            s.expression = 'feliz';
          }
        }
        if (s.turboTimer > 0) {
          s.expression = 'feliz';
        }
        playerRig.updateFace(s.expression);

        // Move segmentos da pista infinita
        for (const seg of segments) {
          seg.position.z += worldSpeed * dt;
          if (seg.position.z > SEGMENT_LENGTH + 14) {
            seg.position.z -= NUM_SEGMENTS * SEGMENT_LENGTH;
          }
        }

        // Suaviza faixa e inclinação
        const prevLane = s.lanePos;
        s.lanePos += (s.lane - s.lanePos) * Math.min(1, dt * 15);
        const lateralVel = (s.lanePos - prevLane) / Math.max(0.001, dt);
        s.laneTilt += (Math.max(-0.34, Math.min(0.34, -lateralVel * 0.032)) - s.laneTilt) * Math.min(1, dt * 14);

        // Pulo
        if (s.onGround && s.jumpBuffer > 0) {
          s.jumpVy = JUMP_VELOCITY;
          s.onGround = false;
          s.jumpBuffer = 0;
          playSoundRef.current('jump');
          spawnBurst(laneToX(s.lanePos), 0.15, 0.2, 'white', 6, 4.5);
        }
        if (!s.onGround) {
          s.jumpVy -= GRAVITY * dt;
          s.jumpY += s.jumpVy * dt;
          if (s.jumpY <= 0) {
            s.jumpY = 0;
            s.jumpVy = 0;
            s.onGround = true;
            spawnBurst(laneToX(s.lanePos), 0.15, 0.2, 'white', 5, 4.0);
          }
        }

        const px = laneToX(s.lanePos);
        const py = s.jumpY;

        // Animação articulada de corrida / pulo / turbo
        const stride = s.time * 14 * s.speedFactor;
        const bob = s.onGround ? Math.abs(Math.sin(stride)) * 0.18 : 0;
        playerRig.root.position.set(px, 0, 0);
        playerRig.bodyGroup.position.y = py + bob;
        playerRig.bodyGroup.rotation.z = s.laneTilt;
        playerRig.bodyGroup.rotation.x = s.onGround ? (turboActive ? 0.28 : 0.12) : Math.max(-0.25, -s.jumpVy * 0.025);
        playerRig.leftLeg.rotation.x = s.onGround ? Math.sin(stride) * 0.85 : 0.65;
        playerRig.rightLeg.rotation.x = s.onGround ? -Math.sin(stride) * 0.85 : -0.5;
        playerRig.leftArm.rotation.x = s.onGround ? -Math.sin(stride) * 0.85 : -1.1;
        playerRig.rightArm.rotation.x = s.onGround ? Math.sin(stride) * 0.85 : -1.1;
        playerRig.cape.rotation.x = 0.55 + Math.sin(s.time * 16) * 0.14 + (turboActive ? 0.35 : 0);
        const sScale = Math.max(0.42, 1 - py * 0.12);
        playerRig.shadowDisc.scale.set(sScale, sScale, sScale);
        playerRig.setTurbo(turboActive, s.time);

        // Piscar durante invencibilidade
        playerRig.bodyGroup.visible =
          s.invulnTimer <= 0 || Math.floor(s.invulnTimer * 14) % 2 === 0;

        // Partículas de rastro (Turbo arco-íris ou poeira sutil)
        s.dustTimer -= dt;
        if (turboActive && s.dustTimer <= 0) {
          s.dustTimer = 0.028;
          const rk = rainbowKeys[Math.floor(s.time * 24) % rainbowKeys.length];
          spawnBurst(px + (Math.random() - 0.5) * 0.7, py + 0.9, 0.9, rk, 1, 3.5);
        } else if (s.onGround && s.dustTimer <= 0) {
          s.dustTimer = 0.1;
          spawnBurst(px + (Math.random() - 0.5) * 0.4, 0.12, 0.45, 'white', 1, 2.2);
        }

        // Spawn de novas waves (mais rápido em níveis altos, preservando distância segura)
        s.spawnTimer -= dt;
        if (s.spawnTimer <= 0) {
          spawnWave(s);
          const intervalBase = isEasy ? 1.48 : 1.04;
          const intervalMin = isEasy ? 1.05 : 0.44;
          s.spawnTimer = Math.max(intervalMin, intervalBase / Math.max(0.7, baseTarget));
        }

        // Atualiza entidades (movimento, imã, susto, colisão)
        for (const ent of entities) {
          ent.z += worldSpeed * dt;

          if (ent.kind === 'coin') {
            ent.mesh.rotation.y += dt * 4.2;
            const bobY = ent.baseY + Math.sin(s.time * 5 + ent.phase) * 0.22;
            if (turboActive && !ent.collected && ent.z > -22 && ent.z < 3) {
              ent.x += (px - ent.x) * Math.min(1, dt * 11);
              ent.lane = Math.round(ent.x / LANE_WIDTH + 1);
            }
            ent.mesh.position.set(ent.x, bobY, ent.z);
          } else if (ent.kind === 'turbo') {
            ent.mesh.position.set(ent.x, ent.baseY + Math.sin(s.time * 6) * 0.25, ent.z);
            ent.mesh.rotation.y += dt * 3;
            const r1 = ent.mesh.getObjectByName('ring1');
            const r2 = ent.mesh.getObjectByName('ring2');
            if (r1) r1.rotation.z += dt * 5;
            if (r2) r2.rotation.x += dt * 6;
          } else if (ent.kind === 'low') {
            ent.mesh.position.z = ent.z;
            const arrow = ent.mesh.getObjectByName('jumpHint');
            if (arrow) {
              arrow.position.y = 1.56 + Math.sin(s.time * 8 + ent.phase) * 0.16;
              arrow.rotation.y += dt * 2.5;
            }
          } else {
            if (ent.moveAmp && ent.moveSpeed) {
              ent.x = Math.sin(s.time * ent.moveSpeed + ent.phase) * ent.moveAmp;
              ent.mesh.position.x = ent.x;
            }
            ent.mesh.position.z = ent.z;
          }

          const dx = Math.abs(ent.x - px);

          // Susto ao passar raspando em obstáculo
          if (
            (ent.kind === 'high' || ent.kind === 'low') &&
            !ent.hit &&
            !ent.scared &&
            !turboActive &&
            s.invulnTimer <= 0
          ) {
            const nearSame = dx < 1.35 && ent.z > -15 && ent.z < -4.2 && !(ent.kind === 'low' && py > 1.25);
            const nearSide = dx >= 1.35 && dx < LANE_WIDTH + 0.35 && ent.z > -4.5 && ent.z < 1.0;
            if (nearSame || nearSide) {
              ent.scared = true;
              s.expression = 'susto';
              s.exprTimer = 0.72;
              s.scareBubbleTimer = 0.72;
              s.scareBubbleText = nearSide ? 'UFA!' : 'QUASE!';
              playerRig.updateFace('susto', true);
              if (s.scareCooldown <= 0) {
                playSoundRef.current('scare');
                s.scareCooldown = 1.85;
              }
            }
          }

          // Coleta de moedas (converte 1 moeda na carteira a cada 3 coletadas na pista)
          if (ent.kind === 'coin' && !ent.collected) {
            const tolX = turboActive ? 2.1 : 1.35;
            const tolY = ent.baseY <= 1.3 || py >= 0.7 || turboActive;
            if (Math.abs(ent.z) < 1.9 && dx < tolX && tolY) {
              ent.collected = true;
              entitiesGroup.remove(ent.mesh);
              s.trackCoins += 1;
              s.score += Math.round(10 * coinMultiplier);
              if (s.trackCoins >= 3) {
                s.trackCoins -= 3;
                s.coinCredit += coinMultiplier;
                const whole = Math.floor(s.coinCredit);
                if (whole > 0) {
                  s.coinCredit -= whole;
                  s.coins += whole;
                }
              }
              spawnBurst(ent.x, ent.baseY, 0, 'gold', 6, 6);
              playSoundRef.current('coin');
              if (s.exprTimer < 0.25) s.expression = 'feliz';
            }
          } else if (ent.kind === 'turbo' && !ent.collected) {
            if (Math.abs(ent.z) < 2.1 && dx < 1.5) {
              ent.collected = true;
              entitiesGroup.remove(ent.mesh);
              s.turboTimer = s.turboMax;
              s.score += 50;
              s.expression = 'feliz';
              s.exprTimer = 0;
              s.scareBubbleTimer = 0;
              playerRig.updateFace('feliz', true);
              spawnBurst(px, py + 1.5, 0, 'gold', 14, 12);
              spawnBurst(px, py + 1.5, 0, 'cyan', 10, 10);
              pushBanner('⚡ TURBO!!', '#FFE066', s.lane, 34);
              playSoundRef.current('turbo');
            }
          } else if ((ent.kind === 'high' || ent.kind === 'low') && !ent.hit) {
            const hitDepth = ent.kind === 'high' ? 1.85 : 1.15;
            if (Math.abs(ent.z) < hitDepth && dx < 1.18) {
              const clearedLow = ent.kind === 'low' && py >= 1.18;
              if (!clearedLow) {
                ent.hit = true;
                if (turboActive) {
                  // Explode o obstáculo no modo TURBO!
                  entitiesGroup.remove(ent.mesh);
                  s.score += 25;
                  s.shakeTimer = 0.16;
                  s.shakeIntensity = 0.28;
                  spawnBurst(ent.x, 1.2, 0, 'orange', 14, 14);
                  spawnBurst(ent.x, 1.2, 0, 'gold', 10, 12);
                  pushBanner('BUM! +25', '#FFE066', s.lane, 36);
                  playSoundRef.current('hit');
                } else if (s.invulnTimer <= 0) {
                  triggerHit(s, px, py);
                }
              }
            }
          }
        }

        entities = entities.filter((e) => {
          if (e.collected || (e.hit && turboActive)) return false;
          if (e.z > 14) {
            entitiesGroup.remove(e.mesh);
            return false;
          }
          return true;
        });
      } else if (s.phase === 'dying') {
        s.time += dt;
        s.deathTimer += dt;
        if (s.shakeTimer > 0) s.shakeTimer = Math.max(0, s.shakeTimer - dt);
        playerRig.bodyGroup.visible = true;
        playerRig.bodyGroup.rotation.x = Math.min(0.65, s.deathTimer * 2.5);
        playerRig.headGroup.rotation.z = Math.sin(s.deathTimer * 24) * 0.28;
      }

      // Partículas e neve mesmo durante dying
      if (s.phase !== 'paused') {
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life -= dt;
          if (p.life <= 0) {
            scene.remove(p.mesh);
            particles.splice(i, 1);
            continue;
          }
          p.vy -= 22 * dt;
          p.mesh.position.x += p.vx * dt;
          p.mesh.position.y += p.vy * dt;
          p.mesh.position.z += p.vz * dt;
          p.mesh.rotation.x += p.rotSpeed * dt;
          p.mesh.rotation.y += p.rotSpeed * dt;
          const sc = Math.max(0.05, p.life / p.maxLife);
          p.mesh.scale.setScalar(sc);
        }

        if (snowPoints) {
          const pos = snowPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
          const arr = pos.array as Float32Array;
          for (let i = 0; i < arr.length; i += 3) {
            arr[i + 1] -= 5.2 * dt;
            arr[i + 2] += 18 * s.speedFactor * dt;
            if (arr[i + 1] < 0) arr[i + 1] = 22;
            if (arr[i + 2] > 12) arr[i + 2] = -90;
          }
          pos.needsUpdate = true;
        }
      }

      // Câmera dinâmica 3D (FOV warp no Turbo + shake + acompanhamento suave da faixa)
      const baseFov = isPortrait ? 68 : 56;
      const targetFov = s.turboTimer > 0 ? baseFov + 11 : baseFov;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 7);
        camera.updateProjectionMatrix();
      }
      const shakeX =
        s.shakeTimer > 0 ? (Math.random() - 0.5) * s.shakeIntensity * 2 : 0;
      const shakeY =
        s.shakeTimer > 0 ? (Math.random() - 0.5) * s.shakeIntensity * 1.4 : 0;

      const camTargetX = laneToX(s.lanePos) * 0.52;
      camera.position.x += (camTargetX - camera.position.x) * Math.min(1, dt * 7) + shakeX;
      camera.position.y = (isPortrait ? 6.1 : 5.3) + s.jumpY * 0.25 + shakeY;
      camera.position.z = isPortrait ? 10.6 : 9.0;
      camera.lookAt(laneToX(s.lanePos) * 0.25, 1.9 + s.jumpY * 0.2, -16);
      camera.rotation.z = s.laneTilt * 0.14;

      renderer.render(scene, camera);

      // Sync leve do HUD React (~12Hz)
      if (now - hudSyncRef.current > 80) {
        hudSyncRef.current = now;
        setHud({
          score: Math.floor(s.score),
          meters: Math.floor(s.distance),
          coins: s.coins,
          lives: s.lives,
          maxLives: s.maxLives,
          turboRatio: s.turboTimer > 0 ? s.turboTimer / s.turboMax : 0,
          paused: s.phase === 'paused',
          showHint: !s.hasInteracted && s.time < 5.5,
          dying: s.phase === 'dying',
          expression: s.expression,
          scareText: s.scareBubbleText,
          showScare: s.scareBubbleTimer > 0 && s.phase === 'playing',
          level: s.challengeLevel,
        });
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    lastFrameRef.current = performance.now();
    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      restartSignalRef.current = null;
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (deathTimeoutRef.current !== null) {
        window.clearTimeout(deathTimeoutRef.current);
        deathTimeoutRef.current = null;
      }
      for (const tid of bannerTimersRef.current) {
        window.clearTimeout(tid);
      }
      bannerTimersRef.current = [];
      if (ro) ro.disconnect();
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('orientationchange', updateSize);
      glCanvas.removeEventListener('touchmove', preventTouchMove);
      glCanvas.removeEventListener('webglcontextlost', onContextLost);
      glCanvas.removeEventListener('webglcontextrestored', onContextRestored);
      clearEntities();
      playerRig.dispose();
      textures.dispose();
      pool.dispose();
      renderer.dispose();
      if (glCanvas.parentNode === container) {
        container.removeChild(glCanvas);
      }
    };
  }, [character, isEasy, coinMultiplier, theme, pushBanner]);

  // Handlers de Swipe calibrados
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stateRef.current.phase !== 'playing') return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    swipeRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      handled: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const sw = swipeRef.current;
    if (!sw.active || sw.handled || sw.pointerId !== e.pointerId) return;
    if (stateRef.current.phase !== 'playing') {
      sw.active = false;
      return;
    }
    const dx = e.clientX - sw.startX;
    const dy = e.clientY - sw.startY;
    const threshold = Math.max(22, Math.min(34, sizeRef.current.w * 0.06));
    if (Math.abs(dx) >= threshold || Math.abs(dy) >= threshold) {
      sw.handled = true;
      if (Math.abs(dx) > Math.abs(dy)) {
        moveLane(dx < 0 ? -1 : 1);
      } else if (dy < 0) {
        triggerJump();
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (swipeRef.current.pointerId === e.pointerId) {
      swipeRef.current.active = false;
      swipeRef.current.handled = false;
    }
  };

  const handleControlPress = (
    e: React.PointerEvent<HTMLButtonElement>,
    action: () => void
  ) => {
    e.preventDefault();
    e.stopPropagation();
    swipeRef.current.active = false;
    swipeRef.current.handled = false;
    action();
  };

  if (webglError) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 h-full w-full bg-gradient-to-b from-sky-500 to-indigo-700 text-white p-6 text-center">
        <span className="text-5xl">🏎️</span>
        <h2 className="text-2xl font-black">Modo 3D indisponível neste aparelho</h2>
        <p className="text-sm font-bold text-white/85 max-w-xs">
          Este navegador desativou WebGL. Tente reabrir a página ou escolher outro jogo!
        </p>
        <button
          type="button"
          onClick={onExit}
          className="min-h-[48px] rounded-2xl bg-white text-indigo-700 font-black px-6 py-3 shadow-lg active:scale-95"
        >
          ← Voltar ao Menu
        </button>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onContextMenu={(e) => e.preventDefault()}
      className="relative w-full h-full min-h-0 flex-1 overflow-hidden select-none bg-sky-500"
      style={{
        touchAction: 'none',
        WebkitUserSelect: 'none',
        WebkitTouchCallout: 'none',
        WebkitTapHighlightColor: 'transparent',
      }}
    >
      {/* HUD Minimalista Superior deslocado abaixo dos controles flutuantes de tela cheia */}
      <div
        className="pointer-events-none absolute top-0 left-0 right-0 flex items-start justify-between gap-1.5 sm:gap-2 z-10"
        style={{
          paddingTop: 'calc(max(0.5rem, env(safe-area-inset-top)) + 50px)',
          paddingLeft: 'max(0.5rem, env(safe-area-inset-left))',
          paddingRight: 'max(0.5rem, env(safe-area-inset-right))',
        }}
      >
        {/* Mini-avatar reativo + Pontos / Distância / Recorde */}
        <div className="flex items-start gap-1.5 sm:gap-2 min-w-0">
          <div className="relative shrink-0 hidden min-[380px]:block">
            <div
              className={`rounded-full transition-transform duration-150 ${
                hud.showScare ? 'scale-110 rotate-3' : hud.turboRatio > 0 ? 'scale-105' : ''
              }`}
            >
              <CharacterAvatar
                characterId={character}
                expression={hud.expression}
                size={42}
                alt={playerName}
              />
            </div>
            {hud.showScare && (
              <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-rose-500 border-2 border-white px-1.5 py-0.5 text-[10px] font-black text-white shadow-md">
                {hud.scareText}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2 rounded-2xl bg-white/92 border-[3px] border-white px-2 sm:px-3 py-1 shadow-md backdrop-blur-sm">
              <span className="text-sm sm:text-xl font-black text-indigo-700 leading-none">
                {hud.score}
              </span>
              <span className="text-[10px] sm:text-xs font-bold text-slate-500 leading-none">
                {hud.meters}m
              </span>
              {!isEasy && (
                <>
                  <span className="ml-0.5 rounded-full bg-orange-500 px-1.5 py-0.5 text-[10px] font-black text-white">
                    1.5x
                  </span>
                  <span className="rounded-full bg-gradient-to-r from-rose-500 to-amber-500 px-1.5 py-0.5 text-[10px] font-black text-white">
                    NV {hud.level}
                  </span>
                </>
              )}
            </div>
            {bestScore > 0 && (
              <div className="w-fit rounded-xl bg-amber-300/95 px-2 py-0.5 text-[10px] sm:text-[11px] font-extrabold text-amber-950 shadow-sm">
                🏆 {bestScore}
              </div>
            )}
          </div>
        </div>

        {/* Barra de TURBO ativa no centro (desktop/tablet) */}
        {hud.turboRatio > 0 && (
          <div className="hidden sm:flex flex-col items-center gap-1 bg-slate-900/70 rounded-2xl px-3 py-1.5 border-2 border-yellow-300 shadow-lg">
            <span className="text-xs font-black tracking-wide text-yellow-300 animate-pulse">
              ⚡ TURBO 3D!
            </span>
            <div className="w-28 md:w-32 h-2.5 rounded-full bg-white/25 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-pink-500 via-yellow-300 to-cyan-400 transition-all duration-75"
                style={{ width: `${Math.max(4, hud.turboRatio * 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Moedas, Corações e Pausa ≥48x48px */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <div className="flex items-center gap-1 rounded-2xl bg-amber-100/95 border-[3px] border-white px-2 sm:px-2.5 py-1 shadow-md">
            <span className="text-xs sm:text-base leading-none">🪙</span>
            <span className="text-xs sm:text-base font-black text-amber-900 leading-none">
              {hud.coins}
            </span>
          </div>

          <div
            className="flex items-center gap-0.5 rounded-2xl bg-white/92 border-[3px] border-white px-1.5 sm:px-2 py-1 shadow-md"
            aria-label={`${hud.lives} de ${hud.maxLives} corações`}
          >
            {Array.from({ length: hud.maxLives }).map((_, i) => (
              <span
                key={i}
                className={`text-xs sm:text-base leading-none transition-transform ${
                  i < hud.lives ? 'scale-100' : 'opacity-25 grayscale scale-90'
                }`}
              >
                ❤️
              </span>
            ))}
          </div>

          <button
            type="button"
            onPointerDown={(e) => handleControlPress(e, togglePause)}
            onContextMenu={(e) => e.preventDefault()}
            aria-label={hud.paused ? 'Continuar' : 'Pausar'}
            className="pointer-events-auto flex items-center justify-center w-12 h-12 min-w-[48px] min-h-[48px] rounded-2xl bg-white/95 border-[3px] border-white text-indigo-700 text-lg font-black shadow-md active:scale-95 transition-transform select-none"
            style={{
              touchAction: 'none',
              WebkitTapHighlightColor: 'transparent',
              WebkitTouchCallout: 'none',
            }}
          >
            {hud.paused ? '▶' : '⏸'}
          </button>
        </div>
      </div>

      {/* Barra de TURBO ativa compacta no mobile (abaixo do HUD sem sobrepor em 360px) */}
      {hud.turboRatio > 0 && (
        <div
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 z-10 sm:hidden"
          style={{ top: 'calc(max(0.5rem, env(safe-area-inset-top)) + 108px)' }}
        >
          <div className="flex items-center gap-2 bg-slate-900/70 rounded-full px-3 py-1 border-2 border-yellow-300 shadow-lg">
            <span className="text-[11px] font-black tracking-wide text-yellow-300 animate-pulse">
              ⚡ TURBO
            </span>
            <div className="w-20 h-2 rounded-full bg-white/25 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-pink-500 via-yellow-300 to-cyan-400 transition-all duration-75"
                style={{ width: `${Math.max(4, hud.turboRatio * 100)}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Textos flutuantes de feedback (TURBO, BUM, CUIDADO) */}
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        {banners.map((b) => (
          <div
            key={b.id}
            style={{
              left: `${b.xPercent}%`,
              top: `${b.yPercent}%`,
              color: b.color,
              textShadow: '0 3px 0 #0F172A, 0 0 12px rgba(0,0,0,0.45)',
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 text-2xl sm:text-3xl font-black animate-bounce"
          >
            {b.text}
          </div>
        ))}
      </div>

      {/* Etiqueta sutil do tema */}
      <div
        className="pointer-events-none absolute z-10 hidden sm:block"
        style={{
          top: 'calc(max(0.5rem, env(safe-area-inset-top)) + 114px)',
          left: 'max(4rem, env(safe-area-inset-left))',
        }}
      >
        <span className="rounded-full bg-slate-900/50 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-xs">
          {theme.label} • 3D
        </span>
      </div>

      {/* Dica inicial rápida */}
      {hud.showHint && !hud.paused && !hud.dying && (
        <div
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 z-10 px-3 max-w-full"
          style={{ top: 'calc(max(0.5rem, env(safe-area-inset-top)) + 128px)' }}
        >
          <div className="rounded-2xl bg-white/94 border-[3px] border-amber-300 px-4 py-1.5 shadow-lg text-center animate-bounce">
            <p className="text-xs sm:text-base font-black text-indigo-800 whitespace-nowrap">
              Vai, {playerName}! Deslize ou use ← ↑ →
            </p>
          </div>
        </div>
      )}

      {/* Botões táteis grandes na parte inferior com safe-area */}
      <div className="pointer-events-none absolute bottom-0 left-0 right-0 flex items-center justify-center gap-3 sm:gap-5 z-10 pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))]">
        <button
          type="button"
          onPointerDown={(e) => handleControlPress(e, () => moveLane(-1))}
          onContextMenu={(e) => e.preventDefault()}
          aria-label="Ir para a esquerda"
          className="pointer-events-auto flex items-center justify-center min-w-[68px] min-h-[64px] w-18 h-16 sm:w-20 sm:h-20 rounded-3xl bg-white/92 border-4 border-sky-400 text-sky-700 text-3xl sm:text-4xl font-black shadow-[0_6px_0_rgba(2,132,199,0.55)] active:translate-y-1 active:scale-95 active:shadow-none active:bg-sky-100 transition-all select-none"
          style={{
            touchAction: 'none',
            WebkitTapHighlightColor: 'transparent',
            WebkitTouchCallout: 'none',
          }}
        >
          ←
        </button>

        <button
          type="button"
          onPointerDown={(e) => handleControlPress(e, triggerJump)}
          onContextMenu={(e) => e.preventDefault()}
          aria-label="Pular"
          className="pointer-events-auto flex flex-col items-center justify-center min-w-[104px] min-h-[64px] px-6 sm:px-9 h-16 sm:h-20 rounded-3xl bg-gradient-to-b from-amber-300 to-orange-400 border-4 border-white text-white font-black shadow-[0_6px_0_rgba(194,65,12,0.55)] active:translate-y-1 active:scale-95 active:shadow-none active:brightness-95 transition-all select-none"
          style={{
            touchAction: 'none',
            WebkitTapHighlightColor: 'transparent',
            WebkitTouchCallout: 'none',
          }}
        >
          <span className="text-xl sm:text-2xl leading-none">↑</span>
          <span className="text-xs sm:text-sm tracking-wide leading-tight mt-0.5">PULAR</span>
        </button>

        <button
          type="button"
          onPointerDown={(e) => handleControlPress(e, () => moveLane(1))}
          onContextMenu={(e) => e.preventDefault()}
          aria-label="Ir para a direita"
          className="pointer-events-auto flex items-center justify-center min-w-[68px] min-h-[64px] w-18 h-16 sm:w-20 sm:h-20 rounded-3xl bg-white/92 border-4 border-sky-400 text-sky-700 text-3xl sm:text-4xl font-black shadow-[0_6px_0_rgba(2,132,199,0.55)] active:translate-y-1 active:scale-95 active:shadow-none active:bg-sky-100 transition-all select-none"
          style={{
            touchAction: 'none',
            WebkitTapHighlightColor: 'transparent',
            WebkitTouchCallout: 'none',
          }}
        >
          →
        </button>
      </div>

      {/* Overlay de Pausa */}
      {hud.paused && (
        <div
          className="absolute inset-0 z-20 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs overflow-y-auto"
          style={{
            paddingTop: 'max(1rem, env(safe-area-inset-top))',
            paddingBottom: 'max(1rem, env(safe-area-inset-bottom))',
            paddingLeft: 'max(1rem, env(safe-area-inset-left))',
            paddingRight: 'max(1rem, env(safe-area-inset-right))',
          }}
        >
          <div className="flex flex-col items-center gap-3 rounded-3xl bg-white border-4 border-amber-300 px-6 sm:px-8 py-5 sm:py-6 shadow-2xl max-w-xs w-full">
            <h2 className="text-2xl sm:text-3xl font-black text-indigo-700">Jogo Pausado</h2>
            <p className="text-sm font-bold text-slate-500 text-center">
              {hud.score} pts • {hud.coins} moedas
            </p>
            <button
              type="button"
              onClick={togglePause}
              className="w-full min-h-[48px] rounded-2xl bg-gradient-to-b from-emerald-400 to-green-500 border-[3px] border-white py-3 text-lg font-black text-white shadow-md active:scale-95 transition-transform"
            >
              ▶ Continuar
            </button>
            <button
              type="button"
              onClick={restartGame}
              className="w-full min-h-[48px] rounded-2xl bg-gradient-to-b from-sky-400 to-blue-500 border-[3px] border-white py-2.5 text-base font-black text-white shadow-md active:scale-95 transition-transform"
            >
              🔄 Reiniciar
            </button>
            <button
              type="button"
              onClick={onExit}
              className="w-full min-h-[48px] rounded-2xl bg-slate-100 border-[3px] border-slate-200 py-2.5 text-base font-extrabold text-slate-700 active:scale-95 transition-transform"
            >
              ← Voltar ao Menu
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
