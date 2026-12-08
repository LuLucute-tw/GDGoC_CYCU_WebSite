import PublicGoogleSheetsParser from "public-google-sheets-parser";

/** 公開（知道連結者可檢視）的內容試算表；可用 VITE_GOOGLE_SHEET_ID 覆寫。 */
export const SPREADSHEET_ID: string = import.meta.env.VITE_GOOGLE_SHEET_ID || "1ocxlqvQHydSy8uqs7ROk0JnxW0HQM9d5sf-MdbuanU0";

export type SheetName = "calendar" | "club" | "game";
export type SheetRow = Record<string, string>;

const cache = new Map<SheetName, Promise<SheetRow[]>>();

/**
 * 以 public-google-sheets-parser 讀取分頁，第一列為欄名，每列回傳 { 欄名: 值 }。
 * 一律使用 useFormat，讓日期、時間、數字都以試算表上顯示的文字回傳。
 * 同一分頁的請求會共用；失敗或讀不到資料時清除快取，以便重試。
 */
export function loadSheet(sheetName: SheetName): Promise<SheetRow[]> {
  const cached = cache.get(sheetName);
  if (cached) return cached;
  // 透過 globalThis.fetch 呼叫，避免套件在載入時就綁死 window.fetch。
  const parser = new PublicGoogleSheetsParser(SPREADSHEET_ID, { sheetName, useFormat: true, fetch: url => globalThis.fetch(url) });
  const request = parser.parse().then((rows: unknown[]) => {
    const normalized = rows.map(row => Object.fromEntries(Object.entries(row as Record<string, unknown>).map(([key, value]) => [key.trim(), String(value)])));
    if (!normalized.length) throw new Error(`Sheet "${sheetName}" is empty or unavailable`);
    return normalized;
  });
  cache.set(sheetName, request);
  request.catch(() => cache.delete(sheetName));
  return request;
}

export function clearSheetCache() {
  cache.clear();
}

/**
 * 把 key / value 兩欄的分頁還原成巢狀物件。
 * key 以「.」分隔路徑，數字段代表陣列索引，例如 `activities.0.title`、`opening.1.lines.0`。
 */
export function unflattenRows(rows: readonly SheetRow[]): Record<string, unknown> {
  const root: Record<string, unknown> = {};
  for (const row of rows) {
    const path = row.key?.trim();
    if (!path) continue;
    const segments = path.split(".");
    let node: Record<string, unknown> | unknown[] = root;
    segments.forEach((segment, index) => {
      const slot = /^\d+$/.test(segment) ? Number(segment) : segment;
      const container = node as Record<string | number, unknown>;
      if (index === segments.length - 1) {
        container[slot] = row.value ?? "";
        return;
      }
      if (container[slot] === undefined) container[slot] = /^\d+$/.test(segments[index + 1]) ? [] : {};
      node = container[slot] as Record<string, unknown> | unknown[];
    });
  }
  return root;
}

/** unflattenRows 的反向操作；用來把現有 JSON 匯出成試算表列，也用於測試。 */
export function flattenToRows(value: unknown, prefix = ""): SheetRow[] {
  if (value !== null && typeof value === "object") {
    return Object.entries(value).flatMap(([key, child]) => flattenToRows(child, prefix ? `${prefix}.${key}` : key));
  }
  return [{ key: prefix, value: String(value) }];
}