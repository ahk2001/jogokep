import { Flame, Star, Trophy, X } from 'lucide-react';
import type { GameId, HighScoreEntry } from '../types/arcade';
import { CHARACTERS, getCharacterName } from '../utils/assets';
import { GAMES_META } from '../state/useArcadeStore';
import { CharacterAvatar } from './CharacterAvatar';

interface HighScoresModalProps {
  open: boolean;
  byGame: Record<GameId, HighScoreEntry[]>;
  onClose: () => void;
  onButtonClick: () => void;
}

const MEDALS = ['🥇', '🥈', '🥉'];

export function HighScoresModal({ open, byGame, onClose, onButtonClick }: HighScoresModalProps) {
  if (!open) return null;

  return (
    <div
      className="safe-x safe-bottom safe-top fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-sm sm:p-4"
      onClick={onClose}
    >
      <div
        className="sticker animate-pop-in flex max-h-[88dvh] w-full max-w-4xl flex-col overflow-hidden rounded-[2rem] bg-gradient-to-b from-amber-50 via-white to-sky-50"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b-4 border-white bg-gradient-to-r from-amber-400 via-orange-400 to-rose-500 px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-[3px] border-white bg-white/25">
              <Trophy className="h-7 w-7" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-extrabold leading-none text-outline sm:text-3xl">
                Ranking da Família
              </h2>
              <p className="text-xs font-medium text-white/95 sm:text-sm">
                Os 3 maiores recordes de cada jogo!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onButtonClick();
              onClose();
            }}
            aria-label="Fechar ranking"
            className="sticker-btn flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-slate-700"
          >
            <X className="h-6 w-6 stroke-[3]" />
          </button>
        </div>

        <div className="scroll-touch grid min-h-0 flex-1 grid-cols-1 gap-4 overflow-y-auto overscroll-y-contain p-4 sm:grid-cols-2 sm:p-5">
          {GAMES_META.map((game, idx) => {
            const entries = byGame[game.id] ?? [];
            const isLastOdd = GAMES_META.length % 2 === 1 && idx === GAMES_META.length - 1;

            return (
              <div
                key={game.id}
                className={`rounded-3xl border-4 border-white bg-white p-4 shadow-[0_6px_0_rgba(15,23,42,0.12)] ${
                  isLastOdd ? 'sm:col-span-2' : ''
                }`}
              >
                <div className="mb-3 flex items-center gap-2.5">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${game.gradient} text-2xl shadow`}
                  >
                    {game.emoji}
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-extrabold leading-tight text-slate-800">
                      {game.title}
                    </h3>
                    <span className="text-xs font-semibold text-slate-400">Top 3</span>
                  </div>
                </div>

                {entries.length === 0 ? (
                  <div className="rounded-2xl bg-slate-100 py-5 text-center text-sm font-semibold text-slate-400">
                    Ainda sem recordes! Bora jogar? 🚀
                  </div>
                ) : (
                  <div className="space-y-2">
                    {entries.map((entry, idx) => {
                      const childMeta = CHARACTERS[entry.player];
                      const charMeta = CHARACTERS[entry.character];
                      const charDisplayName = getCharacterName(entry.character, entry.player);

                      return (
                        <div
                          key={`${entry.date}-${idx}`}
                          className={`flex items-center gap-2.5 rounded-2xl border-2 px-3 py-2 ${
                            idx === 0
                              ? 'border-amber-300 bg-amber-50'
                              : idx === 1
                                ? 'border-slate-300 bg-slate-50'
                                : 'border-orange-200 bg-orange-50/60'
                          }`}
                        >
                          <span className="w-7 text-center text-xl">{MEDALS[idx] ?? '🏅'}</span>
                          <CharacterAvatar
                            characterId={entry.player}
                            expression="feliz"
                            size={40}
                            alt={childMeta?.name ?? entry.player}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="font-display truncate text-base font-bold leading-tight text-slate-800">
                              {childMeta?.name ?? entry.player}
                            </div>
                            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                              <span>
                                {charMeta?.emoji} {charDisplayName}
                              </span>
                              <span>•</span>
                              <span className="inline-flex items-center gap-0.5">
                                {entry.difficulty === 'easy' ? (
                                  <>
                                    <Star className="h-3 w-3 fill-emerald-400 text-emerald-500" />
                                    Fácil
                                  </>
                                ) : (
                                  <>
                                    <Flame className="h-3 w-3 fill-orange-400 text-orange-500" />
                                    Desafio
                                  </>
                                )}
                              </span>
                            </div>
                          </div>
                          <div className="font-display text-xl font-extrabold text-indigo-700">
                            {entry.score}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
