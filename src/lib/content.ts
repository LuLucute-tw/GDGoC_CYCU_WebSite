import { DEFAULT_LOCALE, type Locale } from "../i18n/locales";

/**
 * 內容 JSON 的來源，依序嘗試：
 * 1. 內容主機 static.gdg-cycu.org（幹部在這裡更新內容，不需重新部署網站）；
 * 2. 隨網站一起部署的備援副本 public/data/（`${BASE_URL}data/`）。
 * 內容主機無法連線、被 CORS 擋下、出錯，或還沒有這個檔案（例如英文版）時，改讀備援副本。
 */
export const CONTENT_ORIGIN = "https://static.gdg-cycu.org/";

export function contentUrls(path: string): readonly string[] {
  return [`${CONTENT_ORIGIN}data/${path}`, `${import.meta.env.BASE_URL}data/${path}`];
}

/** 檔案不存在（例如尚未建立的月份行事曆）。 */
export class ContentNotFoundError extends Error {
  constructor(readonly path: string) {
    super(`Content file not found: ${path}`);
    this.name = "ContentNotFoundError";
  }
}

/** 在 Windows 編輯器存檔的內容可能帶 \r\n；統一成 \n，打字機效果與換行才一致。 */
function normalizeNewlines(value: unknown): unknown {
  if (typeof value === "string") return value.replace(/\r\n?/g, "\n");
  if (Array.isArray(value)) return value.map(normalizeNewlines);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, normalizeNewlines(item)]));
  return value;
}

/**
 * 讀取一份內容 JSON（來源順序見 contentUrls）。
 * cache: "no-cache" 讓瀏覽器每次向伺服器確認版本，更新 JSON 後不需等快取過期。
 * 404 或回傳 text/html（SPA fallback，包含 Vite dev server）視為該來源沒有這個檔案；
 * 沒有任何來源成功時：只要有一個來源明確回報「沒有這個檔案」就丟出 ContentNotFoundError
 * （例如內容主機被 CORS 擋下、備援副本也沒有該月份 → 行事曆顯示沒有活動），否則丟出最後的錯誤。
 */
export async function loadJson(path: string): Promise<unknown> {
  let failure: unknown = null;
  let notFound = false;
  for (const url of contentUrls(path)) {
    try {
      const response = await fetch(url, { cache: "no-cache" });
      if (response.status === 404 || response.headers.get("content-type")?.includes("text/html")) { notFound = true; continue; }
      if (!response.ok) throw new Error(`Failed to load ${url}: HTTP ${response.status}`);
      return normalizeNewlines(await response.json());
    } catch (error) {
      failure = error;
    }
  }
  throw notFound || failure === null ? new ContentNotFoundError(path) : failure;
}

/**
 * zh-TW 是原始內容（public/data/…）；其他語言放在 public/data/<locale>/ 下、路徑相同。
 * 某語言的檔案還沒建立時，改讀原始 zh-TW 檔，避免例如新增月份行事曆後英文版顯示「沒有活動」。
 */
export async function loadLocalizedJson(path: string, locale: Locale): Promise<unknown> {
  if (locale === DEFAULT_LOCALE) return loadJson(path);
  try {
    return await loadJson(`${locale}/${path}`);
  } catch (error) {
    if (error instanceof ContentNotFoundError) return loadJson(path);
    throw error;
  }
}
