import React, {createContext, useContext, useLayoutEffect, useState} from 'react';
import {english} from './english.js';

const storageKey = 'sco-language-v1';
const translate = (text, language) => language === 'en' && Object.prototype.hasOwnProperty.call(english, text) ? english[text] : text;
const LanguageContext = createContext(null);

export function LanguageProvider({children}) {
  const [language, setLanguage] = useState(() => {
    try {
      return window.localStorage.getItem(storageKey) === 'en' ? 'en' : 'so';
    } catch {
      return 'so';
    }
  });
  useLayoutEffect(() => {
    document.documentElement.lang = language;
    try {
      window.localStorage.setItem(storageKey, language);
    } catch {}
  }, [language]);
  return (
    <LanguageContext.Provider value={{language, setLanguage, t: text => translate(text, language)}}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function LanguageToggle() {
  const {language, setLanguage} = useLanguage();
  const next = language === 'en' ? 'so' : 'en';
  const label = next === 'en' ? 'English' : 'Soomaali';
  return (
    <button
      type="button"
      className="language-toggle"
      lang={next}
      aria-label={next === 'en' ? 'Switch to English' : 'U beddel Soomaali'}
      onClick={() => setLanguage(next)}
      translate="no"
    >
      <span className="language-full">{label}</span>
      <span className="language-short" aria-hidden="true">{next.toUpperCase()}</span>
    </button>
  );
}
