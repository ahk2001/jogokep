import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Coins,
  Flame,
  Lock,
  Play,
  ShoppingBag,
  Star,
  Trophy,
  Unlock,
} from 'lucide-react';
import type { CharacterId, ChildId, Difficulty, GameId } from '../types/arcade';
import { isEducationalGame, type DailyLimitSummary } from '../utils/dailyLimit';
import {
  CHARACTERS,
  CHARACTER_LIST,
  getCharacterName,
  getFamilyCharactersForPlayer,
  isFamilyCharacter,
  preloadCharacterImages,
} from '../utils/assets';
import { getCharacterCost } from '../state/useArcadeStore';
import { CharacterAvatar } from './CharacterAvatar';
import { InstallAppBanner } from './InstallAppBanner';

export type HubStep = 1 | 2 | 3 | 4;

interface HubProps {
  step: HubStep;
  player: ChildId;
  character: CharacterId;
  difficulty: Difficulty;
  coins: number;
  unlockedCharacters: CharacterId[];
  byChild: Record<ChildId, Record<GameId, number>>;
  dailySummary: DailyLimitSummary;
  onStepChange: (step: HubStep) => void;
  onSelectPlayer: (player: ChildId) => void;
  onSelectCharacter: (character: CharacterId) => void;
  onChangeDifficulty: (difficulty: Difficulty) => void;
  onBuyCharacter: (character: CharacterId) => boolean;
  onStartGame: (gameId: GameId) => void;
  onOpenDailyLimit: (mode: 'blocked' | 'adult') => void;
  onOpenShop: () => void;
  onOpenHighScores: () => void;
  onButtonClick: () => void;
}

const STEPS: Array<{ id: HubStep; label: string }> = [
  { id: 1, label: 'Quem?' },
  { id: 2, label: 'Boneco' },
  { id: 3, label: 'Modo' },
  { id: 4, label: 'Jogo' },
];

const KIDS: Array<{
  id: ChildId;
  cardBg: string;
  shadow: string;
}> = [
  {
    id: 'kennedy',
    cardBg: 'from-sky-400 via-blue-500 to-emerald-400',
    shadow: 'shadow-[0_10px_0_rgba(29,78,216,0.35),0_18px_32px_rgba(15,23,42,0.2)]',
  },
  {
    id: 'eloa',
    cardBg: 'from-pink-400 via-fuchsia-400 to-cyan-400',
    shadow: 'shadow-[0_10px_0_rgba(190,24,93,0.32),0_18px_32px_rgba(15,23,42,0.2)]',
  },
  {
    id: 'pietro',
    cardBg: 'from-red-500 via-orange-400 to-blue-500',
    shadow: 'shadow-[0_10px_0_rgba(185,28,28,0.32),0_18px_32px_rgba(15,23,42,0.2)]',
  },
];

const WIZARD_GAMES: Array<{
  id: GameId;
  title: string;
  tagline: string;
  emoji: string;
  gradient: string;
}> = [
  {
    id: 'voo-maluco',
    title: 'Voo Maluco',
    tagline: 'Voe e desvie',
    emoji: '🪶',
    gradient: 'from-sky-400 via-cyan-400 to-emerald-400',
  },
  {
    id: 'corrida-turbo',
    title: 'Corrida Turbo 3D',
    tagline: 'Corra nas 3 faixas',
    emoji: '🏎️',
    gradient: 'from-orange-400 via-amber-400 to-rose-500',
  },
  {
    id: 'corre-corre',
    title: 'Corre-Corre',
    tagline: 'Pule e pegue anéis',
    emoji: '⚡',
    gradient: 'from-blue-500 via-indigo-500 to-violet-500',
  },
  {
    id: 'corta-tudo',
    title: 'Corta-Tudo',
    tagline: 'Fatie tudo!',
    emoji: '🍉',
    gradient: 'from-pink-500 via-fuchsia-500 to-purple-500',
  },
  {
    id: 'caca-palavras',
    title: 'Caça-Palavras',
    tagline: 'Ache as palavras secretas',
    emoji: '🔎',
    gradient: 'from-emerald-400 via-teal-400 to-cyan-500',
  },
  {
    id: 'desafio-matematico',
    title: 'Conta Maluca',
    tagline: 'Resolva contas e combos!',
    emoji: '🧮',
    gradient: 'from-violet-500 via-purple-500 to-fuchsia-500',
  },
];

export function Hub({
  step,
  player,
  character,
  difficulty,
  coins,
  unlockedCharacters,
  byChild,
  dailySummary,
  onStepChange,
  onSelectPlayer,
  onSelectCharacter,
  onChangeDifficulty,
  onBuyCharacter,
  onStartGame,
  onOpenDailyLimit,
  onOpenShop,
  onOpenHighScores,
  onButtonClick,
}: HubProps) {
  const [confirmBuyId, setConfirmBuyId] = useState<CharacterId | null>(null);
  const [shopTip, setShopTip] = useState<string | null>(null);
  const advanceTimerRef = useRef<number | null>(null);

  const clearAdvanceTimer = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearAdvanceTimer();
  }, []);

  useEffect(() => {
    setConfirmBuyId(null);
    setShopTip(null);
    clearAdvanceTimer();
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [step]);

  useEffect(() => {
    if (step === 2) {
      preloadCharacterImages(getFamilyCharactersForPlayer(player).map((c) => c.id));
    }
  }, [step, player]);

  const scheduleStep = (next: HubStep, delay = 180) => {
    clearAdvanceTimer();
    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null;
      onStepChange(next);
    }, delay);
  };

  const showTempTip = (msg: string) => {
    setShopTip(msg);
    window.setTimeout(() => {
      setShopTip((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  const playerMeta = CHARACTERS[player];
  const charDisplayName = getCharacterName(character, player);
  const familyCharacters = getFamilyCharactersForPlayer(player);
  const familySectionLabel =
    player === 'pietro'
      ? '❤️ Família do Pietro'
      : player === 'eloa'
        ? '❤️ Família da Eloa'
        : '❤️ Família do Kennedy';
  const familyBadgeGradient =
    player === 'eloa'
      ? 'from-pink-500 via-fuchsia-400 to-cyan-400'
      : player === 'kennedy'
        ? 'from-sky-500 via-blue-500 to-emerald-400'
        : 'from-red-500 via-orange-400 to-blue-500';
  const specialCharacters = CHARACTER_LIST.filter(
    (c) => !c.isChild && !isFamilyCharacter(c.id)
  );
  const confirmChar = confirmBuyId ? CHARACTERS[confirmBuyId] : null;
  const confirmCharName = confirmBuyId ? getCharacterName(confirmBuyId, player) : '';
  const confirmCost = confirmBuyId ? getCharacterCost(confirmBuyId) : 0;

  const handlePickKid = (kidId: ChildId) => {
    onButtonClick();
    onSelectPlayer(kidId);
    scheduleStep(2, 180);
  };

  const handlePickCharacter = (charId: CharacterId) => {
    onButtonClick();
    if (unlockedCharacters.includes(charId)) {
      setConfirmBuyId(null);
      onSelectCharacter(charId);
      scheduleStep(3, 180);
      return;
    }

    const cost = getCharacterCost(charId);
    const displayName = getCharacterName(charId, player);
    if (coins < cost) {
      setConfirmBuyId(null);
      showTempTip(`Faltam ${cost - coins} moedas para ${displayName}! 🪙`);
      return;
    }

    setConfirmBuyId(charId);
  };

  const handleConfirmPurchase = () => {
    if (!confirmBuyId) return;
    const ok = onBuyCharacter(confirmBuyId);
    if (ok) {
      setConfirmBuyId(null);
      scheduleStep(3, 220);
    }
  };

  const handlePickMode = (mode: Difficulty) => {
    onButtonClick();
    onChangeDifficulty(mode);
    scheduleStep(4, 180);
  };

  return (
    <main className="safe-x safe-bottom mx-auto flex w-full max-w-4xl flex-1 flex-col gap-4 pt-3 sm:gap-5 sm:px-4 sm:pt-4">
      {/* Indicador de progresso simples (1 Quem? -> 2 Boneco -> 3 Modo -> 4 Jogo) */}
      <nav
        aria-label="Passos"
        className="mx-auto flex w-full max-w-xl items-center justify-between gap-1.5 rounded-full border-[3px] border-white bg-white/80 p-1.5 shadow-[0_5px_0_rgba(15,23,42,0.12)] backdrop-blur-md"
      >
        {STEPS.map((s) => {
          const isActive = step === s.id;
          const isDone = step > s.id;

          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                if (s.id === step) return;
                onButtonClick();
                onStepChange(s.id);
              }}
              aria-current={isActive ? 'step' : undefined}
              className={`flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full px-2 py-1 font-display text-xs font-extrabold transition-all sm:text-sm ${
                isActive
                  ? 'bg-gradient-to-b from-indigo-500 to-fuchsia-500 text-white shadow-[0_3px_0_rgba(67,56,202,0.45)]'
                  : isDone
                    ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                    : 'bg-transparent text-slate-400 hover:bg-slate-100 hover:text-slate-600'
              }`}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                  isActive
                    ? 'bg-white text-indigo-700'
                    : isDone
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-200 text-slate-500'
                }`}
              >
                {isDone ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : s.id}
              </span>
              <span className="truncate">{s.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Conteúdo de cada passo — UMA escolha por vez */}
      <div
        className={`flex flex-1 flex-col items-center py-1 sm:py-2 ${
          step === 2 || step === 4 ? 'justify-start' : 'justify-center'
        }`}
      >
        {/* PASSO 1: Quem vai jogar? */}
        {step === 1 ? (
          <section key="step-1" className="animate-pop-in flex w-full flex-col items-center gap-5 sm:gap-7">
            <h1 className="font-display text-center text-4xl font-extrabold leading-tight text-white text-outline sm:text-5xl">
              Quem vai jogar?
            </h1>

            <div className="grid w-full max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
              {KIDS.map((kid) => {
                const meta = CHARACTERS[kid.id];
                const isSelected = player === kid.id;

                return (
                  <button
                    key={kid.id}
                    type="button"
                    onClick={() => handlePickKid(kid.id)}
                    className={`group flex min-h-[120px] flex-row items-center justify-start gap-4 rounded-[2.2rem] border-4 border-white bg-gradient-to-br ${kid.cardBg} px-5 py-4 text-white transition-all duration-150 hover:-translate-y-1.5 hover:scale-[1.02] active:translate-y-1 active:scale-95 sm:min-h-[240px] sm:flex-col sm:justify-center sm:gap-4 sm:p-6 ${kid.shadow} ${
                      isSelected ? 'ring-4 ring-yellow-300' : ''
                    }`}
                  >
                    <div className="shrink-0 transition-transform duration-200 group-hover:scale-105">
                      <CharacterAvatar
                        characterId={kid.id}
                        expression="feliz"
                        size={92}
                        alt={meta?.name ?? kid.id}
                        priority
                      />
                    </div>
                    <span className="font-display text-3xl font-extrabold tracking-tight text-outline sm:text-4xl">
                      {meta?.name ?? kid.id}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="w-full pt-2">
              <InstallAppBanner />
            </div>
          </section>
        ) : null}

        {/* PASSO 2: Escolha seu boneco! */}
        {step === 2 ? (
          <section key="step-2" className="animate-pop-in flex w-full flex-col items-center gap-4 sm:gap-5">
            <div className="text-center">
              <h1 className="font-display text-3xl font-extrabold leading-tight text-white text-outline sm:text-5xl">
                Escolha seu boneco!
              </h1>
              <p className="mt-1 text-sm font-bold text-white/95 sm:text-base">
                Com quem {playerMeta?.name ?? player} vai jogar?
              </p>
            </div>

            {shopTip ? (
              <div className="animate-pop-in rounded-2xl border-[3px] border-white bg-amber-300 px-4 py-2 text-center font-display text-sm font-extrabold text-amber-950 shadow-md sm:text-base">
                {shopTip}
              </div>
            ) : null}

            {/* Confirmação simples inline ao tocar em um boneco bloqueado */}
            {confirmBuyId && confirmChar ? (
              <div className="sticker-sm animate-pop-in flex w-full max-w-md flex-col items-center gap-3 rounded-3xl bg-gradient-to-b from-amber-50 to-white p-4 text-center sm:flex-row sm:text-left">
                <CharacterAvatar
                  characterId={confirmBuyId}
                  expression="feliz"
                  size={64}
                  alt={confirmCharName}
                />
                <div className="min-w-0 flex-1">
                  <div className="font-display text-lg font-extrabold text-slate-800">
                    Desbloquear {confirmCharName}?
                  </div>
                  <div className="text-xs font-bold text-amber-700">
                    Custa 🪙 {confirmCost} moedas
                  </div>
                </div>
                <div className="flex w-full gap-2 sm:w-auto">
                  <button
                    type="button"
                    onClick={handleConfirmPurchase}
                    className="sticker-btn flex min-h-[48px] flex-1 items-center justify-center gap-1 rounded-2xl bg-gradient-to-b from-emerald-400 to-green-500 px-4 font-display text-sm font-extrabold text-white"
                  >
                    <Unlock className="h-4 w-4" /> Comprar!
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onButtonClick();
                      setConfirmBuyId(null);
                    }}
                    className="flex min-h-[48px] items-center justify-center rounded-2xl border-2 border-slate-200 bg-slate-100 px-3 font-display text-sm font-bold text-slate-600"
                  >
                    Não
                  </button>
                </div>
              </div>
            ) : null}

            {familyCharacters.length > 0 ? (
              <div className="flex w-full flex-col gap-2.5">
                <div className="flex items-center justify-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border-2 border-white bg-gradient-to-r ${familyBadgeGradient} px-3.5 py-1 font-display text-xs font-extrabold uppercase tracking-wide text-white shadow sm:text-sm`}
                  >
                    {familySectionLabel}
                  </span>
                </div>

                <div
                  className={`grid w-full grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3.5 ${
                    familyCharacters.length > 6 ? 'md:grid-cols-4' : 'md:grid-cols-7'
                  }`}
                >
                  {/* Meu rosto */}
                  <button
                    type="button"
                    onClick={() => handlePickCharacter(player)}
                    className={`relative flex min-h-[126px] flex-col items-center justify-center gap-1.5 rounded-3xl border-4 p-2.5 text-center transition-all duration-150 hover:-translate-y-1 active:scale-95 sm:min-h-[142px] sm:p-3 ${
                      character === player
                        ? 'border-white bg-gradient-to-b from-yellow-200 via-amber-100 to-white shadow-[0_7px_0_rgba(245,158,11,0.55)] ring-4 ring-amber-400'
                        : 'border-white bg-white/95 shadow-[0_6px_0_rgba(15,23,42,0.14)]'
                    }`}
                  >
                    {character === player ? (
                      <span className="absolute -top-2.5 right-1.5 rounded-full border-2 border-white bg-emerald-500 px-1.5 py-0.5 text-[10px] font-extrabold text-white shadow">
                        ✓
                      </span>
                    ) : null}
                    <CharacterAvatar
                      characterId={player}
                      expression="feliz"
                      size={64}
                      alt={playerMeta?.name ?? player}
                    />
                    <span className="font-display text-sm font-extrabold leading-tight text-slate-800 sm:text-base">
                      Meu rosto
                    </span>
                  </button>

                  {familyCharacters.map((meta) => {
                    const unlocked = unlockedCharacters.includes(meta.id);
                    const isSelected = character === meta.id;
                    const cost = getCharacterCost(meta.id);
                    const displayName = getCharacterName(meta.id, player);

                    return (
                      <button
                        key={meta.id}
                        type="button"
                        onClick={() => handlePickCharacter(meta.id)}
                        className={`relative flex min-h-[126px] flex-col items-center justify-center gap-1.5 rounded-3xl border-4 p-2.5 text-center transition-all duration-150 hover:-translate-y-1 active:scale-95 sm:min-h-[142px] sm:p-3 ${
                          isSelected
                            ? 'border-white bg-gradient-to-b from-yellow-200 via-amber-100 to-white shadow-[0_7px_0_rgba(245,158,11,0.55)] ring-4 ring-amber-400'
                            : unlocked
                              ? 'border-white bg-white/95 shadow-[0_6px_0_rgba(15,23,42,0.14)]'
                              : 'border-white/80 bg-rose-50/95 shadow-[0_5px_0_rgba(15,23,42,0.12)]'
                        }`}
                      >
                        {isSelected ? (
                          <span className="absolute -top-2.5 right-1.5 rounded-full border-2 border-white bg-emerald-500 px-1.5 py-0.5 text-[10px] font-extrabold text-white shadow">
                            ✓
                          </span>
                        ) : null}

                        <div className={`relative ${!unlocked ? 'opacity-75 grayscale-[35%]' : ''}`}>
                          <CharacterAvatar
                            characterId={meta.id}
                            expression="feliz"
                            size={64}
                            alt={displayName}
                          />
                          {!unlocked ? (
                            <div className="absolute inset-0 flex items-center justify-center rounded-full bg-slate-900/35">
                              <Lock className="h-6 w-6 text-white drop-shadow" />
                            </div>
                          ) : null}
                        </div>

                        <span className="font-display w-full truncate text-sm font-extrabold leading-tight text-slate-800 sm:text-base">
                          {displayName}
                        </span>

                        {!unlocked ? (
                          <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-extrabold text-amber-950">
                            🪙 {cost}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-1 flex items-center justify-center gap-2">
                  <span className="rounded-full bg-white/25 px-3 py-0.5 font-display text-xs font-extrabold uppercase tracking-wide text-white backdrop-blur-xs">
                    ✨ Bonecos Especiais
                  </span>
                </div>
              </div>
            ) : null}

            <div
              className={`grid w-full grid-cols-3 gap-2.5 sm:gap-4 ${
                familyCharacters.length > 0
                  ? 'sm:grid-cols-4 md:grid-cols-4'
                  : 'sm:grid-cols-3 md:grid-cols-5'
              }`}
            >
              {/* Meu rosto (quando não há seção da família do Pietro) */}
              {familyCharacters.length === 0 ? (
                <button
                  type="button"
                  onClick={() => handlePickCharacter(player)}
                  className={`relative flex min-h-[126px] flex-col items-center justify-center gap-1.5 rounded-3xl border-4 p-2.5 text-center transition-all duration-150 hover:-translate-y-1 active:scale-95 sm:min-h-[146px] sm:p-3 ${
                    character === player
                      ? 'border-white bg-gradient-to-b from-yellow-200 via-amber-100 to-white shadow-[0_7px_0_rgba(245,158,11,0.55)] ring-4 ring-amber-400'
                      : 'border-white bg-white/95 shadow-[0_6px_0_rgba(15,23,42,0.14)]'
                  }`}
                >
                  {character === player ? (
                    <span className="absolute -top-2.5 right-1.5 rounded-full border-2 border-white bg-emerald-500 px-1.5 py-0.5 text-[10px] font-extrabold text-white shadow">
                      ✓
                    </span>
                  ) : null}
                  <CharacterAvatar
                    characterId={player}
                    expression="feliz"
                    size={66}
                    alt={playerMeta?.name ?? player}
                  />
                  <span className="font-display text-sm font-extrabold leading-tight text-slate-800 sm:text-base">
                    Meu rosto
                  </span>
                </button>
              ) : null}

              {/* Os bonecos especiais (e Tia Duda para Kennedy e Eloa) */}
              {specialCharacters.map((meta) => {
                const unlocked = unlockedCharacters.includes(meta.id);
                const isSelected = character === meta.id;
                const cost = getCharacterCost(meta.id);
                const displayName = getCharacterName(meta.id, player);

                return (
                  <button
                    key={meta.id}
                    type="button"
                    onClick={() => handlePickCharacter(meta.id)}
                    className={`relative flex min-h-[126px] flex-col items-center justify-center gap-1.5 rounded-3xl border-4 p-2.5 text-center transition-all duration-150 hover:-translate-y-1 active:scale-95 sm:min-h-[146px] sm:p-3 ${
                      isSelected
                        ? 'border-white bg-gradient-to-b from-yellow-200 via-amber-100 to-white shadow-[0_7px_0_rgba(245,158,11,0.55)] ring-4 ring-amber-400'
                        : unlocked
                          ? 'border-white bg-white/95 shadow-[0_6px_0_rgba(15,23,42,0.14)]'
                          : 'border-white/80 bg-slate-100/90 shadow-[0_5px_0_rgba(15,23,42,0.12)]'
                    }`}
                  >
                    {isSelected ? (
                      <span className="absolute -top-2.5 right-1.5 rounded-full border-2 border-white bg-emerald-500 px-1.5 py-0.5 text-[10px] font-extrabold text-white shadow">
                        ✓
                      </span>
                    ) : null}

                    <div className={`relative ${!unlocked ? 'opacity-70 grayscale-[45%]' : ''}`}>
                      <CharacterAvatar
                        characterId={meta.id}
                        expression="feliz"
                        size={66}
                        alt={displayName}
                      />
                      {!unlocked ? (
                        <div className="absolute inset-0 flex items-center justify-center rounded-full bg-slate-900/40">
                          <Lock className="h-6 w-6 text-white drop-shadow" />
                        </div>
                      ) : null}
                    </div>

                    <span className="font-display w-full truncate text-sm font-extrabold leading-tight text-slate-800 sm:text-base">
                      {displayName}
                    </span>

                    {!unlocked ? (
                      <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-extrabold text-amber-950">
                        🪙 {cost}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>

            <div className="mt-1 flex w-full max-w-md items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  onButtonClick();
                  onStepChange(1);
                }}
                className="sticker-btn flex min-h-[54px] items-center justify-center gap-2 rounded-2xl bg-white px-5 font-display text-lg font-extrabold text-slate-700"
              >
                <ArrowLeft className="h-5 w-5 stroke-[3]" />
                Voltar
              </button>
              <button
                type="button"
                onClick={() => {
                  onButtonClick();
                  onStepChange(3);
                }}
                className="sticker-btn flex min-h-[54px] flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-emerald-400 to-green-500 px-6 font-display text-xl font-extrabold text-white"
              >
                Próximo
                <ArrowRight className="h-6 w-6 stroke-[3]" />
              </button>
            </div>
          </section>
        ) : null}

        {/* PASSO 3: Qual modo? */}
        {step === 3 ? (
          <section key="step-3" className="animate-pop-in flex w-full flex-col items-center gap-5 sm:gap-7">
            <h1 className="font-display text-center text-4xl font-extrabold leading-tight text-white text-outline sm:text-5xl">
              Qual modo?
            </h1>

            <div className="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
              <button
                type="button"
                onClick={() => handlePickMode('easy')}
                className={`sticker-card flex min-h-[170px] flex-col items-center justify-center gap-3 rounded-[2.4rem] bg-gradient-to-br from-emerald-400 via-green-400 to-teal-500 p-6 text-center text-white sm:min-h-[240px] sm:p-8 ${
                  difficulty === 'easy' ? 'ring-4 ring-yellow-300' : ''
                }`}
              >
                <div className="flex h-20 w-20 items-center justify-center rounded-3xl border-4 border-white bg-white/25 shadow-lg sm:h-24 sm:w-24">
                  <Star className="h-12 w-12 fill-yellow-300 text-yellow-100 sm:h-14 sm:w-14" />
                </div>
                <span className="font-display text-4xl font-extrabold text-outline sm:text-5xl">
                  Fácil
                </span>
                <span className="rounded-full bg-white/25 px-4 py-1 text-sm font-bold backdrop-blur-xs sm:text-base">
                  Mais calmo e divertido
                </span>
              </button>

              <button
                type="button"
                onClick={() => handlePickMode('challenge')}
                className={`sticker-card flex min-h-[170px] flex-col items-center justify-center gap-3 rounded-[2.4rem] bg-gradient-to-br from-orange-400 via-red-500 to-rose-500 p-6 text-center text-white sm:min-h-[240px] sm:p-8 ${
                  difficulty === 'challenge' ? 'ring-4 ring-yellow-300' : ''
                }`}
              >
                <div className="flex h-20 w-20 items-center justify-center rounded-3xl border-4 border-white bg-white/25 shadow-lg sm:h-24 sm:w-24">
                  <Flame className="h-12 w-12 fill-yellow-200 text-yellow-100 sm:h-14 sm:w-14" />
                </div>
                <span className="font-display text-4xl font-extrabold text-outline sm:text-5xl">
                  Desafio
                </span>
                <span className="rounded-full bg-white/25 px-4 py-1 text-sm font-bold backdrop-blur-xs sm:text-base">
                  Mais rápido • 1.5x moedas
                </span>
              </button>
            </div>
          </section>
        ) : null}

        {/* PASSO 4: Escolha o jogo! */}
        {step === 4 ? (
          <section key="step-4" className="animate-pop-in flex w-full flex-col items-center gap-4 sm:gap-5">
            {/* Resumo compacto clicável (Avatar + Nome + Modo) */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onButtonClick();
                  onStepChange(1);
                }}
                className="flex min-h-[48px] items-center gap-2 rounded-full border-[3px] border-white bg-white/90 pl-1.5 pr-3.5 shadow-[0_4px_0_rgba(15,23,42,0.12)] transition-transform active:scale-95"
              >
                <CharacterAvatar
                  characterId={character}
                  expression="feliz"
                  size={36}
                  alt={charDisplayName}
                />
                <span className="font-display text-sm font-extrabold text-slate-800 sm:text-base">
                  {playerMeta?.name ?? player}
                </span>
                <span className="text-xs font-bold text-slate-400">✎</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onButtonClick();
                  onStepChange(3);
                }}
                className={`flex min-h-[48px] items-center gap-1.5 rounded-full border-[3px] border-white px-4 font-display text-sm font-extrabold text-white shadow-[0_4px_0_rgba(15,23,42,0.16)] transition-transform active:scale-95 sm:text-base ${
                  difficulty === 'easy'
                    ? 'bg-gradient-to-b from-emerald-400 to-green-500'
                    : 'bg-gradient-to-b from-orange-400 to-red-500'
                }`}
              >
                {difficulty === 'easy' ? (
                  <>
                    <Star className="h-4 w-4 fill-yellow-300 text-yellow-100" />
                    Fácil
                  </>
                ) : (
                  <>
                    <Flame className="h-4 w-4 fill-yellow-200 text-yellow-100" />
                    Desafio
                  </>
                )}
              </button>
            </div>

            <h1 className="font-display text-center text-4xl font-extrabold leading-tight text-white text-outline sm:text-5xl">
              Escolha o jogo!
            </h1>

            {/* Banner compacto do limite diário */}
            <div className="w-full max-w-2xl">
              {dailySummary.phase === 'base' ? (
                <div className="flex items-center justify-center gap-2 rounded-full border-[3px] border-white bg-white/90 px-4 py-1.5 text-center font-display text-xs font-extrabold text-indigo-800 shadow-[0_4px_0_rgba(15,23,42,0.12)] sm:text-sm">
                  <span>🎮</span>
                  <span>
                    Restam <span className="text-emerald-600">{dailySummary.remainingArcade}</span> de{' '}
                    {dailySummary.maxForPhase} partidas de ação hoje
                  </span>
                </div>
              ) : dailySummary.phase === 'edu_required' ? (
                <button
                  type="button"
                  onClick={() => {
                    onButtonClick();
                    onOpenDailyLimit('blocked');
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-full border-[3px] border-white bg-gradient-to-r from-amber-300 via-yellow-300 to-orange-300 px-4 py-2 text-center font-display text-xs font-extrabold text-amber-950 shadow-[0_4px_0_rgba(180,83,9,0.3)] active:scale-95 sm:text-sm"
                >
                  <span>📚</span>
                  <span>
                    Faça {dailySummary.eduRemaining} rodada(s) de Caça-Palavras ou Conta Maluca para liberar +15! ({dailySummary.eduCompleted}/{dailySummary.eduRequired})
                  </span>
                </button>
              ) : dailySummary.phase === 'bonus' ? (
                <div className="flex items-center justify-center gap-2 rounded-full border-[3px] border-white bg-gradient-to-r from-emerald-300 to-cyan-300 px-4 py-1.5 text-center font-display text-xs font-extrabold text-slate-900 shadow-[0_4px_0_rgba(15,23,42,0.12)] sm:text-sm">
                  <span>🎁</span>
                  <span>
                    Bônus liberado! Restam {dailySummary.remainingArcade} de {dailySummary.maxForPhase} partidas extras hoje
                  </span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onButtonClick();
                    onOpenDailyLimit('blocked');
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-full border-[3px] border-white bg-slate-800/85 px-4 py-2 text-center font-display text-xs font-extrabold text-white shadow-[0_4px_0_rgba(15,23,42,0.22)] active:scale-95 sm:text-sm"
                >
                  <span>🌙</span>
                  <span>
                    Partidas de ação encerradas por hoje! Caça-Palavras e Conta Maluca seguem livres.
                  </span>
                </button>
              )}
            </div>

            <div className="grid w-full grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-5">
              {WIZARD_GAMES.map((game, idx) => {
                const best = byChild[player]?.[game.id] ?? 0;
                const isEdu = isEducationalGame(game.id);
                const isLocked = !isEdu && !dailySummary.canPlayArcade;
                const isLastOdd =
                  WIZARD_GAMES.length % 2 === 1 && idx === WIZARD_GAMES.length - 1;

                return (
                  <button
                    key={game.id}
                    type="button"
                    onClick={() => {
                      onButtonClick();
                      if (isLocked) {
                        onOpenDailyLimit('blocked');
                      } else {
                        onStartGame(game.id);
                      }
                    }}
                    className={`sticker-card game-card-shine group relative flex min-h-[124px] items-center gap-4 overflow-hidden rounded-[2rem] bg-gradient-to-br ${game.gradient} p-4 text-left text-white sm:min-h-[158px] sm:p-5 ${
                      isLastOdd ? 'sm:col-span-2 sm:mx-auto sm:w-full sm:max-w-xl' : ''
                    } ${isLocked ? 'opacity-80 grayscale-[45%]' : ''}`}
                  >
                    <div className="arcade-dots pointer-events-none absolute inset-0 opacity-35" />

                    <div className="relative z-10 flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl border-4 border-white bg-white/25 text-5xl shadow-lg transition-transform duration-200 group-hover:rotate-6 group-hover:scale-105 sm:h-24 sm:w-24 sm:text-6xl">
                      {game.emoji}
                      {isLocked ? (
                        <div className="absolute inset-0 flex items-center justify-center rounded-[1.25rem] bg-slate-900/45">
                          <Lock className="h-9 w-9 text-white drop-shadow" />
                        </div>
                      ) : null}
                    </div>

                    <div className="relative z-10 min-w-0 flex-1">
                      <h2 className="font-display text-2xl font-extrabold leading-tight text-outline sm:text-3xl">
                        {game.title}
                      </h2>
                      <p className="mt-0.5 text-sm font-bold text-white/95 sm:text-base">
                        {isLocked
                          ? dailySummary.phase === 'edu_required'
                            ? `Faça ${dailySummary.eduRemaining} educativa(s) p/ liberar`
                            : 'Volta amanhã!'
                          : game.tagline}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        {isEdu ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-white/30 px-2.5 py-0.5 text-[11px] font-extrabold text-white backdrop-blur-xs">
                            ✨ SEMPRE LIVRE
                          </span>
                        ) : null}
                        {best > 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-black/20 px-2.5 py-0.5 text-xs font-bold backdrop-blur-xs">
                            🏅 {best}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div
                      className={`relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-[3px] border-white bg-white shadow-[0_4px_0_rgba(15,23,42,0.18)] transition-transform group-hover:scale-110 sm:h-14 sm:w-14 ${
                        isLocked ? 'text-slate-500' : 'text-emerald-500'
                      }`}
                    >
                      {isLocked ? (
                        <Lock className="h-6 w-6 stroke-[2.6]" />
                      ) : (
                        <Play className="h-6 w-6 fill-emerald-500 sm:h-7 sm:w-7" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Ações secundárias discretas */}
            <div className="mt-1 flex w-full max-w-lg flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onButtonClick();
                  onOpenShop();
                }}
                className="sticker-btn flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-fuchsia-400 to-pink-500 px-4 font-display text-base font-extrabold text-white"
              >
                <ShoppingBag className="h-5 w-5" />
                <span>Loja</span>
                <span className="inline-flex items-center gap-0.5 rounded-full bg-white/25 px-2 py-0.5 text-xs font-extrabold">
                  <Coins className="h-3.5 w-3.5" />
                  {coins}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onButtonClick();
                  onOpenHighScores();
                }}
                className="sticker-btn flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-amber-300 to-orange-400 px-4 font-display text-base font-extrabold text-slate-900"
              >
                <Trophy className="h-5 w-5" />
                <span>Recordes</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onButtonClick();
                  onOpenDailyLimit('adult');
                }}
                title="Controle dos adultos (PIN)"
                className="sticker-btn flex min-h-[50px] items-center justify-center gap-1.5 rounded-2xl bg-white/90 px-3.5 font-display text-sm font-extrabold text-slate-600"
              >
                <Lock className="h-4 w-4" />
                <span>Adultos</span>
              </button>
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
