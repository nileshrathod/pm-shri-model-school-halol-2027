import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import enDict from '../i18n/en.json';
import guDict from '../i18n/gu.json';
import type { BilingualText, Language } from '../types/school';
import { resolveBilingual } from '../lib/utils';

type DictShape = typeof enDict;

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (path: string) => string;
  bi: (text: BilingualText | undefined) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

const STORAGE_KEY = 'pmshri_halol_lang';

function getInitialLang(): Language {
  try {
    const params = new URLSearchParams(window.location.search);
    const urlLang = params.get('lang');
    if (urlLang === 'gu' || urlLang === 'en') {
      return urlLang;
    }
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'gu' || stored === 'en') {
      return stored;
    }
  } catch {
    // ignore storage errors
  }
  return 'en';
}

function lookupPath(dict: DictShape, path: string): string {
  const parts = path.split('.');
  let current: unknown = dict;
  for (const part of parts) {
    if (current && typeof current === 'object' && part in (current as Record<string, unknown>)) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return path;
    }
  }
  return typeof current === 'string' ? current : path;
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(getInitialLang);

  useEffect(() => {
    document.documentElement.setAttribute('lang', lang);
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'en' ? 'gu' : 'en'));
  }, []);

  const t = useCallback(
    (path: string) => {
      const dict = lang === 'gu' ? guDict : enDict;
      const result = lookupPath(dict, path);
      if (result === path && lang === 'gu') {
        return lookupPath(enDict, path);
      }
      return result;
    },
    [lang]
  );

  const bi = useCallback((text: BilingualText | undefined) => resolveBilingual(text, lang), [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t, bi }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
