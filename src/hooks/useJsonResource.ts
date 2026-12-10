import { useEffect, useState } from "react";
import { loadLocalizedJson } from "../lib/content";
import { useI18n } from "../i18n/useI18n";
import type { Locale } from "../i18n/locales";

interface ResourceState<T> {
  readonly path: string;
  readonly locale: Locale;
  readonly attempt: number;
  readonly data?: T;
  readonly failed?: boolean;
}

/**
 * 讀取並驗證一份 public/data 下、目前語言的 JSON；retry() 會重新向伺服器請求。
 * validate 會列在 effect 依賴中，請傳入模組層級的穩定函式（例如 content-loader 的 parse 函式）。
 * 切換語言時，新語言的檔案載入完成前繼續顯示原本的內容（不回到載入畫面，遊戲進度也不會因重新掛載而遺失）；
 * 新語言載入失敗時保留原本語言的內容。
 */
export function useJsonResource<T>(path: string, validate: (value: unknown) => T) {
  const { locale, messages } = useI18n();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<ResourceState<T>>();
  useEffect(() => {
    let active = true;
    void loadLocalizedJson(path, locale)
      .then(validate)
      .then(data => { if (active) setState({ path, locale, attempt, data }); })
      .catch(() => {
        if (!active) return;
        setState(previous => previous?.path === path && previous.attempt === attempt && previous.data !== undefined
          ? previous
          : { path, locale, attempt, failed: true });
      });
    return () => { active = false; };
  }, [path, locale, attempt, validate]);
  const sameRequest = state?.path === path && state.attempt === attempt;
  return {
    data: sameRequest ? state.data : undefined,
    error: sameRequest && state.locale === locale && state.failed ? messages.loading.failed : undefined,
    retry: () => setAttempt(n => n + 1),
  };
}
