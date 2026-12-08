# Refactor Plan

> 第一階段分析文件（唯讀分析，未修改任何程式碼）。**本文件是待審查的提案，尚未開始實作。**
> 標記：**【事實】** 讀原始碼已確認；**【推測】** 依程式碼推論、未實際執行；**【待確認】** 需執行或詢問才能確定。
> 所有路徑相對於專案根目錄。
> 相關文件：[architecture-map.md](architecture-map.md)、[dependency-map.md](dependency-map.md)、[refactor-risks.md](refactor-risks.md)


> **2026-12-09 更新：內容來源已由 Google Sheets 改回 `public/data/**/*.json`**（commit「refactor(content): load site and game content from public/data JSON」）。
> 本文件中提到的 `src/lib/sheets.ts`、`src/hooks/useSheetResource.ts`、`src/test/sheets.ts`、`parseQuestionsSheet`、`parseStorySheet`、`loadSheet` 已刪除，
> 改為 `src/lib/content.ts`（`loadJson`）、`src/hooks/useJsonResource.ts`，`useMonthlyCalendar` 改為每月讀一個檔案。
> 與 Sheets 相關的風險／步驟（P2、R5、R13、dependency-map 第 9–11 項等）以當時狀態保留供追溯；現行資料流見 architecture-map.md §5.3。

---

## 原則

1. **不改行為**：每階段只改結構，不改視覺與互動（視覺改版若需要，另立階段）。
2. **先護欄後重構**：沒有 git、測試可能已失敗（refactor-risks.md P1、P2、P5），必須先建立基準。
3. **一次一層**：tokens → 清理 → 元件 → 頁面 → CSS 歸位 → 高風險模組。
4. **每階段驗收**：`npm run validate` 綠燈＋截圖比對＋手動流程（見文末）。

## 1. 建議重構順序

| Phase | 內容 | 會動到的範圍 | 前置條件 |
|---|---|---|---|
| 0 護欄 | `git init` 建立基準 commit；修正 `package.json` 版本字串（P1）；安裝並執行 `npm run validate` 記錄現況；將 P2 三個測試改用 `src/test/sheets.ts` 的 `sheetFetch`；對網站各 Section、遊戲 8 個 phase、開機過場（`/?preview=boot`）建立桌機／手機截圖基準 | `package.json`、3 個測試檔 | **需使用者另行授權**（會動設定檔與測試） |
| 1 Design Tokens | 新增單一 tokens 來源（建議 `src/styles/tokens.css`，於 `src/styles/index.css` 最前面匯入），**先以別名對應既有值**，再逐檔把字面值換成 token；不改任何 class 名 | 所有 CSS | Phase 0 |
| 2 清理 | 移除未用 tokens、死 class（`.brand-dot .ending-page .ending-terminal .ending-button`）、`@keyframes boot-illuminate`、`style.css` 同檔重複宣告；合併 reduced-motion 規則（行為不變）；把 `EndingScreen` 寫死毫秒集中到 `boot-sequence.ts`（值不變） | CSS、`EndingScreen.tsx`、`boot-sequence.ts` | Phase 1 |
| 3 共用元件 | 依下方「優先抽取的共用元件」順序 | `src/components/**` 與使用處 | Phase 2 |
| 4 逐頁遷移 | 依下方「可獨立遷移的頁面」順序，每頁一個變更 | 單一頁面＋其 CSS 區塊 | Phase 3 對應元件完成 |
| 5 CSS 歸位 | `style.css` 依畫面拆入 `src/styles/`（或與元件同層），`.club-logo`、`.game-experience` 等放到正確層級；維持匯入順序 | CSS 檔案結構 | Phase 4 |
| 6 高風險模組 | 開機過場（R1）、內容管線（R5）、Motion/Audio（R4）—— 各自單獨進行、不與其他階段並行 | 見 refactor-risks.md | Phase 5 |
| 7 文件同步 | 更新 `CONTENT.md`、`README.md` | 文件 | 任意時點 |

## 2. 優先統一的 Design Tokens

| 優先 | Token 群組 | 現況（事實） | 建議 |
|---|---|---|---|
| 1 | 字型 | `--mono/--display/--body` 已在 `style.css:20-22`；`src/styles/site.css:14` 寫字面 `Inter, "Noto Sans TC"` | 改用 `var(--body)`；決定是否載入 Noto Sans TC【待確認】 |
| 2 | Google 品牌色 | `--gdg-blue/red/yellow/green` 只在 `.club-site` 內（`site.css:7-10`）；`experience.css:4,9,22`、`boot-completion.css:83` 寫 `#4285f4` 字面值 | 提升到 `:root` |
| 3 | 背景面 | `#070a12`（`--site-bg`、`boot-completion.css:7`、`site.css:168`）、`#080b16`（`--bg`）、`#080c14`、`#080b13`、`#0d1220`（=`--site-panel` 但以字面值使用）、`#10172a` | 定義 surface 階層 |
| 4 | 文字與線條 | `--muted` vs `--site-muted`、`--line`（未用）vs `--site-line`；淺藍 `#7eb0ff #a3c6ff #9fc5ff #a9c9ff` | 先別名，視覺審查後合併（R7） |
| 5 | 動效 | `--spring-smooth` 已存在但 `site.css:57`、`experience.css:11` 寫字面值；開機時序同時存在 TS 常數與 CSS 變數 | 補齊 duration tokens；時序以 TS 為單一來源 |
| 6 | z-index | 1 / 2 / 50 / 100 / 500 / 700 / 1000 散落 | 定義層級表 |
| 7 | 斷點 | 430 / 600 / 720 / 900 / 1000（＋`max-height: 600`） | CSS 無法以變數寫 media query，先文件化為標準集合，新程式碼只用此集合 |

## 3. 優先抽取的共用元件

| 優先 | 元件 | 來源（事實） | 風險 |
|---|---|---|---|
| 1 | `ContentLoadingState` | `src/features/site/components/ClubSite.tsx:22`、`src/features/game/components/Game.tsx:19` | 低；注意 `App.tsx:33` 依 `.content-loading button` 還原焦點 |
| 2 | `SiteSection`（外殼＋`SectionHeading`），並把 `SectionHeading` 移到 `src/components/` | 六個網站 Section | 低；保留 `id` 與 class |
| 3 | `Eyebrow` / `Kicker` | `.club-eyebrow .section-heading > span .hero-kicker .glass-kicker .panel-kicker .opening-label .feedback-label` | 低中；顏色各異，需 variant |
| 4 | `TerminalChrome`（視窗外框） | `src/components/ui/TerminalWindow.tsx`、`src/features/site/components/VisionSection.tsx` | 中；網站／遊戲配色不同 |
| 5 | `Button` variants | 10 種按鈕樣式（見 architecture-map.md §7.2） | 中；先統一音效策略（R9） |
| 6 | Card 基底 | officer / course / activity / project card | 視覺差異大，最後評估是否值得【推測】 |

## 4. 可以獨立遷移的頁面（低 → 高風險）

1. `SiteFooter` — 無任何依賴。
2. `VisionSection` → `CoursesSection` → `ActivitiesSection` → `AboutSection` → `MembersSection` — 只依賴 `useClubContent`＋`SectionHeading`＋`site.css` 各自區塊。
3. 遊戲畫面 `StoryIntroScreen` → `ModuleIntroScreen` → `ModuleRestoredScreen` → `QuizFeedbackScreen` → `QuizScreen` → `OpeningScreen` → `HomeScreen` — 皆為純 props 元件，但共用 `style.css`、`effects.css` 的群組選取器（如 `.story-panel h1, .glass-card h1, ...`），拆 CSS 時需整組處理。
4. `CalendarSection` — 自有 hook，但測試需先修（P2）。

**不可獨立遷移**：`ClubHero`、`SiteHeader`（開機動畫、焦點還原、錨點捲動都依賴其 class）、`EndingScreen`、`App.tsx`。

## 5. 不適合平行修改的模組

| # | 模組群 | 檔案 | 原因 |
|---|---|---|---|
| 1 | 開機過場 | `src/app/App.tsx`、`src/features/ending/**`、`src/styles/boot-completion.css`、`ClubHero.tsx`、`SiteHeader.tsx` | R1 |
| 2 | 全域 CSS | `style.css`、`src/styles/index.css`、`src/styles/effects.css`、`src/styles/experience.css` | R2、R3；同一時間只允許一人修改 |
| 3 | 內容管線 | `src/lib/sheets.ts`、`src/hooks/useSheetResource.ts`、`src/hooks/useMonthlyCalendar.ts`、`src/data/content-loader.ts`、`src/test/sheets.ts` | R5、R13 |
| 4 | Motion / Audio | `src/motion/**`、`src/audio/**`、`src/hooks/useTypewriter.ts`、所有 reduced-motion CSS | R4、R9 |
| 5 | Tokens | Phase 1 新增的 tokens 檔 | Phase 1 期間凍結其他 CSS 修改 |

可平行的組合【推測】：Phase 4 中不同網站 Section 若只改各自 TSX 與各自 CSS 區塊，可平行；但它們都在 `src/styles/site.css` 同一檔，合併時易衝突，建議先完成 Phase 5 拆檔或依序進行。

## 6. 可能破壞既有功能的地方

完整清單見 [refactor-risks.md](refactor-risks.md) §B（R1–R15）與 §C 檢查表。

### 每階段驗收清單

- [ ] `npm run validate`（typecheck、lint、test、build）全綠。
- [ ] 截圖比對：網站各 Section（桌機／手機）、遊戲 8 個 phase、開機過場。
- [ ] 手動流程：清除 cookie → 首次造訪自動進遊戲 → SKIP 開場 → 答完 4 模組 → 開機過場 → 揭露網站 → 焦點在品牌連結。
- [ ] 再次造訪直接進網站；`PLAY GAME` 可回遊戲、`← BACK TO CLUB` 不寫完成 cookie。
- [ ] 切換 MOTION ON/OFF（含開機揭露途中）、SOUND ON/OFF。
- [ ] 行事曆換月、報名連結（https／tentative 規則）。
- [ ] 斷網時網站與遊戲顯示可重試的錯誤畫面。
- [ ] 錨點導覽平滑捲動且扣掉 sticky header 高度。

## 7. 需審查者決定的事項

1. 是否授權 Phase 0（`git init`、修 `package.json`、修 3 個測試）。
2. refactor-risks.md §D 的待確認問題。
3. 本次重構是否包含視覺改版（影響 Phase 1 token 收斂程度）。
