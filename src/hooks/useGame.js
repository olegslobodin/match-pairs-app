import { useState, useCallback, useRef, useEffect } from 'react';
import { FLIP_DELAY_MS } from '../config/levels';

function shuffleArray(arr) {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function createCards(levelConfig) {
  const { emojis, pairs } = levelConfig;
  const selected = emojis.slice(0, pairs);
  const cards = selected.flatMap((emoji, idx) => [
    { id: idx * 2, pairId: idx, emoji, state: 'face-down' },
    { id: idx * 2 + 1, pairId: idx, emoji, state: 'face-down' },
  ]);
  return shuffleArray(cards);
}

function calculateStars(score, maxScore) {
  const ratio = maxScore > 0 ? score / maxScore : 0;
  if (ratio >= 0.8) return 3;
  if (ratio >= 0.5) return 2;
  return 1;
}

export function useGame(levels) {
  const [currentLevel, setCurrentLevel] = useState(0);
  const [cards, setCards] = useState([]);
  const [attemptsLeft, setAttemptsLeft] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [gameStatus, setGameStatus] = useState('idle');
  const [revealedKeys, setRevealedKeys] = useState([]);
  const [score, setScore] = useState(0);
  const [levelScore, setLevelScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const flippedRef = useRef([]);
  const lockedRef = useRef(false);
  const timerRef = useRef(null);

  const totalPairs = levels[currentLevel]?.pairs || 0;

  const startLevel = useCallback((levelIndex) => {
    const level = levels[levelIndex];
    if (!level) return;
    setCurrentLevel(levelIndex);
    setCards(createCards(level));
    setAttemptsLeft(level.maxAttempts);
    setTimeLeft(level.timeLimit);
    setGameStatus('playing');
    setLevelScore(0);
    setCombo(0);
    setMatchedPairs(0);
    flippedRef.current = [];
    lockedRef.current = false;
  }, [levels]);

  const startGame = useCallback(() => {
    setRevealedKeys([]);
    setScore(0);
    startLevel(0);
  }, [startLevel]);

  const resumeFromLevel = useCallback((levelIndex, savedScore, savedKeys) => {
    setRevealedKeys(savedKeys || []);
    setScore(savedScore || 0);
    startLevel(levelIndex);
  }, [startLevel]);

  const retryLevel = useCallback(() => {
    startLevel(currentLevel);
  }, [startLevel, currentLevel]);

  const nextLevel = useCallback(() => {
    startLevel(currentLevel + 1);
  }, [startLevel, currentLevel]);

  const stopGame = useCallback(() => {
    setGameStatus('idle');
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Timer
  useEffect(() => {
    if (gameStatus !== 'playing') {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setGameStatus('game-over');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [gameStatus]);

  const flipCard = useCallback((cardId) => {
    if (lockedRef.current) return;
    if (gameStatus !== 'playing') return;
    if (flippedRef.current.some((c) => c.id === cardId)) return;

    const card = cards.find((c) => c.id === cardId);
    if (!card || card.state !== 'face-down') return;

    // Haptic on tap
    try {
      window.Telegram?.WebApp?.HapticFeedback?.impactOccurred('light');
    } catch {}

    setCards((prev) =>
      prev.map((c) => (c.id === cardId ? { ...c, state: 'face-up' } : c))
    );

    flippedRef.current = [...flippedRef.current, card];

    if (flippedRef.current.length === 2) {
      lockedRef.current = true;
      const [first, second] = flippedRef.current;

      if (first.pairId === second.pairId) {
        // Match!
        setTimeout(() => {
          setCards((curr) => {
            const newCards = curr.map((c) =>
              c.pairId === first.pairId ? { ...c, state: 'matched' } : c
            );
            if (newCards.every((c) => c.state === 'matched')) {
              setGameStatus('level-complete');
            }
            return newCards;
          });

          setCombo((prev) => {
            const newCombo = prev + 1;
            // Score: base 100 + combo bonus
            const comboBonus = Math.min(newCombo - 1, 5) * 25;
            const points = 100 + comboBonus;
            setLevelScore((s) => s + points);
            setScore((s) => s + points);
            return newCombo;
          });
          setMatchedPairs((p) => p + 1);

          flippedRef.current = [];
          lockedRef.current = false;

          try {
            window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred('success');
          } catch {}
        }, 300);
      } else {
        // Mismatch
        setTimeout(() => {
          setCards((curr) =>
            curr.map((c) =>
              c.id === first.id || c.id === second.id
                ? { ...c, state: 'face-down' }
                : c
            )
          );
          setCombo(0); // Reset combo streak
          flippedRef.current = [];
          lockedRef.current = false;

          try {
            window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred('error');
          } catch {}

          setAttemptsLeft((prev) => {
            const next = prev - 1;
            if (next <= 0) {
              setGameStatus('game-over');
            }
            return next;
          });
        }, FLIP_DELAY_MS);
      }
    }
  }, [gameStatus, cards]);

  const completeLevel = useCallback((keyPart) => {
    // Add time bonus to score
    const timeBonus = timeLeft * 10;
    const attemptBonus = attemptsLeft * 20;
    setScore((s) => s + timeBonus + attemptBonus);
    setLevelScore((s) => s + timeBonus + attemptBonus);

    setRevealedKeys((prev) => [...prev, keyPart]);
    if (currentLevel >= levels.length - 1) {
      setGameStatus('finished');
    }
  }, [currentLevel, levels, timeLeft, attemptsLeft]);

  // Calculate stars for current level
  const levelConfig = levels[currentLevel];
  const maxPossibleScore = levelConfig
    ? (() => {
        // Perfect match score: combo builds from 0, caps at 5
        let matchScore = 0;
        for (let i = 0; i < levelConfig.pairs; i++) {
          matchScore += 100 + Math.min(i, 5) * 25;
        }
        return matchScore + levelConfig.timeLimit * 10 + levelConfig.maxAttempts * 20;
      })()
    : 1;
  const stars = calculateStars(levelScore, maxPossibleScore);

  return {
    cards,
    currentLevel,
    attemptsLeft,
    timeLeft,
    gameStatus,
    revealedKeys,
    score,
    levelScore,
    stars,
    combo,
    matchedPairs,
    totalPairs,
    levelConfig,
    totalLevels: levels.length,
    startGame,
    resumeFromLevel,
    retryLevel,
    nextLevel,
    stopGame,
    flipCard,
    completeLevel,
  };
}
