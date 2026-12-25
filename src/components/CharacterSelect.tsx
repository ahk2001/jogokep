import { Lock, ShoppingBag, Sparkles } from 'lucide-react';
import type { CharacterId, ChildId } from '../types/arcade';
import {
  CHARACTER_LIST,
  CHILD_IDS,
  getCharacterName,
  isCharacterAvailableForPlayer,
} from '../utils/assets';
import { CharacterAvatar } from './CharacterAvatar';

interface CharacterSelectProps {
  selectedPlayer: ChildId;
  selectedCharacter: CharacterId;
  unlockedCharacters: CharacterId[];
  onSelectCharacter: (id: CharacterId) => void;
  onOpenShop: () => void;
  onButtonClick: () => void;
}

export function CharacterSelect({
  selectedPlayer,
  selectedCharacter,
  unlockedCharacters,
  onSelectCharacter,
  onOpenShop,
  onButtonClick,
}: CharacterSelectProps) {
  const orderedList = CHARACTER_LIST.filter((meta) =>
    isCharacterAvailableForPlayer(meta.id, selectedPlayer)
  ).sort((a, b) => {
    const aChild = CHILD_IDS.includes(a.id as ChildId);
    const bChild = CHILD_IDS.includes(b.id as ChildId);
    if (aChild && !bChild) return -1;
    if (!aChild && bChild) return 1;
    return 0;
  });

  return (
    <section className="sticker rounded-[2rem] bg-white/85 p-4 backdrop-blur-md sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-extrabold leading-tight text-slate-800 sm:text-xl">
              Escolha seu personagem!
            </h2>
            <p className="text-xs font-medium text-slate-500 sm:text-sm">
              O cenário do jogo muda com o boneco escolhido
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onButtonClick();
            onOpenShop();
          }}
          className="sticker-btn flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-gradient-to-b from-fuchsia-400 to-pink-500 px-3.5 py-2 text-sm font-bold text-white"
        >
          <ShoppingBag className="h-4 w-4" />
          <span className="font-display">Loja de Bonecos</span>
        </button>
      </div>

      <div className="scroll-touch-x flex gap-2.5 overflow-x-auto pb-2 pt-1 sm:gap-3">
        {orderedList.map((meta) => {
          const unlocked = unlockedCharacters.includes(meta.id);
          const isSelected = selectedCharacter === meta.id;
          const isCurrentChild = meta.id === selectedPlayer;
          const displayName = getCharacterName(meta.id, selectedPlayer);

          return (
            <button
              key={meta.id}
              type="button"
              onClick={() => {
                onButtonClick();
                if (unlocked) {
                  onSelectCharacter(meta.id);
                } else {
                  onOpenShop();
                }
              }}
              className={`group relative flex w-[84px] shrink-0 flex-col items-center rounded-2xl border-[3px] p-2 transition-all sm:w-[96px] ${
                isSelected
                  ? '-translate-y-1 border-white bg-gradient-to-b from-yellow-200 via-amber-100 to-white shadow-[0_6px_0_rgba(245,158,11,0.55),0_10px_20px_rgba(15,23,42,0.16)] ring-4 ring-amber-400'
                  : unlocked
                    ? 'border-white bg-white/90 shadow-[0_4px_0_rgba(15,23,42,0.12)] hover:-translate-y-1 hover:bg-white'
                    : 'border-white/70 bg-slate-200/80 opacity-90 hover:opacity-100'
              }`}
            >
              {isSelected ? (
                <span className="absolute -top-2.5 right-1 rounded-full border-2 border-white bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold text-white shadow">
                  ✓
                </span>
              ) : isCurrentChild ? (
                <span className="absolute -top-2.5 right-1 rounded-full border-2 border-white bg-sky-500 px-1.5 py-0.5 text-[10px] font-bold text-white shadow">
                  EU
                </span>
              ) : null}

              <div className={`relative ${!unlocked ? 'grayscale-[45%]' : ''}`}>
                <CharacterAvatar
                  characterId={meta.id}
                  expression={isSelected ? 'feliz' : 'feliz'}
                  size={56}
                  alt={displayName}
                />
                {!unlocked ? (
                  <div className="absolute inset-0 flex items-center justify-center rounded-full bg-slate-900/45">
                    <Lock className="h-5 w-5 text-white drop-shadow" />
                  </div>
                ) : null}
              </div>

              <span className="font-display mt-1.5 w-full truncate text-center text-xs font-bold text-slate-800 sm:text-sm">
                {displayName}
              </span>

              {!unlocked ? (
                <span className="mt-0.5 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-amber-950">
                  🪙 {meta.cost}
                </span>
              ) : (
                <span
                  className="mt-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-semibold text-white"
                  style={{ backgroundColor: meta.primaryColor }}
                >
                  {meta.emoji}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
