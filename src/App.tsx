import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Maximize2, Minimize2, Volume2, VolumeX } from 'lucide-react';
import type { CharacterId, GameId, GameOverResult, GameProps, SoundEffect } from './types/arcade';
import { GAMES_META, useArcadeStore } from './state/useArcadeStore';
import { CHARACTERS, getFaceUrl, preloadCharacterImages } from './utils/assets';
import { playSfx, setSoundEnabled, unlockAudio } from './utils/audio';
import {
  enterFullscreen,
  isFullscreenActive,
  isFullscreenSupported,
  subscribeFullscreenChange,
  toggleFullscreen,
} from './utils/fullscreen';
import { TopBar } from './components/TopBar';
import { Hub, type HubStep } from './components/Hub';
import { ShopModal } from './components/ShopModal';
import { HighScoresModal } from './components/HighScoresModal';
import { GameOverModal } from './components/GameOverModal';
import { DailyLimitModal, type DailyLimitModalMode } from './components/DailyLimitModal';
import { getDailyLimitSummary, isEducationalGame } from './utils/dailyLimit';
import VooMaluco from './games/VooMaluco';
import CorreCorre from './games/CorreCorre';
import CortaTudo from './games/CortaTudo';
import CacaPalavras from './games/CacaPalavras';
import DesafioMatematico from './games/DesafioMatematico';

const CorridaTurbo = lazy(() => import('./games/CorridaTurbo'));

interface PendingGameOver {
  gameId: GameId;
  score: number;
  coins: number;
  previousBest: number;
  isNewRecord: boolean;
  reason?: string;
}

export function App() {
  const {
    state,
    setPlayer,
    setCharacter,
    setDifficulty,
    toggleSound,
    unlockCharacter,
    unlockAllCharacters,
    recordGameOver,
    getBestScore,
    refreshDailyLimit,
    consumeArcadePlay,
    recordEducationalRound,
    grantBonusArcadePlays,
    resetDailyLimit,
  } = useArcadeStore();

  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [hubStep, setHubStep] = useState<HubStep>(1);
  const [gameSessionKey, setGameSessionKey] = useState(0);
  const [shopOpen, setShopOpen] = useState(false);
  const [scoresOpen, setScoresOpen] = useState(false);
  const [limitModal, setLimitModal] = useState<{ open: boolean; mode: DailyLimitModalMode }>({
    open: false,
    mode: 'blocked',
  });
  const [gameOverInfo, setGameOverInfo] = useState<PendingGameOver | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [fullscreenActive, setFullscreenActive] = useState<boolean>(() => isFullscreenActive());
  const fullscreenSupported = isFullscreenSupported();

  const dailySummary = getDailyLimitSummary(state.dailyLimit);

  useEffect(() => {
    const onVisibility = () => {
      if (!document.hidden) refreshDailyLimit();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [refreshDailyLimit]);

  useEffect(() => {
    preloadCharacterImages();
  }, []);

  useEffect(() => {
    return subscribeFullscreenChange(setFullscreenActive);
  }, []);

  useEffect(() => {
    setSoundEnabled(state.soundEnabled);
  }, [state.soundEnabled]);

  useEffect(() => {
    const handleFirstInteraction = () => {
      unlockAudio();
    };
    window.addEventListener('touchend', handleFirstInteraction, { passive: true });
    window.addEventListener('click', handleFirstInteraction, { passive: true });
    window.addEventListener('keydown', handleFirstInteraction, { passive: true });
    return () => {
      window.removeEventListener('touchend', handleFirstInteraction);
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2800);
  }, []);

  const playSound = useCallback(
    (sfx: SoundEffect) => {
      unlockAudio();
      playSfx(sfx, state.soundEnabled);
    },
    [state.soundEnabled]
  );

  const handleButtonClick = useCallback(() => {
    playSound('button');
  }, [playSound]);

  const handleToggleSound = useCallback(() => {
    unlockAudio();
    const next = !state.soundEnabled;
    setSoundEnabled(next);
    toggleSound();
    if (next) {
      playSfx('button', true);
    }
  }, [state.soundEnabled, toggleSound]);

  const handleStartGame = useCallback(
    (gameId: GameId) => {
      refreshDailyLimit();
      if (!isEducationalGame(gameId)) {
        const allowed = consumeArcadePlay();
        if (!allowed) {
          setLimitModal({ open: true, mode: 'blocked' });
          return;
        }
      }
      // Dispara tela cheia dentro do gesto do clique/toque (silencioso se não suportado)
      void enterFullscreen();
      setGameOverInfo(null);
      setShopOpen(false);
      setScoresOpen(false);
      setLimitModal((prev) => ({ ...prev, open: false }));
      setGameSessionKey((k) => k + 1);
      setActiveGame(gameId);
    },
    [consumeArcadePlay, refreshDailyLimit]
  );

  const handleEducationalRoundComplete = useCallback(() => {
    const res = recordEducationalRound();
    if (!res.counted) return;
    if (res.unlockedBonus) {
      playSound('win');
      showToast('Parabéns! +15 partidas de ação liberadas! 🎉');
    } else {
      showToast(`Rodada educativa ${res.eduCompleted}/${res.eduRequired}! 📚`);
    }
  }, [playSound, recordEducationalRound, showToast]);

  const handleToggleFullscreen = useCallback(() => {
    playSound('button');
    void toggleFullscreen();
  }, [playSound]);

  const handleBackToHub = useCallback(() => {
    setGameOverInfo(null);
    setActiveGame(null);
    setHubStep(4);
  }, []);

  const handleTopBarBack = useCallback(() => {
    if (activeGame !== null) {
      handleBackToHub();
      return;
    }
    setHubStep((prev) => (prev > 1 ? ((prev - 1) as HubStep) : 1));
  }, [activeGame, handleBackToHub]);

  const handleGameOver = useCallback(
    (result: GameOverResult) => {
      if (!activeGame) return;
      const summary = recordGameOver(activeGame, result.score, result.coins);
      setGameOverInfo({
        gameId: activeGame,
        score: summary.finalScore,
        coins: summary.finalCoins,
        previousBest: summary.previousBest,
        isNewRecord: summary.isNewRecord,
        reason: result.reason,
      });
      if (summary.isNewRecord) {
        playSound('win');
      } else {
        playSound('gameover');
      }
    },
    [activeGame, recordGameOver, playSound]
  );

  const handlePlayAgain = useCallback(() => {
    playSound('button');
    if (activeGame && !isEducationalGame(activeGame)) {
      const allowed = consumeArcadePlay();
      if (!allowed) {
        setGameOverInfo(null);
        setActiveGame(null);
        setHubStep(4);
        setLimitModal({ open: true, mode: 'blocked' });
        return;
      }
    }
    setGameOverInfo(null);
    setGameSessionKey((k) => k + 1);
  }, [activeGame, consumeArcadePlay, playSound]);

  const handleUnlockAllSecret = useCallback(() => {
    unlockAllCharacters();
    playSound('unlock');
    showToast('Modo Adulto: todos os bonecos liberados! 🎉');
  }, [unlockAllCharacters, playSound, showToast]);

  const handleBuyCharacter = useCallback(
    (id: CharacterId): boolean => {
      const ok = unlockCharacter(id);
      if (ok) {
        playSound('unlock');
      }
      return ok;
    },
    [unlockCharacter, playSound]
  );

  const currentGameMeta = activeGame
    ? GAMES_META.find((g) => g.id === activeGame)
    : undefined;

  const playerName = CHARACTERS[state.player]?.name ?? state.player;
  const bestScoreForActive = activeGame ? getBestScore(activeGame) : 0;

  const commonGameProps: GameProps = {
    player: state.player,
    playerName,
    character: state.character,
    difficulty: state.difficulty,
    getFaceUrl,
    soundEnabled: state.soundEnabled,
    playSound,
    onGameOver: handleGameOver,
    onExit: handleBackToHub,
    onEducationalRoundComplete: handleEducationalRoundComplete,
    bestScore: bestScoreForActive,
  };

  return (
    <div
      className={`min-viewport-full flex w-full flex-col ${
        activeGame ? 'game-shell' : ''
      }`}
    >
      {activeGame === null ? (
        <TopBar
          coins={state.coins}
          difficulty={state.difficulty}
          soundEnabled={state.soundEnabled}
          inGame={false}
          showBack={hubStep > 1}
          currentGameTitle={currentGameMeta?.title}
          onChangeDifficulty={setDifficulty}
          onToggleSound={handleToggleSound}
          onBack={handleTopBarBack}
          onSecretTap={handleUnlockAllSecret}
          onButtonClick={handleButtonClick}
        />
      ) : null}

      {toast ? (
        <div
          className={`pointer-events-none fixed left-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 animate-pop-in rounded-2xl border-[3px] border-white bg-gradient-to-r from-emerald-400 to-cyan-500 px-5 py-2.5 text-center font-display text-sm font-extrabold text-white shadow-xl sm:text-base ${
            activeGame
              ? 'top-[calc(max(0.45rem,env(safe-area-inset-top))+54px)]'
              : 'top-[max(5.2rem,calc(env(safe-area-inset-top)+4.25rem))]'
          }`}
        >
          {toast}
        </div>
      ) : null}

      {activeGame === null ? (
        <Hub
          step={hubStep}
          player={state.player}
          character={state.character}
          difficulty={state.difficulty}
          coins={state.coins}
          unlockedCharacters={state.unlockedCharacters}
          byChild={state.highScores.byChild}
          dailySummary={dailySummary}
          onStepChange={setHubStep}
          onSelectPlayer={(p) => setPlayer(p, true)}
          onSelectCharacter={setCharacter}
          onChangeDifficulty={setDifficulty}
          onBuyCharacter={handleBuyCharacter}
          onStartGame={handleStartGame}
          onOpenDailyLimit={(mode) => setLimitModal({ open: true, mode })}
          onOpenShop={() => setShopOpen(true)}
          onOpenHighScores={() => setScoresOpen(true)}
          onButtonClick={handleButtonClick}
        />
      ) : (
        <div
          className="viewport-full fixed inset-0 z-20 w-full select-none overflow-hidden bg-slate-900"
          onContextMenu={(e) => e.preventDefault()}
        >
          {/* Controles flutuantes translúcidos sobre o jogo (zero barra sólida) */}
          <div className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between pt-[max(0.45rem,env(safe-area-inset-top))] pl-[max(0.6rem,env(safe-area-inset-left))] pr-[max(0.6rem,env(safe-area-inset-right))]">
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              onClick={() => {
                playSound('button');
                handleBackToHub();
              }}
              aria-label="Voltar aos jogos"
              className="pointer-events-auto flex min-h-[42px] items-center gap-1.5 rounded-full border-2 border-white/60 bg-slate-900/45 px-3 text-sm font-bold text-white shadow-md backdrop-blur-md transition-transform active:scale-95"
            >
              <ArrowLeft className="h-5 w-5 shrink-0 stroke-[2.8]" />
              <span className="font-display">Jogos</span>
            </button>

            <div className="pointer-events-auto flex items-center gap-1.5">
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onTouchStart={(e) => e.stopPropagation()}
                onClick={handleToggleSound}
                aria-label={state.soundEnabled ? 'Desligar som' : 'Ligar som'}
                title={state.soundEnabled ? 'Desligar som' : 'Ligar som'}
                className="flex h-[42px] w-[42px] items-center justify-center rounded-full border-2 border-white/60 bg-slate-900/45 text-white shadow-md backdrop-blur-md transition-transform active:scale-95"
              >
                {state.soundEnabled ? (
                  <Volume2 className="h-5 w-5" />
                ) : (
                  <VolumeX className="h-5 w-5 opacity-85" />
                )}
              </button>

              {fullscreenSupported ? (
                <button
                  type="button"
                  onPointerDown={(e) => e.stopPropagation()}
                  onTouchStart={(e) => e.stopPropagation()}
                  onClick={handleToggleFullscreen}
                  aria-label={fullscreenActive ? 'Sair da tela cheia' : 'Tela cheia'}
                  title={fullscreenActive ? 'Sair da tela cheia' : 'Tela cheia'}
                  className="flex h-[42px] w-[42px] items-center justify-center rounded-full border-2 border-white/60 bg-slate-900/45 text-white shadow-md backdrop-blur-md transition-transform active:scale-95"
                >
                  {fullscreenActive ? (
                    <Minimize2 className="h-5 w-5" />
                  ) : (
                    <Maximize2 className="h-5 w-5" />
                  )}
                </button>
              ) : null}
            </div>
          </div>

          <div className="relative h-full w-full">
            {activeGame === 'voo-maluco' ? (
              <VooMaluco key={`voo-${state.difficulty}-${gameSessionKey}`} {...commonGameProps} />
            ) : activeGame === 'corrida-turbo' ? (
              <Suspense
                fallback={
                  <div className="flex h-full w-full flex-1 flex-col items-center justify-center gap-3 bg-gradient-to-b from-sky-500 via-indigo-600 to-slate-900 text-white">
                    <div className="flex h-20 w-20 animate-bounce items-center justify-center rounded-3xl border-4 border-white bg-gradient-to-br from-orange-400 to-rose-500 text-4xl shadow-xl">
                      🏎️
                    </div>
                    <div className="font-display text-2xl font-extrabold text-outline">
                      Carregando pista 3D...
                    </div>
                    <div className="h-2.5 w-48 overflow-hidden rounded-full border-2 border-white/80 bg-white/25">
                      <div className="h-full w-2/3 animate-pulse rounded-full bg-gradient-to-r from-yellow-300 via-amber-400 to-emerald-400" />
                    </div>
                  </div>
                }
              >
                <CorridaTurbo key={`corrida-${state.difficulty}-${gameSessionKey}`} {...commonGameProps} />
              </Suspense>
            ) : activeGame === 'corre-corre' ? (
              <CorreCorre key={`corre-${state.difficulty}-${gameSessionKey}`} {...commonGameProps} />
            ) : activeGame === 'caca-palavras' ? (
              <CacaPalavras key={`caca-${state.difficulty}-${gameSessionKey}`} {...commonGameProps} />
            ) : activeGame === 'desafio-matematico' ? (
              <DesafioMatematico key={`math-${state.difficulty}-${gameSessionKey}`} {...commonGameProps} />
            ) : (
              <CortaTudo key={`corta-${state.difficulty}-${gameSessionKey}`} {...commonGameProps} />
            )}
          </div>
        </div>
      )}

      <ShopModal
        open={shopOpen}
        player={state.player}
        coins={state.coins}
        selectedCharacter={state.character}
        unlockedCharacters={state.unlockedCharacters}
        onClose={() => setShopOpen(false)}
        onBuy={handleBuyCharacter}
        onSelect={setCharacter}
        onUnlockAll={handleUnlockAllSecret}
        onButtonClick={handleButtonClick}
      />

      <HighScoresModal
        open={scoresOpen}
        byGame={state.highScores.byGame}
        onClose={() => setScoresOpen(false)}
        onButtonClick={handleButtonClick}
      />

      <GameOverModal
        open={gameOverInfo !== null}
        player={state.player}
        playerName={playerName}
        character={state.character}
        gameTitle={currentGameMeta?.title ?? 'Jogo'}
        score={gameOverInfo?.score ?? 0}
        coins={gameOverInfo?.coins ?? 0}
        bestScore={gameOverInfo?.previousBest ?? bestScoreForActive}
        isNewRecord={gameOverInfo?.isNewRecord ?? false}
        reason={gameOverInfo?.reason}
        canPlayAgain={
          !gameOverInfo || isEducationalGame(gameOverInfo.gameId) || dailySummary.canPlayArcade
        }
        playAgainHint={
          dailySummary.phase === 'edu_required'
            ? `Você atingiu as 30 partidas! Conclua ${dailySummary.eduRemaining} rodada(s) de Caça-Palavras ou Conta Maluca para liberar +15.`
            : 'Todas as partidas de ação de hoje já foram jogadas! Caça-Palavras e Conta Maluca continuam livres.'
        }
        onPlayAgain={handlePlayAgain}
        onBackToHub={() => {
          playSound('button');
          handleBackToHub();
        }}
      />

      <DailyLimitModal
        open={limitModal.open}
        initialMode={limitModal.mode}
        summary={dailySummary}
        onClose={() => setLimitModal((prev) => ({ ...prev, open: false }))}
        onPlayEducational={(gameId) => handleStartGame(gameId)}
        onGrantBonus={(amount) => {
          grantBonusArcadePlays(amount);
          playSound('unlock');
          showToast(`+${amount} partidas liberadas pelos adultos! 🎉`);
        }}
        onResetDay={() => {
          resetDailyLimit();
          playSound('unlock');
          showToast('Limite do dia resetado! ✅');
        }}
        onButtonClick={handleButtonClick}
      />
    </div>
  );
}

export default App;
