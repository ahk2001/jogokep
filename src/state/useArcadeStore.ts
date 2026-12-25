import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ArcadeState,
  CharacterId,
  ChildId,
  Difficulty,
  GameId,
  GameMeta,
  HighScoreEntry,
} from '../types/arcade';
import { CHARACTERS, CHILD_IDS, isCharacterAvailableForPlayer } from '../utils/assets';
import {
  ARCADE_BASE_LIMIT,
  ARCADE_BONUS_LIMIT,
  EDU_REQUIRED_ROUNDS,
  createInitialDailyLimit,
  sanitizeDailyLimit,
} from '../utils/dailyLimit';

const LEGACY_STORAGE_KEYS = ['arcade-familia-v1'];
export const STORAGE_KEY = 'arcade-familia-v2';

export const ALL_CHARACTER_IDS: CharacterId[] = [
  'kennedy',
  'eloa',
  'pietro',
  'vo',
  'pai',
  'vo_f',
  'tio_di',
  'mae',
  'dinda',
  'ke_mae',
  'ke_dinda',
  'ke_tia_magda',
  'ke_vo',
  'ke_vo_m',
  'ke_pai',
  'steve',
  'cr7',
  'sonic',
  'spiderman',
  'barbie',
  'stitch',
  'elsa',
  'unicornio',
];

export const GAME_IDS: GameId[] = [
  'voo-maluco',
  'corrida-turbo',
  'corre-corre',
  'corta-tudo',
  'caca-palavras',
  'desafio-matematico',
];

export const GAMES_META: GameMeta[] = [
  {
    id: 'voo-maluco',
    title: 'Voo Maluco',
    subtitle: 'Desvie dos obstáculos e pegue moedas no ar!',
    emoji: '🪶',
    badge: 'FLAPPY',
    gradient: 'from-sky-400 via-cyan-400 to-emerald-400',
    shadowColor: 'shadow-cyan-700/30',
    borderColor: 'border-white',
    accentBg: 'bg-cyan-600',
    controlsHint: 'Toque / Espaço',
  },
  {
    id: 'corrida-turbo',
    title: 'Corrida Turbo',
    subtitle: 'Corra nas 3 faixas, pule e colete prêmios!',
    emoji: '🏎️',
    badge: '3 FAIXAS',
    gradient: 'from-orange-400 via-amber-400 to-rose-500',
    shadowColor: 'shadow-orange-700/30',
    borderColor: 'border-white',
    accentBg: 'bg-orange-600',
    controlsHint: '← ↑ → ou Deslizar',
  },
  {
    id: 'corre-corre',
    title: 'Corre-Corre',
    subtitle: 'Velocidade máxima com molas e anéis dourados!',
    emoji: '⚡',
    badge: 'SONIC',
    gradient: 'from-blue-500 via-indigo-500 to-violet-500',
    shadowColor: 'shadow-indigo-800/30',
    borderColor: 'border-white',
    accentBg: 'bg-indigo-600',
    controlsHint: 'Pular / Duplo Pulo',
  },
  {
    id: 'corta-tudo',
    title: 'Corta-Tudo',
    subtitle: 'Deslize para fatiar frutas, estrelas e fazer combos!',
    emoji: '🍉',
    badge: 'NINJA',
    gradient: 'from-pink-500 via-fuchsia-500 to-purple-500',
    shadowColor: 'shadow-fuchsia-800/30',
    borderColor: 'border-white',
    accentBg: 'bg-pink-600',
    controlsHint: 'Deslizar o dedo',
  },
  {
    id: 'caca-palavras',
    title: 'Caça-Palavras',
    subtitle: 'Sempre sorteia palavras novas e muda tudo de lugar!',
    emoji: '🔎',
    badge: 'DETETIVE',
    gradient: 'from-emerald-400 via-teal-400 to-cyan-500',
    shadowColor: 'shadow-teal-800/30',
    borderColor: 'border-white',
    accentBg: 'bg-teal-600',
    controlsHint: 'Arrastar ou Tocar',
  },
  {
    id: 'desafio-matematico',
    title: 'Conta Maluca',
    subtitle: 'Contas novas toda rodada com ajuda visual e combos!',
    emoji: '🧮',
    badge: 'GÊNIO',
    gradient: 'from-violet-500 via-purple-500 to-fuchsia-500',
    shadowColor: 'shadow-purple-800/30',
    borderColor: 'border-white',
    accentBg: 'bg-purple-600',
    controlsHint: 'Toque ou 1-4',
  },
];

export const DEFAULT_COSTS: Record<CharacterId, number> = {
  kennedy: 0,
  eloa: 0,
  pietro: 0,
  vo_f: 80,
  vo: 90,
  ke_vo: 80,
  ke_vo_m: 90,
  ke_tia_magda: 95,
  dinda: 100,
  tio_di: 110,
  ke_dinda: 110,
  unicornio: 120,
  mae: 130,
  ke_mae: 130,
  pai: 140,
  ke_pai: 140,
  barbie: 150,
  elsa: 190,
  sonic: 260,
  spiderman: 320,
  stitch: 420,
  steve: 480,
  cr7: 560,
};

function createEmptyByGame(): Record<GameId, HighScoreEntry[]> {
  return {
    'voo-maluco': [],
    'corrida-turbo': [],
    'corre-corre': [],
    'corta-tudo': [],
    'caca-palavras': [],
    'desafio-matematico': [],
  };
}

function createEmptyByChild(): Record<ChildId, Record<GameId, number>> {
  const emptyGames = (): Record<GameId, number> => ({
    'voo-maluco': 0,
    'corrida-turbo': 0,
    'corre-corre': 0,
    'corta-tudo': 0,
    'caca-palavras': 0,
    'desafio-matematico': 0,
  });
  return {
    kennedy: emptyGames(),
    eloa: emptyGames(),
    pietro: emptyGames(),
  };
}

export function createInitialState(): ArcadeState {
  return {
    player: 'kennedy',
    character: 'kennedy',
    difficulty: 'easy',
    coins: 0,
    unlockedCharacters: ['kennedy', 'eloa', 'pietro'],
    highScores: {
      byGame: createEmptyByGame(),
      byChild: createEmptyByChild(),
    },
    soundEnabled: true,
    dailyLimit: createInitialDailyLimit(),
  };
}

function isChildId(value: unknown): value is ChildId {
  return typeof value === 'string' && CHILD_IDS.includes(value as ChildId);
}

function isCharacterId(value: unknown): value is CharacterId {
  return typeof value === 'string' && ALL_CHARACTER_IDS.includes(value as CharacterId);
}

function isGameId(value: unknown): value is GameId {
  return typeof value === 'string' && GAME_IDS.includes(value as GameId);
}

function sanitizeHighScores(raw: unknown): ArcadeState['highScores'] {
  const byGame = createEmptyByGame();
  const byChild = createEmptyByChild();

  if (!raw || typeof raw !== 'object') {
    return { byGame, byChild };
  }

  const obj = raw as Record<string, unknown>;

  if (obj.byGame && typeof obj.byGame === 'object') {
    const rawByGame = obj.byGame as Record<string, unknown>;
    for (const gid of GAME_IDS) {
      const list = rawByGame[gid];
      if (Array.isArray(list)) {
        byGame[gid] = list
          .filter((entry): entry is HighScoreEntry => {
            if (!entry || typeof entry !== 'object') return false;
            const e = entry as Record<string, unknown>;
            return (
              isGameId(e.gameId) &&
              isChildId(e.player) &&
              isCharacterId(e.character) &&
              typeof e.score === 'number' &&
              Number.isFinite(e.score) &&
              (e.difficulty === 'easy' || e.difficulty === 'challenge') &&
              typeof e.date === 'string'
            );
          })
          .sort((a, b) => b.score - a.score)
          .slice(0, 3);
      }
    }
  }

  if (obj.byChild && typeof obj.byChild === 'object') {
    const rawByChild = obj.byChild as Record<string, unknown>;
    for (const cid of CHILD_IDS) {
      const childScores = rawByChild[cid];
      if (childScores && typeof childScores === 'object') {
        const cs = childScores as Record<string, unknown>;
        for (const gid of GAME_IDS) {
          const val = cs[gid];
          if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
            byChild[cid][gid] = Math.floor(val);
          }
        }
      }
    }
  }

  return { byGame, byChild };
}

function loadState(): ArcadeState {
  const fallback = createInitialState();
  if (typeof window === 'undefined') return fallback;

  try {
    // Limpa saves antigos para garantir que todos os jogadores comecem do zero
    for (const oldKey of LEGACY_STORAGE_KEYS) {
      window.localStorage.removeItem(oldKey);
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<ArcadeState> | null;
    if (!parsed || typeof parsed !== 'object') return fallback;

    const unlockedSet = new Set<CharacterId>(['kennedy', 'eloa', 'pietro']);
    if (Array.isArray(parsed.unlockedCharacters)) {
      for (const id of parsed.unlockedCharacters) {
        if (isCharacterId(id)) unlockedSet.add(id);
      }
    }

    const player: ChildId = isChildId(parsed.player) ? parsed.player : 'kennedy';
    const rawChar: CharacterId = isCharacterId(parsed.character) ? parsed.character : player;
    const character: CharacterId =
      unlockedSet.has(rawChar) && isCharacterAvailableForPlayer(rawChar, player) ? rawChar : player;
    const difficulty: Difficulty = parsed.difficulty === 'challenge' ? 'challenge' : 'easy';
    const coins =
      typeof parsed.coins === 'number' && Number.isFinite(parsed.coins) && parsed.coins >= 0
        ? Math.floor(parsed.coins)
        : 0;
    const soundEnabled = typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true;

    return {
      player,
      character,
      difficulty,
      coins,
      unlockedCharacters: Array.from(unlockedSet),
      highScores: sanitizeHighScores(parsed.highScores),
      soundEnabled,
      dailyLimit: sanitizeDailyLimit(parsed.dailyLimit),
    };
  } catch {
    return fallback;
  }
}

export function getCharacterCost(id: CharacterId): number {
  const meta = CHARACTERS[id];
  if (meta && typeof meta.cost === 'number') return meta.cost;
  return DEFAULT_COSTS[id] ?? 0;
}

export function useArcadeStore() {
  const [state, setState] = useState<ArcadeState>(() => loadState());
  const stateRef = useRef<ArcadeState>(state);
  stateRef.current = state;

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Falha silenciosa se localStorage estiver bloqueado/cheio
    }
  }, [state]);

  const setPlayer = useCallback((player: ChildId, syncCharacter = true) => {
    setState((prev) => ({
      ...prev,
      player,
      character:
        syncCharacter || !isCharacterAvailableForPlayer(prev.character, player)
          ? player
          : prev.character,
    }));
  }, []);

  const setCharacter = useCallback((character: CharacterId) => {
    setState((prev) => {
      if (!prev.unlockedCharacters.includes(character)) return prev;
      if (!isCharacterAvailableForPlayer(character, prev.player)) return prev;
      return { ...prev, character };
    });
  }, []);

  const setDifficulty = useCallback((difficulty: Difficulty) => {
    setState((prev) => ({ ...prev, difficulty }));
  }, []);

  const toggleSound = useCallback(() => {
    setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const setSound = useCallback((enabled: boolean) => {
    setState((prev) => ({ ...prev, soundEnabled: enabled }));
  }, []);

  const unlockCharacter = useCallback((id: CharacterId): boolean => {
    const cost = getCharacterCost(id);
    const current = stateRef.current;
    if (!isCharacterAvailableForPlayer(id, current.player)) {
      return false;
    }
    if (current.unlockedCharacters.includes(id)) {
      setState((prev) =>
        isCharacterAvailableForPlayer(id, prev.player) ? { ...prev, character: id } : prev
      );
      return true;
    }
    if (current.coins < cost) {
      return false;
    }
    setState((prev) => {
      if (!isCharacterAvailableForPlayer(id, prev.player)) return prev;
      if (prev.unlockedCharacters.includes(id)) {
        return { ...prev, character: id };
      }
      if (prev.coins < cost) return prev;
      return {
        ...prev,
        coins: prev.coins - cost,
        unlockedCharacters: [...prev.unlockedCharacters, id],
        character: id,
      };
    });
    return true;
  }, []);

  const unlockAllCharacters = useCallback(() => {
    setState((prev) => ({
      ...prev,
      unlockedCharacters: [...ALL_CHARACTER_IDS],
    }));
  }, []);

  const addBonusCoins = useCallback((amount: number) => {
    if (amount <= 0) return;
    setState((prev) => ({ ...prev, coins: prev.coins + Math.floor(amount) }));
  }, []);

  const recordGameOver = useCallback(
    (
      gameId: GameId,
      score: number,
      earnedCoins: number
    ): { isNewRecord: boolean; previousBest: number; finalScore: number; finalCoins: number } => {
      const finalScore = Math.max(0, Math.floor(score));
      const finalCoins = Math.max(0, Math.floor(earnedCoins));
      const current = stateRef.current;
      const previousBest = current.highScores.byChild[current.player][gameId] ?? 0;
      const isNewRecord = finalScore > previousBest && finalScore > 0;

      setState((prev) => {
        const prevBest = prev.highScores.byChild[prev.player][gameId] ?? 0;
        const nextByChild = {
          ...prev.highScores.byChild,
          [prev.player]: {
            ...prev.highScores.byChild[prev.player],
            [gameId]: Math.max(prevBest, finalScore),
          },
        };

        const currentTop = prev.highScores.byGame[gameId] ?? [];
        const nextTop = [...currentTop];
        if (finalScore > 0) {
          nextTop.push({
            gameId,
            player: prev.player,
            character: prev.character,
            score: finalScore,
            difficulty: prev.difficulty,
            date: new Date().toISOString(),
          });
          nextTop.sort((a, b) => b.score - a.score);
        }

        return {
          ...prev,
          coins: prev.coins + finalCoins,
          highScores: {
            byGame: {
              ...prev.highScores.byGame,
              [gameId]: nextTop.slice(0, 3),
            },
            byChild: nextByChild,
          },
        };
      });

      return { isNewRecord, previousBest, finalScore, finalCoins };
    },
    []
  );

  const getBestScore = useCallback(
    (gameId: GameId, childId?: ChildId): number => {
      const target = childId ?? state.player;
      return state.highScores.byChild[target][gameId] ?? 0;
    },
    [state.highScores.byChild, state.player]
  );

  const isUnlocked = useCallback(
    (id: CharacterId): boolean => state.unlockedCharacters.includes(id),
    [state.unlockedCharacters]
  );

  const refreshDailyLimit = useCallback(() => {
    setState((prev) => {
      const next = sanitizeDailyLimit(prev.dailyLimit);
      if (next.date === prev.dailyLimit.date && next.phase === prev.dailyLimit.phase) {
        return prev;
      }
      return { ...prev, dailyLimit: next };
    });
  }, []);

  const consumeArcadePlay = useCallback((): boolean => {
    const current = sanitizeDailyLimit(stateRef.current.dailyLimit);
    if (current.phase === 'edu_required' || current.phase === 'done') {
      return false;
    }
    if (current.phase === 'base' && current.arcadeUsed >= ARCADE_BASE_LIMIT) {
      return false;
    }
    if (current.phase === 'bonus' && current.bonusUsed >= current.bonusGranted) {
      return false;
    }

    setState((prev) => {
      const limit = sanitizeDailyLimit(prev.dailyLimit);
      if (limit.phase === 'base') {
        const nextUsed = limit.arcadeUsed + 1;
        return {
          ...prev,
          dailyLimit: {
            ...limit,
            arcadeUsed: nextUsed,
            phase: nextUsed >= ARCADE_BASE_LIMIT ? 'edu_required' : 'base',
          },
        };
      }
      if (limit.phase === 'bonus') {
        const nextBonusUsed = limit.bonusUsed + 1;
        return {
          ...prev,
          dailyLimit: {
            ...limit,
            bonusUsed: nextBonusUsed,
            phase: nextBonusUsed >= limit.bonusGranted ? 'done' : 'bonus',
          },
        };
      }
      return prev;
    });
    return true;
  }, []);

  const recordEducationalRound = useCallback((): {
    unlockedBonus: boolean;
    eduCompleted: number;
    eduRequired: number;
    counted: boolean;
  } => {
    const current = sanitizeDailyLimit(stateRef.current.dailyLimit);
    if (current.phase !== 'edu_required') {
      return {
        unlockedBonus: false,
        eduCompleted: current.eduCompleted,
        eduRequired: EDU_REQUIRED_ROUNDS,
        counted: false,
      };
    }

    const nextEdu = current.eduCompleted + 1;
    const unlockedBonus = nextEdu >= EDU_REQUIRED_ROUNDS;

    setState((prev) => {
      const limit = sanitizeDailyLimit(prev.dailyLimit);
      if (limit.phase !== 'edu_required') return prev;
      const updatedEdu = limit.eduCompleted + 1;
      if (updatedEdu >= EDU_REQUIRED_ROUNDS) {
        return {
          ...prev,
          dailyLimit: {
            ...limit,
            eduCompleted: EDU_REQUIRED_ROUNDS,
            phase: 'bonus',
            bonusUsed: 0,
            bonusGranted: ARCADE_BONUS_LIMIT,
          },
        };
      }
      return {
        ...prev,
        dailyLimit: {
          ...limit,
          eduCompleted: updatedEdu,
        },
      };
    });

    return {
      unlockedBonus,
      eduCompleted: Math.min(nextEdu, EDU_REQUIRED_ROUNDS),
      eduRequired: EDU_REQUIRED_ROUNDS,
      counted: true,
    };
  }, []);

  const grantBonusArcadePlays = useCallback((amount = ARCADE_BONUS_LIMIT) => {
    const extra = Math.max(1, Math.floor(amount));
    setState((prev) => {
      const limit = sanitizeDailyLimit(prev.dailyLimit);
      if (limit.phase === 'base') {
        const nextUsed = Math.max(0, limit.arcadeUsed - extra);
        return { ...prev, dailyLimit: { ...limit, arcadeUsed: nextUsed } };
      }
      if (limit.phase === 'edu_required') {
        return {
          ...prev,
          dailyLimit: {
            ...limit,
            phase: 'bonus',
            bonusUsed: 0,
            bonusGranted: extra,
          },
        };
      }
      if (limit.phase === 'bonus') {
        return {
          ...prev,
          dailyLimit: {
            ...limit,
            bonusGranted: limit.bonusGranted + extra,
          },
        };
      }
      return {
        ...prev,
        dailyLimit: {
          ...limit,
          phase: 'bonus',
          bonusUsed: 0,
          bonusGranted: extra,
        },
      };
    });
  }, []);

  const resetDailyLimit = useCallback(() => {
    setState((prev) => ({
      ...prev,
      dailyLimit: createInitialDailyLimit(),
    }));
  }, []);

  return {
    state,
    setPlayer,
    setCharacter,
    setDifficulty,
    toggleSound,
    setSound,
    unlockCharacter,
    unlockAllCharacters,
    addBonusCoins,
    recordGameOver,
    getBestScore,
    isUnlocked,
    refreshDailyLimit,
    consumeArcadePlay,
    recordEducationalRound,
    grantBonusArcadePlays,
    resetDailyLimit,
  };
}
