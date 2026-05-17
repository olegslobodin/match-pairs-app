import { t } from '../i18n';
import './StartScreen.css';

export default function StartScreen({ onStart, hasConfig, onOpenEditor, bestScore, savedGame, onContinue }) {
  return (
    <div className="start-screen">
      <div className="start-logo">🃏</div>
      <h1 className="start-title">{t('startTitle')}</h1>
      <p className="start-description">{t('startDescription')}</p>
      {bestScore > 0 && (
        <p className="start-best-score">{t('startBestScore', bestScore)}</p>
      )}
      <div className="start-rules">
        <div className="rule">{t('startRuleTime')}</div>
        <div className="rule">{t('startRuleAttempts')}</div>
        <div className="rule">{t('startRuleKey')}</div>
      </div>
      {!hasConfig && (
        <p className="start-error">{t('startNoConfig')}</p>
      )}
      {savedGame && hasConfig && (
        <button className="start-continue-button" onClick={onContinue}>
          {t('continueGame')}
        </button>
      )}
      <button
        className="start-button"
        onClick={onStart}
        disabled={!hasConfig}
      >
        {t('startButton')}
      </button>
      <div className="start-or-create">
        <span className="start-or-text">{t('startOrCreate')}</span>
        <button className="start-create-button" onClick={onOpenEditor}>
          {t('startCreateGame')}
        </button>
      </div>
    </div>
  );
}
