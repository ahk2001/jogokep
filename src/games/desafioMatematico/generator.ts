import type { Difficulty, ThemeId } from '../../types/arcade';
import type { MathCategoryId, MathCategoryMeta, MathQuestion, VisualHintGroup } from './types';

export const MATH_CATEGORIES: MathCategoryMeta[] = [
  { id: 'misto', label: 'Mistão', emoji: '🎲' },
  { id: 'soma', label: 'Soma', emoji: '➕' },
  { id: 'subtracao', label: 'Menos', emoji: '➖' },
  { id: 'multiplicacao', label: 'Vezes', emoji: '✖️' },
  { id: 'divisao', label: 'Dividir', emoji: '➗' },
  { id: 'misterio', label: 'Mistério', emoji: '❓' },
];

const THEME_COUNT_EMOJIS: Record<ThemeId, string[]> = {
  default: ['⭐', '🪙', '⚡', '🍎'],
  minecraft: ['💎', '🧱', '🍎', '⭐'],
  campo: ['⚽', '🏆', '⭐', '🥅'],
  velocidade: ['💍', '⚡', '⭐', '🪙'],
  cidade: ['🕸️', '⭐', '🛡️', '⚡'],
  rosa: ['💖', '🌸', '🧁', '⭐'],
  praia: ['🌺', '🐚', '🍍', '⭐'],
  gelo: ['❄️', '💎', '⭐', '🧊'],
  magico: ['🦄', '🌟', '💖', '🍭'],
};

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function getQuestionsPerRound(difficulty: Difficulty): number {
  return difficulty === 'easy' ? 6 : 8;
}

function buildOptions(
  answer: number,
  difficulty: Difficulty,
  op: Exclude<MathCategoryId, 'misto'>
): number[] {
  const set = new Set<number>([answer]);
  const offsets =
    difficulty === 'easy'
      ? [1, -1, 2, -2, 3, -3, 4]
      : op === 'multiplicacao'
        ? [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 10, -10]
        : [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 10, -10, 6, -6];

  let safety = 0;
  while (set.size < 4 && safety < 50) {
    safety += 1;
    const offset = pick(offsets);
    const candidate = answer + offset;
    if (candidate >= 0 && candidate !== answer) {
      set.add(candidate);
    }
  }

  let fallback = 1;
  while (set.size < 4) {
    if (!set.has(answer + fallback)) set.add(answer + fallback);
    fallback += 1;
  }

  return shuffle(Array.from(set));
}

function pickSubCategory(category: MathCategoryId, difficulty: Difficulty): Exclude<MathCategoryId, 'misto'> {
  if (category !== 'misto') return category;
  if (difficulty === 'easy') {
    return pick(['soma', 'soma', 'subtracao', 'subtracao', 'misterio', 'multiplicacao']);
  }
  return pick(['soma', 'subtracao', 'multiplicacao', 'multiplicacao', 'divisao', 'misterio']);
}

function createSingleQuestion(
  category: MathCategoryId,
  difficulty: Difficulty,
  round: number,
  themeId: ThemeId,
  isBonus: boolean
): MathQuestion {
  const op = pickSubCategory(category, difficulty);
  const emoji = pick(THEME_COUNT_EMOJIS[themeId] ?? THEME_COUNT_EMOJIS.default);
  const isEasy = difficulty === 'easy';
  const boost = Math.min(round - 1, 5);

  let left = '';
  let symbol = '+';
  let right = '';
  let result = '?';
  let answer = 0;
  let tip = 'Você consegue!';
  let visualHint: MathQuestion['visualHint'] = undefined;

  if (op === 'soma') {
    const a = isEasy ? randInt(1, Math.min(8 + boost, 12)) : randInt(6 + boost * 2, 35 + boost * 10);
    const b = isEasy ? randInt(1, Math.min(6 + boost, 10)) : randInt(5 + boost * 2, 28 + boost * 9);
    answer = a + b;
    left = String(a);
    symbol = '+';
    right = String(b);
    result = '?';
    tip = a >= b ? `Comece no ${a} e conte mais ${b}!` : `Comece no ${b} e conte mais ${a}!`;

    if (a <= 9 && b <= 9 && isEasy) {
      visualHint = {
        mode: 'add',
        emoji,
        groups: [
          { count: a, emoji, label: String(a) },
          { count: b, emoji, label: String(b) },
        ],
      };
    }
  } else if (op === 'subtracao') {
    const maxStart = isEasy ? Math.min(10 + boost, 16) : 45 + boost * 12;
    const a = isEasy ? randInt(3, maxStart) : randInt(15 + boost * 3, maxStart);
    const b = isEasy ? randInt(1, Math.min(a, 9)) : randInt(4, Math.max(5, a - 2));
    answer = a - b;
    left = String(a);
    symbol = '−';
    right = String(b);
    result = '?';
    tip = `Tire ${b} de ${a} — quanto sobra?`;

    if (a <= 12 && isEasy) {
      visualHint = {
        mode: 'sub',
        emoji,
        groups: [{ count: a, emoji, crossedOut: b }],
      };
    }
  } else if (op === 'multiplicacao') {
    const a = isEasy ? randInt(1, Math.min(3 + Math.floor(boost / 2), 4)) : randInt(2, Math.min(9 + Math.floor(boost / 2), 12));
    const b = isEasy ? randInt(1, 5) : randInt(2, 10);
    answer = a * b;
    left = String(a);
    symbol = '×';
    right = String(b);
    result = '?';
    tip = `São ${a} grupos com ${b} em cada!`;

    if (a <= 4 && b <= 5 && isEasy) {
      const groups: VisualHintGroup[] = Array.from({ length: a }, () => ({
        count: b,
        emoji,
      }));
      visualHint = {
        mode: 'groups',
        emoji,
        groups,
      };
    }
  } else if (op === 'divisao') {
    const divisor = isEasy ? randInt(2, 3) : randInt(2, Math.min(8 + Math.floor(boost / 2), 10));
    const quotient = isEasy ? randInt(1, Math.min(4 + Math.floor(boost / 2), 6)) : randInt(2, 10);
    const dividend = divisor * quotient;
    answer = quotient;
    left = String(dividend);
    symbol = '÷';
    right = String(divisor);
    result = '?';
    tip = `Quantas vezes o ${divisor} cabe no ${dividend}?`;

    if (dividend <= 12 && divisor <= 3 && isEasy) {
      const groups: VisualHintGroup[] = Array.from({ length: divisor }, () => ({
        count: quotient,
        emoji,
      }));
      visualHint = {
        mode: 'groups',
        emoji,
        groups,
      };
    }
  } else {
    // Mistério: encontrar o número escondido "?"
    const variant = isEasy
      ? pick(['add_right', 'add_left', 'sub_right'] as const)
      : pick(['add_right', 'add_left', 'sub_right', 'mul_right', 'div_right'] as const);

    if (variant === 'add_right' || variant === 'add_left') {
      const a = isEasy ? randInt(1, 8) : randInt(5, 28 + boost * 5);
      const b = isEasy ? randInt(1, 8) : randInt(5, 25 + boost * 5);
      const total = a + b;
      if (variant === 'add_right') {
        left = String(a);
        symbol = '+';
        right = '?';
        result = String(total);
        answer = b;
        tip = `De ${a} até chegar em ${total}, falta quanto?`;
      } else {
        left = '?';
        symbol = '+';
        right = String(b);
        result = String(total);
        answer = a;
        tip = `Qual número + ${b} dá ${total}?`;
      }
      if (isEasy && total <= 12) {
        visualHint = {
          mode: 'add',
          emoji,
          groups: [
            { count: variant === 'add_right' ? a : b, emoji, label: String(variant === 'add_right' ? a : b) },
            { count: 1, emoji: '❓', label: '?' },
          ],
        };
      }
    } else if (variant === 'sub_right') {
      const a = isEasy ? randInt(4, 12) : randInt(15, 50 + boost * 8);
      const b = isEasy ? randInt(1, a - 1) : randInt(4, a - 3);
      const res = a - b;
      left = String(a);
      symbol = '−';
      right = '?';
      result = String(res);
      answer = b;
      tip = `Quanto tirar de ${a} para sobrar ${res}?`;
    } else if (variant === 'mul_right') {
      const a = randInt(2, 9);
      const b = randInt(2, 9);
      left = String(a);
      symbol = '×';
      right = '?';
      result = String(a * b);
      answer = b;
      tip = `${a} vezes qual número dá ${a * b}?`;
    } else {
      const divisor = randInt(2, 8);
      const quotient = randInt(2, 9);
      const dividend = divisor * quotient;
      left = String(dividend);
      symbol = '÷';
      right = '?';
      result = String(quotient);
      answer = divisor;
      tip = `${dividend} dividido por quanto dá ${quotient}?`;
    }
  }

  const signature = `${left}${symbol}${right}=${result}`;
  const prompt = `${left} ${symbol} ${right} = ${result}`;
  const options = buildOptions(answer, difficulty, op);

  return {
    id: `q-${round}-${Date.now()}-${randInt(10000, 99999)}`,
    signature,
    category: op,
    prompt,
    parts: { left, op: symbol, right, result },
    answer,
    options,
    tip,
    visualHint,
    isBonus,
    difficulty,
  };
}

export function generateQuestion(opts: {
  category: MathCategoryId;
  difficulty: Difficulty;
  round: number;
  themeId: ThemeId;
  recentSignatures: Set<string>;
  isBonus?: boolean;
}): MathQuestion {
  const { category, difficulty, round, themeId, recentSignatures, isBonus = false } = opts;

  let question = createSingleQuestion(category, difficulty, round, themeId, isBonus);
  for (let tries = 0; tries < 14; tries++) {
    if (!recentSignatures.has(question.signature)) break;
    question = createSingleQuestion(category, difficulty, round, themeId, isBonus);
  }

  return question;
}

export function generateRoundQuestions(opts: {
  category: MathCategoryId;
  difficulty: Difficulty;
  round: number;
  themeId: ThemeId;
  recentSignatures: Set<string>;
}): MathQuestion[] {
  const count = getQuestionsPerRound(opts.difficulty);
  const list: MathQuestion[] = [];
  const localUsed = new Set<string>(opts.recentSignatures);

  for (let i = 0; i < count; i++) {
    const isBonus = i === count - 1; // A última pergunta da rodada sempre é a Estrela Dourada!
    const q = generateQuestion({
      category: opts.category,
      difficulty: opts.difficulty,
      round: opts.round,
      themeId: opts.themeId,
      recentSignatures: localUsed,
      isBonus,
    });
    localUsed.add(q.signature);
    list.push(q);
  }

  return list;
}
