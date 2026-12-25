import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Clock,
  Coins,
  Flag,
  Flame,
  Lightbulb,
  RefreshCw,
  Shuffle,
  Sparkles,
  Trophy,
} from 'lucide-react';
import type { Expression, GameProps } from '../types/arcade';
import { CHARACTERS, getCharacterName, preloadCharacterImages } from '../utils/assets';
import { CharacterAvatar } from '../components/CharacterAvatar';
import { THEME_STYLES } from './desafioMatematico/themes';
import {
  generateRoundQuestions,
  MATH_CATEGORIES,
} from './desafioMatematico/generator';
import type { MathCategoryId, MathQuestion } from './desafioMatematico/types';

const HAPPY_BUBBLES = [
  'Acertou! 🎉',
  'Isso aí! ⭐',
  'Gênio! 🧠',
  'Mandou bem!',
  'Show! ✨',
  'Craque! 🚀',
];

const BONUS_BUBBLES = [
  'BÔNUS! 🌟',
  'OURO! 🪙',
  'INCRÍVEL! 👑',
];

const WRONG_BUBBLES = [
  'Quase! 😅',
  'Tenta de novo!',
  'Opa! Olha bem!',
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

export default function DesafioMatematico({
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
  const themeId = CHARACTERS[character]?.themeId ?? 'default';
  const theme = THEME_STYLES[themeId] ?? THEME_STYLES.default;
  const charName = getCharacterName(character, player);

  const recentSignaturesRef = useRef<Set<string>>(new Set());
  const bubbleTimerRef = useRef<number | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const gameEndedRef = useRef<boolean>(false);

  const [category, setCategory] = useState<MathCategoryId>('misto');
  const [round, setRound] = useState<number>(1);
  const [questions, setQuestions] = useState<MathQuestion[]>(() => {
    const initial = generateRoundQuestions({
      category: 'misto',
      difficulty,
      round: 1,
      themeId,
      recentSignatures: new Set(),
    });
    initial.forEach((q) => recentSignaturesRef.current.add(q.signature));
    return initial;
  });
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [coins, setCoins] = useState<number>(0);
  const [roundPoints, setRoundPoints] = useState<number>(0);
  const [roundCoins, setRoundCoins] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [hintsLeft, setHintsLeft] = useState<number>(isEasy ? 3 : 2);
  const [timeLeft, setTimeLeft] = useState<number>(75);
  const [elapsed, setElapsed] = useState<number>(0);
  const [roundComplete, setRoundComplete] = useState<boolean>(false);

  // Estado da pergunta atual
  const [wrongPicked, setWrongPicked] = useState<number[]>([]);
  const [eliminated, setEliminated] = useState<number[]>([]);
  const [hintActive, setHintActive] = useState<boolean>(false);
  const [answeredCorrect, setAnsweredCorrect] = useState<number | null>(null);
  const [shakingOption, setShakingOption] = useState<number | null>(null);

  // Avatar & feedback
  const [expression, setExpression] = useState<Expression>('feliz');
  const [avatarBounce, setAvatarBounce] = useState<boolean>(false);
  const [bubble, setBubble] = useState<string | null>(`Bora, ${playerName}!`);
  const [floatingReward, setFloatingReward] = useState<{ text: string; key: number } | null>(null);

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
      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
    };
  }, [player, character]);

  const showBubble = useCallback((text: string, expr: Expression = 'feliz', durationMs = 1700) => {
    if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
    setExpression(expr);
    setBubble(text);
    setAvatarBounce(true);
    window.setTimeout(() => setAvatarBounce(false), 360);
    bubbleTimerRef.current = window.setTimeout(() => {
      setBubble(null);
      setExpression('feliz');
    }, durationMs);
  }, []);

  const triggerFloatingReward = useCallback((text: string) => {
    setFloatingReward({ text, key: Date.now() + Math.random() });
  }, []);

  const rememberQuestions = useCallback((list: MathQuestion[]) => {
    const recent = recentSignaturesRef.current;
    if (recent.size > 40) {
      const keep = Array.from(recent).slice(-16);
      recent.clear();
      keep.forEach((s) => recent.add(s));
    }
    list.forEach((q) => recent.add(q.signature));
  }, []);

  const resetQuestionUi = useCallback(() => {
    setWrongPicked([]);
    setEliminated([]);
    setHintActive(false);
    setAnsweredCorrect(null);
    setShakingOption(null);
  }, []);

  const createNewRound = useCallback(
    (nextRound: number, targetCategory: MathCategoryId) => {
      if (advanceTimerRef.current) {
        window.clearTimeout(advanceTimerRef.current);
        advanceTimerRef.current = null;
      }
      const nextList = generateRoundQuestions({
        category: targetCategory,
        difficulty,
        round: nextRound,
        themeId,
        recentSignatures: recentSignaturesRef.current,
      });
      rememberQuestions(nextList);
      setQuestions(nextList);
      setRound(nextRound);
      setCurrentIdx(0);
      setRoundComplete(false);
      setRoundPoints(0);
      setRoundCoins(0);
      resetQuestionUi();
      setHintsLeft((prev) =>
        isEasy ? Math.min(5, Math.max(prev, 2) + (nextRound > 1 ? 1 : 0)) : 2
      );
    },
    [difficulty, isEasy, rememberQuestions, resetQuestionUi, themeId]
  );

  const finishSession = useCallback(
    (finalScore: number, finalCoins: number, reason: string) => {
      if (gameEndedRef.current) return;
      gameEndedRef.current = true;
      onGameOver({ score: finalScore, coins: finalCoins, reason });
    },
    [onGameOver]
  );

  // Cronômetro
  useEffect(() => {
    if (roundComplete || gameEndedRef.current) return;
    const id = window.setInterval(() => {
      if (isEasy) {
        setElapsed((prev) => prev + 1);
      } else {
        setTimeLeft((prev) => (prev <= 1 ? 0 : prev - 1));
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [isEasy, roundComplete]);

  // Fim do tempo no Desafio
  useEffect(() => {
    if (isEasy || roundComplete || gameEndedRef.current) return;
    if (timeLeft <= 12 && timeLeft > 0) {
      setExpression('susto');
    }
    if (timeLeft === 0) {
      setExpression('derrota');
      finishSession(score, coins, `Tempo esgotado na rodada ${round}!`);
    }
  }, [timeLeft, isEasy, roundComplete, finishSession, score, coins, round]);

  const currentQuestion = questions[currentIdx] ?? questions[0];
  const totalInRound = questions.length;
  const solvedCount = currentIdx + (answeredCorrect !== null ? 1 : 0);
  const progressPct = totalInRound > 0 ? Math.round((solvedCount / totalInRound) * 100) : 0;

  const handleSelectOption = useCallback(
    (value: number) => {
      if (
        !currentQuestion ||
        roundComplete ||
        answeredCorrect !== null ||
        wrongPicked.includes(value) ||
        eliminated.includes(value)
      ) {
        return;
      }

      if (value !== currentQuestion.answer) {
        playSound('scare');
        setStreak(0);
        setWrongPicked((prev) => [...prev, value]);
        setShakingOption(value);
        window.setTimeout(() => setShakingOption(null), 420);
        showBubble(pickRandom(WRONG_BUBBLES), 'susto', 1200);
        return;
      }

      // Acertou!
      const isFirstTry = wrongPicked.length === 0;
      const nextStreak = isFirstTry ? streak + 1 : 1;
      setStreak(nextStreak);
      setAnsweredCorrect(value);

      const basePts = isEasy
        ? currentQuestion.isBonus
          ? 25
          : 15
        : currentQuestion.isBonus
          ? 40
          : 25;
      const streakBonus =
        !isEasy && isFirstTry && nextStreak >= 2 ? Math.min(20, (nextStreak - 1) * 5) : 0;
      const penaltyDiv = isFirstTry ? 1 : 2;
      const earnedPts = Math.max(5, Math.round(basePts / penaltyDiv) + streakBonus);

      const baseCoins = currentQuestion.isBonus ? 4 : isEasy ? 2 : 3;
      const earnedCoins = Math.max(1, Math.round((baseCoins / (isFirstTry ? 1 : 2)) * coinMultiplier));

      const isLast = currentIdx + 1 >= totalInRound;
      const roundBonusPts = isLast ? (isEasy ? 35 : 65) : 0;
      const roundBonusCoins = isLast ? Math.round((isEasy ? 8 : 12) * coinMultiplier) : 0;

      setScore((s) => s + earnedPts + roundBonusPts);
      setCoins((c) => c + earnedCoins + roundBonusCoins);
      setRoundPoints((p) => p + earnedPts + roundBonusPts);
      setRoundCoins((c) => c + earnedCoins + roundBonusCoins);

      if (currentQuestion.isBonus) {
        playSound('coin');
        showBubble(pickRandom(BONUS_BUBBLES), 'feliz', 1700);
        triggerFloatingReward(`⭐ +${earnedPts} • +${earnedCoins}🪙`);
      } else {
        playSound('coin');
        showBubble(
          streakBonus > 0 ? `Sequência x${nextStreak}! 🔥` : pickRandom(HAPPY_BUBBLES),
          'feliz',
          1400
        );
        triggerFloatingReward(
          streakBonus > 0 ? `x${nextStreak} • +${earnedPts}` : `+${earnedPts} • +${earnedCoins}🪙`
        );
      }

      if (advanceTimerRef.current) window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = window.setTimeout(() => {
        if (isLast) {
          playSound('win');
          if (!isEasy) {
            setTimeLeft((t) => t + 25);
          }
          setRoundComplete(true);
          onEducationalRoundComplete?.();
          showBubble(`Show, ${playerName}!`, 'feliz', 3800);
        } else {
          setCurrentIdx((idx) => idx + 1);
          resetQuestionUi();
        }
      }, 820);
    },
    [
      answeredCorrect,
      coinMultiplier,
      currentIdx,
      currentQuestion,
      eliminated,
      isEasy,
      onEducationalRoundComplete,
      playSound,
      playerName,
      resetQuestionUi,
      roundComplete,
      showBubble,
      streak,
      totalInRound,
      triggerFloatingReward,
      wrongPicked,
    ]
  );

  // Atalho de teclado 1-4 no computador
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (roundComplete || !currentQuestion) return;
      const idx = ['1', '2', '3', '4'].indexOf(e.key);
      if (idx !== -1 && currentQuestion.options[idx] !== undefined) {
        handleSelectOption(currentQuestion.options[idx]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentQuestion, handleSelectOption, roundComplete]);

  const handleUseHint = () => {
    if (roundComplete || hintsLeft <= 0 || answeredCorrect !== null || !currentQuestion) return;

    const wrongAvailable = currentQuestion.options.filter(
      (opt) =>
        opt !== currentQuestion.answer &&
        !wrongPicked.includes(opt) &&
        !eliminated.includes(opt)
    );
    if (wrongAvailable.length === 0) return;

    const toEliminate = wrongAvailable.slice(0, Math.min(2, wrongAvailable.length));
    setEliminated((prev) => [...prev, ...toEliminate]);
    setHintsLeft((h) => Math.max(0, h - 1));
    setHintActive(true);
    playSound('unlock');
    showBubble('Tirei 2 erradas! 👆', 'feliz', 2200);
  };

  const handleChangeCategory = (nextCat: MathCategoryId) => {
    playSound('button');
    setCategory(nextCat);
    createNewRound(round, nextCat);
    const meta = MATH_CATEGORIES.find((c) => c.id === nextCat);
    showBubble(`Modo ${meta?.label ?? ''}! ${meta?.emoji ?? ''}`, 'feliz', 1500);
  };

  const handleShuffleRound = () => {
    playSound('button');
    createNewRound(round, category);
    showBubble('Contas novas! 🔀', 'feliz', 1400);
  };

  const handleNextRound = () => {
    playSound('button');
    createNewRound(round + 1, category);
    showBubble(`Rodada ${round + 1}! Bora!`, 'feliz', 1700);
  };

  const handleFinishNow = () => {
    playSound('button');
    finishSession(score, coins, `Você chegou na rodada ${round}!`);
  };

  const categoryMeta =
    MATH_CATEGORIES.find((c) => c.id === category) ?? MATH_CATEGORIES[0];

  const renderNumberToken = (token: string, isResult = false) => {
    const isUnknown = token === '?';
    if (isUnknown) {
      return (
        <span
          className="inline-flex min-w-[2.1em] items-center justify-center rounded-2xl border-4 border-dashed px-3 py-1 font-display animate-bounce-soft"
          style={{
            borderColor: theme.accentColor,
            backgroundColor: '#fef9c3',
            color: '#a16207',
          }}
        >
          ?
        </span>
      );
    }
    return (
      <span className={isResult ? 'text-indigo-700' : 'text-slate-900'}>
        {token}
      </span>
    );
  };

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

      <div className="relative z-10 mx-auto flex h-full w-full max-w-4xl flex-col gap-2.5 overflow-y-auto px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-[calc(max(0.45rem,env(safe-area-inset-top))+50px)] sm:gap-3 sm:px-5">
        {/* HUD Superior: Rosto Professor/Parceiro + Placar */}
        <div className="flex shrink-0 items-center justify-between gap-2">
          <div className="relative flex min-w-0 items-center gap-2 rounded-full border-[3px] border-white bg-white/95 py-1 pl-1 pr-3 shadow-[0_5px_0_rgba(15,23,42,0.16)]">
            <div
              className={`relative shrink-0 transition-transform duration-200 ${
                avatarBounce ? 'scale-110 -rotate-6' : ''
              }`}
            >
              <CharacterAvatar
                characterId={character}
                expression={expression}
                size={46}
                alt={charName}
                priority
              />
              <span
                aria-hidden="true"
                className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-indigo-400 text-[11px] shadow"
              >
                🎓
              </span>
            </div>
            <div className="min-w-0 leading-tight">
              <div className="font-display truncate text-xs font-extrabold text-slate-800 sm:text-sm">
                {bubble ?? `Rodada ${round}`}
              </div>
              <div className="flex items-center gap-1 truncate text-[10px] font-bold text-slate-500 sm:text-[11px]">
                <span>{charName}</span>
                {streak >= 2 ? (
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-orange-100 px-1.5 text-orange-600">
                    <Flame className="h-3 w-3 fill-orange-500" />
                    x{streak}
                  </span>
                ) : null}
              </div>
            </div>
          </div>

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
                !isEasy && timeLeft <= 12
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

        {/* Seletor Rápido de Categorias */}
        <div className="flex shrink-0 items-center gap-1.5 overflow-x-auto pb-0.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {MATH_CATEGORIES.map((cat) => {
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

        {/* Card Principal do Desafio */}
        <div className="flex flex-1 flex-col items-center justify-center">
          <div
            className="relative flex w-full max-w-xl flex-col gap-3 rounded-[2.2rem] p-4 shadow-[0_10px_0_rgba(15,23,42,0.22),0_18px_36px_rgba(15,23,42,0.26)] sm:gap-4 sm:p-6"
            style={{
              backgroundColor: theme.boardBg,
              border: `4px solid ${theme.boardBorder}`,
            }}
          >
            {/* Recompensa Flutuante */}
            {floatingReward ? (
              <div
                key={floatingReward.key}
                className="pointer-events-none absolute -top-3 left-1/2 z-30 -translate-x-1/2 animate-pop-in rounded-full border-[3px] border-white bg-gradient-to-r from-amber-300 via-yellow-300 to-emerald-300 px-3.5 py-1 font-display text-xs font-extrabold text-slate-900 shadow-lg sm:text-sm"
              >
                {floatingReward.text}
              </div>
            ) : null}

            {/* Barra de Progresso com o Rosto caminhando até o Troféu */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs font-bold text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <span>{categoryMeta.emoji}</span>
                  <span>
                    {categoryMeta.label} • Rodada {round}
                  </span>
                </span>
                <span className="font-display font-extrabold text-slate-800">
                  {Math.min(currentIdx + 1, totalInRound)}/{totalInRound}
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

            {/* Quadro da Conta */}
            {currentQuestion ? (
              <div
                key={currentQuestion.id}
                className={`animate-pop-in relative flex flex-col items-center justify-center gap-2 rounded-[1.8rem] border-4 px-3 py-5 text-center shadow-inner sm:gap-3 sm:px-5 sm:py-7 ${
                  currentQuestion.isBonus ? 'ring-4 ring-amber-300' : ''
                }`}
                style={{
                  background: currentQuestion.isBonus
                    ? 'linear-gradient(155deg, #fef9c3 0%, #fde68a 100%)'
                    : theme.displayBg,
                  borderColor: currentQuestion.isBonus ? '#f59e0b' : theme.displayBorder,
                }}
              >
                {currentQuestion.isBonus ? (
                  <div className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-0.5 font-display text-xs font-extrabold text-amber-950 shadow-sm">
                    <Sparkles className="h-3.5 w-3.5" />
                    CONTA BÔNUS ⭐
                  </div>
                ) : null}

                <div className="font-display flex flex-wrap items-center justify-center gap-2.5 text-4xl font-extrabold leading-none sm:gap-3.5 sm:text-6xl">
                  {renderNumberToken(currentQuestion.parts.left)}
                  <span style={{ color: theme.accentColor }}>
                    {currentQuestion.parts.op}
                  </span>
                  {renderNumberToken(currentQuestion.parts.right)}
                  <span className="text-slate-400">=</span>
                  {answeredCorrect !== null && currentQuestion.parts.result === '?' ? (
                    <span className="inline-flex min-w-[1.8em] items-center justify-center rounded-2xl bg-emerald-500 px-3 py-1 text-white shadow">
                      {answeredCorrect}
                    </span>
                  ) : (
                    renderNumberToken(currentQuestion.parts.result, true)
                  )}
                </div>

                {/* Apoio visual com emojis (principalmente no Fácil para 6 anos!) */}
                {currentQuestion.visualHint && currentQuestion.visualHint.mode !== 'none' ? (
                  <div className="mt-1 flex max-w-full flex-wrap items-center justify-center gap-2 rounded-2xl bg-white/75 px-3 py-2 text-lg leading-none shadow-sm sm:text-2xl">
                    {currentQuestion.visualHint.mode === 'add' ? (
                      <>
                        {currentQuestion.visualHint.groups.map((grp, gi) => (
                          <div key={gi} className="flex items-center gap-1.5">
                            {gi > 0 ? (
                              <span
                                className="font-display text-xl font-extrabold"
                                style={{ color: theme.accentColor }}
                              >
                                +
                              </span>
                            ) : null}
                            <div className="flex max-w-[130px] flex-wrap justify-center gap-0.5 sm:max-w-[180px]">
                              {Array.from({ length: grp.count }, (_, idx) => (
                                <span key={idx}>{grp.emoji}</span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </>
                    ) : currentQuestion.visualHint.mode === 'sub' ? (
                      <div className="flex max-w-[260px] flex-wrap justify-center gap-1">
                        {Array.from(
                          { length: currentQuestion.visualHint.groups[0].count },
                          (_, idx) => {
                            const total = currentQuestion.visualHint!.groups[0].count;
                            const crossed = currentQuestion.visualHint!.groups[0].crossedOut ?? 0;
                            const isRemoved = idx >= total - crossed;
                            return (
                              <span
                                key={idx}
                                className={`transition-opacity ${
                                  isRemoved ? 'relative scale-90 opacity-30 line-through grayscale' : ''
                                }`}
                              >
                                {currentQuestion.visualHint!.emoji}
                              </span>
                            );
                          }
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        {currentQuestion.visualHint.groups.map((grp, gi) => (
                          <div
                            key={gi}
                            className="flex flex-wrap justify-center gap-0.5 rounded-xl border-2 border-dashed border-slate-300 bg-white px-2 py-1"
                          >
                            {Array.from({ length: grp.count }, (_, idx) => (
                              <span key={idx} className="text-base sm:text-xl">
                                {grp.emoji}
                              </span>
                            ))}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : null}

                {/* Dica textual quando a criança pede ajuda */}
                {hintActive ? (
                  <div className="animate-pop-in inline-flex items-center gap-2 rounded-full border-2 border-amber-300 bg-amber-100 px-3 py-1 text-xs font-bold text-amber-950 sm:text-sm">
                    <CharacterAvatar
                      characterId={character}
                      expression="feliz"
                      size={22}
                      alt={charName}
                    />
                    <span>{currentQuestion.tip}</span>
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* Grade de 4 Alternativas Grandes */}
            {currentQuestion ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {currentQuestion.options.map((opt, idx) => {
                  const isCorrectShown = answeredCorrect === opt;
                  const isWrong = wrongPicked.includes(opt);
                  const isEliminated = eliminated.includes(opt);
                  const isShaking = shakingOption === opt;
                  const baseColor = theme.optionColors[idx % theme.optionColors.length];

                  return (
                    <button
                      key={`${currentQuestion.id}-opt-${idx}`}
                      type="button"
                      disabled={isEliminated || answeredCorrect !== null || isWrong}
                      onClick={() => handleSelectOption(opt)}
                      className={`relative flex min-h-[78px] items-center justify-center rounded-3xl border-4 border-white px-4 font-display text-3xl font-extrabold text-white transition-all duration-150 sm:min-h-[92px] sm:text-4xl ${
                        isCorrectShown
                          ? 'scale-[1.04] bg-gradient-to-b from-emerald-400 to-green-500 shadow-[0_6px_0_rgba(21,128,61,0.45)] ring-4 ring-yellow-300'
                          : isWrong || isEliminated
                            ? 'cursor-not-allowed bg-slate-200 text-slate-400 opacity-55 shadow-none'
                            : 'shadow-[0_7px_0_rgba(15,23,42,0.2)] hover:-translate-y-1 active:translate-y-1 active:scale-95'
                      } ${isShaking ? 'animate-wiggle' : ''}`}
                      style={
                        !isCorrectShown && !isWrong && !isEliminated
                          ? { backgroundColor: baseColor }
                          : undefined
                      }
                    >
                      <span
                        className={`text-outline ${isWrong || isEliminated ? 'line-through' : ''}`}
                      >
                        {opt}
                      </span>

                      {/* Número do atalho no PC */}
                      <span className="absolute left-2.5 top-2 hidden rounded-full bg-black/20 px-1.5 py-0.5 text-[10px] font-bold sm:inline">
                        {idx + 1}
                      </span>

                      {/* Carimbo do rosto escolhido quando acerta! */}
                      {isCorrectShown ? (
                        <div className="absolute -right-2 -top-2 animate-pop-in">
                          <CharacterAvatar
                            characterId={character}
                            expression="feliz"
                            size={36}
                            alt="Acertou!"
                          />
                        </div>
                      ) : null}

                      {/* Mini rostinho incentivando nas opções que sobraram após a dica */}
                      {hintActive &&
                      !isEliminated &&
                      !isWrong &&
                      answeredCorrect === null ? (
                        <div className="absolute -right-1.5 -top-2 animate-bounce-soft">
                          <CharacterAvatar
                            characterId={character}
                            expression="feliz"
                            size={24}
                            alt="Pista"
                          />
                        </div>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ) : null}

            {/* Botões de Apoio */}
            <div className="grid grid-cols-3 gap-2 pt-0.5">
              <button
                type="button"
                onClick={handleUseHint}
                disabled={hintsLeft <= 0 || roundComplete || answeredCorrect !== null}
                className={`sticker-btn flex min-h-[44px] items-center justify-center gap-1 rounded-2xl px-2 font-display text-xs font-extrabold sm:text-sm ${
                  hintsLeft > 0 && answeredCorrect === null
                    ? 'bg-gradient-to-b from-amber-300 to-yellow-400 text-amber-950'
                    : 'cursor-not-allowed bg-slate-200 text-slate-400 opacity-75'
                }`}
              >
                <Lightbulb className="h-4 w-4 shrink-0" />
                <span>Dica ({hintsLeft})</span>
              </button>

              <button
                type="button"
                onClick={handleShuffleRound}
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
              Craque da conta!
            </h2>
            <p className="mt-0.5 text-sm font-semibold text-slate-500">
              {!isEasy ? '+25 segundos bônus! ⏱️' : 'Pronto para mais contas novas?'}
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
                Próxima Rodada!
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
