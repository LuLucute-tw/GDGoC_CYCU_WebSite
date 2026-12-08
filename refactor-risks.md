# Refactor Risks

> 第一階段分析文件（唯讀分析，未修改任何程式碼）。
> 標記：**【事實】** 讀原始碼已確認；**【推測】** 依程式碼推論、未實際執行；**【待確認】** 需執行或詢問才能確定。
> 所有路徑相對於專案根目錄。分析時未安裝 `node_modules`，**未執行任何測試或 build**。
> 相關文件：[architecture-map.md](architecture-map.md)、[dependency-map.md](dependency-map.md)、[refactor-plan.md](refactor-plan.md)


> **2026-12-09 更新：內容來源已由 Google Sheets 改回 `public/data/**/*.json`**（commit「refactor(content): load site and game content from public/data JSON」）。
> 本文件中提到的 `src/lib/sheets.ts`、`src/hooks/useSheetResource.ts`、`src/test/sheets.ts`、`parseQuestionsSheet`、`parseStorySheet`、`loadSheet` 已刪除，
> 改為 `src/lib/content.ts`（`loadJson`）、`src/hooks/useJsonResource.ts`，`useMonthlyCalendar` 改為每月讀一個檔案。
> 與 Sheets 相關的風險／步驟（P2、R5、R13、dependency-map 第 9–11 項等）以當時狀態保留供追溯；現行資料流見 architecture-map.md §5.3。

---

## A. 開工前已存在的問題（非重構造成）

| ID | 問題 | 檔案 | 標記 |
|---|---|---|---|
| P1 | `package.json` 寫 `"public-google-sheets-parser": "^16..0"`（非合法 semver），`package-lock.json` 寫 `^1.6.0` 並解析為 1.6.0，兩者不一致 | `package.json:18`、`package-lock.json:11,3159-3163` | 不一致為【事實】；`npm install` / `npm ci` 是否失敗【待確認】 |
| P2 | 3 個測試仍以舊版 JSON 網址 stub `fetch`，但程式已改用 Google Sheets（gviz 格式）。`CalendarSection.test` 甚至斷言呼叫 `/data/calendar/2026-09.json` | `src/features/site/tests/CalendarSection.test.tsx:8-17,37,46`、`src/features/game/tests/Game.test.tsx:14`、`src/app/App.boot.test.tsx:13` | stub 內容為【事實】；這些測試目前會失敗【推測／待確認】。對照：`src/features/site/tests/ClubSite.test.tsx` 已改用 `src/test/sheets.ts` 的 `sheetFetch` |
| P3 | `CONTENT.md` 仍描述以 `public/data/*.json` 維護內容、「時間集中於 boot-sequence.ts」，與現況不符 | `CONTENT.md:3-6,21` | 事實 |
| P4 | `public/data/**`、`public/data.zip` 執行期未使用，但位於 `public/` 會被複製到 build 輸出而公開 | `public/` | 未使用為【事實】；是否刻意保留【待確認】 |
| P5 | 專案目錄不是 git repo，重構沒有回滾點 | 專案根目錄 | 事實 |
| P6 | import 寫在檔案底部（可運作，僅風格問題） | `src/features/quiz/components/QuizFeedbackScreen.tsx:9-10` | 事實 |
| P7 | 舊版 `script.js`、`questions.js`、`plot.js` 未被載入，但留在根目錄；與 `style.css`（現役）並列容易誤判 | 根目錄、`README.md:18` | 事實 |

## B. 重構風險登錄

| ID | 風險 | 相關檔案 | 嚴重度 | 標記 | 緩解 |
|---|---|---|---|---|---|
| R1 | **開機過場**橫跨 TSX 計時器、CSS 動畫與網站 class 選取器；任一處改名、改時序、改 DOM 結構即破壞 | `src/app/App.tsx`、`src/features/ending/components/EndingScreen.tsx`、`src/features/ending/boot-sequence.ts`、`src/styles/boot-completion.css`、`src/features/site/components/ClubHero.tsx`、`src/features/site/components/SiteHeader.tsx` | 高 | 事實 | 單人負責；先建立「被選取 class 契約清單」；保留 `App.boot.test.tsx`、`EndingScreen.test.tsx` |
| R2 | **CSS 匯入順序與覆寫**（`!important` 共 22 處）；拆檔、重排或改 CSS Modules 會改變權重（例：nav RWD 覆寫） | `src/styles/index.css`、`src/styles/site.css:177`、`src/styles/experience.css:33` | 高 | 事實 | 先建立視覺基準截圖；一次只搬一個區塊並比對 |
| R3 | `style.css` 被當成 legacy 刪除或移動 → 遊戲所有畫面失去樣式、`:root` tokens 消失影響全站 | `style.css`、`src/styles/index.css:1` | 高 | 事實 | 文件明示其為現役；搬遷時同步更新 `@import` |
| R4 | 全域 `html[data-motion="reduced"] *` 與另外 4 處 reduced-motion 規則疊加；合併時可能讓開機過場的 reduced 行為改變（測試要求 reduced 仍保留 console 與 5 秒 Logo） | `style.css:1329-1336`、`src/styles/site.css:195`、`src/styles/effects.css:302`、`src/styles/experience.css:37-40`、`src/styles/boot-completion.css:149-153` | 中高 | 事實 | 統一後跑 motion 相關測試＋手動切換 MOTION ON/OFF |
| R5 | **內容管線**改動同時影響三個分頁與測試替身；Sheet 欄位契約改變需同步通知內容維護者 | `src/lib/sheets.ts`、`src/hooks/useSheetResource.ts`、`src/hooks/useMonthlyCalendar.ts`、`src/data/content-loader.ts`、`src/test/sheets.ts` | 高 | 事實 | 列為最後階段，不與 UI 重構並行；欄位契約凍結 |
| R6 | 改 cookie / localStorage key 名稱 → 既有訪客重新被強制導入遊戲、失去音效／動畫偏好 | `src/lib/storage.ts`、`src/audio/AudioUIProvider.tsx:4`、`src/motion/MotionUIProvider.tsx:4` | 中 | 事實 | key 視為公開契約；如需改名必須寫遷移讀取 |
| R7 | 統一 token 時合併近似色造成可見色差（如 `--muted #9da5c0` vs `--site-muted #9ba6bd`、四種淺藍） | `style.css:1-23`、`src/styles/site.css:1-15` | 中 | 推測 | 先建立「別名」不改值，視覺審查後再收斂 |
| R8 | 把 `.club-site` scoped tokens 提升到 `:root` 時與遊戲 tokens 撞名 | `src/styles/site.css:1-15` | 低中 | 目前無同名為【事實】 | 提升時保留命名空間前綴 |
| R9 | 抽共用 Button 時遺失音效副作用、`aria-pressed`、`aria-label` 或 `type="button"` | `src/components/ui/CyberButton.tsx`、`src/features/quiz/components/QuizScreen.tsx`、`src/features/home/components/HomeScreen.tsx`、`src/features/site/components/ClubSite.tsx:23`、`MotionToggle.tsx`、`SoundToggle.tsx` | 中 | 推測 | 先決定音效策略（元件內建 vs 事件委派）再抽元件 |
| R10 | 移除或改寫 `Game.tsx` 的 `key` 重掛載 → 打字機不重播、進場動畫不觸發、元件內部 state 殘留 | `src/features/game/components/Game.tsx:25` | 中 | 事實（依賴存在）；實際視覺影響【推測】 | 視為行為契約 |
| R11 | 測試以中文文案、heading、按鈕名稱、class 名稱定位；改文案或 class 即紅燈 | 所有 `*.test.ts(x)` | 中 | 事實 | 改動前先列出被斷言的字串／class |
| R12 | React 19 專屬 API 限制版本與替代方案 | `useEffectEvent`：`ClubSite.tsx`、`EndingScreen.tsx`、`useTypewriter.ts`；`<Context value>`：兩個 Provider、`ClubSite.tsx`；`inert`：`App.tsx:39` | 中 | 事實 | 不降版 |
| R13 | 抽出 `useSheetResource` 呼叫或包裝時傳入 inline `validate` → 無限重抓 | `src/hooks/useSheetResource.ts:15` | 中 | 推測 | 文件化「validate 必須穩定」或改為 ref |
| R14 | `EndingScreen` 寫死的毫秒值與測試精確對時；調整時序常數會連帶改測試 | `src/features/ending/components/EndingScreen.tsx`、`src/features/ending/EndingScreen.test.tsx`、`src/app/App.boot.test.tsx` | 中 | 事實 | 先把常數集中到 `boot-sequence.ts`（不改值），再談調整 |
| R15 | 搬動 `.club-logo` / `.club-brand__mark` 到網站專屬檔案時，遊戲 Home 與開機畫面的 Logo 樣式消失 | `src/styles/site.css:38-40`、`HomeScreen.tsx:8`、`EndingScreen.tsx:71` | 中 | 事實 | 搬到共用層 |

## C. 可能破壞既有功能的具體點（快速檢查表）

- 改名任何一個 class：`.club-brand`、`.club-header`、`.club-hero__copy`、`.club-hero__visual`、`.community-stats`、`.content-loading`、`.club-site-stage*`、`.boot-*`、`.calendar-day`、`.is-today`、`.game-scene`。
- 調整 `src/styles/index.css` 的 `@import` 順序。
- 刪除／移動 `style.css`。
- 改動 `Game.tsx` 的 `key`、`App.tsx` 的 `inert` / `aria-hidden` / 焦點還原。
- 修改 cookie / localStorage key。
- 修改 Sheet 名稱（`club`、`game`、`calendar`）或欄位。
- 改動 `SPREADSHEET_ID` 預設值（`src/lib/sheets.ts:4`）。
- 修改中文文案或按鈕文字（測試定位依據）。
- 移除 `AudioUIProvider` 包覆（多個元件會 throw）。

## D. 待確認清單

1. 在 P1 狀態下 `npm install` 能否成功；`npm run validate` 的目前結果（需先能安裝）。
2. P2 三個測試目前是否失敗、失敗原因是否如推測。
3. `public/data/**`、`public/data.zip`、`script.js`、`questions.js`、`plot.js` 能否移除或移到非公開位置（測試仍以 `public/data` 為 fixture）。
4. 部署目標與 `BASE_URL`（專案內無部署設定檔可查）。
5. 重構範圍是否包含視覺改版，或只做結構整理（決定 token 收斂策略）。
6. Google Sheet 欄位契約能否變動、由誰維護。
7. 遊戲（紫／青）與網站（Google 四色）兩套視覺是否要保留為兩個主題。
8. 是否接受在 Phase 0 執行 `git init` 並修改 `package.json`（屬於設定檔修改，需另行授權）。
