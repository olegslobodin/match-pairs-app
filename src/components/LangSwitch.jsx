import { useState } from 'react';
import { getLanguage, setLanguage } from '../i18n';
import './LangSwitch.css';

export default function LangSwitch() {
  const [lang, setLang] = useState(getLanguage);

  const toggle = () => {
    const next = lang === 'en' ? 'ru' : 'en';
    setLanguage(next);
    setLang(next);
    // Force re-render of the entire app
    window.dispatchEvent(new Event('langchange'));
  };

  return (
    <button className="lang-switch" onClick={toggle} aria-label="Switch language">
      {lang === 'en' ? 'EN' : 'RU'}
    </button>
  );
}
