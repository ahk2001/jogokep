import type { ThemeId } from '../../types/arcade';

export type ItemKind =
  | 'melancia'
  | 'abacaxi'
  | 'morango'
  | 'laranja'
  | 'estrela'
  | 'cupcake'
  | 'rosquinha'
  | 'futebol'
  | 'bloco'
  | 'anel'
  | 'bomba';

export interface ActiveItem {
  id: number;
  kind: ItemKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  angle: number;
  vAngle: number;
  sliced: boolean;
  missed: boolean;
  hasEnteredScreen: boolean;
  spawnTime: number;
  sparklePhase: number;
  points: number;
  coins: number;
  splashColors: string[];
  label: string;
}

export interface SlicedHalf {
  kind: ItemKind;
  side: -1 | 1;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  angle: number;
  vAngle: number;
  sliceAngle: number;
  alpha: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
  shape: 'circle' | 'star' | 'spark' | 'ring' | 'square';
  rotation: number;
  vRotation: number;
}

export interface TrailPoint {
  x: number;
  y: number;
  t: number;
  intensity: number;
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  strokeColor: string;
  size: number;
  life: number;
  maxLife: number;
  scale: number;
}

export interface FlyingCoin {
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  ctrlX: number;
  ctrlY: number;
  t: number;
  duration: number;
}

export interface SlashFlash {
  x: number;
  y: number;
  angle: number;
  length: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface MissMarker {
  x: number;
  y: number;
  life: number;
  maxLife: number;
}

export interface ThemeStyle {
  id: ThemeId;
  bgTop: string;
  bgMid: string;
  bgBottom: string;
  plankColorA: string;
  plankColorB: string;
  plankLine: string;
  vignetteColor: string;
  glowColor: string;
  accentColor: string;
  trailColors: string[];
  decorType:
    | 'wood'
    | 'minecraft'
    | 'campo'
    | 'velocidade'
    | 'cidade'
    | 'rosa'
    | 'praia'
    | 'gelo'
    | 'magico';
}

export interface ItemConfig {
  kind: ItemKind;
  baseRadius: number;
  points: number;
  coins: number;
  splashColors: string[];
  label: string;
  isHazard?: boolean;
  isBonus?: boolean;
  weight: number;
}

export const ITEM_CONFIGS: Record<ItemKind, ItemConfig> = {
  melancia: {
    kind: 'melancia',
    baseRadius: 38,
    points: 10,
    coins: 1,
    splashColors: ['#ff3b5c', '#ff6b81', '#22c55e', '#14532d'],
    label: 'MELANCIA',
    weight: 1.4,
  },
  abacaxi: {
    kind: 'abacaxi',
    baseRadius: 38,
    points: 12,
    coins: 1,
    splashColors: ['#facc15', '#fb923c', '#22c55e', '#fef08a'],
    label: 'ABACAXI',
    weight: 1.2,
  },
  morango: {
    kind: 'morango',
    baseRadius: 33,
    points: 10,
    coins: 1,
    splashColors: ['#ef4444', '#fb7185', '#fef08a', '#16a34a'],
    label: 'MORANGO',
    weight: 1.35,
  },
  laranja: {
    kind: 'laranja',
    baseRadius: 34,
    points: 10,
    coins: 1,
    splashColors: ['#f97316', '#fb923c', '#fde047', '#fed7aa'],
    label: 'LARANJA',
    weight: 1.35,
  },
  estrela: {
    kind: 'estrela',
    baseRadius: 34,
    points: 15,
    coins: 2,
    splashColors: ['#fde047', '#f472b6', '#ffffff', '#c084fc'],
    label: 'ESTRELA',
    weight: 0.9,
  },
  cupcake: {
    kind: 'cupcake',
    baseRadius: 35,
    points: 12,
    coins: 1,
    splashColors: ['#f472b6', '#fde68a', '#38bdf8', '#ffffff'],
    label: 'CUPCAKE',
    weight: 1.0,
  },
  rosquinha: {
    kind: 'rosquinha',
    baseRadius: 35,
    points: 12,
    coins: 1,
    splashColors: ['#ec4899', '#fbcfe8', '#facc15', '#d97706'],
    label: 'DONUT',
    weight: 1.0,
  },
  futebol: {
    kind: 'futebol',
    baseRadius: 35,
    points: 15,
    coins: 1,
    splashColors: ['#ffffff', '#1e293b', '#4ade80', '#fde047'],
    label: 'GOL!',
    weight: 0.9,
  },
  bloco: {
    kind: 'bloco',
    baseRadius: 34,
    points: 15,
    coins: 1,
    splashColors: ['#22c55e', '#92400e', '#86efac', '#38bdf8'],
    label: 'BLOCO!',
    weight: 0.9,
  },
  anel: {
    kind: 'anel',
    baseRadius: 32,
    points: 20,
    coins: 3,
    splashColors: ['#fde047', '#f59e0b', '#ffffff', '#fef08a'],
    label: 'ANEL!',
    isBonus: true,
    weight: 0.65,
  },
  bomba: {
    kind: 'bomba',
    baseRadius: 37,
    points: 0,
    coins: 0,
    splashColors: ['#ef4444', '#f97316', '#fde047', '#1f2937'],
    label: 'BOMBA',
    isHazard: true,
    weight: 0.5,
  },
};
