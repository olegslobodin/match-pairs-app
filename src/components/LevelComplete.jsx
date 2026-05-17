import { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { t } from '../i18n';
import './LevelComplete.css';

export default function LevelComplete({ level, sectorText, onNext, onMainMenu, isFinal, totalLevels, levelScore, stars }) {
  const [displayedChars, setDisplayedChars] = useState(0);

  // Confetti on mount
  useEffect(() => {
    confetti({ particleCount: 80, spread: 60, origin: { y: 0.7 } });
  }, []);

  useEffect(() => {
    if (!sectorText) return;
    setDisplayedChars(0);
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setDisplayedChars(i);
      if (i >= sectorText.length) clearInterval(interval);
    }, 60);
    return () => clearInterval(interval);
  }, [sectorText]);

  const starsDisplay = '⭐'.repeat(stars) + '☆'.repeat(3 - stars);

  return (
    <div className="level-complete">
      <div className="complete-icon">🎉</div>
      <h2 className="complete-title">{t('levelCompleteTitle', level + 1, totalLevels)}</h2>
      <div className="complete-stars">{starsDisplay}</div>
      <p className="complete-score">{t('scoreLabel', levelScore)}</p>
      <p className="complete-subtitle">{t('levelCompleteSubtitle')}</p>
      <div className="key-reveal">
        <span className="key-text">
          {sectorText.slice(0, displayedChars)}
          <span className="key-cursor">|</span>
        </span>
      </div>
      <button className="complete-button" onClick={onNext}>
        {isFinal ? t('seeFullKey') : t('nextLevel')}
      </button>
      {!isFinal && onMainMenu && (
        <button className="complete-menu-button" onClick={onMainMenu}>
          {t('mainMenu')}
        </button>
      )}
    </div>
  );
}
