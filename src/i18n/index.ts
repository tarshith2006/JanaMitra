import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { en } from './locales/en.ts';
import { hi } from './locales/hi.ts';
import { te } from './locales/te.ts';

const savedLang =
  typeof window !== 'undefined' ? window.localStorage.getItem('gramseva_lang') || 'en' : 'en';

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    te: { translation: te },
    hi: { translation: hi },
  },
  lng: ['en', 'te', 'hi'].includes(savedLang) ? savedLang : 'en',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

export function setAppLanguage(lang: 'en' | 'te' | 'hi'): void {
  i18n.changeLanguage(lang);
  if (typeof window !== 'undefined') {
    window.localStorage.setItem('gramseva_lang', lang);
    document.documentElement.lang = lang;
  }
}

export default i18n;
