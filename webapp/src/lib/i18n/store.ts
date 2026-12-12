import { create } from "zustand";
import type { Language } from "./types";
import { csTranslations } from "./translations";
import { buildEnTranslations } from "./translations-en";

interface I18nState {
  language: Language;
  dictionary: Record<string, string> | null;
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

function translate(key: string, params?: Record<string, string>): string {
  const { language, dictionary } = useI18n.getState();
  const dict = language === "en" ? dictionary : csTranslations;
  let value = dict?.[key] || key;
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      value = value.replace(new RegExp(`{${k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}}`, "g"), () => String(v));
    });
  }
  return value;
}

function createTranslator() {
  return (key: string, params?: Record<string, string>) => translate(key, params);
}

let enDictionaryPromise: Promise<Record<string, string>> | null = null;

export async function loadEnDictionary(): Promise<void> {
  enDictionaryPromise ??= import("./translations-en").then((module) => module.buildEnTranslations());
  try {
    const dictionary = await enDictionaryPromise;
    if (useI18n.getState().dictionary !== dictionary) {
      useI18n.setState({ dictionary, t: createTranslator() });
    }
  } catch {
    enDictionaryPromise = null;
  }
}

export const useI18n = create<I18nState>((set) => ({
  language: getInitialLanguage(),
  dictionary: import.meta.env.MODE === "test" ? buildEnTranslations() : null,
  setLanguage: (lang: Language) => {
    set({ language: lang });
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch { /* ignore */ }
    if (typeof document !== "undefined") {
      document.documentElement.lang = lang;
      document.documentElement.dir = "ltr";
    }
    if (lang === "en") void loadEnDictionary();
  },
  t: createTranslator(),
}));

if (useI18n.getState().language === "en" && !useI18n.getState().dictionary) {
  void loadEnDictionary();
}
