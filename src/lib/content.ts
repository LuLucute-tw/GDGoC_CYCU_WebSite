import { DEFAULT_LOCALE, type Locale } from "../i18n/locales";

/**
 * 內容 JSON 一律放在內容主機 static.gdg-cycu.org/data/（更新內容不需重新部署網站），網站本身不附副本。
 * 內容主機必須回傳 Access-Control-Allow-Origin，否則瀏覽器會擋下請求、顯示可重試的載入失敗畫面。
 */
export const CONTENT_ORIGIN = "https://static.gdg-cycu.org/";

export function contentUrl(path: string): string {
  return `${CONTENT_ORIGIN}data/${path}`;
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
 * 讀取一份內容 JSON。
 * cache: "no-cache" 讓瀏覽器每次向伺服器確認版本，更新 JSON 後不需等快取過期。
 * 404 或回傳 text/html（SPA fallback）視為檔案不存在（ContentNotFoundError）；連線失敗、CORS 或其他 HTTP 錯誤照常丟出。
 */
export async function loadJson(path: string): Promise<unknown> {
  const url = contentUrl(path);
  const response = await fetch(url, { cache: "no-cache" });
  if (response.status === 404 || response.headers.get("content-type")?.includes("text/html")) throw new ContentNotFoundError(path);
  if (!response.ok) throw new Error(`Failed to load ${url}: HTTP ${response.status}`);
  return normalizeNewlines(await response.json());
}

/**
 * zh-TW 是原始內容（data/…）；其他語言放在 data/<locale>/ 下、路徑相同。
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
