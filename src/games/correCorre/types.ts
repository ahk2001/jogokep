import type { Expression } from '../../types/arcade';

export type GamePhase = 'ready' | 'playing' | 'paused' | 'gameover';

export interface GroundSegment {
  x: number;
  width: number;
  hasGapBefore: boolean;
  hasGapAfter: boolean;
  gapWidthAfter: number;
}

export interface Platform {
  x: number;
  y: number;
  width: number;
  height: number;
  hasSpring?: boolean;
}

export interface Spring {
  x: number;
  y: number;
  width: number;
  height: number;
  bounceAnim: number; // 0..1 animação de disparo
  power: number;
}

export interface Ring {
  x: number;
  y: number;
  radius: number;
  collected: boolean;
  phase: number;
  // Anéis perdidos quicando (mecânica clássica do Sonic)
  scattered?: boolean;
  vx?: number;
  vy?: number;
  life?: number;
  pickupDelay?: number;
}

export interface Spike {
  x: number;
  y: number;
  width: number;
  height: number;
  count: number;
}

export interface Enemy {
  id: number;
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  patrolRange: number;
  width: number;
  height: number;
  speed: number;
  dir: 1 | -1;
  kind: 'bug' | 'crab' | 'bee' | 'slime';
  phase: number;
  alive: boolean;
}

export interface TurboItem {
  x: number;
  y: number;
  radius: number;
  collected: boolean;
  phase: number;
}

export interface HeartItem {
  x: number;
  y: number;
  radius: number;
  collected: boolean;
  phase: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
  shape: 'circle' | 'star' | 'ring' | 'square';
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  stroke: string;
  life: number;
  maxLife: number;
  scale: number;
}

export interface AmbientMote {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  alpha: number;
  phase: number;
  color: string;
}

export interface PlayerState {
  x: number;
  y: number; // centro vertical do personagem (ou referência pés = y + radius)
  vy: number;
  radius: number;
  grounded: boolean;
  jumpsLeft: number; // 2 = pode pular e duplo pulo
  coyoteTimer: number;
  jumpBufferTimer: number;
  spinAngle: number;
  isSpinning: boolean;
  invincibleTimer: number;
  turboTimer: number;
  expression: Expression;
  expressionTimer: number;
  scareCooldown: number;
  rescueCloudTimer: number;
  trail: Array<{ x: number; y: number; alpha: number; color: string; size: number }>;
}

export interface BgCloud {
  x: number;
  y: number;
  scale: number;
  speed: number;
}

export interface BgDecor {
  x: number;
  scale: number;
  kind: number;
}
