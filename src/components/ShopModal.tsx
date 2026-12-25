import { useState } from 'react';
import { Check, Coins, Lock, ShoppingBag, Sparkles, Unlock, X } from 'lucide-react';
import type { CharacterId, CharacterMeta, ChildId } from '../types/arcade';
import {
  getCharacterName,
  getShopCharactersForPlayer,
  isFamilyCharacter,
} from '../utils/assets';
import { getCharacterCost } from '../state/useArcadeStore';
import { CharacterAvatar } from './CharacterAvatar';

interface ShopModalProps {
  open: boolean;
  player: ChildId;
  coins: number;
  selectedCharacter: CharacterId;
  unlockedCharacters: CharacterId[];
  onClose: () => void;
  onBuy: (id: CharacterId) => boolean;
  onSelect: (id: CharacterId) => void;
  onUnlockAll: () => void;
  onButtonClick: () => void;
}

export function ShopModal({
  open,
  player,
  coins,
  selectedCharacter,
  unlockedCharacters,
  onClose,
  onBuy,
  onSelect,
  onUnlockAll,
  onButtonClick,
}: ShopModalProps) {
  const [feedback, setFeedback] = useState<string | null>(null);
  const [adultConfirm, setAdultConfirm] = useState(false);

  if (!open) return null;

  const availableCharacters = getShopCharactersForPlayer(player);
  const familyCharacters = availableCharacters.filter((c) => isFamilyCharacter(c.id));
  const specialCharacters = availableCharacters.filter((c) => !isFamilyCharacter(c.id));
  const allUnlocked = availableCharacters.every((c) => unlockedCharacters.includes(c.id));
  const familySectionLabel =
    player === 'pietro'
      ? '❤️ Família do Pietro'
      : player === 'eloa'
        ? '❤️ Família da Eloa'
        : '❤️ Família do Kennedy';
  const familyExclusiveText =
    player === 'pietro' ? 'Exclusivo para o Pietro' : 'Exclusivo para Kennedy e Eloa';
  const familyBadgeGradient =
    player === 'eloa'
      ? 'from-pink-500 via-fuchsia-400 to-cyan-400'
      : player === 'kennedy'
        ? 'from-sky-500 via-blue-500 to-emerald-400'
        : 'from-red-500 via-orange-400 to-blue-500';

  const showTempFeedback = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => {
      setFeedback((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const handleCardAction = (id: CharacterId, name: string, cost: number, unlocked: boolean) => {
    if (unlocked) {
      onButtonClick();
      onSelect(id);
      showTempFeedback(`${name} equipado! 🎉`);
      return;
    }

    if (coins < cost) {
      onButtonClick();
      showTempFeedback(`Faltam ${cost - coins} moedas para ${name}! Jogue mais para ganhar!`);
      return;
    }

    const ok = onBuy(id);
    if (ok) {
      showTempFeedback(`Yay! Você desbloqueou ${name}! ✨`);
    }
  };

  const renderCard = (char: CharacterMeta, isExclusiveFamily = false) => {
    const cost = getCharacterCost(char.id);
    const unlocked = unlockedCharacters.includes(char.id);
    const isSelected = selectedCharacter === char.id;
    const canAfford = coins >= cost;
    const displayName = getCharacterName(char.id, player);

    return (
      <div
        key={char.id}
        className={`relative flex flex-col items-center rounded-3xl border-4 p-3 text-center transition-all ${
          isSelected
            ? 'border-amber-400 bg-gradient-to-b from-amber-100 to-white shadow-[0_6px_0_rgba(245,158,11,0.45)]'
            : unlocked
              ? 'border-white bg-white shadow-[0_6px_0_rgba(15,23,42,0.12)]'
              : 'border-white bg-slate-100/90 shadow-[0_6px_0_rgba(15,23,42,0.1)]'
        }`}
      >
        {isSelected ? (
          <span className="absolute -top-3 rounded-full border-2 border-white bg-emerald-500 px-2.5 py-0.5 text-[11px] font-bold text-white shadow">
            EQUIPADO
          </span>
        ) : isExclusiveFamily ? (
          <span className="absolute -top-3 rounded-full border-2 border-white bg-gradient-to-r from-red-500 to-blue-500 px-2 py-0.5 text-[10px] font-bold text-white shadow">
            EXCLUSIVO
          </span>
        ) : null}

        <div
          className="mb-2 flex h-24 w-24 items-center justify-center rounded-3xl border-[3px] border-white shadow-inner"
          style={{
            background: `linear-gradient(135deg, ${char.primaryColor}33, ${char.secondaryColor}44)`,
          }}
        >
          <CharacterAvatar
            characterId={char.id}
            expression="feliz"
            size={78}
            showBody
            alt={displayName}
          />
        </div>

        <div className="font-display text-lg font-extrabold leading-tight text-slate-800">
          {char.emoji} {displayName}
        </div>
        <div className="mt-0.5 mb-3 text-xs font-semibold text-slate-500">
          Tema: {char.themeLabel}
        </div>

        <button
          type="button"
          onClick={() => handleCardAction(char.id, displayName, cost, unlocked)}
          className={`sticker-btn mt-auto flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-2xl px-3 py-2 font-display text-sm font-bold ${
            isSelected
              ? 'bg-emerald-500 text-white'
              : unlocked
                ? 'bg-gradient-to-b from-sky-400 to-blue-500 text-white'
                : canAfford
                  ? 'bg-gradient-to-b from-amber-300 to-orange-400 text-slate-900'
                  : 'bg-slate-300 text-slate-600'
          }`}
        >
          {isSelected ? (
            <>
              <Check className="h-4 w-4 stroke-[3]" /> Usando
            </>
          ) : unlocked ? (
            <>
              <Sparkles className="h-4 w-4" /> Usar
            </>
          ) : (
            <>
              {canAfford ? <Unlock className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
              🪙 {cost}
            </>
          )}
        </button>
      </div>
    );
  };

  return (
    <div
      className="safe-x safe-bottom safe-top fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-sm sm:p-4"
      onClick={onClose}
    >
      <div
        className="sticker animate-pop-in relative flex max-h-[88dvh] w-full max-w-4xl flex-col overflow-hidden rounded-[2rem] bg-gradient-to-b from-fuchsia-50 via-white to-sky-50"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b-4 border-white bg-gradient-to-r from-fuchsia-500 via-pink-500 to-amber-400 px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border-[3px] border-white bg-white/25">
              <ShoppingBag className="h-7 w-7" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-extrabold leading-none text-outline sm:text-3xl">
                Loja de Bonecos
              </h2>
              <p className="text-xs font-medium text-white/95 sm:text-sm">
                Troque suas moedas por heróis e amigos incríveis!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-2xl border-[3px] border-white bg-yellow-300 px-3 py-1.5 text-amber-950 shadow">
              <Coins className="h-5 w-5" />
              <span className="font-display text-lg font-extrabold">{coins}</span>
            </div>
            <button
              type="button"
              onClick={() => {
                onButtonClick();
                onClose();
              }}
              aria-label="Fechar loja"
              className="sticker-btn flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-slate-700"
            >
              <X className="h-6 w-6 stroke-[3]" />
            </button>
          </div>
        </div>

        {/* Feedback banner */}
        {feedback ? (
          <div className="mx-5 mt-3 rounded-2xl border-[3px] border-white bg-gradient-to-r from-emerald-400 to-cyan-500 px-4 py-2 text-center font-display text-base font-bold text-white shadow">
            {feedback}
          </div>
        ) : null}

        {/* Grid de Bonecos */}
        <div className="scroll-touch flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-y-contain p-4 sm:p-5">
          {familyCharacters.length > 0 ? (
            <section className="flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border-2 border-white bg-gradient-to-r ${familyBadgeGradient} px-3 py-1 font-display text-xs font-extrabold uppercase tracking-wide text-white shadow sm:text-sm`}
                >
                  {familySectionLabel}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  {familyExclusiveText}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4">
                {familyCharacters.map((char) => renderCard(char, Boolean(char.exclusiveTo)))}
              </div>
            </section>
          ) : null}

          <section className="flex flex-col gap-3">
            {familyCharacters.length > 0 ? (
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-100 px-3 py-1 font-display text-xs font-extrabold uppercase tracking-wide text-indigo-700 sm:text-sm">
                  ✨ Bonecos Especiais
                </span>
              </div>
            ) : null}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4">
              {specialCharacters.map((char) => renderCard(char, false))}
            </div>
          </section>
        </div>

        {/* Rodapé discreto com botão secreto dos adultos */}
        <div className="safe-bottom-sm flex flex-wrap items-center justify-between gap-2 border-t-2 border-slate-200/80 bg-white/80 px-4 pt-2.5 text-xs text-slate-500">
          <span>Jogue qualquer partida para ganhar mais moedas!</span>

          {allUnlocked ? (
            <span className="flex items-center gap-1 font-bold text-emerald-600">
              <Check className="h-4 w-4" /> Todos os bonecos liberados!
            </span>
          ) : adultConfirm ? (
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-slate-600">Área dos adultos:</span>
              <button
                type="button"
                onClick={() => {
                  onUnlockAll();
                  setAdultConfirm(false);
                  showTempFeedback('Todos os bonecos foram liberados! 🎉');
                }}
                className="rounded-xl bg-emerald-500 px-2.5 py-1 font-bold text-white hover:bg-emerald-600"
              >
                Liberar Tudo
              </button>
              <button
                type="button"
                onClick={() => setAdultConfirm(false)}
                className="rounded-xl bg-slate-200 px-2 py-1 font-bold text-slate-600"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setAdultConfirm(true)}
              title="Liberar tudo (adultos)"
              className="flex items-center gap-1 rounded-xl px-2 py-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Adultos</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
