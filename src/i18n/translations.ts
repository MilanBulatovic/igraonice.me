import srTranslations from "../locales/sr.json";
import enTranslations from "../locales/en.json";

export const translations = {
  sr: srTranslations,
  en: enTranslations,
};

export const defaultLanguage = "sr" as const;

export const supportedLanguages = ["sr", "en"] as const;
