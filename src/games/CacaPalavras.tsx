import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  Coins,
  Flag,
  Lightbulb,
  RefreshCw,
  Shuffle,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { Expression, GameProps } from '../types/arcade';
import { CHARACTERS, getCharacterName, preloadCharacterImages } from '../utils/assets';
import { CharacterAvatar } from '../components/CharacterAvatar';
import { THEME_STYLES } from './cacaPalavras/themes';
import { CATEGORIES } from './cacaPalavras/words';
import {
  coordsMatchWord,
  generatePuzzle,
  getLineCoords,
  getTextFromCoords,
} from './cacaPalavras/generator';
import type { GridCoord, PlacedWord, PuzzleData, WordCategoryId } from './cacaPalavras/types';

const HAPPY_BUBBLES = [
  'Achei! 🎉',
  'Isso aí! ⭐',
  'Show!',
  'Mandou bem!',
  'Uhuul! ✨',
  'Gênio! 🧠',
];

const BONUS_BUBBLES = [
  'BÔNUS! 🌟',
  'OURO! 🪙',
  'UAU! 👑',
];

const WRONG_BUBBLES = [
  'Quase! 😅',
  'Tenta outra!',
  'Opa! 👀',
];

const HINT_BUBBLES = [
  'Olha ali! 👆',
  'Começa aqui!',
  'Achei uma pista!',
];

const CONFETTI_COLORS = ['#f43f5e', '#facc15', '#38bdf8', '#4ade80', '#c084fc', '#fb923c'];

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function CacaPalavras({
  player,
  playerName,
  character,
  difficulty,
  playSound,
  onGameOver,
  onEducationalRoundComplete,
  bestScore,
}: GameProps) {
  const isEasy = difficulty === 'easy';
  const coinMultiplier = isEasy ? 1 : 1.5;
  const theme = THEME_STYLES[CHARACTERS[character]?.themeId ?? 'default'] ?? THEME_STYLES.default;
  const charName = getCharacterName(character, player);

  const recentWordsRef = useRef<Set<string>>(new Set());
  const gridRef = useRef<HTMLDivElement | null>(null);
  const bubbleTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);
  const lastFoundAtRef = useRef<number>(0);
  const gameEndedRef = useRef<boolean>(false);

  const [category, setCategory] = useState<WordCategoryId>('misto');
  const [round, setRound] = useState<number>(1);
  const [puzzle, setPuzzle] = useState<PuzzleData>(() => {
    const initial = generatePuzzle({
      difficulty,
      category: 'misto',
      player,
      character,
      recentWords: new Set(),
      markerColors: theme.markerColors,
      round: 1,
    });
    initial.words.forEach((w) => recentWordsRef.current.add(w.entry.normalized));
    return initial;
  });

  const [score, setScore] = useState<number>(0);
  const [coins, setCoins] = useState<number>(0);
  const [roundCoins, setRoundCoins] = useState<number>(0);
  const [roundPoints, setRoundPoints] = useState<number>(0);
  const [hintsLeft, setHintsLeft] = useState<number>(isEasy ? 3 : 2);
  const [combo, setCombo] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(90);
  const [elapsed, setElapsed] = useState<number>(0);
  const [roundComplete, setRoundComplete] = useState<boolean>(false);
  const [expression, setExpression] = useState<Expression>('feliz');
  const [avatarBounce, setAvatarBounce] = useState<boolean>(false);
  const [bubble, setBubble] = useState<string | null>(`Vamos, ${playerName}!`);
  const [hintCoord, setHintCoord] = useState<{ start: GridCoord; next: GridCoord | null } | null>(null);
  const [lastFoundWordId, setLastFoundWordId] = useState<string | null>(null);
  const [floatingReward, setFloatingReward] = useState<{ text: string; key: number } | null>(null);

  // Estado de seleção (arrastar OU toque-toque)
  const [dragStart, setDragStart] = useState<GridCoord | null>(null);
  const [dragEnd, setDragEnd] = useState<GridCoord | null>(null);
  const [tapAnchor, setTapAnchor] = useState<GridCoord | null>(null);
  const [wrongLine, setWrongLine] = useState<GridCoord[] | null>(null);
  const isPointerDownRef = useRef<boolean>(false);
  const draggedEnoughRef = useRef<boolean>(false);

  const confettiPieces = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        id: i,
        left: `${(i * 4.5 + ((i * 13) % 9)) % 96}%`,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        delay: `${(i % 6) * 0.12}s`,
        duration: `${1.8 + (i % 4) * 0.35}s`,
        size: 7 + (i % 3) * 3,
      })),
    []
  );

  useEffect(() => {
    preloadCharacterImages([player, character]);
    return () => {
      if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
      if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
      if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    };
  }, [player, character]);

  const showBubble = useCallback((text: string, expr: Expression = 'feliz', durationMs = 1900) => {
    if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
    setExpression(expr);
    setBubble(text);
    setAvatarBounce(true);
    window.setTimeout(() => setAvatarBounce(false), 380);
    bubbleTimerRef.current = window.setTimeout(() => {
      setBubble(null);
      setExpression('feliz');
    }, durationMs);
  }, []);

  const triggerFloatingReward = useCallback((text: string) => {
    setFloatingReward({ text, key: Date.now() + Math.random() });
  }, []);

  const rememberPuzzleWords = useCallback((nextPuzzle: PuzzleData) => {
    const recent = recentWordsRef.current;
    // Mantém um histórico rolante de ~32 palavras para evitar repetição imediata
    if (recent.size > 36) {
      const keep = Array.from(recent).slice(-14);
      recent.clear();
      keep.forEach((w) => recent.add(w));
    }
    nextPuzzle.words.forEach((w) => recent.add(w.entry.normalized));
  }, []);

  const createNewRound = useCallback(
    (nextRound: number, targetCategory: WordCategoryId, resetTimer = false) => {
      const next = generatePuzzle({
        difficulty,
        category: targetCategory,
        player,
        character,
        recentWords: recentWordsRef.current,
        markerColors: theme.markerColors,
        round: nextRound,
      });
      rememberPuzzleWords(next);
      setPuzzle(next);
      setRound(nextRound);
      setRoundComplete(false);
      setRoundCoins(0);
      setRoundPoints(0);
      setDragStart(null);
      setDragEnd(null);
      setTapAnchor(null);
      setWrongLine(null);
      setHintCoord(null);
      setLastFoundWordId(null);
      if (resetTimer && !isEasy) {
        setTimeLeft(90);
      }
      setHintsLeft((prev) => (isEasy ? Math.min(5, Math.max(prev, 2) + (nextRound > 1 ? 1 : 0)) : 2));
    },
    [character, difficulty, isEasy, player, rememberPuzzleWords, theme.markerColors]
  );

  const finishSession = useCallback(
    (finalScore: number, finalCoins: number, reason: string) => {
      if (gameEndedRef.current) return;
      gameEndedRef.current = true;
      onGameOver({ score: finalScore, coins: finalCoins, reason });
    },
    [onGameOver]
  );

  // Cronômetro (regressivo no Desafio, decorrido no Fácil)
  useEffect(() => {
    if (roundComplete || gameEndedRef.current) return;
    const id = window.setInterval(() => {
      if (isEasy) {
        setElapsed((prev) => prev + 1);
      } else {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [isEasy, roundComplete]);

  // Fim de tempo no Modo Desafio
  useEffect(() => {
    if (isEasy || roundComplete || gameEndedRef.current) return;
    if (timeLeft <= 15 && timeLeft > 0) {
      setExpression('susto');
    }
    if (timeLeft === 0) {
      setExpression('derrota');
      finishSession(score, coins, `Tempo esgotado na rodada ${round}!`);
    }
  }, [timeLeft, isEasy, roundComplete, finishSession, score, coins, round]);

  const foundCount = useMemo(
    () => puzzle.words.filter((w) => w.found).length,
    [puzzle.words]
  );
  const totalWords = puzzle.words.length;
  const progressPct = totalWords > 0 ? Math.round((foundCount / totalWords) * 100) : 0;

  const activeLine = useMemo(() => {
    if (dragStart && dragEnd) {
      return getLineCoords(dragStart, dragEnd, puzzle.size);
    }
    if (tapAnchor) {
      return [tapAnchor];
    }
    return [];
  }, [dragStart, dragEnd, tapAnchor, puzzle.size]);

  const getCellFromPoint = useCallback(
    (clientX: number, clientY: number): GridCoord | null => {
      const el = gridRef.current;
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;

      const x = clientX - rect.left;
      const y = clientY - rect.top;
      if (x < -10 || y < -10 || x > rect.width + 10 || y > rect.height + 10) return null;

      const col = Math.min(
        puzzle.size - 1,
        Math.max(0, Math.floor((x / rect.width) * puzzle.size))
      );
      const row = Math.min(
        puzzle.size - 1,
        Math.max(0, Math.floor((y / rect.height) * puzzle.size))
      );
      return { row, col };
    },
    [puzzle.size]
  );

  const validateSelection = useCallback(
    (coords: GridCoord[]) => {
      if (roundComplete || coords.length < 2) return;

      const selectedText = getTextFromCoords(puzzle.grid, coords);
      const reversedText = selectedText.split('').reverse().join('');

      const match = puzzle.words.find(
        (w) =>
          !w.found &&
          (coordsMatchWord(coords, w.cells) ||
            (w.entry.normalized === selectedText || w.entry.normalized === reversedText))
      );

      if (!match) {
        playSound('scare');
        setWrongLine(coords);
        showBubble(pickRandom(WRONG_BUBBLES), 'susto', 1000);
        if (shakeTimerRef.current) window.clearTimeout(shakeTimerRef.current);
        shakeTimerRef.current = window.setTimeout(() => setWrongLine(null), 460);
        return;
      }

      // Acertou!
      const now = Date.now();
      const fastCombo = lastFoundAtRef.current > 0 && now - lastFoundAtRef.current < 13000;
      lastFoundAtRef.current = now;
      const nextCombo = fastCombo ? combo + 1 : 1;
      setCombo(nextCombo);

      const basePts = isEasy ? (match.isBonus ? 25 : 15) : match.isBonus ? 40 : 25;
      const comboBonus = !isEasy && nextCombo >= 2 ? Math.min(15, (nextCombo - 1) * 5) : 0;
      const earnedPts = basePts + comboBonus;
      const baseCoins = match.isBonus ? 4 : isEasy ? 2 : 3;
      const earnedCoins = Math.round(baseCoins * coinMultiplier);

      const updatedWords = puzzle.words.map((w) =>
        w.id === match.id ? { ...w, found: true } : w
      );
      const allFound = updatedWords.every((w) => w.found);

      setPuzzle((prev) => ({
        ...prev,
        words: prev.words.map((w) => (w.id === match.id ? { ...w, found: true } : w)),
      }));
      setHintCoord(null);
      setLastFoundWordId(match.id);
      setScore((s) => s + earnedPts + (allFound ? (isEasy ? 40 : 75) : 0));
      setCoins((c) => c + earnedCoins + (allFound ? Math.round((isEasy ? 8 : 12) * coinMultiplier) : 0));
      setRoundPoints((p) => p + earnedPts + (allFound ? (isEasy ? 40 : 75) : 0));
      setRoundCoins((c) => c + earnedCoins + (allFound ? Math.round((isEasy ? 8 : 12) * coinMultiplier) : 0));

      if (match.isBonus) {
        playSound('coin');
        showBubble(pickRandom(BONUS_BUBBLES), 'feliz', 2200);
        triggerFloatingReward(`⭐ +${earnedPts} • +${earnedCoins}🪙`);
      } else {
        playSound('slice');
        showBubble(pickRandom(HAPPY_BUBBLES), 'feliz', 1600);
        triggerFloatingReward(
          comboBonus > 0
            ? `COMBO x${nextCombo}! +${earnedPts}`
            : `+${earnedPts} • +${earnedCoins}🪙`
        );
      }

      if (allFound) {
        playSound('win');
        if (!isEasy) {
          setTimeLeft((t) => t + 35);
        }
        setRoundComplete(true);
        onEducationalRoundComplete?.();
        showBubble(`Incrível, ${playerName}!`, 'feliz', 4000);
      }
    },
    [
      coinMultiplier,
      combo,
      isEasy,
      onEducationalRoundComplete,
      playSound,
      playerName,
      puzzle.grid,
      puzzle.words,
      roundComplete,
      showBubble,
      triggerFloatingReward,
    ]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (roundComplete) return;
    const cell = getCellFromPoint(e.clientX, e.clientY);
    if (!cell) return;

    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Alguns navegadores antigos podem falhar silenciosamente
    }

    isPointerDownRef.current = true;
    draggedEnoughRef.current = false;
    setDragStart(cell);
    setDragEnd(cell);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPointerDownRef.current || !dragStart || roundComplete) return;
    const cell = getCellFromPoint(e.clientX, e.clientY);
    if (!cell) return;
    if (cell.row !== dragStart.row || cell.col !== dragStart.col) {
      draggedEnoughRef.current = true;
    }
    setDragEnd(cell);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPointerDownRef.current || roundComplete) return;
    isPointerDownRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignora
    }

    const endCell = getCellFromPoint(e.clientX, e.clientY) ?? dragEnd ?? dragStart;

    if (dragStart && endCell) {
      if (draggedEnoughRef.current) {
        // Modo arrastar (swipe)
        const line = getLineCoords(dragStart, endCell, puzzle.size);
        setDragStart(null);
        setDragEnd(null);
        setTapAnchor(null);
        validateSelection(line);
        return;
      }

      // Modo toque-toque (tap-tap) — ótimo para crianças de 6 anos!
      setDragStart(null);
      setDragEnd(null);
      if (!tapAnchor) {
        playSound('button');
        setTapAnchor(dragStart);
      } else if (tapAnchor.row === dragStart.row && tapAnchor.col === dragStart.col) {
        setTapAnchor(null);
      } else {
        const line = getLineCoords(tapAnchor, dragStart, puzzle.size);
        setTapAnchor(null);
        validateSelection(line);
      }
    } else {
      setDragStart(null);
      setDragEnd(null);
    }
  };

  const handlePointerCancel = () => {
    isPointerDownRef.current = false;
    setDragStart(null);
    setDragEnd(null);
  };

  const handleUseHint = () => {
    if (roundComplete || hintsLeft <= 0) return;
    const remaining = puzzle.words.filter((w) => !w.found);
    if (remaining.length === 0) return;

    // Prioriza a palavra bônus se ainda não foi achada, senão uma aleatória
    const target = remaining.find((w) => w.isBonus) ?? pickRandom(remaining);
    const start = target.cells[0];
    const next = target.cells[1] ?? null;

    setHintsLeft((h) => Math.max(0, h - 1));
    setHintCoord({ start, next });
    setTapAnchor(start);
    playSound('unlock');
    showBubble(pickRandom(HINT_BUBBLES), 'feliz', 2600);

    if (hintTimerRef.current) window.clearTimeout(hintTimerRef.current);
    hintTimerRef.current = window.setTimeout(() => {
      setHintCoord(null);
    }, 5500);
  };

  const handleChangeCategory = (nextCategory: WordCategoryId) => {
    playSound('button');
    setCategory(nextCategory);
    createNewRound(round, nextCategory, false);
    const meta = CATEGORIES.find((c) => c.id === nextCategory);
    showBubble(`Tema ${meta?.label ?? ''}! ${meta?.emoji ?? ''}`, 'feliz', 1600);
  };

  const handleShuffleBoard = () => {
    playSound('button');
    createNewRound(round, category, false);
    showBubble('Embaralhado! 🔀', 'feliz', 1400);
  };

  const handleNextRound = () => {
    playSound('button');
    // Mantém o mesmo tema ou sorteia? Mantém o escolhido (se for Mistão, já sorteia de todas!)
    createNewRound(round + 1, category, false);
    showBubble(`Rodada ${round + 1}! Bora!`, 'feliz', 1800);
  };

  const handleFinishNow = () => {
    playSound('button');
    finishSession(score, coins, `Você completou ${foundCount} palavra(s) nesta rodada!`);
  };

  // Helpers para desenhar as cápsulas SVG em porcentagem
  const cellCenterPct = (coord: GridCoord) => ({
    x: ((coord.col + 0.5) / puzzle.size) * 100,
    y: ((coord.row + 0.5) / puzzle.size) * 100,
  });

  const strokeWidthPct = (100 / puzzle.size) * 0.72;

  const isCoordInSet = (line: GridCoord[] | null, r: number, c: number) =>
    line ? line.some((pt) => pt.row === r && pt.col === c) : false;

  const fontSizeClass =
    puzzle.size <= 8
      ? 'text-lg sm:text-2xl md:text-[1.65rem]'
      : 'text-sm sm:text-lg md:text-xl';

  return (
    <div
      className="relative flex h-full w-full flex-col overflow-hidden text-slate-900 select-none"
      style={{ background: theme.bgGradient }}
    >
      {/* Pontinhos decorativos do tema */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `radial-gradient(${theme.dotColor} 2.5px, transparent 2.5px)`,
          backgroundSize: '26px 26px',
        }}
      />

      {/* Área principal respeitando os botões flutuantes do App (topo) e safe-area */}
      <div className="relative z-10 mx-auto flex h-full w-full max-w-6xl flex-col gap-2 overflow-y-auto px-2.5 pb-[max(0.6rem,env(safe-area-inset-bottom))] pt-[calc(max(0.45rem,env(safe-area-inset-top))+50px)] sm:gap-2.5 sm:px-4">
        {/* HUD Superior: Rosto Detetive + Pontos/Moedas/Tempo */}
        <div className="flex shrink-0 items-center justify-between gap-2">
          {/* Avatar Detetive Reativo */}
          <div className="relative flex min-w-0 items-center gap-2 rounded-full border-[3px] border-white bg-white/95 py-1 pl-1 pr-3 shadow-[0_5px_0_rgba(15,23,42,0.16)]">
            <div className={`relative shrink-0 transition-transform duration-200 ${avatarBounce ? 'scale-110 -rotate-6' : ''}`}>
              <CharacterAvatar
                characterId={character}
                expression={expression}
                size={46}
                alt={charName}
                priority
              />
              <span
                aria-hidden="true"
                className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-amber-300 text-[11px] shadow"
              >
                🔍
              </span>
            </div>
            <div className="min-w-0 leading-tight">
              <div className="font-display truncate text-xs font-extrabold text-slate-800 sm:text-sm">
                {bubble ?? `Rodada ${round}`}
              </div>
              <div className="truncate text-[10px] font-bold text-slate-500 sm:text-[11px]">
                {charName} • {foundCount}/{totalWords}
              </div>
            </div>
          </div>

          {/* Placar Compacto */}
          <div className="flex shrink-0 items-center gap-1.5">
            <div className="flex items-center gap-1 rounded-full border-[3px] border-white bg-indigo-600/95 px-2.5 py-1 text-white shadow-[0_4px_0_rgba(15,23,42,0.2)]">
              <Trophy className="h-3.5 w-3.5 text-yellow-300" />
              <span className="font-display text-sm font-extrabold sm:text-base">{score}</span>
            </div>

            <div className="flex items-center gap-1 rounded-full border-[3px] border-white bg-amber-400 px-2.5 py-1 text-amber-950 shadow-[0_4px_0_rgba(15,23,42,0.18)]">
              <Coins className="h-3.5 w-3.5" />
              <span className="font-display text-sm font-extrabold sm:text-base">+{coins}</span>
            </div>

            <div
              className={`flex items-center gap-1 rounded-full border-[3px] border-white px-2.5 py-1 shadow-[0_4px_0_rgba(15,23,42,0.18)] ${
                !isEasy && timeLeft <= 15
                  ? 'animate-pulse bg-red-500 text-white'
                  : 'bg-white/95 text-slate-800'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span className="font-display text-sm font-extrabold tabular-nums sm:text-base">
                {formatTime(isEasy ? elapsed : timeLeft)}
              </span>
            </div>
          </div>
        </div>

        {/* Seletor Rápido de Categorias + Embaralhar */}
        <div className="flex shrink-0 items-center gap-1.5 overflow-x-auto pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleChangeCategory(cat.id)}
                className={`flex shrink-0 items-center gap-1 rounded-full border-2 px-2.5 py-1 font-display text-xs font-extrabold transition-all active:scale-95 sm:text-sm ${
                  active
                    ? 'border-white bg-white text-slate-900 shadow-[0_3px_0_rgba(15,23,42,0.2)]'
                    : 'border-white/50 bg-slate-900/25 text-white hover:bg-slate-900/35'
                }`}
              >
                <span>{cat.emoji}</span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Conteúdo Principal: Tabuleiro + Painel de Palavras */}
        <div className="flex min-h-0 flex-1 flex-col items-center justify-start gap-2.5 lg:flex-row lg:items-center lg:justify-center lg:gap-5">
          {/* Tabuleiro */}
          <div className="relative flex w-full max-w-[440px] flex-col items-center gap-2 lg:max-w-[520px]">
            {/* Recompensa Flutuante */}
            {floatingReward ? (
              <div
                key={floatingReward.key}
                className="pointer-events-none absolute -top-2 left-1/2 z-30 -translate-x-1/2 animate-pop-in rounded-full border-[3px] border-white bg-gradient-to-r from-amber-300 via-yellow-300 to-emerald-300 px-3.5 py-1 font-display text-xs font-extrabold text-slate-900 shadow-lg sm:text-sm"
              >
                {floatingReward.text}
              </div>
            ) : null}

            {/* Moldura Sticker do Tabuleiro */}
            <div
              className="relative aspect-square w-full overflow-hidden rounded-[1.8rem] p-2 shadow-[0_10px_0_rgba(15,23,42,0.22),0_18px_36px_rgba(15,23,42,0.26)] sm:p-2.5"
              style={{
                backgroundColor: theme.boardBg,
                border: `4px solid ${theme.boardBorder}`,
              }}
            >
              {/* Grade Interativa */}
              <div
                ref={gridRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerCancel}
                onLostPointerCapture={handlePointerCancel}
                className="relative grid h-full w-full touch-none select-none"
                style={{
                  gridTemplateColumns: `repeat(${puzzle.size}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${puzzle.size}, minmax(0, 1fr))`,
                }}
              >
                {/* Camada SVG de marca-texto (palavras achadas, arraste atual e erro) */}
                <svg
                  className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                >
                  {/* Palavras já encontradas */}
                  {puzzle.words
                    .filter((w) => w.found && w.cells.length >= 2)
                    .map((word: PlacedWord) => {
                      const p1 = cellCenterPct(word.cells[0]);
                      const p2 = cellCenterPct(word.cells[word.cells.length - 1]);
                      return (
                        <line
                          key={`mark-${word.id}`}
                          x1={p1.x}
                          y1={p1.y}
                          x2={p2.x}
                          y2={p2.y}
                          stroke={word.color}
                          strokeOpacity={word.id === lastFoundWordId ? 0.62 : 0.44}
                          strokeWidth={strokeWidthPct}
                          strokeLinecap="round"
                        />
                      );
                    })}

                  {/* Traço ativo enquanto arrasta */}
                  {activeLine.length >= 2 ? (() => {
                    const p1 = cellCenterPct(activeLine[0]);
                    const p2 = cellCenterPct(activeLine[activeLine.length - 1]);
                    return (
                      <line
                        x1={p1.x}
                        y1={p1.y}
                        x2={p2.x}
                        y2={p2.y}
                        stroke={theme.accentColor}
                        strokeOpacity={0.48}
                        strokeWidth={strokeWidthPct}
                        strokeLinecap="round"
                      />
                    );
                  })() : null}

                  {/* Traço de erro */}
                  {wrongLine && wrongLine.length >= 2 ? (() => {
                    const p1 = cellCenterPct(wrongLine[0]);
                    const p2 = cellCenterPct(wrongLine[wrongLine.length - 1]);
                    return (
                      <line
                        x1={p1.x}
                        y1={p1.y}
                        x2={p2.x}
                        y2={p2.y}
                        stroke="#ef4444"
                        strokeOpacity={0.55}
                        strokeWidth={strokeWidthPct}
                        strokeLinecap="round"
                      />
                    );
                  })() : null}
                </svg>

                {/* Células das Letras */}
                {puzzle.grid.map((rowArr, r) =>
                  rowArr.map((letter, c) => {
                    const isSelected = isCoordInSet(activeLine, r, c);
                    const isTapStart = tapAnchor?.row === r && tapAnchor?.col === c;
                    const isWrong = isCoordInSet(wrongLine, r, c);
                    const isHintStart =
                      hintCoord?.start.row === r && hintCoord?.start.col === c;
                    const isHintNext =
                      hintCoord?.next?.row === r && hintCoord?.next?.col === c;

                    return (
                      <div
                        key={`${r}-${c}`}
                        className="relative flex items-center justify-center p-[2px]"
                      >
                        <div
                          className={`relative z-20 flex h-full w-full items-center justify-center rounded-xl font-display font-extrabold leading-none transition-transform duration-100 ${fontSizeClass} ${
                            isSelected || isTapStart
                              ? 'scale-105'
                              : isWrong
                                ? 'animate-wiggle'
                                : ''
                          }`}
                          style={{
                            backgroundColor: isSelected
                              ? 'rgba(255,255,255,0.4)'
                              : isHintStart || isHintNext
                                ? theme.cellHighlightBg
                                : theme.cellBg,
                            color: isHintStart || isHintNext
                              ? theme.cellHighlightText
                              : isWrong
                                ? '#b91c1c'
                                : theme.cellText,
                            boxShadow: isTapStart
                              ? `0 0 0 3px ${theme.accentColor}`
                              : isHintStart
                                ? '0 0 0 3px #f59e0b'
                                : 'inset 0 -2px 0 rgba(15,23,42,0.06)',
                          }}
                        >
                          {letter}

                          {/* Mini rosto do personagem apontando a DICA! */}
                          {isHintStart ? (
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute -right-1.5 -top-2.5 z-30 animate-bounce-soft"
                            >
                              <CharacterAvatar
                                characterId={character}
                                expression="feliz"
                                size={26}
                                alt="Dica"
                              />
                            </div>
                          ) : null}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Prévia rápida da palavra sendo arrastada / selecionada */}
            <div className="flex h-7 items-center justify-center">
              {activeLine.length > 0 ? (
                <div className="animate-pop-in rounded-full border-2 border-white bg-white/95 px-3.5 py-0.5 font-display text-sm font-extrabold tracking-widest text-slate-800 shadow">
                  {getTextFromCoords(puzzle.grid, activeLine)}
                </div>
              ) : tapAnchor ? (
                <div className="rounded-full bg-slate-900/35 px-3 py-0.5 text-xs font-bold text-white backdrop-blur-xs">
                  Agora toque na última letra!
                </div>
              ) : (
                <div className="rounded-full bg-slate-900/25 px-3 py-0.5 text-xs font-bold text-white backdrop-blur-xs">
                  Arraste ou toque no início e fim 👆
                </div>
              )}
            </div>
          </div>

          {/* Painel Lateral / Inferior: Progresso com Rosto + Lista de Palavras + Ações */}
          <div className="flex w-full max-w-[440px] flex-col gap-2.5 rounded-[1.8rem] border-4 border-white bg-white/92 p-3 shadow-[0_8px_0_rgba(15,23,42,0.16)] backdrop-blur-md lg:w-[330px] lg:max-w-none lg:p-4">
            {/* Barra de Progresso com o Rosto caminhando até o Troféu! */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <span>{puzzle.categoryEmoji}</span>
                  <span>Tema: {puzzle.categoryLabel}</span>
                </span>
                <span className="font-display font-extrabold text-slate-800">
                  {foundCount}/{totalWords}
                </span>
              </div>
              <div className="relative flex h-6 items-center">
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200 shadow-inner">
                  <div
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{
                      width: `${Math.max(8, progressPct)}%`,
                      background: theme.progressFill,
                    }}
                  />
                </div>
                {/* Rosto caminhando pela trilha */}
                <div
                  className="pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 transition-all duration-500 ease-out"
                  style={{ left: `${Math.min(90, Math.max(8, progressPct))}%` }}
                >
                  <CharacterAvatar
                    characterId={character}
                    expression={expression}
                    size={30}
                    alt={charName}
                  />
                </div>
                <span className="pointer-events-none absolute -right-1 top-1/2 -translate-y-1/2 text-lg drop-shadow">
                  🏆
                </span>
              </div>
            </div>

            {/* Lista de Palavras */}
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {puzzle.words.map((word) => {
                const isFound = word.found;
                return (
                  <div
                    key={word.id}
                    className={`relative flex items-center gap-1.5 rounded-2xl border-2 px-2.5 py-1.5 font-display text-xs font-extrabold transition-all duration-300 sm:text-sm ${
                      isFound
                        ? 'scale-[0.97] border-white text-white shadow-sm'
                        : word.isBonus
                          ? 'border-amber-400 bg-amber-50 text-amber-900 shadow-sm'
                          : 'border-slate-200 bg-white text-slate-800 shadow-sm'
                    }`}
                    style={
                      isFound
                        ? { backgroundColor: word.color }
                        : undefined
                    }
                  >
                    <span className="text-sm leading-none sm:text-base">{word.entry.emoji}</span>
                    <span className={isFound ? 'line-through opacity-95' : ''}>
                      {word.entry.display}
                    </span>
                    {word.isBonus && !isFound ? (
                      <span className="rounded-full bg-amber-400 px-1.5 py-0.2 text-[9px] font-extrabold text-amber-950">
                        ⭐
                      </span>
                    ) : null}
                    {isFound ? (
                      <CharacterAvatar
                        characterId={character}
                        expression="feliz"
                        size={18}
                        alt="Achou"
                        className="ml-0.5"
                      />
                    ) : null}
                  </div>
                );
              })}
            </div>

            {/* Botões de Apoio */}
            <div className="grid grid-cols-3 gap-2 pt-0.5">
              <button
                type="button"
                onClick={handleUseHint}
                disabled={hintsLeft <= 0 || roundComplete}
                className={`sticker-btn flex min-h-[44px] items-center justify-center gap-1 rounded-2xl px-2 font-display text-xs font-extrabold sm:text-sm ${
                  hintsLeft > 0
                    ? 'bg-gradient-to-b from-amber-300 to-yellow-400 text-amber-950'
                    : 'cursor-not-allowed bg-slate-200 text-slate-400 opacity-75'
                }`}
              >
                <Lightbulb className="h-4 w-4 shrink-0" />
                <span>Dica ({hintsLeft})</span>
              </button>

              <button
                type="button"
                onClick={handleShuffleBoard}
                className="sticker-btn flex min-h-[44px] items-center justify-center gap-1 rounded-2xl bg-gradient-to-b from-sky-400 to-blue-500 px-2 font-display text-xs font-extrabold text-white sm:text-sm"
              >
                <Shuffle className="h-4 w-4 shrink-0" />
                <span>Trocar</span>
              </button>

              <button
                type="button"
                onClick={handleFinishNow}
                className="sticker-btn flex min-h-[44px] items-center justify-center gap-1 rounded-2xl bg-gradient-to-b from-rose-400 to-pink-500 px-2 font-display text-xs font-extrabold text-white sm:text-sm"
              >
                <Flag className="h-4 w-4 shrink-0" />
                <span>Salvar</span>
              </button>
            </div>

            {bestScore > 0 ? (
              <div className="text-center text-[11px] font-bold text-slate-500">
                Seu recorde neste jogo: <span className="text-indigo-600">{bestScore} pts</span>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Overlay Alegre de Rodada Concluída */}
      {roundComplete ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          {/* Confetes */}
          <div className="pointer-events-none fixed inset-0 overflow-hidden">
            {confettiPieces.map((piece) => (
              <div
                key={piece.id}
                className="animate-confetti absolute -top-6 rounded-sm"
                style={{
                  left: piece.left,
                  width: piece.size,
                  height: piece.size * 0.7,
                  backgroundColor: piece.color,
                  animationDelay: piece.delay,
                  animationDuration: piece.duration,
                }}
              />
            ))}
          </div>

          <div className="sticker animate-pop-in relative z-10 w-full max-w-sm rounded-[2.2rem] bg-gradient-to-b from-white via-amber-50 to-sky-50 p-5 text-center">
            <div className="mx-auto mb-2 inline-flex items-center gap-1.5 rounded-full border-2 border-white bg-gradient-to-r from-amber-300 to-yellow-400 px-3.5 py-1 font-display text-xs font-extrabold text-amber-950 shadow">
              <Sparkles className="h-4 w-4" />
              RODADA {round} COMPLETA!
            </div>

            <h2 className="font-display text-3xl font-extrabold text-indigo-700">
              Mandou muito bem!
            </h2>
            <p className="mt-0.5 text-sm font-semibold text-slate-500">
              {!isEasy ? '+35 segundos bônus! ⏱️' : 'Pronto para novas palavras?'}
            </p>

            <div className="my-3 flex items-center justify-center gap-3">
              <div className="animate-float-slow">
                <CharacterAvatar
                  characterId={character}
                  expression="feliz"
                  size={92}
                  showBody
                  alt={charName}
                />
              </div>
              {player !== character ? (
                <div className="animate-float-alt">
                  <CharacterAvatar
                    characterId={player}
                    expression="feliz"
                    size={64}
                    alt={playerName}
                  />
                </div>
              ) : null}
            </div>

            <div className="mb-4 grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl border-2 border-white bg-indigo-500 px-3 py-2 text-white shadow">
                <div className="text-[10px] font-bold uppercase opacity-90">Rodada</div>
                <div className="font-display text-2xl font-extrabold">+{roundPoints}</div>
              </div>
              <div className="rounded-2xl border-2 border-white bg-amber-400 px-3 py-2 text-amber-950 shadow">
                <div className="text-[10px] font-bold uppercase opacity-80">Moedas</div>
                <div className="font-display text-2xl font-extrabold">+{roundCoins} 🪙</div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleNextRound}
                className="sticker-btn flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-emerald-400 to-green-500 px-5 font-display text-lg font-extrabold text-white"
              >
                <RefreshCw className="h-5 w-5 stroke-[3]" />
                Próximo Caça-Palavras!
              </button>
              <button
                type="button"
                onClick={handleFinishNow}
                className="sticker-btn flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl bg-white px-5 font-display text-base font-extrabold text-slate-700"
              >
                <Flag className="h-4 w-4" />
                Encerrar e Salvar Recorde
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
