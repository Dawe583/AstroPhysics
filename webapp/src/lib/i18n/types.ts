export type Language = "cs" | "en";

export interface Translation {
  language: Language;
  languageName: string;
  direction: "ltr" | "rtl";
  translations: Record<string, string>;
}

export const LANGUAGES: Language[] = ["cs", "en"];
