import { flattenToRows, type SheetName, type SheetRow } from "../lib/sheets";

/** 產生與 Google gviz 端點相同格式的回應文字（第一列為欄名）。 */
export function gvizText(rows: readonly SheetRow[]): string {
  const header = [...new Set(rows.flatMap(row => Object.keys(row)))];
  const table = {
    cols: header.map((_, index) => ({ id: String.fromCharCode(65 + index), label: "", type: "string" })),
    rows: [header, ...rows.map(row => header.map(key => row[key] ?? null))].map(cells => ({ c: cells.map(v => (v === null ? null : { v })) })),
  };
  return `/*O_o*/\ngoogle.visualization.Query.setResponse(${JSON.stringify({ version: "0.6", status: "ok", table })});`;
}

/** 把 JSON 內容轉成 key / value 分頁列。 */
export const keyValueRows = (value: unknown) => flattenToRows(value);

/** 依網址中的 sheet= 參數回傳對應分頁；沒有設定的分頁回傳 null 表示「永不回應」。 */
export function sheetFetch(sheets: Partial<Record<SheetName, readonly SheetRow[] | null>>) {
  return (input: RequestInfo | URL) => {
    const name = new URL(String(input)).searchParams.get("sheet") as SheetName;
    const rows = sheets[name];
    if (rows === null) return new Promise<Response>(() => undefined);
    return Promise.resolve(new Response(gvizText(rows ?? [])));
  };
}