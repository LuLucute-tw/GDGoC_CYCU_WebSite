/** Supported UI and content languages. zh-TW is the original copy; every other locale is a translation of it. */
export const LOCALES = ["zh-TW", "en"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "zh-TW";
export const LOCALE_PREFERENCE_KEY = "gdgoc:locale";

export function isLocale(value: unknown): value is Locale {
  return LOCALES.includes(value as Locale);
}

/** The visitor's explicit language choice, or null when they have never used the toggle. */
export function readStoredLocale(): Locale | null {
  try {
    const stored = localStorage.getItem(LOCALE_PREFERENCE_KEY);
    return isLocale(stored) ? stored : null;
  } catch { return null; }
}

/**
 * First browser language that is Chinese or English decides; any Chinese variant maps to zh-TW
 * (the only Chinese copy). A browser that lists neither gets English; no language info at all keeps zh-TW.
 */
export function browserLocale(languages: readonly string[] = readBrowserLanguages()): Locale {
  for (const language of languages) {
    const tag = language.toLowerCase();
    if (tag.startsWith("zh")) return "zh-TW";
    if (tag.startsWith("en")) return "en";
  }
  return languages.length ? "en" : DEFAULT_LOCALE;
}

function readBrowserLanguages(): readonly string[] {
  try {
    if (navigator.languages?.length) return navigator.languages;
    return navigator.language ? [navigator.language] : [];
  } catch { return []; }
}
