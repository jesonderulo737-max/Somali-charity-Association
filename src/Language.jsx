import React, {createContext, useContext, useLayoutEffect, useState, useCallback} from 'react';
import {english} from './english.js';
import {arabic} from './arabic.js';
const storageKey = 'sco-language-v1';
export const translate = (text, locale) => locale==='so'?text:locale==='ar'?(arabic[text]??english[text]??text):(english[text]??text);
const LanguageContext = createContext(null);
export function LanguageProvider({children,allowArabic=false}) {
 const [locale,setLocale]=useState(()=>{try{const saved=window.localStorage.getItem(storageKey);return saved==='so'||(allowArabic&&saved==='ar')?saved:'en';}catch{return 'en';}});
 const language=locale==='so'?'so':'en';
 const setLanguage=useCallback(next=>{if(next==='en'||next==='so'||(allowArabic&&next==='ar'))setLocale(next);},[allowArabic]);
 useLayoutEffect(()=>{document.documentElement.lang=locale;document.documentElement.dir=locale==='ar'?'rtl':'ltr';try{if(allowArabic||window.localStorage.getItem(storageKey)!=='ar')window.localStorage.setItem(storageKey,locale);}catch{}},[locale,allowArabic]);
 return <LanguageContext.Provider value={{language,locale,setLanguage,t:text=>translate(text,locale),allowArabic}}>{children}</LanguageContext.Provider>;
}
export function useLanguage(){return useContext(LanguageContext);}
export function LanguageToggle(){
 const {locale,setLanguage,allowArabic}=useLanguage();
 if(!allowArabic){const next=locale==='en'?'so':'en';return <button type="button" className="language-toggle" lang={next} aria-label={next==='en'?'Switch to English':'U beddel Soomaali'} onClick={()=>setLanguage(next)} translate="no"><span className="language-full">{next==='en'?'English':'Soomaali'}</span><span className="language-short" aria-hidden="true">{next.toUpperCase()}</span></button>;}
 return <label className="ngo-language"><span className="sr-only">Language / Luqad / اللغة</span><select value={locale} onChange={event=>setLanguage(event.target.value)} translate="no"><option value="en" lang="en">EN</option><option value="so" lang="so">SO</option><option value="ar" lang="ar">العربية</option></select></label>;
}
