import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { en, type Dict } from './en';
import { mn } from './mn';

export type { Dict };
export type Lang = 'mn' | 'en';

const DICTS: Record<Lang, Dict> = { mn, en };
const STORAGE_KEY = 'veritas.lang';

// Mongolian unless this browser chose English before
const loadLang = (): Lang => {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'en' ? 'en' : 'mn';
  } catch {
    return 'mn';
  }
};

const LangContext = createContext<{
  lang: Lang;
  t: Dict;
  setLang: (lang: Lang) => void;
} | null>(null);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLangState] = useState<Lang>(loadLang);
  const { pathname } = useLocation();
  // The admin panel is English only
  const pageLang = pathname.startsWith('/admin') ? 'en' : lang;

  // Screen readers, capitalisation and the font in index.css go by this
  useEffect(() => {
    document.documentElement.lang = pageLang;
  }, [pageLang]);

  const setLang = (next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Private mode or storage full; the choice lasts for this visit
    }
  };

  return (
    <LangContext.Provider value={{ lang, t: DICTS[lang], setLang }}>
      {children}
    </LangContext.Provider>
  );
};

export const useLang = () => {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error('useLang must be used inside LanguageProvider');
  return ctx;
};

// The current language's texts
export const useT = () => useLang().t;

const OPTIONS: { lang: Lang; short: string; name: string }[] = [
  { lang: 'mn', short: 'МН', name: 'Монгол' },
  { lang: 'en', short: 'EN', name: 'English' },
];

export const LanguageSwitch = () => {
  const { lang, setLang } = useLang();
  return (
    <div className="lang-switch" role="group" aria-label="Хэл / Language">
      {OPTIONS.map((o) => (
        <button
          key={o.lang}
          type="button"
          lang={o.lang}
          aria-label={o.name}
          aria-pressed={lang === o.lang}
          onClick={() => setLang(o.lang)}
        >
          {o.short}
        </button>
      ))}
    </div>
  );
};
