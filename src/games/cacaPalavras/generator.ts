import type { CharacterId, ChildId, Difficulty } from '../../types/arcade';
import type { GridCoord, PlacedWord, PuzzleData, WordCategoryId, WordEntry } from './types';
import { getCategoryMeta, getWordsForCategory, WORD_BANK } from './words';

interface Direction {
  dr: number;
  dc: number;
  weight: number;
}

const EASY_DIRECTIONS: Direction[] = [
  { dr: 0, dc: 1, weight: 1.2 }, // →
  { dr: 1, dc: 0, weight: 1.0 }, // ↓
];

const CHALLENGE_DIRECTIONS: Direction[] = [
  { dr: 0, dc: 1, weight: 1.1 },  // →
  { dr: 1, dc: 0, weight: 1.0 },  // ↓
  { dr: 1, dc: 1, weight: 1.0 },  // ↘
  { dr: -1, dc: 1, weight: 0.9 }, // ↗
  { dr: 0, dc: -1, weight: 0.75 }, // ←
  { dr: -1, dc: 0, weight: 0.7 },  // ↑
];

// Frequência natural de letras no português para camuflar as palavras sem ficar estranho
const PT_LETTER_POOL =
  'AAAAAAAAEEEEEEEEOOOOOOSSSSSRRRRIIIIINNNNDDDDMMMMUUUUTTTTCCCCLLLLPPPPVVGGHHBBFFZJX';

function randomInt(max: number): number {
  return Math.floor(Math.random() * max);
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function randomLetter(): string {
  return PT_LETTER_POOL[randomInt(PT_LETTER_POOL.length)];
}

export function getGridConfig(difficulty: Difficulty): {
  size: number;
  wordCount: number;
  minLen: number;
  maxLen: number;
} {
  if (difficulty === 'easy') {
    return { size: 8, wordCount: 5, minLen: 3, maxLen: 7 };
  }
  return { size: 10, wordCount: 7, minLen: 3, maxLen: 9 };
}

export interface GeneratePuzzleOptions {
  difficulty: Difficulty;
  category: WordCategoryId;
  player: ChildId;
  character: CharacterId;
  recentWords: Set<string>;
  markerColors: string[];
  round: number;
}

interface CandidatePlacement {
  row: number;
  col: number;
  dir: Direction;
  score: number;
}

function pickWordPool(
  category: WordCategoryId,
  minLen: number,
  maxLen: number,
  recentWords: Set<string>,
  player: ChildId,
  character: CharacterId
): { pool: WordEntry[]; bonusEntry: WordEntry | null } {
  const base = getWordsForCategory(category).filter(
    (entry) => entry.normalized.length >= minLen && entry.normalized.length <= maxLen
  );

  // Palavras especiais ligadas à criança/personagem escolhido
  const personalMatches = WORD_BANK.filter(
    (entry) =>
      entry.normalized.length >= minLen &&
      entry.normalized.length <= maxLen &&
      entry.specialFor?.some((id) => id === character || id === player)
  );

  const freshPersonal = personalMatches.filter((e) => !recentWords.has(e.normalized));
  const bonusCandidates = freshPersonal.length > 0 ? freshPersonal : personalMatches;

  // No modo 'misto' ou 'familia', dá destaque especial ao rosto/boneco escolhido!
  // Nos outros temas, ainda coloca 1 palavra bônus pessoal com boa chance (65%)
  let bonusEntry: WordEntry | null = null;
  if (bonusCandidates.length > 0) {
    const forcePersonal = category === 'misto' || category === 'familia';
    if (forcePersonal || Math.random() < 0.65) {
      bonusEntry = shuffle(bonusCandidates)[0];
    }
  }

  const freshBase = base.filter((e) => !recentWords.has(e.normalized));
  // Se o banco fresco estiver quase acabando, mistura com as antigas (mas ainda prioriza as novas)
  const combined =
    freshBase.length >= 10 ? shuffle(freshBase) : [...shuffle(freshBase), ...shuffle(base)];

  const deduped: WordEntry[] = [];
  const seen = new Set<string>();
  if (bonusEntry) {
    deduped.push(bonusEntry);
    seen.add(bonusEntry.normalized);
  }
  for (const item of combined) {
    if (!seen.has(item.normalized)) {
      deduped.push(item);
      seen.add(item.normalized);
    }
  }

  return { pool: deduped, bonusEntry };
}

function tryPlaceWord(
  grid: string[][],
  word: string,
  size: number,
  directions: Direction[]
): { cells: GridCoord[]; dir: { dr: number; dc: number } } | null {
  const candidates: CandidatePlacement[] = [];

  for (const dir of directions) {
    const endRowMin = 0;
    const endRowMax = size - 1;
    const endColMin = 0;
    const endColMax = size - 1;

    for (let r = 0; r < size; r++) {
      const lastR = r + dir.dr * (word.length - 1);
      if (lastR < endRowMin || lastR > endRowMax) continue;

      for (let c = 0; c < size; c++) {
        const lastC = c + dir.dc * (word.length - 1);
        if (lastC < endColMin || lastC > endColMax) continue;

        let valid = true;
        let overlaps = 0;
        for (let i = 0; i < word.length; i++) {
          const cr = r + dir.dr * i;
          const cc = c + dir.dc * i;
          const existing = grid[cr][cc];
          if (existing !== '' && existing !== word[i]) {
            valid = false;
            break;
          }
          if (existing === word[i]) {
            overlaps += 1;
          }
        }

        if (valid) {
          // Pontuação: cruza letras iguais ganha bônus, com ruído aleatório para sempre variar!
          const score = overlaps * 2.2 + dir.weight * 0.9 + Math.random() * 2.8;
          candidates.push({ row: r, col: c, dir, score });
        }
      }
    }
  }

  if (candidates.length === 0) return null;

  candidates.sort((a, b) => b.score - a.score);
  // Escolhe entre os melhores candidatos para manter aleatoriedade alta e cruzamentos bonitos
  const topSlice = Math.min(candidates.length, 6);
  const picked = candidates[randomInt(topSlice)];

  const cells: GridCoord[] = [];
  for (let i = 0; i < word.length; i++) {
    const cr = picked.row + picked.dir.dr * i;
    const cc = picked.col + picked.dir.dc * i;
    grid[cr][cc] = word[i];
    cells.push({ row: cr, col: cc });
  }

  return { cells, dir: { dr: picked.dir.dr, dc: picked.dir.dc } };
}

function createsDuplicateWord(
  grid: string[][],
  size: number,
  targetWords: Set<string>,
  r: number,
  c: number
): boolean {
  const dirs = [
    [0, 1],
    [1, 0],
    [1, 1],
    [-1, 1],
  ];
  for (const [dr, dc] of dirs) {
    // Coleta uma janela ao redor de (r,c) nessa direção
    let line = '';
    for (let step = -9; step <= 9; step++) {
      const nr = r + dr * step;
      const nc = c + dc * step;
      if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
        line += grid[nr][nc] || '.';
      } else {
        line += '.';
      }
    }
    const rev = line.split('').reverse().join('');
    for (const tw of targetWords) {
      if (tw.length <= 4 && (line.includes(tw) || rev.includes(tw))) {
        return true;
      }
    }
  }
  return false;
}

export function generatePuzzle(opts: GeneratePuzzleOptions): PuzzleData {
  const { difficulty, category, player, character, recentWords, markerColors, round } = opts;
  const { size, wordCount, minLen, maxLen } = getGridConfig(difficulty);
  const directions = difficulty === 'easy' ? EASY_DIRECTIONS : CHALLENGE_DIRECTIONS;
  const categoryMeta = getCategoryMeta(category);

  const { pool, bonusEntry } = pickWordPool(category, minLen, maxLen, recentWords, player, character);

  // Seleciona as palavras alvo (com variedade de tamanhos!)
  const colors = shuffle(markerColors);
  let bestGrid: string[][] = [];
  let bestPlaced: PlacedWord[] = [];

  for (let attempt = 0; attempt < 18; attempt++) {
    const grid: string[][] = Array.from({ length: size }, () => Array(size).fill(''));
    const placed: PlacedWord[] = [];

    // Escolhe candidatas garantindo que a palavra bônus (quando existe) esteja no início
    const selected: WordEntry[] = [];
    const usedNorm = new Set<string>();
    if (bonusEntry) {
      selected.push(bonusEntry);
      usedNorm.add(bonusEntry.normalized);
    }

    const shuffledOthers = shuffle(pool.filter((e) => !usedNorm.has(e.normalized)));
    for (const candidate of shuffledOthers) {
      if (selected.length >= wordCount) break;
      // Evita palavras que sejam substring exata uma da outra (ex.: ARARA e ARA, MAR e MARTE)
      const conflicts = selected.some(
        (s) =>
          s.normalized.includes(candidate.normalized) ||
          candidate.normalized.includes(s.normalized)
      );
      if (conflicts) continue;
      selected.push(candidate);
      usedNorm.add(candidate.normalized);
    }

    // Ordena da maior para a menor para encaixar melhor
    const toPlace = [...selected].sort((a, b) => b.normalized.length - a.normalized.length);
    let allPlaced = true;

    for (let i = 0; i < toPlace.length; i++) {
      const entry = toPlace[i];
      const result = tryPlaceWord(grid, entry.normalized, size, directions);
      if (!result) {
        allPlaced = false;
        break;
      }
      const isBonus = bonusEntry !== null && entry.normalized === bonusEntry.normalized;
      placed.push({
        id: `${entry.normalized}-${round}-${i}`,
        entry,
        cells: result.cells,
        dir: result.dir,
        color: isBonus ? '#f59e0b' : colors[i % colors.length],
        found: false,
        isBonus,
      });
    }

    if (allPlaced && placed.length === wordCount) {
      bestGrid = grid;
      bestPlaced = placed;
      break;
    }

    if (placed.length > bestPlaced.length) {
      bestGrid = grid;
      bestPlaced = placed;
    }
  }

  // Fallback de segurança caso o pool fosse pequeno
  if (bestGrid.length === 0) {
    bestGrid = Array.from({ length: size }, () => Array(size).fill(''));
  }

  // Preenche células vazias tentando evitar duplicatas curtas acidentais
  const placedNorms = new Set(bestPlaced.map((p) => p.entry.normalized));
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (bestGrid[r][c] !== '') continue;
      let chosen = randomLetter();
      for (let tries = 0; tries < 6; tries++) {
        const candidate = randomLetter();
        bestGrid[r][c] = candidate;
        if (!createsDuplicateWord(bestGrid, size, placedNorms, r, c)) {
          chosen = candidate;
          break;
        }
      }
      bestGrid[r][c] = chosen;
    }
  }

  // Ordena a lista de exibição com a palavra bônus primeiro e o restante embaralhado
  const orderedWords = [
    ...bestPlaced.filter((w) => w.isBonus),
    ...shuffle(bestPlaced.filter((w) => !w.isBonus)),
  ];

  return {
    id: `puzzle-${round}-${Date.now()}-${randomInt(9999)}`,
    size,
    grid: bestGrid,
    words: orderedWords,
    category,
    categoryLabel: categoryMeta.label,
    categoryEmoji: categoryMeta.emoji,
    difficulty,
    round,
  };
}

/**
 * Calcula a linha reta (horizontal, vertical ou diagonal) mais próxima entre duas células.
 * Retorna null se não formar uma reta razoável.
 */
export function getLineCoords(start: GridCoord, end: GridCoord, maxSize: number): GridCoord[] {
  const drRaw = end.row - start.row;
  const dcRaw = end.col - start.col;

  if (drRaw === 0 && dcRaw === 0) {
    return [start];
  }

  const absR = Math.abs(drRaw);
  const absC = Math.abs(dcRaw);

  let stepR = 0;
  let stepC = 0;
  let length = 0;

  // Escolhe a direção cardinal ou diagonal mais próxima do ângulo do dedo/mouse
  const ratio = absR > 0 && absC > 0 ? Math.min(absR, absC) / Math.max(absR, absC) : 0;

  if (ratio >= 0.42) {
    // Diagonal
    stepR = drRaw > 0 ? 1 : -1;
    stepC = dcRaw > 0 ? 1 : -1;
    length = Math.max(absR, absC);
  } else if (absR >= absC) {
    // Vertical
    stepR = drRaw > 0 ? 1 : -1;
    stepC = 0;
    length = absR;
  } else {
    // Horizontal
    stepR = 0;
    stepC = dcRaw > 0 ? 1 : -1;
    length = absC;
  }

  const coords: GridCoord[] = [];
  for (let i = 0; i <= length; i++) {
    const r = start.row + stepR * i;
    const c = start.col + stepC * i;
    if (r < 0 || r >= maxSize || c < 0 || c >= maxSize) break;
    coords.push({ row: r, col: c });
  }
  return coords;
}

export function coordsMatchWord(cells: GridCoord[], wordCells: GridCoord[]): boolean {
  if (cells.length !== wordCells.length) return false;
  let forward = true;
  let backward = true;
  const len = cells.length;
  for (let i = 0; i < len; i++) {
    if (cells[i].row !== wordCells[i].row || cells[i].col !== wordCells[i].col) {
      forward = false;
    }
    if (
      cells[i].row !== wordCells[len - 1 - i].row ||
      cells[i].col !== wordCells[len - 1 - i].col
    ) {
      backward = false;
    }
    if (!forward && !backward) return false;
  }
  return true;
}

export function getTextFromCoords(grid: string[][], coords: GridCoord[]): string {
  return coords.map((c) => grid[c.row]?.[c.col] ?? '').join('');
}
