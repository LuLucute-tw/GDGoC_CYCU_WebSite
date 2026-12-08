# Architecture Map

> 第一階段分析文件（唯讀分析，未修改任何程式碼）。
> 標記：**【事實】** 讀原始碼已確認；**【推測】** 依程式碼推論、未實際執行；**【待確認】** 需執行或詢問才能確定。
> 所有路徑相對於專案根目錄。分析時未安裝 `node_modules`、專案也不是 git repo，因此**未執行任何測試或 build**。
> 相關文件：[dependency-map.md](dependency-map.md)、[refactor-risks.md](refactor-risks.md)、[refactor-plan.md](refactor-plan.md)


> **2026-12-09 更新：內容來源已由 Google Sheets 改回 `public/data/**/*.json`**（commit「refactor(content): load site and game content from public/data JSON」）。
> 本文件中提到的 `src/lib/sheets.ts`、`src/hooks/useSheetResource.ts`、`src/test/sheets.ts`、`parseQuestionsSheet`、`parseStorySheet`、`loadSheet` 已刪除，
> 改為 `src/lib/content.ts`（`loadJson`）、`src/hooks/useJsonResource.ts`，`useMonthlyCalendar` 改為每月讀一個檔案。
> 與 Sheets 相關的風險／步驟（P2、R5、R13、dependency-map 第 9–11 項等）以當時狀態保留供追溯；現行資料流見 architecture-map.md §5.3。

---

## 1. 技術棧【事實】

- React 19.3 + TypeScript 6 + Vite 8 + Vitest 5 / jsdom（`package.json`、`vite.config.ts`）。
- **沒有** router、狀態管理套件、Tailwind、SCSS、CSS Modules（無對應設定檔，也沒有 `.scss` 檔）。樣式是純 CSS，5 個檔案經 `@import` 串接。
- 執行期相依只有 `react`、`react-dom`（原本的 `public-google-sheets-parser` 已於 2026-12-09 改用 JSON 後移除）。
- 入口：`index.html` → `src/main.tsx` → `src/app/App.tsx`；全域樣式由 `src/main.tsx` 匯入 `src/styles/index.css`。
- 字型：`index.html:12` 由 Google Fonts 載入 Inter、JetBrains Mono、Orbitron。

## 2. 目錄結構【事實】

```
index.html / vite.config.ts / eslint.config.js / tsconfig.json / tsconfig.app.json / tsconfig.node.json
style.css            ← 看似 legacy，但仍被 src/styles/index.css 第 1 行 @import，是遊戲 UI 的基底樣式（1336 行）
script.js, questions.js, plot.js ← 舊版 Vanilla JS，未被 index.html 或 src 載入，eslint.config.js 已忽略
CONTENT.md, README.md
public/
  data/club.json, data/game/{questions,story}.json, data/calendar/2026-09 ~ 2027-01.json
  data.zip           ← 內容與 public/data 相同的壓縮檔
  images/gdgoc-logo.png, images/line-visit-2025.jpg
src/
  main.tsx, vite-env.d.ts
  app/        App.tsx（頂層狀態機＋layout）, App.boot.test.tsx
  audio/      AudioUIProvider.tsx, audio.types.ts, useAudioUI.ts
  motion/     MotionUIProvider.tsx, motion.types.ts, useMotionUI.ts
  components/
    layout/   GameTopBar.tsx, HudCorners.tsx
    ui/       ClubLogo.tsx, CyberButton.tsx, MotionToggle.tsx, SoundToggle.tsx, TerminalWindow.tsx, TypewriterText.tsx
  data/       content-loader.ts（內容驗證／型別）
  features/
    site/     ClubContentContext.ts, components/（ClubSite, SiteHeader, ClubHero, AboutSection, MembersSection,
              ActivitiesSection, CoursesSection, CalendarSection, VisionSection, SiteFooter, SectionHeading）, tests/
    game/     components/Game.tsx, model/(game.reducer.ts, game.types.ts), tests/
    home/ opening/ story/ modules/ quiz/   ← 各遊戲畫面
    ending/   boot-sequence.ts, components/EndingScreen.tsx, EndingScreen.test.tsx
  hooks/      useGameFlow, useMonthlyCalendar, useReducedMotion, useSheetResource,
              useSmoothAnchorNavigation, useTerminalTypewriter, useTypewriter
  lib/        sheets.ts, storage.ts, storage.test.ts, event-registration.ts
  styles/     index.css, effects.css, site.css, experience.css, boot-completion.css
  test/       setup.ts, sheets.ts（Google Sheets 回應替身）
  types/      content.types.ts, calendar.types.ts
```

觀察【事實】：
- 測試位置不一致：`src/features/game/tests/`、`src/features/site/tests/` vs `src/features/ending/EndingScreen.test.tsx`、`src/app/App.boot.test.tsx`、`src/lib/storage.test.ts`。
- feature 專屬 hook 放在共用 `src/hooks/`（例如 `useGameFlow.ts`、`useMonthlyCalendar.ts`），共用元件 `SectionHeading` 反而放在 feature 內。

## 3. 路由與頁面【事實】

專案**沒有 URL 路由**。畫面切換由三層狀態決定：

| 層級 | 機制 | 檔案 |
|---|---|---|
| 頂層 | `gameOpen`、`bootPhase`（`idle` / `preparing` / `revealing`）決定顯示社團網站或遊戲；首次造訪（無 `gdgoc_game_completed` cookie）自動進遊戲 | `src/app/App.tsx:20-21` |
| 開發用 | `?preview=boot`（僅 `import.meta.env.DEV`）直接播放開機過場，不寫 cookie | `src/app/App.tsx:19` |
| 社團網站 | 單頁錨點 `#top #about #members #activities #courses #calendar #vision` | `src/features/site/components/SiteHeader.tsx:5-7` 與各 Section 的 `id` |
| 遊戲 | reducer phase：`home → opening → story → moduleIntro → quiz ⇄ feedback → restored → ending` | `src/features/game/model/game.types.ts:1`、`src/features/game/model/game.reducer.ts`、`src/features/game/components/Game.tsx:26-37` |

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
| ClubLogo | `src/components/ui/ClubLogo.tsx` | SiteHeader, ClubHero, HomeScreen, EndingScreen |
| TypewriterText | `src/components/ui/TypewriterText.tsx` | OpeningScreen, ModuleIntroScreen, ModuleRestoredScreen, QuizScreen, EndingScreen |
| TerminalWindow | `src/components/ui/TerminalWindow.tsx` | OpeningScreen, ModuleIntroScreen |
| CyberButton | `src/components/ui/CyberButton.tsx` | StoryIntroScreen, ModuleIntroScreen, ModuleRestoredScreen, QuizFeedbackScreen |
| GameTopBar | `src/components/layout/GameTopBar.tsx` | StoryIntroScreen, ModuleIntroScreen, QuizScreen |
| HudCorners | `src/components/layout/HudCorners.tsx` | OpeningScreen |
| MotionToggle / SoundToggle | `src/components/ui/MotionToggle.tsx`、`src/components/ui/SoundToggle.tsx` | `src/app/App.tsx:46`（`.ui-controls`） |
| SectionHeading | `src/features/site/components/SectionHeading.tsx` | About / Members / Activities / Courses / Calendar / Vision 六個 Section |

- 沒有獨立 Layout 元件；`src/app/App.tsx` 兼任 layout（`.app-shell`、`.club-site-stage`、`.club-site-surface`、`.game-experience`、`.ui-controls`）。
- 社團網站的「layout」是 `ClubSite.tsx:23` 直接排列 `SiteHeader + main(sections) + SiteFooter`。

## 5. 狀態管理、API 與資料流【事實】

### 5.1 狀態

| 類型 | 位置 | 說明 |
|---|---|---|
| Context | `src/motion/motion.types.ts` | `MotionUIContext`，**有預設值** `{enabled:true}` |
| Context | `src/audio/audio.types.ts` | `AudioUIContext`，預設 `null`；`useAudioUI` 無 Provider 時 throw |
| Context | `src/features/site/ClubContentContext.ts` | 社團內容；`useClubContent` 無 Provider 時 throw |
| Reducer | `src/hooks/useGameFlow.ts` + `src/features/game/model/game.reducer.ts` | 遊戲流程 |
| 元件 local state | `src/app/App.tsx`（gameOpen/bootPhase/desktopReady/enteredFromBoot）、`MembersSection`（屆別）、`CalendarSection`（月份 cursor）、`EndingScreen`（elapsed） | |

### 5.2 持久化（皆為公開契約，見 refactor-risks.md R6）

| 種類 | Key | 檔案 |
|---|---|---|
| cookie | `gdgoc_intro_played`、`gdgoc_game_completed`（1 年、SameSite=Lax） | `src/lib/storage.ts` |
| localStorage | `gdgoc:intro-played`、`gdgoc_intro_played`（legacy 讀取） | `src/lib/storage.ts` |
| localStorage | `gdgoc:audio-enabled` | `src/audio/AudioUIProvider.tsx:4` |
| localStorage | `gdgoc:motion-enabled` | `src/motion/MotionUIProvider.tsx:4` |

### 5.3 資料流（2026-12-09 起）

```
public/data/（部署後為 ${BASE_URL}data/）
 └ loadJson(path)  fetch(…, { cache: "no-cache" })；404 或 text/html（SPA fallback）→ ContentNotFoundError   src/lib/content.ts
     ├ club.json             → parseClubContent → useJsonResource → ClubContentContext → 各 Section
     ├ game/questions.json   → parseQuestions   → useJsonResource ─┐
     ├ game/story.json       → parseGameStory   → useJsonResource ─┴→ Game → useGameFlow
     └ calendar/YYYY-MM.json → parseCalendarMonth / toCalendarEvent → useMonthlyCalendar → CalendarSection
```

- 驗證：`src/data/content-loader.ts`（club／questions／story）、`src/hooks/useMonthlyCalendar.ts`（行事曆，缺必填欄位或類型不符的活動略過）。
- 行事曆：只抓目前顯示的月份；檔案不存在的月份顯示「本月尚無公開活動。」，其他錯誤顯示「這個月份暫時無法載入」。
- 沒有模組層快取；`retry()` 會真的重新請求。
- 報名連結：`src/lib/event-registration.ts` 只允許 https 且非 tentative。
- 內容維護方式見 `CONTENT.md`（本來就描述 JSON 架構，現已與程式一致）。
- `public-google-sheets-parser` 已經使用者核准自 `package.json`／`package-lock.json` 移除。

<details><summary>改版前（Google Sheets）資料流，保留供追溯</summary>


```
Google Sheet（SPREADSHEET_ID 預設寫死，可由 VITE_GOOGLE_SHEET_ID 覆寫）      src/lib/sheets.ts:4
 └ public-google-sheets-parser（useFormat:true）→ loadSheet(name)［Promise 快取，失敗清快取］  src/lib/sheets.ts:16-29
     ├ "club"     → unflattenRows → parseClubContent → useSheetResource → ClubContentContext → 各 Section
     ├ "game"     → unflattenRows → parseQuestionsSheet / parseStorySheet → useSheetResource ×2 → Game → useGameFlow
     └ "calendar" → selectMonth / toCalendarEvent（不經 unflatten，逐列）→ useMonthlyCalendar → CalendarSection
```

- 驗證：`src/data/content-loader.ts`（club／questions／story 的欄位檢查，失敗即 throw）。
- 行事曆：`src/hooks/useMonthlyCalendar.ts` 一次抓整張 calendar 分頁，切換月份時於本地篩選。
- 報名連結：`src/lib/event-registration.ts` 只允許 https 且非 tentative。
- `public/data/**/*.json` **執行期未使用**（src 非測試檔中無任何引用），只被測試 import 當 fixture：`src/app/App.boot.test.tsx`、`src/features/game/tests/Game.test.tsx`、`src/features/site/tests/ClubSite.test.tsx`。
- `CONTENT.md` 仍描述以 JSON 檔維護內容，與現行 Google Sheets 架構不符。

</details>

## 6. CSS 架構與 Design Tokens【事實】

### 6.1 匯入順序（順序即權重）

`src/styles/index.css`：
1. `../../style.css`
2. `./effects.css`
3. `./site.css`
4. `./experience.css`
5. `./boot-completion.css`
6. 本檔自身規則（`.hero h1, .hero p, .module-dialogue p { white-space: pre-line }`）

### 6.2 檔案職責

| 檔案 | 職責 | hex 色碼數 / `var()` 數 / `!important` 數 |
|---|---|---|
| `style.css` | `:root` tokens、reset、遊戲所有畫面、全域 reduced-motion | 41 / 60 / 6 |
| `src/styles/effects.css` | 遊戲動效、`--spring-*`/`--glow-*` tokens、`.ui-controls`/`.ui-toggle` | 4 / 20 / 3 |
| `src/styles/site.css` | 社團網站全部樣式（tokens scoped 於 `.club-site`） | 82 / 79 / 9 |
| `src/styles/experience.css` | `.content-loading`、`.sr-only`、跨區修補、RWD 覆寫、捲動動畫 | 17 / 2 / 2 |
| `src/styles/boot-completion.css` | 開機過場與網站揭露動畫 | 19 / 14 / 2 |

另外 `rgba()/rgb()` 字面值：style.css 78、site.css 32、effects.css 19。

### 6.3 Tokens

| 來源 | Tokens | 作用域 |
|---|---|---|
| `style.css:1-23` | `--bg --bg-soft --panel --panel-solid --primary --primary-bright --secondary --accent --text --muted --line --danger --success --mono --display --body` | `:root`（遊戲紫/青色系） |
| `src/styles/site.css:1-15` | `--site-bg --site-panel --site-ink --site-muted --site-line --gdg-blue --gdg-red --gdg-yellow --gdg-green` | `.club-site`（社團網站 Google 四色） |
| `src/styles/effects.css:2-7` | `--spring-smooth --spring-bouncy --glow-primary --glow-secondary` | `:root` |
| `src/styles/boot-completion.css:3-6`、`src/app/App.tsx:38` | `--boot-origin-x --boot-origin-y --boot-handoff-duration`（後者由 TS inline 傳入） | `.app-shell` |

- **定義但未使用**：`--bg-soft --panel --panel-solid --accent --line --glow-secondary --site-panel`。
- 最常用：`var(--mono)` 49 次、`var(--site-line)` 15 次、`var(--display)` 13 次。
- `--gdg-*` 只在 `.club-site` 內有效，因此 `.content-loading`、遊戲、開機畫面改用 `#4285f4` 等字面值（`src/styles/experience.css:4,9,22`、`src/styles/boot-completion.css:83`）。

## 7. 重複元件與重複樣式

以下各項的「存在」是【事實】；「是否應合併」屬【推測】，需審查決定。

### 7.1 元件／標記層
- **終端機視窗外觀**：`src/components/ui/TerminalWindow.tsx`（三點＋label）vs `src/features/site/components/VisionSection.tsx` 內嵌 `.vision-terminal__bar`（三點＋label）vs `EndingScreen` 的 `.boot-console`。
- **載入／錯誤畫面**：`src/features/site/components/ClubSite.tsx:22` 與 `src/features/game/components/Game.tsx:19` 各自內嵌 `.content-loading` 標記。
- **Section 外殼**：六個 Section 重複 `section.club-section#id > div.club-shell > SectionHeading`。
- **Header 三種**：`SiteHeader`（`.club-header`）、`HomeScreen.tsx:8` 內的 `.site-header`、`GameTopBar`。
- **音效觸發四種寫法**：CyberButton 內建、`QuizScreen.tsx`／`HomeScreen.tsx` inline `play()`、`ClubSite.tsx:23` 事件委派、`useTypewriter.ts` 打字音。
- **Context 取用兩種寫法**：`useAudioUI()`（throw）vs 直接 `useContext(AudioUIContext)`（nullable，`ClubSite.tsx:17`、`useTypewriter.ts:6`）。

### 7.2 樣式層
- **按鈕樣式至少 10 種**：`.cyber-button .primary-action .header-game-button .secondary-action .continue-button .skip-button .game-exit .term-switch button .content-loading button .answer-option`。
- **eyebrow／kicker 小標 7 種**：`.club-eyebrow .section-heading > span .hero-kicker .glass-kicker .panel-kicker .opening-label .feedback-label`。
- **reduced-motion 規則分散 5 處**：`style.css:1329-1336`（全域 `*`）、`src/styles/site.css:195-197`、`src/styles/effects.css:302-320`、`src/styles/experience.css:37-40`、`src/styles/boot-completion.css:149-153`（`[data-boot-motion]`）。
- **近似色**：淺藍 `#7eb0ff #a3c6ff #9fc5ff #a9c9ff`；`--muted #9da5c0` ≈ `--site-muted #9ba6bd`；近黑底 `#070a12 #080b16 #080c14 #080b13 #080808`。
- **同檔重複宣告**：`style.css` 的 `.project-card-bottom`（第 243、326 行）、`.orbit::after`（第 288、301 行）。
- **跨檔重複設定**：`.hero h1 / .hero p / .module-dialogue p` 在 `style.css`、`src/styles/effects.css`、`src/styles/index.css:7-11` 三處都有規則。
- **字面重複的 easing**：`cubic-bezier(.2,.8,.2,1)` 已有 `--spring-smooth`，但 `src/styles/site.css:57`、`src/styles/experience.css:11` 仍寫字面值。
- **死樣式**（tsx 無引用）：`.brand-dot .ending-page .ending-terminal .ending-button`；`@keyframes boot-illuminate`（`src/styles/boot-completion.css:127`）無任何 `animation` 使用。

## 8. 高耦合／高風險模組（摘要，細節見 refactor-risks.md）

| 模組群 | 檔案 | 原因 |
|---|---|---|
| 開機過場 | `src/app/App.tsx`、`src/features/ending/**`、`src/styles/boot-completion.css`、`ClubHero.tsx`、`SiteHeader.tsx` | TSX 計時器＋CSS 動畫＋網站 class 選取器三方耦合 |
| 全域樣式 | `style.css`、`src/styles/index.css` | 被誤認為 legacy；匯入順序決定覆寫 |
| 內容管線 | `src/lib/sheets.ts`、`src/hooks/useSheetResource.ts`、`src/hooks/useMonthlyCalendar.ts`、`src/data/content-loader.ts`、`src/test/sheets.ts` | 全站資料來源＋外部 CMS 欄位契約 |
| 動效／音效 | `src/motion/**`、`src/audio/**`、`src/hooks/useTypewriter.ts`、所有 reduced-motion CSS | 被大多數畫面隱式依賴 |
