import { t } from '../i18n';
import './GameHeader.css';

export default function GameHeader({ level, timeLeft, attemptsLeft, totalLevels, matchedPairs, totalPairs, combo, onGiveUp }) {
  const timerClass = timeLeft <= 10 ? 'header-timer danger' : 'header-timer';
  const progress = totalPairs > 0 ? (matchedPairs / totalPairs) * 100 : 0;

  return (
    <div className="game-header">
      <div className="header-top-row">
        <div className="header-level">
          {t('levelLabel', level + 1, totalLevels)}
        </div>
        <button className="header-giveup" onClick={onGiveUp} aria-label="Give up">
          {t('giveUpButton')}
        </button>
      </div>
      <div className="header-stats">
        <div className={timerClass}>
          <span className="header-icon">⏱</span>
          <span>{timeLeft}s</span>
        </div>
        <div className="header-attempts">
          <span className="header-icon">❤️</span>
          <span>{attemptsLeft}</span>
        </div>
      </div>
      <div className="header-progress-bar">
        <div className="header-progress-fill" style={{ width: `${progress}%` }} />
      </div>
      {combo >= 2 && (
        <div className="header-combo" key={combo}>
          {t('comboLabel', combo)}
        </div>
      )}
    </div>
  );
}
