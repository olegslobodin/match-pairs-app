import { useState, useEffect, useRef, useCallback } from 'react';
import { t } from '../i18n';
import { base64UrlEncode, CONFIG_API_URL } from '../utils/secretKey';
import { PACK_NAMES, EMOJI_PACKS, MAX_PAIRS } from '../config/levels';
import './EditorScreen.css';

const BOT_LINK = 'https://t.me/card_clicker_bot/app';

const DEFAULT_CONFIG = {
  keysSeparator: '-',
  keys: ['my-secret-key'],
  successMessage: 'Congratulations!\nYou found the key!',
  lang: 'en',
  cardStyle: 'fruits',
  customImages: [],
};

export default function EditorScreen({ onBack, initialConfig }) {
  const startConfig = initialConfig
    ? {
        keysSeparator: initialConfig.keysSeparator || DEFAULT_CONFIG.keysSeparator,
        keys: initialConfig.keys || DEFAULT_CONFIG.keys,
        successMessage: initialConfig.successMessage || DEFAULT_CONFIG.successMessage,
        lang: initialConfig.lang || DEFAULT_CONFIG.lang,
        cardStyle: initialConfig.cardStyle || DEFAULT_CONFIG.cardStyle,
        customImages: initialConfig.customImages || [],
      }
    : DEFAULT_CONFIG;

  const [tab, setTab] = useState('form'); // form | json
  const [config, setConfig] = useState(startConfig);
  const [jsonText, setJsonText] = useState(() => {
    const clean = { ...startConfig };
    if (!clean.customImages?.length) delete clean.customImages;
    if (clean.cardStyle === 'fruits') delete clean.cardStyle;
    return JSON.stringify(clean, null, 2);
  });
  const [isValid, setIsValid] = useState(true);
  const [generatedLink, setGeneratedLink] = useState('');
  const [linkLoading, setLinkLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const debounceRef = useRef(null);

  // Raw text state for multi-line fields (preserves trailing newlines)
  const [keysText, setKeysText] = useState(startConfig.keys.join('\n'));
  const [imagesText, setImagesText] = useState((startConfig.customImages || []).join('\n'));

  // Track failed image URLs
  const [failedImages, setFailedImages] = useState(new Set());

  // Valid custom images (excluding failed ones)
  const validCustomImages = (config.customImages || []).filter((url) => !failedImages.has(url));

  // Sync config → JSON text
  const syncJsonFromConfig = useCallback((cfg) => {
    const clean = { ...cfg };
    if (!clean.customImages?.length) delete clean.customImages;
    if (clean.cardStyle === 'fruits') delete clean.cardStyle;
    setJsonText(JSON.stringify(clean, null, 2));
  }, []);

  // Generate link: POST config to worker, get short ID, build t.me link
  const generateLink = useCallback(async (cfg, failed) => {
    if (!cfg.keys?.length || !cfg.keysSeparator) {
      setIsValid(false);
      setGeneratedLink('');
      return;
    }
    setIsValid(true);
    const clean = { ...cfg };
    if (clean.customImages?.length) {
      clean.customImages = clean.customImages.filter((u) => !failed.has(u));
    }
    if (!clean.customImages?.length) delete clean.customImages;
    if (clean.cardStyle === 'fruits') delete clean.cardStyle;

    setLinkLoading(true);
    try {
      const res = await fetch(CONFIG_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(clean),
      });
      if (!res.ok) throw new Error('API error');
      const { id } = await res.json();
      setGeneratedLink(`${BOT_LINK}?startapp=${id}`);
    } catch {
      // Fallback: direct URL with base64 config
      const encoded = base64UrlEncode(JSON.stringify(clean));
      const baseUrl = window.location.origin + window.location.pathname;
      const separator = baseUrl.includes('?') ? '&' : '?';
      setGeneratedLink(`${baseUrl}${separator}config=${encoded}`);
    }
    setLinkLoading(false);
  }, []);

  // Debounced link generation
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      generateLink(config, failedImages);
    }, 600);
    return () => clearTimeout(debounceRef.current);
  }, [config, generateLink, failedImages]);

  // Form field handlers
  const updateField = (field, value) => {
    const newConfig = { ...config, [field]: value };
    setConfig(newConfig);
    syncJsonFromConfig(newConfig);
  };

  // JSON tab change
  const handleJsonChange = (text) => {
    setJsonText(text);
    try {
      const parsed = JSON.parse(text);
      if (parsed.keys && Array.isArray(parsed.keys)) {
        const newConfig = { ...DEFAULT_CONFIG, ...parsed };
        setConfig(newConfig);
        setKeysText(newConfig.keys.join('\n'));
        setImagesText((newConfig.customImages || []).join('\n'));
        setIsValid(true);
      } else {
        setIsValid(false);
      }
    } catch {
      setIsValid(false);
    }
  };

  const handleCopy = async () => {
    if (!generatedLink) return;
    try {
      await navigator.clipboard.writeText(generatedLink);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = generatedLink;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = () => {
    if (!generatedLink) return;
    if (navigator.share) {
      navigator.share({ url: generatedLink }).catch(() => {});
    } else {
      handleCopy();
    }
  };

  // Preview emojis based on selected card style
  const getPreviewEmojis = () => {
    if (config.cardStyle === 'custom' && validCustomImages.length) {
      return validCustomImages.slice(0, MAX_PAIRS);
    }
    const pack = EMOJI_PACKS[config.cardStyle || 'fruits'] || EMOJI_PACKS.fruits;
    return pack.slice(0, MAX_PAIRS);
  };
  const previewEmojis = getPreviewEmojis();
  const isPreviewImages = config.cardStyle === 'custom' && validCustomImages.length > 0;

  // Calculate level count
  const getLevelCount = () => {
    if (!config.keys?.length || !config.keysSeparator) return 0;
    return config.keys.reduce((sum, key) => sum + key.split(config.keysSeparator).length, 0);
  };
  const levelCount = getLevelCount();

  return (
    <div className="editor-screen">
      <button className="editor-back" onClick={onBack}>
        {t('editorBack')}
      </button>
      <h2 className="editor-title">{t('editorTitle')}</h2>

      {/* Tabs */}
      <div className="editor-tabs">
        <button className={`editor-tab ${tab === 'form' ? 'active' : ''}`} onClick={() => setTab('form')}>
          {t('editorTabForm')}
        </button>
        <button className={`editor-tab ${tab === 'json' ? 'active' : ''}`} onClick={() => setTab('json')}>
          {t('editorTabJson')}
        </button>
      </div>

      {/* Form Tab */}
      {tab === 'form' && (
        <div className="editor-form">
          <label className="editor-label">{t('editorKeys')}</label>
          <textarea
            className="editor-input"
            value={keysText}
            onChange={(e) => {
              const raw = e.target.value;
              setKeysText(raw);
              const keys = raw.split('\n').filter((line) => line.length > 0);
              updateField('keys', keys.length > 0 ? keys : ['']);
            }}
            rows={3}
            placeholder="key1&#10;key2"
          />

          <label className="editor-label">{t('editorSeparator')}</label>
          <input
            className="editor-input"
            value={config.keysSeparator}
            onChange={(e) => updateField('keysSeparator', e.target.value)}
          />
          {levelCount > 0 && (
            <p className="editor-hint">{t('editorLevelsHint', levelCount)}</p>
          )}

          <label className="editor-label">{t('editorMessage')}</label>
          <textarea
            className="editor-input"
            value={config.successMessage}
            onChange={(e) => updateField('successMessage', e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.stopPropagation();
              }
            }}
            rows={2}
          />

          {/* Victory preview inline */}
          <div className="editor-inline-preview">
            <div className="preview-victory-icon">🏆</div>
            <div className="preview-victory-message">{config.successMessage || '—'}</div>
            <div className="preview-victory-keys">
              {config.keys.map((key, i) => (
                <div key={i} className="preview-victory-key">{key}</div>
              ))}
            </div>
          </div>

          <label className="editor-label">{t('editorLang')}</label>
          <select
            className="editor-input"
            value={config.lang || 'en'}
            onChange={(e) => updateField('lang', e.target.value)}
          >
            <option value="en">English</option>
            <option value="ru">Русский</option>
          </select>

          <label className="editor-label">{t('editorCardStyle')}</label>
          <select
            className="editor-input"
            value={config.cardStyle || 'fruits'}
            onChange={(e) => updateField('cardStyle', e.target.value)}
          >
            {PACK_NAMES.map((name) => (
              <option key={name} value={name}>{t(`pack${name[0].toUpperCase()}${name.slice(1)}`)}</option>
            ))}
            <option value="custom">{t('packCustom')}</option>
          </select>

          {/* Card style preview inline */}
          <div className="editor-preview-grid">
            {previewEmojis.map((item, i) => (
              <div key={i} className="editor-preview-card">
                {isPreviewImages ? (
                  <img
                    src={item}
                    alt=""
                    className="editor-preview-img"
                    onError={() => setFailedImages((prev) => new Set([...prev, item]))}
                  />
                ) : (
                  <span>{item}</span>
                )}
              </div>
            ))}
          </div>

          {config.cardStyle === 'custom' && (
            <>
              <label className="editor-label">{t('editorCustomImages')}</label>
              <textarea
                className="editor-input"
                value={imagesText}
                onChange={(e) => {
                  const raw = e.target.value;
                  setImagesText(raw);
                  const urls = raw.split(/[\n\s]+/).filter(Boolean);
                  setFailedImages(new Set());
                  updateField('customImages', urls);
                }}
                rows={4}
                placeholder="https://example.com/img1.png&#10;https://example.com/img2.png"
              />
              <p className="editor-hint">
                {t('editorImagesCount', validCustomImages.length, MAX_PAIRS)}
              </p>
            </>
          )}
        </div>
      )}

      {/* JSON Tab */}
      {tab === 'json' && (
        <div className="editor-json">
          <textarea
            className={`editor-textarea ${!isValid ? 'invalid' : ''}`}
            value={jsonText}
            onChange={(e) => handleJsonChange(e.target.value)}
            spellCheck={false}
            rows={14}
          />
          {!isValid && <p className="editor-error">{t('editorInvalidJson')}</p>}
        </div>
      )}

      {/* Link output */}
      {linkLoading && (
        <div className="editor-link-section">
          <p className="editor-hint">⏳ {t('editorGenerating')}</p>
        </div>
      )}
      {!linkLoading && generatedLink && (
        <div className="editor-link-section">
          <label className="editor-label">{t('editorLinkLabel')}</label>
          <div className="editor-link-box">
            <span className="editor-link-text">{generatedLink}</span>
          </div>
          <div className="editor-actions">
            <button className="editor-copy-btn" onClick={handleCopy}>
              {copied ? t('editorCopiedLink') : t('editorCopyLink')}
            </button>
            <button className="editor-share-btn" onClick={handleShare}>
              {t('editorShareLink')}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
