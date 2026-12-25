import { useEffect, useState } from 'react';
import { Check, Delete, Lock, Plus, RotateCcw, ShieldCheck, X } from 'lucide-react';
import type { GameId } from '../types/arcade';
import { ADULT_PIN, type DailyLimitSummary } from '../utils/dailyLimit';

export type DailyLimitModalMode = 'blocked' | 'adult';

interface DailyLimitModalProps {
  open: boolean;
  initialMode: DailyLimitModalMode;
  summary: DailyLimitSummary;
  onClose: () => void;
  onPlayEducational: (gameId: GameId) => void;
  onGrantBonus: (amount: number) => void;
  onResetDay: () => void;
  onButtonClick: () => void;
}

const KEYPAD = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

export function DailyLimitModal({
  open,
  initialMode,
  summary,
  onClose,
  onPlayEducational,
  onGrantBonus,
  onResetDay,
  onButtonClick,
}: DailyLimitModalProps) {
  const [mode, setMode] = useState<DailyLimitModalMode>(initialMode);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [doneMsg, setDoneMsg] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      setPin('');
      setPinError(false);
      setUnlocked(false);
      setDoneMsg(null);
    }
  }, [open, initialMode]);

  if (!open) return null;

  const isEduRequired = summary.phase === 'edu_required';
  const eduPct = Math.min(
    100,
    Math.round((summary.eduCompleted / Math.max(1, summary.eduRequired)) * 100)
  );

  const handleDigit = (digit: string) => {
    onButtonClick();
    if (digit === 'del') {
      setPin((p) => p.slice(0, -1));
      setPinError(false);
      return;
    }
    if (pin.length >= 4) return;
    const next = pin + digit;
    setPin(next);
    setPinError(false);

    if (next.length === 4) {
      if (next === ADULT_PIN) {
        setUnlocked(true);
      } else {
        setPinError(true);
        window.setTimeout(() => {
          setPin('');
        }, 420);
      }
    }
  };

  const handleGrant = () => {
    onButtonClick();
    onGrantBonus(15);
    setDoneMsg('+15 partidas liberadas! 🎉');
    window.setTimeout(() => {
      onClose();
    }, 900);
  };

  const handleReset = () => {
    onButtonClick();
    onResetDay();
    setDoneMsg('Limite do dia zerado! ✅');
    window.setTimeout(() => {
      onClose();
    }, 900);
  };

  return (
    <div
      className="safe-x safe-bottom safe-top fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="sticker animate-pop-in relative w-full max-w-md rounded-[2.2rem] bg-gradient-to-b from-white via-sky-50 to-amber-50 p-5 text-center sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => {
            onButtonClick();
            onClose();
          }}
          aria-label="Fechar"
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-slate-200 bg-white text-slate-600 shadow active:scale-95"
        >
          <X className="h-5 w-5 stroke-[3]" />
        </button>

        {mode === 'blocked' ? (
          <div className="flex flex-col items-center gap-4 pt-2">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl border-4 border-white bg-gradient-to-br from-amber-300 to-orange-400 text-4xl shadow-lg">
              {isEduRequired ? '📚' : '🌙'}
            </div>

            <div>
              <h2 className="font-display text-2xl font-extrabold leading-tight text-indigo-700 sm:text-3xl">
                {isEduRequired ? 'Hora do desafio inteligente!' : 'Partidas de hoje concluídas!'}
              </h2>
              <p className="mt-1.5 text-sm font-semibold text-slate-600">
                {isEduRequired
                  ? `Você já jogou 30 partidas! Conclua ${summary.eduRemaining} rodada(s) de Caça-Palavras ou Conta Maluca para liberar mais 15!`
                  : 'Você já jogou todas as partidas de ação de hoje! Amanhã libera tudo de novo — e os jogos educativos continuam livres.'}
              </p>
            </div>

            {isEduRequired ? (
              <div className="w-full rounded-2xl border-2 border-amber-200 bg-amber-50 p-3">
                <div className="mb-1 flex items-center justify-between text-xs font-extrabold text-amber-900">
                  <span>Progresso para +15 partidas</span>
                  <span>
                    {summary.eduCompleted}/{summary.eduRequired}
                  </span>
                </div>
                <div className="h-3.5 w-full overflow-hidden rounded-full bg-white shadow-inner">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-500 transition-all duration-500"
                    style={{ width: `${Math.max(4, eduPct)}%` }}
                  />
                </div>
              </div>
            ) : null}

            <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  onButtonClick();
                  onPlayEducational('caca-palavras');
                }}
                className="sticker-btn flex min-h-[54px] items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-emerald-400 to-teal-500 px-4 font-display text-base font-extrabold text-white"
              >
                <span className="text-xl">🔎</span>
                <span>Caça-Palavras</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onButtonClick();
                  onPlayEducational('desafio-matematico');
                }}
                className="sticker-btn flex min-h-[54px] items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-violet-400 to-fuchsia-500 px-4 font-display text-base font-extrabold text-white"
              >
                <span className="text-xl">🧮</span>
                <span>Conta Maluca</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                onButtonClick();
                setMode('adult');
                setPin('');
                setPinError(false);
                setUnlocked(false);
              }}
              className="mt-1 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Área dos Adultos (PIN)</span>
            </button>
          </div>
        ) : !unlocked ? (
          <div className="flex flex-col items-center gap-4 pt-2">
            <div className="flex h-16 w-16 items-center justify-center rounded-3xl border-4 border-white bg-gradient-to-br from-indigo-500 to-purple-500 text-white shadow-lg">
              <Lock className="h-8 w-8" />
            </div>

            <div>
              <h2 className="font-display text-2xl font-extrabold text-slate-800">
                PIN dos Adultos
              </h2>
              <p className="text-xs font-semibold text-slate-500">
                Digite a senha de 4 números para gerenciar o limite do dia.
              </p>
            </div>

            {/* Indicador dos 4 dígitos */}
            <div
              className={`flex items-center justify-center gap-3 ${
                pinError ? 'animate-wiggle' : ''
              }`}
            >
              {[0, 1, 2, 3].map((idx) => {
                const filled = idx < pin.length;
                return (
                  <div
                    key={idx}
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl border-[3px] font-display text-2xl font-extrabold transition-all ${
                      pinError
                        ? 'border-red-400 bg-red-50 text-red-600'
                        : filled
                          ? 'border-indigo-500 bg-indigo-100 text-indigo-800'
                          : 'border-slate-200 bg-white text-slate-300'
                    }`}
                  >
                    {filled ? '•' : ''}
                  </div>
                );
              })}
            </div>

            {pinError ? (
              <p className="text-xs font-bold text-red-600">PIN incorreto. Tente novamente!</p>
            ) : null}

            {/* Teclado numérico */}
            <div className="grid w-full max-w-[260px] grid-cols-3 gap-2">
              {KEYPAD.map((key, i) => {
                if (key === '') return <div key={`empty-${i}`} />;
                if (key === 'del') {
                  return (
                    <button
                      key="del"
                      type="button"
                      onClick={() => handleDigit('del')}
                      aria-label="Apagar"
                      className="flex h-14 items-center justify-center rounded-2xl border-2 border-slate-200 bg-slate-100 font-display text-lg font-extrabold text-slate-700 shadow-sm active:scale-95"
                    >
                      <Delete className="h-5 w-5" />
                    </button>
                  );
                }
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleDigit(key)}
                    className="flex h-14 items-center justify-center rounded-2xl border-2 border-white bg-white font-display text-2xl font-extrabold text-slate-800 shadow-[0_4px_0_rgba(15,23,42,0.12)] active:translate-y-0.5 active:scale-95"
                  >
                    {key}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 pt-2">
            <div className="flex h-16 w-16 items-center justify-center rounded-3xl border-4 border-white bg-gradient-to-br from-emerald-400 to-green-500 text-white shadow-lg">
              <ShieldCheck className="h-9 w-9" />
            </div>

            <div>
              <h2 className="font-display text-2xl font-extrabold text-slate-800">
                Controle dos Adultos
              </h2>
              <p className="text-xs font-semibold text-slate-500">
                Resumo de hoje neste celular
              </p>
            </div>

            <div className="grid w-full grid-cols-2 gap-2.5 text-center">
              <div className="rounded-2xl border-2 border-white bg-indigo-50 p-2.5">
                <div className="text-[11px] font-bold text-indigo-500">Arcade hoje</div>
                <div className="font-display text-2xl font-extrabold text-indigo-800">
                  {summary.totalArcadePlayed}
                </div>
              </div>
              <div className="rounded-2xl border-2 border-white bg-emerald-50 p-2.5">
                <div className="text-[11px] font-bold text-emerald-600">Educativas</div>
                <div className="font-display text-2xl font-extrabold text-emerald-800">
                  {summary.eduCompleted}/{summary.eduRequired}
                </div>
              </div>
            </div>

            {doneMsg ? (
              <div className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-4 py-3 font-display text-base font-extrabold text-white shadow">
                <Check className="h-5 w-5 stroke-[3]" />
                {doneMsg}
              </div>
            ) : (
              <div className="flex w-full flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleGrant}
                  className="sticker-btn flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-emerald-400 to-green-500 px-4 font-display text-base font-extrabold text-white"
                >
                  <Plus className="h-5 w-5 stroke-[3]" />
                  Liberar +15 Partidas Extras
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="sticker-btn flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-sky-400 to-blue-500 px-4 font-display text-base font-extrabold text-white"
                >
                  <RotateCcw className="h-5 w-5 stroke-[2.5]" />
                  Resetar Limite do Dia (30)
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
