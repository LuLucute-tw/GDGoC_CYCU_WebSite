# Refactor Plan

> 原為第一階段的重構提案（已核准並執行）。**2026-12-09 更新：Phase 0–7 已全部完成**，下表「結果」欄記錄實際做了什麼與對應 commit；檔案位置改為現行程式碼（`style.css` 已拆成 `src/styles/base.css` 與 `src/styles/game/*.css`）。
> 標記：**【事實】** 讀原始碼或實際執行已確認；**【推測】** 依程式碼推論、未實際執行。
> 所有路徑相對於專案根目錄。各階段的截圖、computed-style 快照與驗證紀錄在 `docs/refactor-screenshots/`。
> 相關文件：[architecture-map.md](architecture-map.md)、[dependency-map.md](dependency-map.md)、[refactor-risks.md](refactor-risks.md)

---

## 原則

1. **不改行為**：每階段只改結構，不改視覺與互動（視覺或行為修正需個別核准）。
2. **先護欄後重構**：先建立 git 基準與可通過的測試（refactor-risks.md P1、P2、P5）。
3. **一次一層**：tokens → 清理 → 元件 → 頁面 → CSS 歸位 → 高風險模組。
4. **每階段驗收**：`typecheck`、`lint`、`test`、`build` 實際執行＋截圖／computed-style 比對＋互動檢查（見文末）。

## 1. 重構順序與結果

| Phase | 內容 | 結果【事實】 |
|---|---|---|
| 0 護欄 | `git init`、修 `package.json` 版本字串、記錄基準、修 3 個過時測試、建立截圖基準 | ✅ `7b244db`、`78871bb`、`00c063f`、`1de4ae1` |
| 1 Design Tokens | 新增 `src/styles/tokens.css`（`index.css` 最先匯入），集中 `:root` tokens、等值字面值換成 token、新增 z-index 層級 | ✅ `baa8861`，computed-style 0 差異 |
| — 內容來源 | （使用者另行要求）Google Sheets 改回讀 `public/data` JSON，移除 `public-google-sheets-parser` | ✅ `c29dc74`、`6360d86`、`34b72cd` |
| 2 清理 | 移除未用 tokens、死 class、`@keyframes boot-illuminate`；合併 `.project-card-bottom`；reduced-motion 集中；`EndingScreen` cue 時間集中到 `boot-sequence.ts` | ✅ `6c593bb`、`af7f9d9`、`527206d`、`3f2d197`（`.orbit::after` 兩段未合併） |
| 3 共用元件 | 依下方 §3 順序 | 3.1 ✅ `ContentLoadingState`（`5ec3108`）；3.2 ✅ `SiteSection`＋`SectionHeading` 移到 `src/components/layout/`（`9a1b4d3`）；3.3 Kicker 已依使用者要求 revert（`a13474b`）；3.4 TerminalChrome 略過；3.5 ✅ `Button` 只統一原生語意、音效不變（`632455e`）；3.6 Card 略過 |
| 4 逐頁遷移 | 依 §4 順序，每頁一個 commit | ✅ 14 個元件只做可讀性排版（`66fcf39` … `9a0a3ba`），clean build 逐 byte 相同（`cd1f981` 記錄） |
| 5 CSS 歸位 | `style.css` 依畫面拆入 `src/styles/`；`.club-logo`、`.game-experience` 放到正確層級；維持匯入順序 | ✅ `82f0198` … `b7410de`（`style.css` → `base.css`＋`game/*.css` 13 檔，已刪除）；`d086c7f`（`club-logo.css`）、`28c9b1c`（`app.css`）；記錄於 `6fcb922` |
| 6 高風險模組 | 開機過場、內容管線、Motion/Audio | 6.1 ✅ 只新增開機 class 契約測試、不改產品碼（`db7d134`）；6.2 略過（`useJsonResource` 不變，於 CONTENT.md 記載 validate 須穩定）；6.3 略過（Provider 不變）；兩個 motion 問題只記錄（`b69c5d8`） |
| 7 文件同步 | 更新 `CONTENT.md`、`README.md` | ✅ `ea9c79c`、`ef269f1` |

### 重構後的個別修正（各自經使用者核准）

| 項目 | Commit |
|---|---|
| MOTION OFF 時停止網站 Section 的捲動進場動畫 | `2b237b6`（合併 `630ad90`） |
| 沒有儲存偏好時跟隨 OS「減少動態效果」，使用者切換優先 | `4a4e2e5`（合併 `48061f5`） |
| 遊戲頂列避開「← BACK TO CLUB」按鈕（桌機、手機） | `dab06c4` |
| 移除未使用且會被公開的 `public/data.zip` | `9b68c1f` |
| 升級 devDependencies 修正 `npm audit`（11 → 0） | `86ad400` |
| 四份分析文件改為描述現行程式碼 | 本次更新 |

## 2. 優先統一的 Design Tokens（Phase 1 結果）

| 優先 | Token 群組 | 重構前 | 現況 |
|---|---|---|---|
| 1 | 字型 | `--mono/--display/--body` 在 `style.css`；`site.css` 寫字面字型 | ✅ 在 `tokens.css`，`site.css` 改用 `var(--body)`；Noto Sans TC 仍未載入（`tokens.css:38` 註解） |
| 2 | Google 品牌色 | `--gdg-*` 只在 `.club-site` 內，其他地方寫 `#4285f4` 字面值 | ✅ 提升到 `:root`，完全相同的字面值改用 token（帶 alpha 的 8 碼值保留） |
| 3 | 背景面 | `#070a12`、`#080b16`、`#0d1220` 等以字面值使用 | ✅ 完全相同的值改用 `--site-bg`／`--site-panel`；近似值未合併 |
| 4 | 文字與線條 | `--muted` vs `--site-muted`、四種淺藍 | 未合併（會改變像素，見 R7）；候選列在 `tokens.css` 檔尾 |
| 5 | 動效 | `--spring-smooth` 存在但仍寫字面值；開機時序同時存在 TS 與 CSS | ✅ 字面值改用 token；開機時序以 `boot-sequence.ts` 為來源，`--boot-handoff-duration` 由 `App.tsx:39` 傳入 |
| 6 | z-index | 1 / 2 / 50 / 100 / 500 / 700 / 1000 散落 | ✅ 頁面層級改用 `--z-*`（`tokens.css`）；元件內部的小數值保留字面值 |
| 7 | 斷點 | 430 / 600 / 720 / 900 / 1000（＋`max-height: 600`） | ✅ 文件化於 `tokens.css` 檔尾（CSS 變數不能用在 media query） |

## 3. 優先抽取的共用元件（Phase 3 結果）

| 優先 | 元件 | 來源 | 結果 |
|---|---|---|---|
| 1 | `ContentLoadingState` | `ClubSite.tsx`、`Game.tsx` 的 `.content-loading` | ✅ `src/components/ui/ContentLoadingState.tsx`；`App.tsx:34` 焦點還原仍依 `.content-loading button` |
| 2 | `SiteSection`（外殼＋`SectionHeading`） | 六個網站 Section | ✅ `src/components/layout/SiteSection.tsx`、`SectionHeading.tsx`；保留 `id` 與 class |
| 3 | `Eyebrow` / `Kicker` | 7 種小標 class | ↩ 已 revert（使用者決定） |
| 4 | `TerminalChrome` | `TerminalWindow.tsx`、`VisionSection.tsx` | 略過（使用者決定） |
| 5 | `Button` | 10 種按鈕樣式 | ✅ 只統一原生 `<button>` 語意（`src/components/ui/Button.tsx`），外觀與音效不變 |
| 6 | Card 基底 | officer / course / activity / project card | 略過（使用者決定） |

## 4. 可以獨立遷移的頁面（Phase 4 依此順序執行）

1. `SiteFooter`。
2. `VisionSection` → `CoursesSection` → `ActivitiesSection` → `AboutSection` → `MembersSection`。
3. 遊戲畫面 `StoryIntroScreen` → `ModuleIntroScreen` → `ModuleRestoredScreen` → `QuizFeedbackScreen` → `QuizScreen` → `OpeningScreen` → `HomeScreen` —— 共用 `src/styles/game/*.css`、`effects.css` 的群組選取器，改 CSS 時需整組處理。
4. `CalendarSection`。

**不可獨立遷移**：`ClubHero`、`SiteHeader`（開機動畫、焦點還原、錨點捲動都依賴其 class）、`EndingScreen`、`App.tsx`。

## 5. 不適合平行修改的模組

| # | 模組群 | 檔案（現行） | 原因 |
|---|---|---|---|
| 1 | 開機過場 | `src/app/App.tsx`、`src/features/ending/**`、`src/styles/boot-completion.css`、`ClubHero.tsx`、`SiteHeader.tsx` | R1 |
| 2 | 全域 CSS | `src/styles/index.css`、`tokens.css`、`base.css`、`game/*.css`、`effects.css`、`experience.css` | R2；同一時間只允許一人修改 |
| 3 | 內容管線 | `src/lib/content.ts`、`src/hooks/useJsonResource.ts`、`src/hooks/useMonthlyCalendar.ts`、`src/data/content-loader.ts` | R5、R13 |
| 4 | Motion / Audio | `src/motion/**`、`src/audio/**`、`src/hooks/useTypewriter.ts`、`src/styles/reduced-motion.css` | R4、R9 |
| 5 | Tokens | `src/styles/tokens.css` | 改值會影響全站 |

## 6. 可能破壞既有功能的地方

完整清單見 [refactor-risks.md](refactor-risks.md) §B（R1–R16）與 §C 檢查表。

### 每階段驗收清單

- [ ] `npm run validate`（typecheck、lint、test、build）全綠。
- [ ] 截圖比對：網站各 Section（桌機／手機）、遊戲各 phase、開機過場。
- [ ] 手動流程：清除 cookie → 首次造訪自動進遊戲 → SKIP 開場 → 答完 4 模組 → 開機過場 → 揭露網站 → 焦點在品牌連結。
- [ ] 再次造訪直接進網站；`PLAY GAME` 可回遊戲、`← BACK TO CLUB` 不寫完成 cookie，且不蓋住頂列文字。
- [ ] 切換 MOTION ON/OFF（含開機揭露途中、OS 減少動態效果）、SOUND ON/OFF。
- [ ] 行事曆換月、報名連結（https／tentative 規則）。
- [ ] 斷網或內容檔案錯誤時，網站與遊戲顯示可重試的錯誤畫面。
- [ ] 錨點導覽平滑捲動且扣掉 sticky header 高度。

## 7. 尚未處理

1. `QuizFeedbackScreen.tsx:22-23` 的 import 寫在檔案底部（P6）。
2. 近似色收斂（R7）與兩套配色是否合併：屬視覺改版，需另行決定。
3. `script.js`、`questions.js`、`plot.js` 是否刪除（P7）。
4. 部署目標與 `BASE_URL`（無部署設定檔）。
5. 尚未設定 git remote，所有 commit 只在本機。
