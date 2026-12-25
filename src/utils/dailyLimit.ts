import type { DailyLimitPhase, DailyLimitState, GameId } from '../types/arcade';

export const ARCADE_BASE_LIMIT = 30;
export const EDU_REQUIRED_ROUNDS = 15;
export const ARCADE_BONUS_LIMIT = 15;
export const ADULT_PIN = '1107';

export const EDU_GAME_IDS: GameId[] = ['caca-palavras', 'desafio-matematico'];

export function isEducationalGame(gameId: GameId): boolean {
  return EDU_GAME_IDS.includes(gameId);
}

export function getTodayKey(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createInitialDailyLimit(date = getTodayKey()): DailyLimitState {
  return {
    date,
    phase: 'base',
    arcadeUsed: 0,
    eduCompleted: 0,
    bonusUsed: 0,
    bonusGranted: ARCADE_BONUS_LIMIT,
  };
}

function isValidPhase(value: unknown): value is DailyLimitPhase {
  return (
    value === 'base' ||
    value === 'edu_required' ||
    value === 'bonus' ||
    value === 'done'
  );
}

export function sanitizeDailyLimit(raw: unknown, today = getTodayKey()): DailyLimitState {
  if (!raw || typeof raw !== 'object') {
    return createInitialDailyLimit(today);
  }
  const obj = raw as Record<string, unknown>;
  if (typeof obj.date !== 'string' || obj.date !== today) {
    return createInitialDailyLimit(today);
  }

  const phase: DailyLimitPhase = isValidPhase(obj.phase) ? obj.phase : 'base';
  const arcadeUsed =
    typeof obj.arcadeUsed === 'number' && Number.isFinite(obj.arcadeUsed) && obj.arcadeUsed >= 0
      ? Math.floor(obj.arcadeUsed)
      : 0;
  const eduCompleted =
    typeof obj.eduCompleted === 'number' &&
    Number.isFinite(obj.eduCompleted) &&
    obj.eduCompleted >= 0
      ? Math.floor(obj.eduCompleted)
      : 0;
  const bonusUsed =
    typeof obj.bonusUsed === 'number' && Number.isFinite(obj.bonusUsed) && obj.bonusUsed >= 0
      ? Math.floor(obj.bonusUsed)
      : 0;
  const bonusGranted =
    typeof obj.bonusGranted === 'number' &&
    Number.isFinite(obj.bonusGranted) &&
    obj.bonusGranted >= 0
      ? Math.floor(obj.bonusGranted)
      : ARCADE_BONUS_LIMIT;

  return {
    date: today,
    phase,
    arcadeUsed,
    eduCompleted,
    bonusUsed,
    bonusGranted,
  };
}

export interface DailyLimitSummary {
  phase: DailyLimitPhase;
  canPlayArcade: boolean;
  remainingArcade: number;
  maxForPhase: number;
  eduCompleted: number;
  eduRemaining: number;
  eduRequired: number;
  totalArcadePlayed: number;
  bonusGranted: number;
}

export function getDailyLimitSummary(raw: DailyLimitState): DailyLimitSummary {
  const limit = sanitizeDailyLimit(raw);
  const totalArcadePlayed = limit.arcadeUsed + limit.bonusUsed;

  if (limit.phase === 'base') {
    const remaining = Math.max(0, ARCADE_BASE_LIMIT - limit.arcadeUsed);
    return {
      phase: 'base',
      canPlayArcade: remaining > 0,
      remainingArcade: remaining,
      maxForPhase: ARCADE_BASE_LIMIT,
      eduCompleted: limit.eduCompleted,
      eduRemaining: EDU_REQUIRED_ROUNDS,
      eduRequired: EDU_REQUIRED_ROUNDS,
      totalArcadePlayed,
      bonusGranted: limit.bonusGranted,
    };
  }

  if (limit.phase === 'edu_required') {
    const eduRem = Math.max(0, EDU_REQUIRED_ROUNDS - limit.eduCompleted);
    return {
      phase: 'edu_required',
      canPlayArcade: false,
      remainingArcade: 0,
      maxForPhase: ARCADE_BASE_LIMIT,
      eduCompleted: limit.eduCompleted,
      eduRemaining: eduRem,
      eduRequired: EDU_REQUIRED_ROUNDS,
      totalArcadePlayed,
      bonusGranted: limit.bonusGranted,
    };
  }

  if (limit.phase === 'bonus') {
    const remaining = Math.max(0, limit.bonusGranted - limit.bonusUsed);
    return {
      phase: 'bonus',
      canPlayArcade: remaining > 0,
      remainingArcade: remaining,
      maxForPhase: limit.bonusGranted,
      eduCompleted: limit.eduCompleted,
      eduRemaining: 0,
      eduRequired: EDU_REQUIRED_ROUNDS,
      totalArcadePlayed,
      bonusGranted: limit.bonusGranted,
    };
  }

  return {
    phase: 'done',
    canPlayArcade: false,
    remainingArcade: 0,
    maxForPhase: limit.bonusGranted,
    eduCompleted: limit.eduCompleted,
    eduRemaining: 0,
    eduRequired: EDU_REQUIRED_ROUNDS,
    totalArcadePlayed,
    bonusGranted: limit.bonusGranted,
  };
}
