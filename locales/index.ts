import { I18n } from 'i18n-js';
import * as Localization from 'expo-localization';
import ko from './ko';
import en from './en';
import ja from './ja';

// Set the key-value pairs for the different languages
const i18n = new I18n({
  ko,
  en,
  ja,
});

// Set the locale once at the beginning of your app
i18n.locale = Localization.getLocales()[0]?.languageCode ?? 'en';

// When a value is missing from a language it'll fall back to another language with the key present
i18n.enableFallback = true;
i18n.defaultLocale = 'en';

export { i18n };

// Type-safe translation function
export const t = (key: string, options?: any) => {
  return i18n.t(key, options);
};

// Available locales
export const supportedLocales = [
  { code: 'ko', name: '한국어', flag: '🇰🇷' },
  { code: 'en', name: 'English', flag: '🇺🇸' },
  { code: 'ja', name: '日本語', flag: '🇯🇵' },
];

// Get current locale
export const getCurrentLocale = () => i18n.locale;

// Set locale
export const setLocale = (locale: string) => {
  i18n.locale = locale;
};

// Check if locale is RTL
export const isRTL = () => {
  return Localization.isRTL;
};

export default i18n;