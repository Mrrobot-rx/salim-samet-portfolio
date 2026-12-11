/**
 * useLanguage Hook
 * Manages current locale and provides translation function
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { translations, type SupportedLocale, type TranslationKeys, translate as translateFn, getTranslations } from '../locales';

const STORAGE_KEY = 'salim-portfolio-locale';

export function useLanguage() {
  // Initialize from localStorage or browser language
  const [locale, setLocaleState] = useState<SupportedLocale>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(STORAGE_KEY) as SupportedLocale | null;
      if (stored && translations[stored]) return stored;

      // Detect browser language
      const browserLang = navigator.language.toLowerCase();
      if (browserLang.startsWith('ar')) return 'ar';
      if (browserLang.startsWith('fr')) return 'fr';
      if (browserLang.startsWith('de')) return 'de';
    }
    return 'en';
  });

  // Persist to localStorage
  const setLocale = useCallback((newLocale: SupportedLocale) => {
    setLocaleState(newLocale);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, newLocale);
    }
  }, []);

  // Apply locale to document
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
      document.documentElement.dir = locale.startsWith('ar') ? 'rtl' : 'ltr';
    }
  }, [locale]);

  // Translation function
  const t = useMemo(() => getTranslations(locale), [locale]);

  // Helper to translate nested keys
  const translate = useCallback((key: string) => translateFn(locale, key), [locale]);

  return {
    locale,
    setLocale,
    t,
    translate,
  };
}

/**
 * Hook for getting translations without locale state
 * Useful for components that only need to read translations
 */
export function useTranslations(locale?: SupportedLocale) {
  const { locale: currentLocale } = useLanguage();
  const targetLocale = locale ?? currentLocale;
  return useMemo(() => getTranslations(targetLocale), [targetLocale]);
}

export default useLanguage;