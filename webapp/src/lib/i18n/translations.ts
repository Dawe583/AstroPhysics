import type { Language } from "./types";

export const csTranslations: Record<string, string> = {};

export const getTranslationDict = (language: Language): Record<string, string> =>
  language === "cs" ? csTranslations : {};
