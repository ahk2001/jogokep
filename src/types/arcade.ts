export type ChildId = 'kennedy' | 'eloa' | 'pietro';

export type FamilyCharacterId =
  | 'vo'
  | 'pai'
  | 'vo_f'
  | 'tio_di'
  | 'mae'
  | 'dinda'
  | 'ke_mae'
  | 'ke_dinda'
  | 'ke_tia_magda'
  | 'ke_vo'
  | 'ke_vo_m'
  | 'ke_pai';

export type SpecialCharacterId =
  | 'steve'
  | 'cr7'
  | 'sonic'
  | 'spiderman'
  | 'barbie'
  | 'stitch'
  | 'elsa'
  | 'unicornio';

export type CharacterId = ChildId | FamilyCharacterId | SpecialCharacterId;

export type Expression = 'feliz' | 'susto' | 'derrota';

export type Difficulty = 'easy' | 'challenge';

export type GameId =
  | 'voo-maluco'
  | 'corrida-turbo'
  | 'corre-corre'
  | 'corta-tudo'
  | 'caca-palavras'
  | 'desafio-matematico';

export type SoundEffect =
  | 'jump'
  | 'coin'
  | 'slice'
  | 'scare'
  | 'gameover'
  | 'win'
  | 'unlock'
  | 'turbo'
  | 'spring'
  | 'hit'
  | 'button';

export type ThemeId =
  | 'default'
  | 'minecraft'
  | 'campo'
  | 'velocidade'
  | 'cidade'
  | 'rosa'
  | 'praia'
  | 'gelo'
  | 'magico';

export interface CharacterMeta {
  id: CharacterId;
  name: string;
  nameByPlayer?: Partial<Record<ChildId, string>>;
  isChild: boolean;
  exclusiveTo?: ChildId | ChildId[];
  cost: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  emoji: string;
  themeLabel: string;
  themeId: ThemeId;
}

export interface GameOverResult {
  score: number;
  coins: number;
  reason?: string;
}

export type DailyLimitPhase = 'base' | 'edu_required' | 'bonus' | 'done';

export interface DailyLimitState {
  /** Data local no formato YYYY-MM-DD */
  date: string;
  phase: DailyLimitPhase;
  /** Partidas arcade usadas na fase inicial (0..30) */
  arcadeUsed: number;
  /** Rodadas educativas concluídas na fase de desbloqueio (0..15) */
  eduCompleted: number;
  /** Partidas arcade extras usadas na fase bônus (0..15+) */
  bonusUsed: number;
  /** Limite extra concedido (padrão 15, adulto pode aumentar) */
  bonusGranted: number;
}

export interface GameProps {
  player: ChildId;
  playerName: string;
  character: CharacterId;
  difficulty: Difficulty;
  getFaceUrl: (id: CharacterId, expression: Expression) => string | null;
  soundEnabled: boolean;
  playSound: (sfx: SoundEffect) => void;
  onGameOver: (result: GameOverResult) => void;
  onExit: () => void;
  onEducationalRoundComplete?: () => void;
  bestScore: number;
}

export interface HighScoreEntry {
  gameId: GameId;
  player: ChildId;
  character: CharacterId;
  score: number;
  difficulty: Difficulty;
  date: string;
}

export interface ArcadeState {
  player: ChildId;
  character: CharacterId;
  difficulty: Difficulty;
  coins: number;
  unlockedCharacters: CharacterId[];
  highScores: {
    byGame: Record<GameId, HighScoreEntry[]>;
    byChild: Record<ChildId, Record<GameId, number>>;
  };
  soundEnabled: boolean;
  dailyLimit: DailyLimitState;
}

export interface GameMeta {
  id: GameId;
  title: string;
  subtitle: string;
  emoji: string;
  badge: string;
  gradient: string;
  shadowColor: string;
  borderColor: string;
  accentBg: string;
  controlsHint: string;
}
