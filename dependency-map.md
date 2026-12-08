# Dependency Map

> 第一階段分析文件（唯讀分析，未修改任何程式碼）。
> 標記：**【事實】** 讀原始碼已確認；**【推測】** 依程式碼推論、未實際執行；**【待確認】** 需執行或詢問才能確定。
> 所有路徑相對於專案根目錄。
> 相關文件：[architecture-map.md](architecture-map.md)、[refactor-risks.md](refactor-risks.md)、[refactor-plan.md](refactor-plan.md)


> **2026-12-09 更新：內容來源已由 Google Sheets 改回 `public/data/**/*.json`**（commit「refactor(content): load site and game content from public/data JSON」）。
> 本文件中提到的 `src/lib/sheets.ts`、`src/hooks/useSheetResource.ts`、`src/test/sheets.ts`、`parseQuestionsSheet`、`parseStorySheet`、`loadSheet` 已刪除，
> 改為 `src/lib/content.ts`（`loadJson`）、`src/hooks/useJsonResource.ts`，`useMonthlyCalendar` 改為每月讀一個檔案。
> 與 Sheets 相關的風險／步驟（P2、R5、R13、dependency-map 第 9–11 項等）以當時狀態保留供追溯；現行資料流見 architecture-map.md §5.3。

---

## 1. 元件依賴圖【事實】

```
src/main.tsx → App + src/styles/index.css

App (src/app/App.tsx)
 └ MotionUIProvider → AudioUIProvider → AppShell
     AppShell → ClubSite, Game | EndingScreen(?preview=boot), MotionToggle, SoundToggle,
                lib/storage(readGameCompleted), hooks/useReducedMotion, features/ending/boot-sequence

ClubSite (features/site/components/ClubSite.tsx)
 ├ hooks/useSheetResource("club") → lib/sheets
 ├ data/content-loader(parseClubContent)
 ├ audio/audio.types(AudioUIContext，直接 useContext)
 ├ features/site/ClubContentContext
 ├ SiteHeader → components/ui/ClubLogo, hooks/useSmoothAnchorNavigation → hooks/useReducedMotion
 ├ ClubHero → ClubContentContext, ClubLogo
 ├ About / Members / Activities / Courses / Vision → ClubContentContext + SectionHeading
 ├ CalendarSection → hooks/useMonthlyCalendar → lib/sheets(loadSheet "calendar")
 │                 → lib/event-registration, types/calendar.types, SectionHeading
 └ SiteFooter（無依賴）

Game (features/game/components/Game.tsx)
 ├ hooks/useSheetResource("game") ×2 → lib/sheets
 ├ data/content-loader(parseQuestionsSheet, parseStorySheet)
 ├ hooks/useGameFlow → features/game/model/game.reducer, lib/storage, types/content.types
 └ HomeScreen / OpeningScreen / StoryIntroScreen / ModuleIntroScreen / QuizScreen /
   QuizFeedbackScreen / ModuleRestoredScreen / EndingScreen

遊戲畫面使用的共用元件
 ├ CyberButton → audio/useAudioUI
 ├ GameTopBar, HudCorners（純展示）
 ├ TerminalWindow → hooks/useTerminalTypewriter → hooks/useTypewriter
 ├ TypewriterText → hooks/useTypewriter
 └ ClubLogo

hooks/useTypewriter → AudioUIContext（nullable）+ hooks/useReducedMotion → motion/useMotionUI → MotionUIContext
EndingScreen → audio/useAudioUI, hooks/useReducedMotion, TypewriterText, ClubLogo, ending/boot-sequence
QuizFeedbackScreen → features/game/model/game.types（跨 feature 匯入型別）
```

跨 feature 依賴【事實】：
- `features/quiz` → `features/game/model/game.types`（`QuizFeedbackScreen.tsx:2`）。
- `features/game` → 所有其他遊戲 feature 與 `features/ending`。
- `app/App.tsx` → `features/site`、`features/game`、`features/ending`。
- `features/site/ClubContentContext.ts` → `data/content-loader`（型別 `ClubContent` 定義在 loader 而非 `types/`）。

## 2. 全域共用 CSS【事實】

| 檔案 | 全域影響的規則 |
|---|---|
| `style.css` | `:root` tokens；`* { box-sizing }`；`html, body`；`body`；`button`；`button:focus-visible`；`html[data-motion="reduced"] *`（第 1329 行起，影響整站含社團網站與開機過場） |
| `src/styles/effects.css` | `:root` spring/glow tokens；`.ui-controls`、`.ui-toggle`（網站與遊戲都顯示） |
| `src/styles/experience.css` | `.sr-only`（TerminalWindow、TypewriterText、EndingScreen 使用）；`.content-loading`（ClubSite、Game 共用）；`@keyframes scene-arrive`（遊戲 `.game-scene` 與網站 `.club-hero__copy` 等共用）；`.club-header nav` RWD 覆寫 |
| `src/styles/boot-completion.css` | 直接選取網站 class：`.club-header .club-hero__copy .club-hero__visual .community-stats`；`.app-shell:has(.boot-completion) .ui-controls` |
| `src/styles/site.css` | `.club-logo`（第 38 行）雖在網站檔案，遊戲與開機畫面也使用；`.game-experience`、`.game-exit`（第 170 行）是遊戲容器樣式卻放在 site.css |

跨區 class 借用【事實】：
- HomeScreen（遊戲）使用網站的 `.club-brand__mark`：`src/features/home/components/HomeScreen.tsx:8` → `src/styles/site.css:39`。
- 遊戲 `.hero`（`style.css`）與網站 `.club-hero`（`site.css`）、遊戲 `.orbit` 與網站 `.community-orbit`、遊戲 `.site-header` 與網站 `.club-header` 名稱相近但不同，目前不衝突。

## 3. 修改共用元件的影響範圍【事實】

| 修改對象 | 受影響頁面／功能 |
|---|---|
| `ClubLogo` / `.club-logo` | 網站 header、hero、遊戲 Home、開機 Logo 動畫（`.boot-emblem`） |
| `useTypewriter` / `TypewriterText` | Opening、ModuleIntro、ModuleRestored、Quiz、Ending、TerminalWindow；`Game.test.tsx` 以完整題目文字找 heading |
| `CyberButton` / `.cyber-button` | StoryIntro、ModuleIntro、ModuleRestored、QuizFeedback；測試以按鈕名稱（ACCEPT TASK、OPEN MODULE、CONTINUE）定位 |
| `SectionHeading` / `.section-heading` | 六個網站 Section；`src/styles/experience.css:29` 捲動進場動畫；`ClubSite.test.tsx` 以 heading 文字定位 |
| `useReducedMotion` / `MotionUIProvider` | useTypewriter、useSmoothAnchorNavigation、EndingScreen、App 開機、所有 `html[data-motion]` CSS |
| `AudioUIProvider` | 所有 `play()` 呼叫者；CyberButton、QuizScreen、QuizFeedbackScreen、HomeScreen、EndingScreen、SoundToggle 在無 Provider 時會 throw |
| `loadSheet` / `unflattenRows` | 網站、遊戲、行事曆全部資料；`src/test/sheets.ts` 測試替身 |
| `style.css` `:root` | 全站 |
| `ClubHero` / `SiteHeader` 的 class 名稱 | 開機揭露動畫（`boot-completion.css`）、焦點還原（`App.tsx:33`）、錨點捲動（`useSmoothAnchorNavigation.ts:40`）、`experience.css` 進場動畫 |
| `.content-loading` 標記 | ClubSite、Game 載入畫面；`App.tsx:33` 焦點還原 fallback |
| `.calendar-day` / `.is-today` | `CalendarSection.test.tsx` 直接斷言 class |
| `.club-site-stage--*` / `.boot-completion--*` | `App.boot.test.tsx`、`EndingScreen.test.tsx`、`Game.test.tsx` 直接斷言 class |

## 4. 隱藏依賴

| # | 依賴 | 位置 | 標記 |
|---|---|---|---|
| 1 | 以 `.club-brand, .content-loading button` 選取器還原焦點；`App.boot.test.tsx` 斷言 `activeElement` 有 `club-brand` | `src/app/App.tsx:33` | 事實 |
| 2 | 以 `.club-header` 量測 sticky header 高度 | `src/hooks/useSmoothAnchorNavigation.ts:40` | 事實 |
| 3 | `site.css` 在 ≤1000px 把 nav 設 `display:none`，`experience.css` 又改回 `display:flex` —— 純靠匯入順序覆寫 | `src/styles/site.css:177`、`src/styles/experience.css:33` | 事實 |
| 4 | `.game-scene` 以 `key=phase-topic-question-opening` 強制重掛載；打字動畫重播與 `scene-arrive` 進場動畫依賴此行為 | `src/features/game/components/Game.tsx:25` | 事實 |
| 5 | 直接改 `document.body.style.overflow` | `src/features/ending/components/EndingScreen.tsx:37-48` | 事實 |
| 6 | 寫入 `document.documentElement.dataset.motion`，多個 CSS 依此切換 | `src/motion/MotionUIProvider.tsx:18` | 事實 |
| 7 | 3480 / 5550 / 6500 / 8200 ms 寫死在元件內，未集中於 `boot-sequence.ts`（`CONTENT.md:21` 稱時間集中於該檔）；測試依精確毫秒推進 | `src/features/ending/components/EndingScreen.tsx:39,43,60,74` | 事實 |
| 8 | TS 常數以 inline style 傳 `--boot-handoff-duration` 給 CSS | `src/app/App.tsx:38` | 事實 |
| 9 | `useSheetResource` 的 `validate` 在 effect 依賴陣列中，必須傳穩定參考（目前皆為模組層函式）；若改傳 inline lambda 會每次 render 重抓 | `src/hooks/useSheetResource.ts:15` | 推測 |
| 10 | `loadSheet` 只在請求失敗時清快取；若是 `validate` 失敗，`retry()` 會重用同一份已快取的列資料而無法恢復 | `src/lib/sheets.ts:26-27`、`src/hooks/useSheetResource.ts:11-13` | 推測（由程式邏輯推得，未執行） |
| 11 | Google Sheet 欄位契約：club / game 分頁為 `key`、`value` 兩欄、點號路徑；calendar 分頁欄位 `id, date, title, type, description, status, time_start, time_end, location, host, registrationUrl, notice` | `src/lib/sheets.ts:35-58`、`src/hooks/useMonthlyCalendar.ts:14-18`、`src/data/content-loader.ts:84-86` | 事實 |
| 12 | `font-family` 引用 "Noto Sans TC"，但 `index.html` 只載入 Inter / JetBrains Mono / Orbitron | `style.css:22`、`src/styles/site.css:14`、`index.html:12` | 事實（實際渲染依使用者系統字型） |
| 13 | `theme-color #080b16` 與 `--bg` 同值但未連動 | `index.html:6`、`style.css:2` | 事實 |
| 14 | 首次自動開機時音效需使用者互動才解鎖；`hover/typing/boot` 在 AudioContext 未 running 時靜默 | `src/audio/AudioUIProvider.tsx:16-37` | 事實 |
| 15 | `ActivitiesSection`、`ClubLogo` 以 `import.meta.env.BASE_URL` 組圖片路徑；圖片路徑來自 Sheet 內容（`activityRecap.image`） | `src/features/site/components/ActivitiesSection.tsx:6`、`src/components/ui/ClubLogo.tsx:2` | 事實 |

## 5. 不應任意替換的套件／API

| 項目 | 理由 | 標記 |
|---|---|---|
| `react` / `react-dom` 19.3 | 使用 `useEffectEvent`（`ClubSite.tsx`、`EndingScreen.tsx`、`useTypewriter.ts`）、`<Context value>` 直接當 Provider（兩個 UI Provider、`ClubSite.tsx:23`）、boolean `inert`（`App.tsx:39`）；降版即壞 | 事實 |
| `public-google-sheets-parser` | 整個內容管線依賴；`src/test/sheets.ts` 模擬其 gviz 回應格式；`package.json` 版本字串有誤（見 refactor-risks.md P1） | 事實 |
| Google Sheets gviz 端點 | 實際的內容來源（CMS） | 事實（程式）；由社團幹部在 Sheet 維護屬【推測】 |
| Vite `import.meta.env` | `DEV`（preview 入口）、`BASE_URL`（圖片）、`VITE_GOOGLE_SHEET_ID`（資料來源） | 事實 |
| Vitest fake timers + jsdom + Testing Library | 開機過場與遊戲流程測試依賴 | 事實 |
| Web Audio API | 音效全部即時合成，無音檔 | 事實 |
| Google Fonts CDN | 三種字型 | 事實 |
| Cookie / localStorage key 名稱 | 改名會讓既有訪客重新被導入遊戲或失去偏好 | 事實 |
