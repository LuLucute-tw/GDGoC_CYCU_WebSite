# Dependency Map

> 原為第一階段分析文件；**2026-12-09 已依重構完成後（Phase 0–7 與後續修正）的程式碼全面改寫**，所有 `檔案:行號` 皆已對照現行程式碼重新核對。
> 標記：**【事實】** 讀原始碼已確認；**【推測】** 依程式碼推論、未實際執行。
> 所有路徑相對於專案根目錄。
> 相關文件：[architecture-map.md](architecture-map.md)、[refactor-risks.md](refactor-risks.md)、[refactor-plan.md](refactor-plan.md)

---

## 1. 元件依賴圖【事實】

```
src/main.tsx → App + src/styles/index.css

App (src/app/App.tsx)
 └ MotionUIProvider → AudioUIProvider → AppShell
     AppShell → ClubSite, Game | EndingScreen(?preview=boot), Button(.game-exit), MotionToggle, SoundToggle,
                lib/storage(readGameCompleted), hooks/useReducedMotion, features/ending/boot-sequence

ClubSite (features/site/components/ClubSite.tsx)
 ├ hooks/useJsonResource("club.json") → lib/content(loadJson)
 ├ data/content-loader(parseClubContent)
 ├ components/ui/ContentLoadingState → Button
 ├ audio/audio.types(AudioUIContext，直接 useContext)
 ├ features/site/ClubContentContext
 ├ SiteHeader → ClubLogo, Button, hooks/useSmoothAnchorNavigation → hooks/useReducedMotion
 ├ ClubHero → ClubContentContext, ClubLogo, Button
 ├ About / Members / Activities / Courses / Vision → ClubContentContext + components/layout/SiteSection → SectionHeading
 ├ CalendarSection → SiteSection, Button, hooks/useMonthlyCalendar → lib/content(loadJson "calendar/YYYY-MM.json")
 │                 → lib/event-registration, types/calendar.types
 └ SiteFooter（無依賴）

Game (features/game/components/Game.tsx)
 ├ hooks/useJsonResource("game/questions.json", "game/story.json") → lib/content
 ├ data/content-loader(parseQuestions, parseGameStory)
 ├ components/ui/ContentLoadingState
 ├ hooks/useGameFlow → features/game/model/game.reducer, lib/storage, types/content.types
 └ HomeScreen / OpeningScreen / StoryIntroScreen / ModuleIntroScreen / QuizScreen /
   QuizFeedbackScreen / ModuleRestoredScreen / EndingScreen

遊戲畫面使用的共用元件
 ├ Button（HomeScreen、OpeningScreen、QuizScreen）
 ├ CyberButton → Button, audio/useAudioUI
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
| `src/styles/tokens.css` | 全部 `:root` tokens（含原本 scoped 在 `.club-site` 的 `--site-*`、`--gdg-*`），影響全站 |
| `src/styles/base.css` | `* { box-sizing }`；`html, body`；`body`；`button`；`button:focus-visible` |
| `src/styles/effects.css` | `.ui-controls`、`.ui-toggle`（網站與遊戲都顯示） |
| `src/styles/club-logo.css` | `.club-logo`、`.club-brand__mark`：網站 header／hero、遊戲 Home、開機畫面共用 |
| `src/styles/app.css` | `.game-experience`、`.game-exit`；遊戲 `.site-header`／`.game-topbar` 避開 BACK TO CLUB 的左側留白 |
| `src/styles/experience.css` | `.sr-only`（TerminalWindow、TypewriterText、EndingScreen 使用）；`.content-loading`（ContentLoadingState）；`@keyframes scene-arrive`（遊戲 `.game-scene` 與網站進場共用）；`.club-header nav` RWD 覆寫 |
| `src/styles/boot-completion.css` | 直接選取網站 class：`.club-header .club-hero__copy .club-hero__visual .community-stats`；`.app-shell:has(.boot-completion) .ui-controls` |
| `src/styles/reduced-motion.css` | `html[data-motion="reduced"] *`（整站含社團網站與開機過場）及各畫面的 MOTION OFF 規則；沒有儲存偏好時的 OS `prefers-reduced-motion` 規則 |

跨區 class 借用【事實】：
- HomeScreen（遊戲）使用網站的 `.club-brand__mark`：`src/features/home/components/HomeScreen.tsx:11` → `src/styles/club-logo.css:5`（已移到共用層）。
- 遊戲 `.hero`（`game/home.css`）與網站 `.club-hero`（`site.css`）、遊戲 `.orbit` 與網站 `.community-orbit`、遊戲 `.site-header` 與網站 `.club-header` 名稱相近但不同，目前不衝突。

## 3. 修改共用元件的影響範圍【事實】

| 修改對象 | 受影響頁面／功能 |
|---|---|
| `ClubLogo` / `.club-logo` | 網站 header、hero、遊戲 Home、開機 Logo 動畫（`.boot-emblem`）；`App.boot-contract.test.tsx` 選取 `.boot-splash .boot-emblem .club-logo` |
| `Button` | 幾乎所有可點擊元素；`Button.test.tsx` 斷言 `type="button"` 等原生語意 |
| `ContentLoadingState` / `.content-loading` | ClubSite、Game 載入畫面；`App.tsx:34` 焦點還原 fallback |
| `useTypewriter` / `TypewriterText` | Opening、ModuleIntro、ModuleRestored、Quiz、Ending、TerminalWindow；`Game.test.tsx` 以完整題目文字找 heading |
| `CyberButton` / `.cyber-button` | StoryIntro、ModuleIntro、ModuleRestored、QuizFeedback；測試以按鈕名稱（ACCEPT TASK、OPEN MODULE、CONTINUE）定位 |
| `SiteSection` / `SectionHeading` / `.section-heading` | 六個網站 Section；`experience.css` 捲動進場動畫；`reduced-motion.css` 的 MOTION OFF 規則；`ClubSite.test.tsx` 以 heading 文字定位 |
| `useReducedMotion` / `MotionUIProvider` | useTypewriter、useSmoothAnchorNavigation、EndingScreen、App 開機、所有 `html[data-motion]` CSS；`MotionUIProvider.test.tsx` |
| `AudioUIProvider` | 所有 `play()` 呼叫者；CyberButton、QuizScreen、QuizFeedbackScreen、HomeScreen、EndingScreen、SoundToggle 在無 Provider 時會 throw |
| `loadJson` / `useJsonResource` | 網站、遊戲、行事曆全部資料 |
| `tokens.css` `:root` | 全站 |
| `ClubHero` / `SiteHeader` 的 class 名稱 | 開機揭露動畫（`boot-completion.css`）、焦點還原（`App.tsx:34`）、錨點捲動（`useSmoothAnchorNavigation.ts:40`）、`experience.css` 進場動畫；契約清單見 `App.boot-contract.test.tsx` |
| `.calendar-day` / `.is-today` | `CalendarSection.test.tsx` 直接斷言 class |
| `.club-site-stage--*` / `.boot-completion--*` | `App.boot.test.tsx`、`App.boot-contract.test.tsx`、`EndingScreen.test.tsx`、`Game.test.tsx` 直接斷言 class |
| `.game-exit` 的文字「← BACK TO CLUB」 | 測試以此名稱定位按鈕；按鈕寬度變動時需同步 `app.css` 的 `--game-exit-clearance` |

## 4. 隱藏依賴

| # | 依賴 | 位置 | 標記 |
|---|---|---|---|
| 1 | 以 `.club-brand, .content-loading button` 選取器還原焦點；`App.boot.test.tsx:37` 斷言 `activeElement` 有 `club-brand` | `src/app/App.tsx:34` | 事實 |
| 2 | 以 `.club-header` 量測 sticky header 高度 | `src/hooks/useSmoothAnchorNavigation.ts:40` | 事實 |
| 3 | `site.css` 在 ≤1000px 把 nav 設 `display:none`，`experience.css` 又改回 `display:flex` —— 純靠匯入順序覆寫 | `src/styles/site.css:688`、`src/styles/experience.css:33` | 事實 |
| 4 | `.game-scene` 以 `key=phase-topic-question-opening` 強制重掛載；打字動畫重播與 `scene-arrive` 進場動畫依賴此行為 | `src/features/game/components/Game.tsx:29` | 事實 |
| 5 | 直接改 `document.body.style.overflow` | `src/features/ending/components/EndingScreen.tsx:37-47` | 事實 |
| 6 | 寫入 `document.documentElement.dataset.motion`（`useLayoutEffect`，避免第一幀閃動畫），多個 CSS 依此切換 | `src/motion/MotionUIProvider.tsx:48` | 事實 |
| 7 | 開機時序：階段長度與 4 個 cue（3480 / 5550 / 6500 / 8200 ms）集中於 `boot-sequence.ts`；10 筆 `BOOT_SERVICES` 逐行時間刻意留在元件內；測試依精確毫秒推進 | `src/features/ending/boot-sequence.ts`、`src/features/ending/components/EndingScreen.tsx:9` | 事實 |
| 8 | TS 常數以 inline style 傳 `--boot-handoff-duration` 給 CSS | `src/app/App.tsx:39` | 事實 |
| 9 | `useJsonResource` 的 `validate` 在 effect 依賴陣列中，必須傳穩定參考（目前皆為模組層函式）；若改傳 inline lambda 會每次 render 重抓 | `src/hooks/useJsonResource.ts:19` | 推測（依 React effect 語意） |
| 10 | JSON 檔案契約：路徑 `club.json`、`game/questions.json`、`game/story.json`、`calendar/YYYY-MM.json` 與欄位格式 | `src/data/content-loader.ts`、`src/hooks/useMonthlyCalendar.ts`、`CONTENT.md` | 事實 |
| 11 | 404 或回傳 `text/html`（SPA fallback）視為「檔案不存在」；行事曆以此顯示「本月尚無公開活動。」 | `src/lib/content.ts:19` 起 | 事實 |
| 12 | `font-family` 引用 "Noto Sans TC"，但 `index.html` 只載入 Inter / JetBrains Mono / Orbitron | `src/styles/tokens.css:38`、`index.html:12` | 事實（實際渲染依使用者系統字型） |
| 13 | `theme-color #080b16` 與 `--bg` 同值但無法連動（HTML 不能讀 CSS 變數） | `index.html:6`、`src/styles/tokens.css:9` | 事實 |
| 14 | 首次自動開機時音效需使用者互動才解鎖；`hover/typing/boot` 在 AudioContext 未 running 時靜默 | `src/audio/AudioUIProvider.tsx:16-37` | 事實 |
| 15 | `ActivitiesSection`、`ClubLogo` 以 `import.meta.env.BASE_URL` 組圖片路徑；圖片路徑來自內容（`activityRecap.image`） | `src/features/site/components/ActivitiesSection.tsx:27`、`src/components/ui/ClubLogo.tsx:2` | 事實 |
| 16 | BACK TO CLUB（`position: fixed`）的寬度寫在 `--game-exit-clearance: 158px`；改按鈕文字或字級需同步調整 | `src/styles/app.css` | 事實 |
| 17 | 英文內容檔必須與 zh-TW 原始檔結構、id、答案、日期一致；遊戲切換語言時只換文字、保留 reducer 的索引進度 | `public/data/en/**`、`src/i18n/content-parity.test.ts` | 事實 |
| 18 | 測試環境把 `navigator.languages` 固定為 `zh-TW`（jsdom 預設 en-US），既有測試才會以中文渲染 | `src/test/setup.ts` | 事實 |

## 5. 不應任意替換的套件／API

| 項目 | 理由 | 標記 |
|---|---|---|
| `react` / `react-dom` 19.3 | 使用 `useEffectEvent`（`ClubSite.tsx`、`EndingScreen.tsx`、`useTypewriter.ts`）、`<Context value>` 直接當 Provider（`AudioUIProvider.tsx:98`、`MotionUIProvider.tsx:60`、`ClubSite.tsx:24`）、boolean `inert`（`App.tsx:40`）、`useSyncExternalStore`（`MotionUIProvider.tsx`）；降版即壞 | 事實 |
| Vite `import.meta.env` | `DEV`（preview 入口）、`BASE_URL`（圖片與 `public/data`） | 事實 |
| Vitest fake timers + jsdom + Testing Library | 開機過場與遊戲流程測試依賴 | 事實 |
| Web Audio API | 音效全部即時合成，無音檔 | 事實 |
| Google Fonts CDN | 三種字型 | 事實 |
| Cookie / localStorage key 名稱 | 改名會讓既有訪客重新被導入遊戲或失去偏好 | 事實 |
| devDependencies 版本 | 全部以精確版本鎖定（無 `^`）；2026-12-09 為修 `npm audit` 升級 vite 8.4.2、vitest 5.1.2、eslint 10.16.0、typescript-eslint 8.75.0 | 事實 |
