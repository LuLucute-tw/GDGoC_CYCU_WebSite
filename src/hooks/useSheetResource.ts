import { useEffect, useState } from "react";
import { loadSheet, unflattenRows, type SheetName } from "../lib/sheets";

export function useSheetResource<T>(sheetName: SheetName, validate: (value: Record<string, unknown>) => T) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ key: string; data?: T; error?: string }>();
  const key = `${sheetName}:${attempt}`;
  useEffect(() => {
    let active = true;
    void loadSheet(sheetName)
      .then(rows => validate(unflattenRows(rows)))
      .then(data => { if (active) setResult({ key, data }); })
      .catch(() => { if (active) setResult({ key, error: "內容載入失敗，請確認連線後重試。" }); });
    return () => { active = false; };
  }, [sheetName, key, validate]);
  return { data: result?.key === key ? result.data : undefined, error: result?.key === key ? result.error : undefined, retry: () => setAttempt(n => n + 1) };
}