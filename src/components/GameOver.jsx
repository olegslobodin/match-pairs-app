import { t } from '../i18n';
import './GameOver.css';

export default function GameOver({ level, reason, onRetry, onMainMenu }) {
  return (
    <div className="game-over">
      <div className="gameover-icon">😔</div>
      <h2 className="gameover-title">{t('gameOverTitle')}</h2>
      <p className="gameover-reason">
        {reason === 'time' ? t('gameOverTime') : t('gameOverAttempts')}
      </p>
      <p className="gameover-level">{t('gameOverLevel', level + 1)}</p>
      <button className="gameover-button" onClick={onRetry}>
        {t('tryAgain')}
      </button>
      <button className="gameover-menu-button" onClick={onMainMenu}>
        {t('mainMenu')}
      </button>
    </div>
  );
}
