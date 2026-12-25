import type { CharacterId, ChildId, Difficulty, ThemeId } from '../../types/arcade';

export type WordCategoryId =
  | 'misto'
  | 'familia'
  | 'animais'
  | 'comidas'
  | 'natureza'
  | 'brinquedos'
  | 'aventura';

export interface WordEntry {
  /** Texto exibido na lista (pode ter acento e cedilha) */
  display: string;
  /** Versão normalizada usada na grade (A-Z maiúsculo) */
  normalized: string;
  /** Emoji ilustrativo para ajudar crianças de 6 anos */
  emoji: string;
  /** Categoria temática */
  category: Exclude<WordCategoryId, 'misto'>;
  /** Indica se é uma palavra especial de personagem/família */
  specialFor?: Array<CharacterId | ChildId>;
}

export interface CategoryMeta {
  id: WordCategoryId;
  label: string;
  emoji: string;
}

export interface GridCoord {
  row: number;
  col: number;
}

export interface PlacedWord {
  id: string;
  entry: WordEntry;
  cells: GridCoord[];
  dir: { dr: number; dc: number };
  color: string;
  found: boolean;
  isBonus: boolean;
}

export interface PuzzleData {
  id: string;
  size: number;
  grid: string[][];
  words: PlacedWord[];
  category: WordCategoryId;
  categoryLabel: string;
  categoryEmoji: string;
  difficulty: Difficulty;
  round: number;
}

export interface WordSearchThemeStyle {
  id: ThemeId;
  bgGradient: string;
  boardBg: string;
  boardBorder: string;
  cellBg: string;
  cellText: string;
  cellHighlightBg: string;
  cellHighlightText: string;
  accentColor: string;
  accentSoft: string;
  badgeGradient: string;
  progressFill: string;
  markerColors: string[];
  dotColor: string;
}
