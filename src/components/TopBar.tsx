import { useRef } from 'react';
import { ArrowLeft, Coins, Flame, Star, Volume2, VolumeX } from 'lucide-react';
import type { Difficulty } from '../types/arcade';

interface TopBarProps {
  coins: number;
  difficulty: Difficulty;
  soundEnabled: boolean;
  inGame: boolean;
  showBack?: boolean;
  currentGameTitle?: string;
  onChangeDifficulty: (difficulty: Difficulty) => void;
  onToggleSound: () => void;
  onBack: () => void;
  onSecretTap: () => void;
  onButtonClick: () => void;
}

export function TopBar({
  coins,
  difficulty,
  soundEnabled,
  inGame,
  showBack = false,
  currentGameTitle,
  onChangeDifficulty,
  onToggleSound,
  onBack,
  onSecretTap,
  onButtonClick,
}: TopBarProps) {
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);

  const handleLogoTap = () => {
    tapCountRef.current += 1;
    if (tapTimerRef.current !== null) {
      window.clearTimeout(tapTimerRef.current);
    }
    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      onSecretTap();
    } else {
      tapTimerRef.current = window.setTimeout(() => {
        tapCountRef.current = 0;
      }, 1500);
    }
  };

  const canGoBack = inGame || showBack;

  return (
    <header
      className={`sticky top-0 z-40 w-full shrink-0 ${
        inGame ? 'safe-top-compact safe-x-sm sm:px-3' : 'safe-top safe-x sm:px-4'
      }`}
    >
      <div
        className={`mx-auto flex max-w-5xl flex-nowrap items-center justify-between gap-2 border-white bg-white/88 backdrop-blur-md ${
          inGame
            ? 'rounded-2xl border-[3px] px-2 py-1.5 shadow-[0_4px_0_rgba(15,23,42,0.14),0_8px_16px_rgba(15,23,42,0.14)] sm:gap-3 sm:rounded-3xl sm:border-4 sm:px-4 sm:py-2'
            : 'rounded-3xl border-4 px-2.5 py-2 shadow-[0_6px_0_rgba(15,23,42,0.14),0_12px_24px_rgba(15,23,42,0.16)] sm:px-4'
        }`}
      >
        {/* Esquerda: Voltar + Logo compacta (5 toques liberam tudo para adultos) */}
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          {canGoBack ? (
            <button
              type="button"
              onClick={() => {
                onButtonClick();
                onBack();
              }}
              aria-label={inGame ? 'Voltar aos jogos' : 'Voltar'}
              className="sticker-btn flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1 rounded-2xl bg-gradient-to-b from-amber-300 to-orange-400 px-2.5 py-1.5 text-sm font-bold text-slate-900 sm:px-3.5"
            >
              <ArrowLeft className="h-5 w-5 shrink-0 stroke-[3]" />
              <span className="font-display hidden min-[400px]:inline">
                {inGame ? 'Jogos' : 'Voltar'}
              </span>
            </button>
          ) : null}

          <button
            type="button"
            onClick={handleLogoTap}
            title="Arcade da Família"
            className={`flex min-h-[44px] min-w-0 items-center gap-2 rounded-2xl px-0.5 text-left transition-transform active:scale-95 ${
              inGame ? 'hidden sm:flex' : 'flex'
            }`}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border-[3px] border-white bg-gradient-to-br from-fuchsia-500 via-pink-500 to-amber-400 text-xl shadow-md">
              🎮
            </div>
            <div className="font-display truncate text-base font-extrabold tracking-tight text-indigo-700 sm:text-xl">
              {inGame && currentGameTitle ? currentGameTitle : 'Arcade da Família'}
            </div>
          </button>
        </div>

        {/* Centro (SOMENTE durante a partida): badge compacto do modo */}
        {inGame ? (
          <button
            type="button"
            onClick={() => {
              onButtonClick();
              onChangeDifficulty(difficulty === 'easy' ? 'challenge' : 'easy');
            }}
            aria-label={`Trocar modo (atual: ${difficulty === 'easy' ? 'Fácil' : 'Desafio'})`}
            className={`flex min-h-[44px] shrink-0 items-center justify-center gap-1 rounded-2xl border-[3px] border-white px-3 py-1.5 text-xs font-bold text-white shadow-[0_3px_0_rgba(15,23,42,0.2)] transition-transform active:translate-y-0.5 sm:px-3.5 sm:text-sm ${
              difficulty === 'easy'
                ? 'bg-gradient-to-b from-emerald-400 to-green-500'
                : 'bg-gradient-to-b from-orange-400 to-red-500'
            }`}
          >
            {difficulty === 'easy' ? (
              <>
                <Star className="h-4 w-4 shrink-0 fill-yellow-300 text-yellow-200" />
                <span className="font-display whitespace-nowrap">Fácil</span>
              </>
            ) : (
              <>
                <Flame className="h-4 w-4 shrink-0 fill-yellow-200 text-yellow-100" />
                <span className="font-display whitespace-nowrap">Desafio</span>
              </>
            )}
          </button>
        ) : null}

        {/* Direita: Moedas + Som */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div
            className="flex min-h-[44px] items-center gap-1 rounded-2xl border-[3px] border-white bg-gradient-to-b from-yellow-300 to-amber-400 px-2.5 py-1 shadow-[0_4px_0_rgba(180,83,9,0.35)] sm:gap-1.5 sm:px-3.5"
            title="Suas moedas"
          >
            <Coins className="h-4 w-4 shrink-0 text-amber-800 sm:h-5 sm:w-5" />
            <span className="font-display text-base font-extrabold leading-none text-amber-950 sm:text-lg">
              {coins}
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Desligar som' : 'Ligar som'}
            title={soundEnabled ? 'Desligar som' : 'Ligar som'}
            className={`sticker-btn flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-2xl ${
              soundEnabled
                ? 'bg-gradient-to-b from-sky-400 to-blue-500 text-white'
                : 'bg-gradient-to-b from-slate-300 to-slate-400 text-slate-700'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="h-5 w-5 sm:h-6 sm:w-6" />
            ) : (
              <VolumeX className="h-5 w-5 sm:h-6 sm:w-6" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
