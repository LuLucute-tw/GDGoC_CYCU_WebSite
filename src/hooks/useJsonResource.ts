import { useEffect, useState } from "react";
import { loadJson } from "../lib/content";

/**
 * 讀取並驗證一份 public/data 下的 JSON；retry() 會重新向伺服器請求。
 * validate 會列在 effect 依賴中，請傳入模組層級的穩定函式（例如 content-loader 的 parse 函式）。
 */
export function useJsonResource<T>(path: string, validate: (value: unknown) => T) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ key: string; data?: T; error?: string }>();
  const key = `${path}:${attempt}`;
  useEffect(() => {
    let active = true;
    void loadJson(path)
      .then(validate)
      .then(data => { if (active) setResult({ key, data }); })
      .catch(() => { if (active) setResult({ key, error: "內容載入失敗，請確認連線後重試。" }); });
    return () => { active = false; };
  }, [path, key, validate]);
  return { data: result?.key === key ? result.data : undefined, error: result?.key === key ? result.error : undefined, retry: () => setAttempt(n => n + 1) };
}
