import { create } from "zustand";
import type { Language } from "./types";

interface I18nState {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, params?: Record<string, string>) => string;
}

const STORAGE_KEY = "astrophysics-language";

function getInitialLanguage(): Language {
  if (typeof window === "undefined") return "cs";
  try {
    const stored = localStorage.getItem(STORAGE_KEY) as Language | null;
    if (stored === "cs" || stored === "en") return stored;
  } catch { /* ignore */ }
  return "cs";
}

export const useI18n = create<I18nState>((set, get) => ({
  language: getInitialLanguage(),
  setLanguage: (lang: Language) => {
    set({ language: lang });
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch { /* ignore */ }
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
      document.documentElement.dir = "ltr"; // Both CS and EN are LTR
    }
  },
  t: (key: string, params?: Record<string, string>) => {
    const { language } = get();
    const dict = getTranslationDict(language);
    let value = dict[key] || key;
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        value = value.replace(new RegExp(`{${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}}`, "g"), () => String(v));
      });
    }
    return value;
  },
}));

function getTranslationDict(language: Language): Record<string, string> {
  if (language === "en") return enTranslations;
  return csTranslations;
}

// Import translations lazily to avoid circular dependencies
import { csTranslations, enTranslations } from "./translations";
