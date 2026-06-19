import zh from "./zh-CN";
import en from "./en";

export type Locale = "zh-CN" | "en";

const dictionaries: Record<Locale, Record<string, string>> = { "zh-CN": zh, en };

export function translate(key: string, locale: Locale): string {
  return dictionaries[locale]?.[key] ?? key;
}

export function getInitialLocale(): Locale {
  if (typeof window === "undefined") return "zh-CN";
  const stored = localStorage.getItem("blog_locale") as Locale | null;
  if (stored && (stored === "zh-CN" || stored === "en")) return stored;
  // Detect browser language
  const lang = navigator.language;
  if (lang.startsWith("zh")) return "zh-CN";
  return "en";
}

export { zh, en };
