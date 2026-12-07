import React, {createContext, useContext, useLayoutEffect, useState} from 'react';
import {english} from './english.js';
import {arabic} from './arabic.js';

const storageKey = 'sco-language-v1';
const locales=['en','ar','so'];
const translate=(text,locale)=>{
 if(locale==='so')return text;
 if(locale==='ar'&&Object.prototype.hasOwnProperty.call(arabic,text))return arabic[text];
 return Object.prototype.hasOwnProperty.call(english,text)?english[text]:text;
};
const LanguageContext = createContext(null);

export function LanguageProvider({children}) {
  const [locale, setLocale] = useState(() => {
    const requested=new window.URLSearchParams(window.location.search).get('lang');
    if(locales.includes(requested))return requested;
    try {
      const saved=window.localStorage.getItem(storageKey);
      return locales.includes(saved)?saved:'en';
    } catch {
      return 'en';
    }
  });
  useLayoutEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale==='ar'?'rtl':'ltr';
    try {
      window.localStorage.setItem(storageKey, locale);
    } catch {}
  }, [locale]);
  function setLanguage(next){
    if(!locales.includes(next))return;
    const url=new window.URL(window.location.href);
    url.searchParams.set('lang',next);
    window.history.replaceState(window.history.state,'',url);
    setLocale(next);
  }
  return (
    <LanguageContext.Provider value={{locale,language:locale==='so'?'so':'en',setLanguage,t:text=>translate(text,locale)}}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function LanguageToggle() {
  const {locale,setLanguage,t}=useLanguage();
  return (
    <select
      className="language-toggle"
      aria-label={t('Luqadda')}
      value={locale}
      onChange={event=>setLanguage(event.target.value)}
      translate="no"
    >
      <option value="en" lang="en">EN</option>
      <option value="ar" lang="ar">AR</option>
      <option value="so" lang="so">SO</option>
    </select>
  );
}
