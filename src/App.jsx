import { useState, useEffect, useMemo, useCallback } from 'react';
import { useGame } from './hooks/useGame';
import { useTelegram } from './hooks/useTelegram';
import { parseGameConfig } from './utils/secretKey';
import { generateLevels } from './config/levels';
import { setLanguage, t } from './i18n';
import StartScreen from './components/StartScreen';
import GameBoard from './components/GameBoard';
import GameHeader from './components/GameHeader';
import LevelComplete from './components/LevelComplete';
import GameOver from './components/GameOver';
import FinalScreen from './components/FinalScreen';
import EditorScreen from './components/EditorScreen';
import LangSwitch from './components/LangSwitch';
import './App.css';

export default function App() {
  const [screen, setScreen] = useState('start');
  const [, forceUpdate] = useState(0);
  const { showMainButton, hideMainButton, saveScore, loadScore, challengeFriends, canShare } = useTelegram();
  const [bestScore, setBestScore] = useState(null);
  const [savedGame, setSavedGame] = useState(null);
  const [gameConfig, setGameConfig] = useState(null);
  const [configLoading, setConfigLoading] = useState(true);

  // Re-render on language change
  useEffect(() => {
    const handler = () => forceUpdate((n) => n + 1);
    window.addEventListener('langchange', handler);
    return () => window.removeEventListener('langchange', handler);
  }, []);

  // Load config (async — may fetch from worker)
  useEffect(() => {
    parseGameConfig().then((config) => {
      if (config?.lang) setLanguage(config.lang);
      setGameConfig(config);
      setConfigLoading(false);
    });
  }, []);

  const levels = useMemo(
    () => generateLevels(gameConfig ? gameConfig.sectors.length : 0, {
      cardStyle: gameConfig?.cardStyle,
      customImages: gameConfig?.customImages,
    }),
    [gameConfig]
  );

  const {
    cards,
    currentLevel,
    attemptsLeft,
    timeLeft,
    gameStatus,
    levelConfig,
    totalLevels,
    score,
    levelScore,
    stars,
    combo,
    matchedPairs,
    totalPairs,
    revealedKeys,
    startGame,
    resumeFromLevel,
    retryLevel,
    nextLevel,
    stopGame,
    flipCard,
    completeLevel,
  } = useGame(levels);

  const [showGiveUp, setShowGiveUp] = useState(false);

  // Load best score and saved game on mount
  useEffect(() => {
    const key = `best_${levels.length}`;
    loadScore(key).then((data) => {
      if (data?.score) setBestScore(data.score);
    });
    loadScore('savedGame').then((data) => {
      if (data && data.totalLevels === levels.length) {
        setSavedGame(data);
      }
    });
  }, [levels.length, loadScore]);

  // Save game progress on level complete or failure/give-up
  const saveGameProgress = useCallback(() => {
    const data = {
      levelIndex: currentLevel,
      score,
      revealedKeys,
      totalLevels: levels.length,
    };
    saveScore('savedGame', data);
    setSavedGame(data);
  }, [currentLevel, score, revealedKeys, levels.length, saveScore]);

  const clearSavedGame = useCallback(() => {
    saveScore('savedGame', null);
    setSavedGame(null);
  }, [saveScore]);

  // Telegram WebApp integration
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (tg) {
      tg.ready();
      tg.expand();
      try { tg.disableVerticalSwipes(); } catch {}
    }
  }, []);

  // Manage Telegram BackButton
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg) return;

    if (screen === 'start') {
      tg.BackButton?.hide();
    } else {
      tg.BackButton?.show();
    }

    const handler = () => {
      if (screen === 'editor') {
        setScreen('start');
      } else if (screen === 'playing') {
        handleGiveUp();
      } else if (screen === 'game-over' || screen === 'level-complete') {
        setScreen('start');
      }
    };

    tg.BackButton?.onClick(handler);
    return () => tg.BackButton?.offClick(handler);
  }, [screen]);

  // MainButton management per screen
  useEffect(() => {
    if (screen === 'level-complete' && currentLevel < totalLevels - 1) {
      showMainButton(t('nextLevel'), handleLevelNext);
    } else if (screen === 'finished') {
      showMainButton(t('challengeFriends'), handleChallenge);
    } else {
      hideMainButton();
    }
    return () => hideMainButton();
  }, [screen, currentLevel, totalLevels]);

  // Sync game status to screen
  useEffect(() => {
    if (gameStatus === 'playing') {
      setScreen('playing');
    } else if (gameStatus === 'level-complete') {
      setScreen('level-complete');
      saveGameProgress();
    } else if (gameStatus === 'game-over') {
      setScreen('game-over');
      saveGameProgress();
    } else if (gameStatus === 'finished') {
      setScreen('finished');
      clearSavedGame();
      // Save best score
      const key = `best_${levels.length}`;
      if (!bestScore || score > bestScore) {
        saveScore(key, { score });
        setBestScore(score);
      }
    }
  }, [gameStatus]);

  const handleStart = () => {
    clearSavedGame();
    startGame();
  };

  const handleContinue = () => {
    if (savedGame) {
      resumeFromLevel(savedGame.levelIndex, savedGame.score, savedGame.revealedKeys);
    }
  };

  const handleLevelNext = () => {
    const sector = gameConfig.sectors[currentLevel];
    completeLevel(sector?.text || '');
    if (currentLevel < totalLevels - 1) {
      nextLevel();
    }
  };

  const handleRestart = () => {
    setScreen('start');
  };

  const handleMainMenu = () => {
    stopGame();
    saveGameProgress();
    setScreen('start');
  };

  // Main menu from level-complete: save progress at next level
  const handleLevelCompleteMainMenu = () => {
    const sector = gameConfig.sectors[currentLevel];
    const nextKeys = [...revealedKeys, sector?.text || ''];
    const data = {
      levelIndex: currentLevel + 1,
      score,
      revealedKeys: nextKeys,
      totalLevels: levels.length,
    };
    saveScore('savedGame', data);
    setSavedGame(data);
    stopGame();
    setScreen('start');
  };

  const handleGiveUp = () => {
    setShowGiveUp(true);
  };

  const handleGiveUpConfirm = () => {
    setShowGiveUp(false);
    stopGame();
    saveGameProgress();
    setScreen('start');
  };

  const handleGiveUpCancel = () => {
    setShowGiveUp(false);
  };

  const handleChallenge = () => {
    const text = t('totalScore', score);
    challengeFriends(text);
  };

  const gameOverReason = timeLeft <= 0 ? 'time' : 'attempts';

  if (configLoading) {
    return <div className="loading-screen">⏳</div>;
  }

  if (screen === 'start') {
    return (
      <>
        <LangSwitch />
        <StartScreen
          onStart={handleStart}
          hasConfig={!!gameConfig}
          onOpenEditor={() => setScreen('editor')}
          bestScore={bestScore}
          savedGame={savedGame}
          onContinue={handleContinue}
        />
      </>
    );
  }

  if (screen === 'editor') {
    return (
      <>
        <LangSwitch />
        <EditorScreen onBack={() => setScreen('start')} initialConfig={gameConfig} />
      </>
    );
  }

  if (screen === 'playing') {
    return (
      <>
        <LangSwitch />
        <div className="game-container">
          <GameHeader
            level={currentLevel}
            timeLeft={timeLeft}
            attemptsLeft={attemptsLeft}
            totalLevels={totalLevels}
            matchedPairs={matchedPairs}
            totalPairs={totalPairs}
            combo={combo}
            onGiveUp={handleGiveUp}
          />
          <GameBoard
            cards={cards}
            columns={levelConfig?.columns || 4}
            onFlip={flipCard}
            isCustomImages={levelConfig?.isCustomImages}
          />
        </div>
        {showGiveUp && (
          <div className="giveup-overlay">
            <div className="giveup-dialog">
              <h3 className="giveup-title">{t('giveUpTitle')}</h3>
              <p className="giveup-message">{t('giveUpMessage')}</p>
              <div className="giveup-actions">
                <button className="giveup-confirm" onClick={handleGiveUpConfirm}>
                  {t('giveUpConfirm')}
                </button>
                <button className="giveup-cancel" onClick={handleGiveUpCancel}>
                  {t('giveUpCancel')}
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  if (screen === 'level-complete') {
    const sector = gameConfig.sectors[currentLevel];
    return (
      <>
        <LangSwitch />
        <LevelComplete
          level={currentLevel}
          sectorText={sector?.text || ''}
          onNext={handleLevelNext}
          onMainMenu={handleLevelCompleteMainMenu}
          isFinal={currentLevel >= totalLevels - 1}
          totalLevels={totalLevels}
          levelScore={levelScore}
          stars={stars}
        />
      </>
    );
  }

  if (screen === 'game-over') {
    return (
      <>
        <LangSwitch />
        <GameOver
          level={currentLevel}
          reason={gameOverReason}
          onRetry={retryLevel}
          onMainMenu={handleMainMenu}
        />
      </>
    );
  }

  if (screen === 'finished') {
    return (
      <>
        <LangSwitch />
        <FinalScreen
          keys={gameConfig.keys}
          successMessage={gameConfig.successMessage}
          onRestart={handleRestart}
          totalScore={score}
          onChallenge={canShare ? handleChallenge : null}
        />
      </>
    );
  }

  return null;
}
