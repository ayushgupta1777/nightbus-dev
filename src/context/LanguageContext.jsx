// ==================== src/context/LanguageContext.jsx ====================
import React, { createContext, useContext, useState, useEffect } from 'react';
import { SUPPORTED_LANGUAGES, TRANSLATIONS, SLIDE_TRANSLATIONS } from '../i18n/translations';

const STORAGE_KEY = 'nightbus_app_language';

const LanguageContext = createContext({
  language: 'en',
  setLanguage: () => {},
  t: (path, fallback = '') => fallback || path,
  translateSlide: (slide) => slide,
  currentLanguageMeta: SUPPORTED_LANGUAGES[0],
  supportedLanguages: SUPPORTED_LANGUAGES,
});

const lookupNested = (obj, path) => {
  if (!obj || !path) return undefined;
  return path.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguageState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && SUPPORTED_LANGUAGES.some((l) => l.code === saved)) {
        return saved;
      }
      if (saved === 'Hindi') return 'hi';
    } catch {}
    return 'en';
  });

  const setLanguage = (code) => {
    const valid = SUPPORTED_LANGUAGES.find((l) => l.code === code)?.code || 'en';
    setLanguageState(valid);
    try {
      localStorage.setItem(STORAGE_KEY, valid);
    } catch {}
  };

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  const t = (path, fallback = '') => {
    const langDict = TRANSLATIONS[language];
    const enDict = TRANSLATIONS.en;
    const hit = lookupNested(langDict, path);
    if (hit !== undefined && hit !== '') return hit;
    const enHit = lookupNested(enDict, path);
    if (enHit !== undefined && enHit !== '') return enHit;
    return fallback || path;
  };

  const translateSlide = (slide) => {
    if (!slide || !slide._id) return slide;
    const pack = SLIDE_TRANSLATIONS[language]?.[slide._id];
    if (!pack) return slide;
    return { ...slide, ...pack };
  };

  const currentLanguageMeta =
    SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        translateSlide,
        currentLanguageMeta,
        supportedLanguages: SUPPORTED_LANGUAGES,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);

export default LanguageContext;
