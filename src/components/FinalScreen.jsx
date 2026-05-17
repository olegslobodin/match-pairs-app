import { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { t } from '../i18n';
import './FinalScreen.css';

function KeyField({ label, value }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      try {
        window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred('success');
      } catch {}
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = value;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="key-field">
      {label && <div className="key-field-label">{label}</div>}
      <div className="key-field-box">
        <span className="key-field-text">{value}</span>
      </div>
      <button className="key-field-copy" onClick={handleCopy}>
        {copied ? t('copiedButton') : t('copyButton')}
      </button>
    </div>
  );
}

export default function FinalScreen({ keys, successMessage, onRestart, totalScore, onChallenge }) {
  // Big confetti burst on mount
  useEffect(() => {
    const duration = 2000;
    const end = Date.now() + duration;
    const frame = () => {
      confetti({ particleCount: 4, angle: 60, spread: 55, origin: { x: 0 } });
      confetti({ particleCount: 4, angle: 120, spread: 55, origin: { x: 1 } });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  }, []);

  return (
    <div className="final-screen">
      <div className="final-icon">🏆</div>
      <h2 className="final-title">{t('congratulations')}</h2>
      {totalScore > 0 && (
        <p className="final-total-score">{t('totalScore', totalScore)}</p>
      )}
      <p className="final-message">{successMessage}</p>
      <div className="final-keys-list">
        {keys.map((key, idx) => (
          <KeyField
            key={idx}
            label={keys.length > 1 ? t('keyLabel', idx + 1) : null}
            value={key}
          />
        ))}
      </div>
      {onChallenge && (
        <button className="final-challenge-button" onClick={onChallenge}>
          {t('challengeFriends')}
        </button>
      )}
      <button className="final-restart-button" onClick={onRestart}>
        {t('playAgain')}
      </button>
    </div>
  );
}
