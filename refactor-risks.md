# Refactor Risks

> 原為第一階段分析文件（重構前唯讀分析）。**2026-12-09 已更新為重構完成後的狀態**：每一項加上「現況」，檔案位置與行號改為現行程式碼（`style.css` 已拆成 `src/styles/base.css` 與 `src/styles/game/*.css`）。
> 標記：**【事實】** 讀原始碼或實際執行已確認；**【推測】** 依程式碼推論、未實際執行。
> 所有路徑相對於專案根目錄。commit 編號可用 `git show <hash>` 查看。
> 相關文件：[architecture-map.md](architecture-map.md)、[dependency-map.md](dependency-map.md)、[refactor-plan.md](refactor-plan.md)

---

## A. 開工前已存在的問題（非重構造成）

| ID | 問題（重構前） | 現況 |
|---|---|---|
| P1 | `package.json` 寫 `"public-google-sheets-parser": "^16..0"`（非合法 semver），與 `package-lock.json` 不一致 | ✅ 已修（`78871bb`）；之後內容改用 JSON，該套件已經核准移除（`6360d86`） |
| P2 | 3 個測試仍以舊版 JSON 網址 stub `fetch`，但當時程式用 Google Sheets | ✅ Phase 0.3 實際執行確認（25 個測試中 9 個失敗），`00c063f` 修正；內容改回 JSON 後（`c29dc74`）測試改為直接以 `public/data` 為 fixture |
| P3 | `CONTENT.md` 與程式不符（資料來源、「時間集中於 boot-sequence.ts」） | ✅ 內容已改回 JSON（`c29dc74`）、開機 cue 時間已集中（`3f2d197`）、`CONTENT.md` 已同步（`ea9c79c`） |
| P4 | `public/data/**`、`public/data.zip` 執行期未使用卻會被公開 | ✅ `public/data/**` 現在是執行期內容來源；`public/data.zip`（與 `public/data` 內容完全相同）已移除（`9b68c1f`），可由 git 歷史找回 |
| P5 | 專案目錄不是 git repo，重構沒有回滾點 | ✅ 已 `git init`（`7b244db`），每個步驟一個 commit；**尚未設定 remote、尚未 push** |
| P6 | import 寫在檔案底部（可運作，僅風格問題） | ⏸ 未處理：`src/features/quiz/components/QuizFeedbackScreen.tsx:22-23`（Phase 4 只做空白格式調整） |
| P7 | 舊版 `script.js`、`questions.js`、`plot.js` 未被載入，與現役 `style.css` 並列容易誤判 | 部分解決：`style.css` 已不存在（拆入 `src/styles/`）；三個舊 JS 仍在根目錄，`README.md` 已註明為未載入的舊版 |
| P8 | 遊戲各畫面固定位置的「← BACK TO CLUB」蓋住頂列左側（Home 的 GDGoC 標誌、story／module／quiz 頂列標籤），桌機與手機皆然 | ✅ 已修（`dab06c4`）：`src/styles/app.css` 讓頂列避開按鈕；600px 以下標籤移到按鈕下方一列 |
| P9 | `npm audit` 11 個漏洞（皆在 devDependencies） | ✅ 已修（`86ad400`）：同主版本升級 vite／vitest／eslint／typescript-eslint，audit 0 |
| P10 | MOTION OFF 時網站 Section 的捲動進場動畫仍會播放；首次造訪不跟隨 OS「減少動態效果」 | ✅ 已修（`2b237b6`、`4a4e2e5`） |

## B. 重構風險登錄

| ID | 風險 | 相關檔案（現行） | 嚴重度 | 現況／緩解 |
|---|---|---|---|---|
| R1 | **開機過場**橫跨 TSX 計時器、CSS 動畫與網站 class 選取器；任一處改名、改時序、改 DOM 結構即破壞 | `src/app/App.tsx`、`src/features/ending/components/EndingScreen.tsx`、`src/features/ending/boot-sequence.ts`、`src/styles/boot-completion.css`、`ClubHero.tsx`、`SiteHeader.tsx` | 高 | 仍存在。Phase 6.1 新增 `src/app/App.boot-contract.test.tsx`（被選取 class 契約＋各階段實際 DOM），並以 7 種刻意破壞驗證測試會失敗 |
| R2 | **CSS 匯入順序與覆寫**（`!important` 原 22 處，目前 25 處，其中 14 處在 `reduced-motion.css`）；重排會改變權重（例：nav RWD 覆寫） | `src/styles/index.css`、`src/styles/site.css:688`、`src/styles/experience.css:33` | 高 | 仍存在。Phase 5 拆檔時維持原順序，以 clean build SHA-256 與 computed-style 比對證明無變化；README 標註「不可重排」 |
| R3 | `style.css` 被當成 legacy 刪除或移動 → 遊戲失去樣式、`:root` tokens 消失 | （原）`style.css` | — | ✅ 已解除：tokens 在 `src/styles/tokens.css`，其餘拆入 `src/styles/base.css` 與 `src/styles/game/*.css`，`style.css` 已刪除（`b7410de`） |
| R4 | reduced-motion 規則分散多處，合併時可能改變開機過場的 reduced 行為 | `src/styles/reduced-motion.css`、`src/styles/boot-completion.css:148-150`（`[data-boot-motion]`） | 中 | ✅ 已集中（`527206d`），開機過場自己的規則保留在 boot-completion.css；以 motion 相關測試＋10 種 MOTION/OS 情境（CDP）驗證 |
| R5 | **內容管線**改動同時影響網站、遊戲、行事曆與測試；欄位契約改變需同步通知內容維護者 | `src/lib/content.ts`、`src/hooks/useJsonResource.ts`、`src/hooks/useMonthlyCalendar.ts`、`src/data/content-loader.ts`、`CONTENT.md` | 高 | 仍存在。內容來源已由 Google Sheets 改為 `public/data/**/*.json`（`c29dc74`），欄位契約記在 CONTENT.md |
| R6 | 改 cookie / localStorage key 名稱 → 既有訪客重新被強制導入遊戲、失去偏好 | `src/lib/storage.ts`、`src/audio/AudioUIProvider.tsx:4`、`src/motion/MotionUIProvider.tsx:4` | 中 | 仍存在；重構期間 key 未改 |
| R7 | 統一 token 時合併近似色造成可見色差 | `src/styles/tokens.css`（檔尾註解列出候選） | 中 | 未合併（需視覺審查，屬改版） |
| R8 | 把 `.club-site` scoped tokens 提升到 `:root` 時撞名 | `src/styles/tokens.css` | — | ✅ 已提升（`baa8861`），保留 `--site-*`／`--gdg-*` 前綴，computed-style 0 差異 |
| R9 | 抽共用 Button 時遺失音效副作用、`aria-pressed`、`aria-label` 或 `type="button"` | `src/components/ui/Button.tsx`、`CyberButton.tsx`、`QuizScreen.tsx`、`HomeScreen.tsx`、`ClubSite.tsx:24`、`MotionToggle.tsx`、`SoundToggle.tsx` | 中 | ✅ Phase 3.5 只統一原生語意（`Button.test.tsx`），音效觸發方式保持原樣 |
| R10 | 移除或改寫 `Game.tsx` 的 `key` 重掛載 → 打字機不重播、進場動畫不觸發 | `src/features/game/components/Game.tsx:29` | 中 | 仍存在；視為行為契約，未改動 |
| R11 | 測試以中文文案、heading、按鈕名稱、class 名稱定位；改文案或 class 即紅燈 | 所有 `*.test.ts(x)` | 中 | 仍存在 |
| R12 | React 19 專屬 API 限制版本 | `useEffectEvent`：`ClubSite.tsx`、`EndingScreen.tsx`、`useTypewriter.ts`；`<Context value>`：兩個 Provider、`ClubSite.tsx:24`；`inert`：`App.tsx:40` | 中 | 仍存在；不降版 |
| R13 | 包裝資源 hook 時傳入 inline `validate` → 無限重抓 | `src/hooks/useJsonResource.ts:19` | 中 | Phase 6.2 決定不改程式碼，於 CONTENT.md 記載「validate 必須是穩定的函式」 |
| R14 | `EndingScreen` 寫死的毫秒值與測試精確對時 | `src/features/ending/boot-sequence.ts`、`EndingScreen.tsx:9`（`BOOT_SERVICES`）、`EndingScreen.test.tsx`、`App.boot.test.tsx` | 中 | 4 個 cue 時間已集中到 `boot-sequence.ts`（`3f2d197`，值不變）；10 筆 `BOOT_SERVICES` 依 Phase 6.1 決定留在元件內 |
| R15 | 搬動 `.club-logo` / `.club-brand__mark` 到網站專屬檔案時，遊戲 Home 與開機畫面的 Logo 樣式消失 | `src/styles/club-logo.css`、`HomeScreen.tsx:11`、`EndingScreen.tsx:71` | — | ✅ 已移到共用層 `club-logo.css`（`d086c7f`） |
| R16 | BACK TO CLUB 的寬度與頂列留白（`--game-exit-clearance: 158px`）是兩處獨立的數字 | `src/styles/app.css` | 低 | 新增於 `dab06c4`；改按鈕文字或字級時需同步調整 |

## C. 可能破壞既有功能的具體點（快速檢查表）

- 改名任何一個 class：`.club-brand`、`.club-header`、`.club-hero__copy`、`.club-hero__visual`、`.community-stats`、`.content-loading`、`.club-site-stage*`、`.boot-*`、`.calendar-day`、`.is-today`、`.game-scene`、`.game-exit`、`.game-topbar`、`.site-header`。
- 調整 `src/styles/index.css` 的 `@import` 順序（包含 `game/*.css` 之間的順序）。
- 改動 `Game.tsx` 的 `key`、`App.tsx` 的 `inert` / `aria-hidden` / 焦點還原。
- 修改 cookie / localStorage key。
- 修改 `public/data` 的檔名、路徑或欄位（見 CONTENT.md）。
- 修改中文文案或按鈕文字（測試定位依據；「← BACK TO CLUB」另影響頂列留白）。
- 移除 `AudioUIProvider` 包覆（多個元件會 throw）。

## D. 待確認清單（原第一階段問題）

1. ✅ P1 修正後 `npm ci` 可成功；`typecheck`／`lint`／`test`／`build` 每階段實際執行並記錄。
2. ✅ P2 三個測試檔在 Phase 0.3 實際失敗（9／25），已修正。
3. ✅ `public/data/**` 為執行期內容來源；`public/data.zip` 已移除；`script.js`、`questions.js`、`plot.js` 保留在根目錄（未決定刪除）。
4. ⏸ 部署目標與 `BASE_URL`：專案內仍無部署設定檔，未確認。
5. ✅ 本次重構只做結構整理、不改版（使用者規則）；BACK TO CLUB 重疊修正與兩個 motion 修正是個別核准的行為修正。
6. ✅ 不再使用 Google Sheet；內容以 `public/data` 的 JSON 維護（CONTENT.md）。
7. 遊戲（紫／青）與網站（Google 四色）兩套配色目前並存於 `tokens.css`，未收斂。
8. ✅ Phase 0 的 `git init` 與 `package.json` 修改已經使用者授權並完成。
