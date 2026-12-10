import { useLayoutEffect, useMemo, useState, type PropsWithChildren } from "react";
import { I18nContext } from "./i18n.types";
import { browserLocale, LOCALE_PREFERENCE_KEY, readStoredLocale, type Locale } from "./locales";
import { MESSAGES } from "./messages";

/**
 * Precedence: a stored LANG choice always wins; otherwise the browser language decides once, at load.
 * Keeps <html lang>, the document title and the meta description in step with the locale.
 */
export function I18nProvider({ children }: PropsWithChildren) {
  const [locale, setLocaleState] = useState<Locale>(() => readStoredLocale() ?? browserLocale());
  const messages = MESSAGES[locale];

  useLayoutEffect(() => {
    document.documentElement.lang = locale;
    document.title = messages.meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", messages.meta.description);
  }, [locale, messages]);

  const value = useMemo(() => ({
    locale,
    messages,
    setLocale: (next: Locale) => {
      try { localStorage.setItem(LOCALE_PREFERENCE_KEY, next); } catch { /* Optional preference. */ }
      setLocaleState(next);
    },
  }), [locale, messages]);

  return <I18nContext value={value}>{children}</I18nContext>;
}
