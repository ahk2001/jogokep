import type { Difficulty, ThemeId } from '../../types/arcade';

export type MathCategoryId =
  | 'misto'
  | 'soma'
  | 'subtracao'
  | 'multiplicacao'
  | 'divisao'
  | 'misterio';

export interface MathCategoryMeta {
  id: MathCategoryId;
  label: string;
  emoji: string;
}

export interface VisualHintGroup {
  count: number;
  emoji: string;
  crossedOut?: number;
  label?: string;
}

export interface MathQuestion {
  id: string;
  signature: string;
  category: Exclude<MathCategoryId, 'misto'>;
  /** Expressão exibida em destaque, ex.: "4 + 3 = ?" ou "3 + ? = 7" */
  prompt: string;
  /** Operadores/partes para renderização colorida */
  parts: {
    left: string;
    op: string;
    right: string;
    result: string;
  };
  /** Valor correto que a criança precisa escolher */
  answer: number;
  /** 4 alternativas embaralhadas (sempre contém `answer`) */
  options: number[];
  /** Dica textual curta */
  tip: string;
  /** Grupos visuais de emojis (exibidos especialmente no Fácil para ajudar a contar) */
  visualHint?: {
    mode: 'add' | 'sub' | 'groups' | 'none';
    groups: VisualHintGroup[];
    emoji: string;
  };
  /** Indica se é pergunta estrela bônus (vale pontos e moedas extras!) */
  isBonus: boolean;
  difficulty: Difficulty;
}

export interface MathThemeStyle {
  id: ThemeId;
  bgGradient: string;
  boardBg: string;
  boardBorder: string;
  displayBg: string;
  displayBorder: string;
  accentColor: string;
  accentSoft: string;
  progressFill: string;
  optionColors: string[];
  dotColor: string;
}
