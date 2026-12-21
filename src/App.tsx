import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import type { CharacterId, GameId, GameOverResult, GameProps, SoundEffect } from './types/arcade';
import { GAMES_META, useArcadeStore } from './state/useArcadeStore';
import { CHARACTERS, getFaceUrl, preloadCharacterImages } from './utils/assets';
import { playSfx, setSoundEnabled, unlockAudio } from './utils/audio';
import { TopBar } from './components/TopBar';
import { Hub, type HubStep } from './components/Hub';
import { ShopModal } from './components/ShopModal';
import { HighScoresModal } from './components/HighScoresModal';
import { GameOverModal } from './components/GameOverModal';
import VooMaluco from './games/VooMaluco';
import CorreCorre from './games/CorreCorre';
import CortaTudo from './games/CortaTudo';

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
  } = useArcadeStore();

  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [hubStep, setHubStep] = useState<HubStep>(1);
  const [gameSessionKey, setGameSessionKey] = useState(0);
  const [shopOpen, setShopOpen] = useState(false);
  const [scoresOpen, setScoresOpen] = useState(false);
  const [gameOverInfo, setGameOverInfo] = useState<PendingGameOver | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    preloadCharacterImages();
  }, []);

  useEffect(() => {
    setSoundEnabled(state.soundEnabled);
  }, [state.soundEnabled]);

  useEffect(() => {
    const handleFirstInteraction = () => {
      unlockAudio();
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
    window.addEventListener('pointerdown', handleFirstInteraction);
    window.addEventListener('keydown', handleFirstInteraction);
    return () => {
      window.removeEventListener('pointerdown', handleFirstInteraction);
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

  const handleStartGame = useCallback((gameId: GameId) => {
    setGameOverInfo(null);
    setShopOpen(false);
    setScoresOpen(false);
    setGameSessionKey((k) => k + 1);
    setActiveGame(gameId);
  }, []);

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
    setGameOverInfo(null);
    setGameSessionKey((k) => k + 1);
  }, [playSound]);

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
    bestScore: bestScoreForActive,
  };

  return (
    <div
      className={`flex min-h-[100dvh] w-full flex-col ${
        activeGame ? 'game-shell' : 'overscroll-y-none'
      }`}
    >
      <TopBar
        coins={state.coins}
        difficulty={state.difficulty}
        soundEnabled={state.soundEnabled}
        inGame={activeGame !== null}
        showBack={activeGame === null && hubStep > 1}
        currentGameTitle={currentGameMeta?.title}
        onChangeDifficulty={setDifficulty}
        onToggleSound={handleToggleSound}
        onBack={handleTopBarBack}
        onSecretTap={handleUnlockAllSecret}
        onButtonClick={handleButtonClick}
      />

      {toast ? (
        <div className="pointer-events-none fixed left-1/2 top-[max(5.2rem,calc(env(safe-area-inset-top)+4.25rem))] z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 animate-pop-in rounded-2xl border-[3px] border-white bg-gradient-to-r from-emerald-400 to-cyan-500 px-5 py-2.5 text-center font-display text-sm font-extrabold text-white shadow-xl sm:text-base">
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
          onStepChange={setHubStep}
          onSelectPlayer={(p) => setPlayer(p, true)}
          onSelectCharacter={setCharacter}
          onChangeDifficulty={setDifficulty}
          onBuyCharacter={handleBuyCharacter}
          onStartGame={handleStartGame}
          onOpenShop={() => setShopOpen(true)}
          onOpenHighScores={() => setScoresOpen(true)}
          onButtonClick={handleButtonClick}
        />
      ) : (
        <div className="safe-x-sm safe-bottom-sm flex min-h-0 flex-1 flex-col pt-1.5 sm:px-3 sm:pb-3 sm:pt-2">
          <div
            className="relative mx-auto flex h-full min-h-0 w-full max-w-6xl flex-1 select-none overflow-hidden rounded-[1.35rem] border-[3px] border-white bg-slate-900 shadow-[0_8px_0_rgba(15,23,42,0.22),0_16px_32px_rgba(15,23,42,0.28)] sm:rounded-[1.8rem] sm:border-4"
            onContextMenu={(e) => e.preventDefault()}
          >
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
            ) : (
              <CortaTudo key={`corta-${state.difficulty}-${gameSessionKey}`} {...commonGameProps} />
            )}
          </div>
        </div>
      )}

      <ShopModal
        open={shopOpen}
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
        onPlayAgain={handlePlayAgain}
        onBackToHub={() => {
          playSound('button');
          handleBackToHub();
        }}
      />
    </div>
  );
}

export default App;
