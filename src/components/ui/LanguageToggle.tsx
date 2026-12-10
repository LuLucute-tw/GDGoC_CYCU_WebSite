import { useI18n } from "../../i18n/useI18n";
import { Button } from "./Button";

/** Switches between zh-TW and English; shows the language it switches to (glyph only on narrow screens). */
export function LanguageToggle() {
  const { locale, messages, setLocale } = useI18n();
  return <Button className="ui-toggle lang-toggle" aria-label={messages.controls.languageAction} onClick={() => setLocale(locale === "zh-TW" ? "en" : "zh-TW")}>
    <span className="lang-toggle__glyph" aria-hidden="true">{messages.controls.languageGlyph}</span>
    <span>{messages.controls.languageLabel}</span>
  </Button>;
}
