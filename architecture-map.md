# Architecture Map

> 原為第一階段分析文件；**2026-12-09 已依重構完成後（Phase 0–7 與後續修正）的程式碼全面改寫**，所有 `檔案:行號` 皆已對照現行程式碼重新核對。
> 標記：**【事實】** 讀原始碼已確認；**【推測】** 依程式碼推論、未實際執行。
> 所有路徑相對於專案根目錄。重構過程與各階段驗證紀錄見 `git log` 與 `docs/refactor-screenshots/`。
> 相關文件：[dependency-map.md](dependency-map.md)、[refactor-risks.md](refactor-risks.md)、[refactor-plan.md](refactor-plan.md)

---

## 1. 技術棧【事實】

- React 19.3 + TypeScript 6 + Vite 8 + Vitest 5 / jsdom（`package.json`、`vite.config.ts`）。
- **沒有** router、狀態管理套件、Tailwind、SCSS、CSS Modules。樣式是純 CSS，由 `src/styles/index.css` 以 `@import` 串接 22 個檔案。
- 執行期相依只有 `react`、`react-dom`。
- 入口：`index.html` → `src/main.tsx` → `src/app/App.tsx`；全域樣式由 `src/main.tsx` 匯入 `src/styles/index.css`。
- 字型：`index.html:12` 由 Google Fonts 載入 Inter、JetBrains Mono、Orbitron。
- 內容：`public/data/**/*.json`，執行期以 `fetch` 讀取（見 §5.3）。

## 2. 目錄結構【事實】

```
index.html / vite.config.ts / eslint.config.js / tsconfig.json / tsconfig.app.json / tsconfig.node.json
script.js, questions.js, plot.js ← 舊版 Vanilla JS，未被 index.html 或 src 載入，eslint.config.js 已忽略（README.md 有說明）
CONTENT.md, README.md, 本文件等 4 份分析文件
docs/refactor-screenshots/   ← 各階段截圖、computed-style 快照與驗證紀錄
public/
  data/club.json, data/game/{questions,story}.json, data/calendar/2026-09 ~ 2027-01.json
  images/gdgoc-logo.png, images/line-visit-2025.jpg
src/
  main.tsx, vite-env.d.ts
  app/        App.tsx（頂層狀態機＋layout）, App.boot.test.tsx, App.boot-contract.test.tsx
  audio/      AudioUIProvider.tsx, audio.types.ts, useAudioUI.ts
  motion/     MotionUIProvider.tsx, MotionUIProvider.test.tsx, motion.types.ts, useMotionUI.ts
  i18n/       locales.ts, messages.ts（zh-TW / en 介面文字）, I18nProvider.tsx, i18n.types.ts, useI18n.ts, 測試
  components/
    layout/   GameTopBar.tsx, HudCorners.tsx, SectionHeading.tsx, SiteSection.tsx
    ui/       Button.tsx（+test）, ClubLogo.tsx, ContentLoadingState.tsx, CyberButton.tsx, MotionToggle.tsx,
              SoundToggle.tsx, TerminalWindow.tsx, TypewriterText.tsx
  data/       content-loader.ts（內容驗證／型別）
  features/
    site/     ClubContentContext.ts, components/（ClubSite, SiteHeader, ClubHero, AboutSection, MembersSection,
              ActivitiesSection, CoursesSection, CalendarSection, VisionSection, SiteFooter）, tests/
    game/     components/Game.tsx, model/(game.reducer.ts, game.types.ts), tests/
    home/ opening/ story/ modules/ quiz/   ← 各遊戲畫面
    ending/   boot-sequence.ts, components/EndingScreen.tsx, EndingScreen.test.tsx
  hooks/      useGameFlow, useJsonResource, useMonthlyCalendar, useReducedMotion,
              useSmoothAnchorNavigation, useTerminalTypewriter, useTypewriter
  lib/        content.ts, storage.ts, storage.test.ts, event-registration.ts
  styles/     index.css（匯入順序）, tokens.css, base.css, game/*.css（13 檔）, effects.css, club-logo.css,
              site.css, app.css, experience.css, boot-completion.css, reduced-motion.css
  test/       setup.ts
  types/      content.types.ts, calendar.types.ts
```

觀察【事實】：
- 測試位置仍不一致：`src/features/game/tests/`、`src/features/site/tests/` vs `src/features/ending/EndingScreen.test.tsx`、`src/app/*.test.tsx`、`src/lib/storage.test.ts`、`src/motion/MotionUIProvider.test.tsx`、`src/components/ui/Button.test.tsx`（重構範圍未包含搬移測試）。
- feature 專屬 hook 仍放在共用 `src/hooks/`（例如 `useGameFlow.ts`、`useMonthlyCalendar.ts`）。`SectionHeading` 已於 Phase 3 移到 `src/components/layout/`。

## 3. 路由與頁面【事實】

專案**沒有 URL 路由**。畫面切換由三層狀態決定：

| 層級 | 機制 | 檔案 |
|---|---|---|
| 頂層 | `gameOpen`、`bootPhase`（`idle` / `preparing` / `revealing`）決定顯示社團網站或遊戲；首次造訪（無 `gdgoc_game_completed` cookie）自動進遊戲 | `src/app/App.tsx:21-22` |
| 開發用 | `?preview=boot`（僅 `import.meta.env.DEV`）直接播放開機過場，不寫 cookie | `src/app/App.tsx:20` |
| 社團網站 | 單頁錨點 `#top #about #members #activities #courses #calendar #vision` | `src/features/site/components/SiteHeader.tsx` 與各 Section 的 `id` |
| 遊戲 | reducer phase：`home → opening → story → moduleIntro → quiz ⇄ feedback → restored → ending` | `src/features/game/model/game.types.ts`、`src/features/game/model/game.reducer.ts`、`src/features/game/components/Game.tsx:31` 起的 `switch` |

### 頁面／畫面清單

| 區塊 | 畫面 | 檔案 |
|---|---|---|
| 社團網站 | ClubSite（容器） | `src/features/site/components/ClubSite.tsx` |
| | SiteHeader / ClubHero / AboutSection / MembersSection / ActivitiesSection / CoursesSection / CalendarSection / VisionSection / SiteFooter | `src/features/site/components/*.tsx` |
| 遊戲 | Game（容器，載入資料＋切換 phase） | `src/features/game/components/Game.tsx` |
| | HomeScreen | `src/features/home/components/HomeScreen.tsx` |
| | OpeningScreen | `src/features/opening/components/OpeningScreen.tsx` |
| | StoryIntroScreen | `src/features/story/components/StoryIntroScreen.tsx` |
| | ModuleIntroScreen / ModuleRestoredScreen | `src/features/modules/components/` |
| | QuizScreen / QuizFeedbackScreen | `src/features/quiz/components/` |
| 過場 | EndingScreen（遊戲完成 → 開機動畫 → 揭露社團網站） | `src/features/ending/components/EndingScreen.tsx` |

## 4. 共用 Layout 與 UI 元件【事實】

| 元件 | 路徑 | 使用者 |
|---|---|---|
| Button | `src/components/ui/Button.tsx` | 原生 `<button type="button">` 語意的基底：App、ContentLoadingState、CyberButton、MotionToggle、SoundToggle、HomeScreen、OpeningScreen、QuizScreen、CalendarSection、ClubHero、MembersSection、SiteHeader |
| ContentLoadingState | `src/components/ui/ContentLoadingState.tsx` | ClubSite、Game（`.content-loading` 載入／錯誤＋重試） |
| ClubLogo | `src/components/ui/ClubLogo.tsx` | SiteHeader, ClubHero, HomeScreen, EndingScreen |
| TypewriterText | `src/components/ui/TypewriterText.tsx` | OpeningScreen, ModuleIntroScreen, ModuleRestoredScreen, QuizScreen, EndingScreen |
| TerminalWindow | `src/components/ui/TerminalWindow.tsx` | OpeningScreen, ModuleIntroScreen |
| CyberButton | `src/components/ui/CyberButton.tsx` | StoryIntroScreen, ModuleIntroScreen, ModuleRestoredScreen, QuizFeedbackScreen |
| GameTopBar | `src/components/layout/GameTopBar.tsx` | StoryIntroScreen, ModuleIntroScreen, QuizScreen |
| HudCorners | `src/components/layout/HudCorners.tsx` | OpeningScreen |
| SiteSection | `src/components/layout/SiteSection.tsx` | About / Members / Activities / Courses / Calendar / Vision 六個 Section 的 `section.club-section > div.club-shell > SectionHeading` 外殼 |
| SectionHeading | `src/components/layout/SectionHeading.tsx` | SiteSection、MembersSection |
| MotionToggle / SoundToggle | `src/components/ui/` | `src/app/App.tsx:47`（`.ui-controls`） |

- 沒有獨立 Layout 元件；`src/app/App.tsx` 兼任 layout（`.app-shell`、`.club-site-stage`、`.club-site-surface`、`.game-experience`、`.game-exit`、`.ui-controls`）。
- 社團網站的「layout」是 `ClubSite.tsx:24` 直接排列 `SiteHeader + main(sections) + SiteFooter`。

## 5. 狀態管理、API 與資料流【事實】

### 5.1 狀態

| 類型 | 位置 | 說明 |
|---|---|---|
| Context | `src/motion/motion.types.ts:8` | `MotionUIContext`，**有預設值** `{enabled:true}` |
| Context | `src/audio/audio.types.ts` | `AudioUIContext`，預設 `null`；`useAudioUI` 無 Provider 時 throw |
| Context | `src/features/site/ClubContentContext.ts` | 社團內容；`useClubContent` 無 Provider 時 throw |
| Reducer | `src/hooks/useGameFlow.ts` + `src/features/game/model/game.reducer.ts` | 遊戲流程 |
| 外部訂閱 | `src/motion/MotionUIProvider.tsx` | 沒有儲存偏好時以 `useSyncExternalStore` 跟隨 OS `prefers-reduced-motion`；優先序：使用者切換（localStorage）> OS |
| 元件 local state | `src/app/App.tsx`（gameOpen/bootPhase/desktopReady/enteredFromBoot）、`MembersSection`（屆別）、`CalendarSection`（月份 cursor）、`EndingScreen`（elapsed） | |

### 5.2 持久化（皆為公開契約，見 refactor-risks.md R6）

| 種類 | Key | 檔案 |
|---|---|---|
| cookie | `gdgoc_intro_played`、`gdgoc_game_completed`（1 年、SameSite=Lax） | `src/lib/storage.ts` |
| localStorage | `gdgoc:intro-played`、`gdgoc_intro_played`（legacy 讀取） | `src/lib/storage.ts` |
| localStorage | `gdgoc:audio-enabled` | `src/audio/AudioUIProvider.tsx:4` |
| localStorage | `gdgoc:motion-enabled`（未設定時跟隨 OS） | `src/motion/MotionUIProvider.tsx:4` |
| localStorage | `gdgoc:locale`（`zh-TW` / `en`；未設定時依瀏覽器語言） | `src/i18n/locales.ts` |

### 5.3 資料流

```
public/data/（部署後為 ${BASE_URL}data/）
 └ loadJson(path)  fetch(…, { cache: "no-cache" })；404 或 text/html（SPA fallback）→ ContentNotFoundError   src/lib/content.ts:19
     ├ club.json             → parseClubContent → useJsonResource → ClubContentContext → 各 Section
     ├ game/questions.json   → parseQuestions   → useJsonResource ─┐
     ├ game/story.json       → parseGameStory   → useJsonResource ─┴→ Game → useGameFlow
     └ calendar/YYYY-MM.json → parseCalendarMonth / toCalendarEvent → useMonthlyCalendar → CalendarSection
```

- 驗證：`src/data/content-loader.ts`（`parseGameStory`:24、`parseClubContent`:43、`parseQuestions`:57）、`src/hooks/useMonthlyCalendar.ts`（行事曆，缺必填欄位或類型不符的活動略過）。
- 行事曆：只抓目前顯示的月份；檔案不存在的月份顯示「本月尚無公開活動。」，其他錯誤顯示「這個月份暫時無法載入」。
- 沒有模組層快取；`retry()` 會真的重新請求。
- 語言：`loadLocalizedJson(path, locale)`（`src/lib/content.ts`）在英文時讀 `public/data/en/<path>`，檔案不存在則改讀原始 zh-TW 檔。切換語言時 `useJsonResource` 先保留原本的內容直到新語言載入完成，遊戲不會重新掛載。
- `useJsonResource` 的 `validate` 在 effect 依賴陣列中（`src/hooks/useJsonResource.ts:19`），呼叫端必須傳穩定參考（目前皆為模組層函式；CONTENT.md 有記載）。
- 報名連結：`src/lib/event-registration.ts` 只允許 https 且非 tentative。
- 內容維護方式見 `CONTENT.md`。
- 改用 JSON 前（Google Sheets + `public-google-sheets-parser`）的資料流見 commit `c29dc74` 之前的版本。

## 6. CSS 架構與 Design Tokens【事實】

### 6.1 匯入順序（順序即權重，不可重排）

`src/styles/index.css`：
1. `./tokens.css`
2. `./base.css`
3. `./game/home.css` → `scene` → `hud` → `opening` → `terminal` → `story` → `module` → `buttons` → `quiz` → `feedback` → `restored` → `animations` → `responsive`（13 檔，原 `style.css` 依畫面拆出，順序與原檔相同）
4. `./effects.css`
5. `./club-logo.css`
6. `./site.css`
7. `./app.css`
8. `./experience.css`
9. `./boot-completion.css`
10. `./reduced-motion.css`
11. 本檔自身規則（`.hero h1, .hero p, .module-dialogue p { white-space: pre-line }`，`index.css:24-26`）

### 6.2 檔案職責

| 檔案 | 職責 | hex 色碼數 / `var()` 數 / `!important` 數 |
|---|---|---|
| `src/styles/tokens.css` | 全部 `:root` tokens（遊戲、網站、Google 四色、字型、動效、z-index）＋斷點與近似色備註 | 30 / 0 / 0 |
| `src/styles/base.css` | reset、`html, body`、`body`、`button`、`button:focus-visible` | 0 / 4 / 0 |
| `src/styles/game/*.css` | 遊戲各畫面（home、scene、hud、opening、terminal、story、module、buttons、quiz、feedback、restored、animations、responsive） | 合計 29 / 56 / 2 |
| `src/styles/effects.css` | 遊戲動效、`.ui-controls`/`.ui-toggle` | 4 / 21 / 2 |
| `src/styles/club-logo.css` | `.club-logo`、`.club-brand__mark`（網站、遊戲 Home、開機畫面共用） | 1 / 0 / 0 |
| `src/styles/site.css` | 社團網站全部樣式 | 68 / 86 / 5 |
| `src/styles/app.css` | App 外殼：`.game-experience`、`.game-exit`（BACK TO CLUB）及遊戲頂列避開該按鈕的留白 | 0 / 5 / 0 |
| `src/styles/experience.css` | `.content-loading`、`.sr-only`、跨區修補、RWD 覆寫、`scene-arrive` 等 | 14 / 6 / 0 |
| `src/styles/boot-completion.css` | 開機過場與網站揭露動畫 | 18 / 17 / 2 |
| `src/styles/reduced-motion.css` | 所有 MOTION OFF／OS reduced-motion 規則（原本分散 5 處） | 0 / 0 / 14 |

### 6.3 Tokens

| 來源 | Tokens | 作用域 |
|---|---|---|
| `src/styles/tokens.css:7-53` | `--bg --primary --primary-bright --secondary --text --muted --danger --success`；`--site-bg --site-panel --site-ink --site-muted --site-line`；`--gdg-blue/red/yellow/green`；`--mono --display --body`；`--spring-smooth --spring-bouncy --glow-primary`；`--z-ui-controls --z-site-header --z-boot-overlay --z-boot-controls --z-game-exit` | `:root` |
| `src/styles/boot-completion.css:3-6`、`src/app/App.tsx:39` | `--boot-origin-x --boot-origin-y --boot-handoff-duration`（後者由 TS inline 傳入） | `.app-shell` |
| `src/styles/app.css` | `--game-exit-clearance` | `.game-experience` |

- 未使用的 tokens 已於 Phase 2 移除（清單記在 `tokens.css` 檔尾註解）。
- 斷點標準集合與尚未合併的近似色記在 `tokens.css` 檔尾註解（合併會改變像素，見 refactor-risks.md R7）。

## 7. 重複元件與重複樣式（現況）

以下各項的「存在」是【事實】；「是否應合併」屬【推測】，需審查決定。已解決的項目標 ✅。

### 7.1 元件／標記層
- **終端機視窗外觀**：`TerminalWindow.tsx` vs `VisionSection.tsx` 內嵌 `.vision-terminal__bar` vs `EndingScreen` 的 `.boot-console`（Phase 3.4 決定不抽 TerminalChrome）。
- ✅ **載入／錯誤畫面**：已抽為 `ContentLoadingState`（Phase 3.1）。
- ✅ **Section 外殼**：已抽為 `SiteSection`（Phase 3.2）。
- **Header 三種**：`SiteHeader`（`.club-header`）、`HomeScreen.tsx:11` 內的 `.site-header`、`GameTopBar`。
- **音效觸發四種寫法**：CyberButton 內建、`QuizScreen.tsx`／`HomeScreen.tsx` inline `play()`、`ClubSite.tsx:24` 事件委派、`useTypewriter.ts` 打字音（Phase 3.5 決定保留音效行為，`Button` 只統一原生語意）。
- **Context 取用兩種寫法**：`useAudioUI()`（throw）vs 直接 `useContext(AudioUIContext)`（nullable，`ClubSite.tsx:18`、`useTypewriter.ts:6`）。

### 7.2 樣式層
- **按鈕樣式至少 10 種**：`.cyber-button .primary-action .header-game-button .secondary-action .continue-button .skip-button .game-exit .term-switch button .content-loading button .answer-option`（`Button` 元件只統一語意，不統一外觀）。
- **eyebrow／kicker 小標 7 種**：`.club-eyebrow .section-heading > span .hero-kicker .glass-kicker .panel-kicker .opening-label .feedback-label`（Phase 3.3 的 Kicker 已依使用者要求 revert）。
- ✅ **reduced-motion 規則**：已集中到 `src/styles/reduced-motion.css`；開機過場自己的 `[data-boot-motion]` 規則仍在 `boot-completion.css:148-150`（屬開機契約）。
- **近似色**：淺藍 `#7eb0ff #a3c6ff #9fc5ff #a9c9ff`；`--muted #9da5c0` ≈ `--site-muted #9ba6bd`；近黑底 `#070a12 #080b16 #080c14 #080b13 #080808`（未合併，R7）。
- **同檔重複宣告**：✅ `.project-card-bottom` 已合併（Phase 2）；`.orbit::after` 仍分兩段（`src/styles/game/home.css:224`、`:237`）。
- **跨檔重複設定**：`.hero h1 / .hero p / .module-dialogue p` 在 `game/home.css:119,130`、`game/story.css:121`、`effects.css:22-46`、`index.css:24-26` 都有規則（依匯入順序疊加，未合併）。
- ✅ **字面重複的 easing**：`cubic-bezier(.2,.8,.2,1)` 已全部改用 `var(--spring-smooth)`（Phase 1）。
- ✅ **死樣式**：`.brand-dot .ending-page .ending-terminal .ending-button`、`@keyframes boot-illuminate` 已移除（Phase 2）。

## 8. 高耦合／高風險模組（摘要，細節見 refactor-risks.md）

| 模組群 | 檔案 | 原因 |
|---|---|---|
| 開機過場 | `src/app/App.tsx`、`src/features/ending/**`、`src/styles/boot-completion.css`、`ClubHero.tsx`、`SiteHeader.tsx` | TSX 計時器＋CSS 動畫＋網站 class 選取器三方耦合；契約由 `src/app/App.boot-contract.test.tsx` 守護 |
| 全域樣式 | `src/styles/index.css`、`tokens.css`、`base.css`、`game/*.css` | 匯入順序決定覆寫 |
| 內容管線 | `src/lib/content.ts`、`src/hooks/useJsonResource.ts`、`src/hooks/useMonthlyCalendar.ts`、`src/data/content-loader.ts` | 全站資料來源＋JSON 欄位契約（CONTENT.md） |
| 動效／音效 | `src/motion/**`、`src/audio/**`、`src/hooks/useTypewriter.ts`、`src/styles/reduced-motion.css` | 被大多數畫面隱式依賴 |
