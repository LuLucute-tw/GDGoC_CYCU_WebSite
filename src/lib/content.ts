import { DEFAULT_LOCALE, type Locale } from "../i18n/locales";

/** 內容 JSON 放在 public/data/，部署後位於 `${BASE_URL}data/`。 */
export function contentUrl(path: string): string {
  return `${import.meta.env.BASE_URL}data/${path}`;
}

/** 檔案不存在（例如尚未建立的月份行事曆）。 */
export class ContentNotFoundError extends Error {
  constructor(readonly path: string) {
    super(`Content file not found: ${path}`);
    this.name = "ContentNotFoundError";
  }
}

/**
 * 讀取 public/data 下的 JSON。
 * cache: "no-cache" 讓瀏覽器每次向伺服器確認版本，幹部更新 JSON 後不需等快取過期。
 * 找不到檔案時，靜態主機通常回 404；部分主機（包含 Vite dev server）會改回 index.html，兩者都視為不存在。
 */
export async function loadJson(path: string): Promise<unknown> {
  const response = await fetch(contentUrl(path), { cache: "no-cache" });
  if (response.status === 404 || response.headers.get("content-type")?.includes("text/html")) throw new ContentNotFoundError(path);
  if (!response.ok) throw new Error(`Failed to load ${path}: HTTP ${response.status}`);
  return response.json();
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
