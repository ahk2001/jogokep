import { useMemo } from 'react';
import { Coins, Home, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import type { CharacterId, ChildId, Expression } from '../types/arcade';
import { CharacterAvatar } from './CharacterAvatar';
import { getCharacterName } from '../utils/assets';

interface GameOverModalProps {
  open: boolean;
  player: ChildId;
  playerName: string;
  character: CharacterId;
  gameTitle: string;
  score: number;
  coins: number;
  bestScore: number;
  isNewRecord: boolean;
  reason?: string;
  canPlayAgain?: boolean;
  playAgainHint?: string;
  onPlayAgain: () => void;
  onBackToHub: () => void;
}

const CONFETTI_COLORS = ['#f43f5e', '#facc15', '#38bdf8', '#4ade80', '#c084fc', '#fb923c'];

export function GameOverModal({
  open,
  player,
  playerName,
  character,
  gameTitle,
  score,
  coins,
  bestScore,
  isNewRecord,
  reason,
  canPlayAgain = true,
  playAgainHint,
  onPlayAgain,
  onBackToHub,
}: GameOverModalProps) {
  const confetti = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: `${(i * 3.7 + ((i * 19) % 13)) % 98}%`,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        delay: `${(i % 7) * 0.14}s`,
        duration: `${2.3 + (i % 5) * 0.35}s`,
        size: 8 + (i % 4) * 3,
      })),
    []
  );

  if (!open) return null;

  const isGoodScore = isNewRecord || score >= Math.max(10, Math.floor(bestScore * 0.6));
  const expression: Expression = isGoodScore ? 'feliz' : 'derrota';

  return (
    <div className="safe-x safe-bottom safe-top scroll-touch fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 backdrop-blur-sm sm:p-4">
      {isNewRecord ? (
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          {confetti.map((piece) => (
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
      ) : null}

      <div className="sticker animate-pop-in scroll-touch relative z-10 my-auto max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-[2.2rem] bg-gradient-to-b from-white via-sky-50 to-amber-50 p-5 text-center sm:p-6">
        {isNewRecord ? (
          <div className="mx-auto mb-2 inline-flex items-center gap-1.5 rounded-full border-[3px] border-white bg-gradient-to-r from-amber-400 via-yellow-300 to-orange-400 px-4 py-1 font-display text-sm font-extrabold text-amber-950 shadow-md animate-bounce-soft">
            <Sparkles className="h-4 w-4" />
            NOVO RECORDE!
            <Sparkles className="h-4 w-4" />
          </div>
        ) : (
          <div className="mx-auto mb-2 inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3.5 py-1 text-xs font-bold text-indigo-700">
            {gameTitle}
          </div>
        )}

        <h2 className="font-display text-3xl font-extrabold leading-tight text-indigo-700 sm:text-4xl">
          Mandou bem, {playerName}!
        </h2>

        {reason ? (
          <p className="mt-1 text-sm font-semibold text-slate-500">{reason}</p>
        ) : (
          <p className="mt-1 text-sm font-semibold text-slate-500">
            {isNewRecord
              ? 'Você superou seu melhor resultado! 🌟'
              : 'Cada partida te deixa ainda melhor! 🚀'}
          </p>
        )}

        {/* Avatar reagindo */}
        <div className="my-4 flex items-center justify-center gap-3">
          <div className={isNewRecord ? 'animate-float-slow' : 'animate-wiggle'}>
            <CharacterAvatar
              characterId={player}
              expression={expression}
              size={104}
              showBody
              alt={playerName}
            />
          </div>
          {character !== player ? (
            <div className="animate-float-alt">
              <CharacterAvatar
                characterId={character}
                expression={expression}
                size={76}
                alt={getCharacterName(character, player)}
              />
            </div>
          ) : null}
        </div>

        {/* Cards de Pontuação e Moedas */}
        <div className="mb-5 grid grid-cols-2 gap-3">
          <div className="rounded-3xl border-[3px] border-white bg-gradient-to-b from-sky-400 to-indigo-500 p-3 text-white shadow-[0_5px_0_rgba(67,56,202,0.45)]">
            <div className="flex items-center justify-center gap-1 text-xs font-bold uppercase tracking-wide text-white/90">
              <Trophy className="h-4 w-4" /> Pontos
            </div>
            <div className="font-display mt-0.5 text-3xl font-extrabold text-outline">{score}</div>
            <div className="text-[11px] font-semibold text-white/85">
              Recorde: {Math.max(bestScore, score)}
            </div>
          </div>

          <div className="rounded-3xl border-[3px] border-white bg-gradient-to-b from-yellow-300 to-amber-400 p-3 text-amber-950 shadow-[0_5px_0_rgba(180,83,9,0.38)]">
            <div className="flex items-center justify-center gap-1 text-xs font-bold uppercase tracking-wide text-amber-900">
              <Coins className="h-4 w-4" /> Moedas
            </div>
            <div className="font-display mt-0.5 text-3xl font-extrabold">+{coins}</div>
            <div className="text-[11px] font-bold text-amber-900/80">Salvas na carteira!</div>
          </div>
        </div>

        {/* Botões Grandes */}
        {!canPlayAgain && playAgainHint ? (
          <div className="mb-3 rounded-2xl border-2 border-amber-300 bg-amber-100 px-3 py-2 text-xs font-bold text-amber-950">
            {playAgainHint}
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={onPlayAgain}
            className={`sticker-btn flex min-h-[52px] items-center justify-center gap-2 rounded-2xl px-5 py-3.5 font-display text-lg font-extrabold text-white ${
              canPlayAgain
                ? 'bg-gradient-to-b from-emerald-400 to-green-500'
                : 'bg-gradient-to-b from-amber-400 to-orange-500'
            }`}
          >
            <RotateCcw className="h-5 w-5 stroke-[3]" />
            {canPlayAgain ? 'Jogar de Novo' : 'Ver Limite'}
          </button>
          <button
            type="button"
            onClick={onBackToHub}
            className="sticker-btn flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-fuchsia-400 to-pink-500 px-5 py-3.5 font-display text-lg font-extrabold text-white"
          >
            <Home className="h-5 w-5 stroke-[3]" />
            Trocar de Jogo
          </button>
        </div>
      </div>
    </div>
  );
}
