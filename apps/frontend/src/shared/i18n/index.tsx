import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../api';
import { isAuthenticated } from '../auth/token';
import { en, type Dict } from './en';
import { mn } from './mn';

export type { Dict };
export type Lang = 'mn' | 'en';

const DICTS: Record<Lang, Dict> = { mn, en };
const STORAGE_KEY = 'veritas.lang';

// The language chosen in this browser, or null if none was
const savedLang = (): Lang | null => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'en' || saved === 'mn' ? saved : null;
  } catch {
    return null;
  }
};

const saveLang = (lang: Lang) => {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Private mode or storage full; the choice lasts for this visit
  }
};

const LangContext = createContext<{
  lang: Lang;
  t: Dict;
  setLang: (lang: Lang) => void;
  // What to tell the server when signing in: a language chosen here, if any
  chosen: Lang | null;
  // After signing in: take on the account's language
  adoptLang: (lang: Lang) => void;
} | null>(null);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [chosen, setChosen] = useState<Lang | null>(savedLang);
  const lang = chosen ?? 'mn';
  const { pathname } = useLocation();
  // The admin panel is English only
  const pageLang = pathname.startsWith('/admin') ? 'en' : lang;

  // Screen readers, capitalisation and the font in index.css go by this
  useEffect(() => {
    document.documentElement.lang = pageLang;
  }, [pageLang]);

  const adoptLang = (next: Lang) => {
    setChosen(next);
    saveLang(next);
  };

  const setLang = (next: Lang) => {
    adoptLang(next);
    // Emails follow the switch too. If this fails, signing in next sends it.
    if (isAuthenticated())
      api.put('/auth/language', { lang: next }).catch(() => undefined);
  };

  return (
    <LangContext.Provider
      value={{ lang, t: DICTS[lang], setLang, chosen, adoptLang }}
    >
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
