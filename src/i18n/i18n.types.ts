import { createContext } from "react";
import { DEFAULT_LOCALE, type Locale } from "./locales";
import { MESSAGES, type Messages } from "./messages";

export interface I18nValue {
  readonly locale: Locale;
  readonly messages: Messages;
  readonly setLocale: (locale: Locale) => void;
}

/** Without a provider (isolated component tests) everything renders in the original zh-TW copy. */
export const I18nContext = createContext<I18nValue>({ locale: DEFAULT_LOCALE, messages: MESSAGES[DEFAULT_LOCALE], setLocale: () => undefined });
