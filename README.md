<div align="center">

<img src="public/images/gdgoc-logo.png" alt="GDG on Campus CYCU" width="120" />

# GDG on Campus CYCU

**中原大學開源軟體開發社 官方網站**

由 Google 官方支持的學生技術社群。一起寫程式、探索 AI、動手做專案，找到能並肩開發的夥伴。

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Cloudflare](https://img.shields.io/badge/Deployed%20on-Cloudflare-F38020?logo=cloudflare&logoColor=white)](https://www.cloudflare.com/)

[Instagram](https://www.instagram.com/gdg.on.campus_cycu/) ·
[LinkedIn](https://www.linkedin.com/company/%E4%B8%AD%E5%8E%9F%E5%A4%A7%E5%AD%B8%E9%96%8B%E6%BA%90%E8%BB%9F%E9%AB%94%E9%96%8B%E7%99%BC%E7%A4%BE-x-gdg-on-campus-cycu/) ·
[GDG Community](https://gdg.community.dev/gdg-on-campus-chung-yuan-christian-university-taoyuan-taiwan/) ·
[GDG Taiwan](https://gdg.tw/about/gdsc/)

</div>

---

## 關於

這是 GDG on Campus CYCU 的社團首頁，也是一款互動解謎遊戲。

第一次造訪的人會先進入遊戲《Unknown Project》：跟著程士袁和柯季仁，修復一個「沒寫 README 的 repository」，
完成 Python、AI、Godot、Web 四組驗證。通關後會播放 Linux 風格的開機動畫，接著展開社團首頁。
再次造訪會直接看到首頁，也可以隨時從 **PLAY GAME** 重玩。

## 特色

- **互動劇情遊戲**：四個模組、劇情對話與題目，全部以 JSON 管理，不必改程式就能更新。
- **社團首頁**：社團介紹、幹部、活動回顧、社課、月曆與報名連結。
- **雙語**：繁體中文與英文，右下角 **LANG** 切換，切換時保留遊戲進度。
- **無障礙**：完整鍵盤操作、螢幕閱讀器標籤，並遵循系統的「減少動態效果」設定，也能手動關閉動畫（MOTION）。
- **零素材音效**：所有音效以 Web Audio 即時合成，不下載任何音檔（SOUND 可關閉）。
- **純靜態網站**：沒有後端、沒有環境變數，build 結果可直接放上任何靜態主機。

## 技術架構

| 類別 | 使用 |
|---|---|
| 框架 | React 19、TypeScript 6 |
| 建置 | Vite 8 |
| 測試 | Vitest、Testing Library（jsdom） |
| 程式品質 | ESLint、typescript-eslint |
| 內容 | JSON（`static.gdg-cycu.org` 內容主機＋網站內建備援） |
| 部署 | Cloudflare（連結 GitHub，自動建置與部署） |

執行時的相依套件只有 `react` 與 `react-dom`；多語系、音效、動畫設定都是自行實作，沒有額外函式庫。

## 快速開始

需要 [Node.js](https://nodejs.org/) 20.19 以上。

```bash
git clone https://github.com/LuLucute-tw/GDGoC_CYCU_WebSite.git
cd GDGoC_CYCU_WebSite
npm install
npm run dev
```

開啟終端機顯示的網址（預設 <http://localhost:5173>）。

> 開發模式下開啟 `/?preview=boot` 可以重看一次開機動畫，不會寫入通關紀錄；正式 build 不會啟用這個入口。

### 常用指令

| 指令 | 用途 |
|---|---|
| `npm run dev` | 啟動開發伺服器 |
| `npm run build` | 型別檢查並建置到 `dist/` |
| `npm run typecheck` | 只做 TypeScript 型別檢查 |
| `npm run lint` | ESLint |
| `npm test` | 執行所有測試 |
| `npm run validate` | 依序執行 typecheck、lint、test、build（送 PR 前請跑一次） |

## 內容維護

社團介紹、幹部、遊戲劇情、題目與行事曆都是 JSON。網站依序讀取：

1. **內容主機** `https://static.gdg-cycu.org/data/<路徑>`：正式內容，更新後訪客重新整理即可看到，不需重新部署。
2. **內建備援** `public/data/<路徑>`：內容主機無法連線或還沒有該檔案時使用。

欄位格式、驗證規則與英文版的維護方式見 **[CONTENT.md](CONTENT.md)**。

## 多語系

| 內容 | 位置 |
|---|---|
| 介面文字（導覽、按鈕、標題） | `src/i18n/messages.ts`，英文字典以中文為型別基準，漏翻會讓 `npm run typecheck` 失敗 |
| 內容 JSON | `public/data/en/`，檔名與中文版相同；缺少英文檔時自動使用中文版 |

- 第一次造訪依瀏覽器語言決定（中文 → 繁體中文，其他 → 英文），手動切換後記在 `localStorage`（`gdgoc:locale`）。
- 遊戲 HUD 的英文標語（OPEN MODULE、PROJECT: UNKNOWN…）屬於視覺設計，兩種語言都保留英文。
- `src/i18n/content-parity.test.ts` 會檢查英文檔與中文檔的結構、id、答案、日期一致。

新增語言：在 `src/i18n/locales.ts` 的 `LOCALES` 加入語系、在 `messages.ts` 加入字典，並建立 `public/data/<語系>/`。

## 專案結構

```text
├── public/
│   ├── data/            # 內容 JSON（備援副本）；en/ 為英文版
│   └── images/          # Logo 與活動照片
├── src/
│   ├── app/             # App 外殼：切換遊戲與首頁、開機過場、焦點管理
│   ├── features/        # 依功能分的畫面：site、game、home、opening、story、modules、quiz、ending
│   ├── components/      # 共用 UI（ui/）與版面元件（layout/）
│   ├── hooks/           # 遊戲流程、JSON 載入、打字機效果、錨點導覽
│   ├── lib/             # 內容讀取（content.ts）、Cookie / localStorage、報名連結規則
│   ├── data/            # 內容驗證
│   ├── i18n/            # 語系、介面字典、I18nProvider
│   ├── motion/ audio/   # MOTION 與 SOUND 偏好、Web Audio 音效
│   └── styles/          # 所有 CSS，由 index.css 依序匯入
├── CONTENT.md           # 內容維護指南
└── index.html
```

### 樣式

`src/styles/index.css` 匯入所有樣式表，**匯入順序就是 CSS 層疊順序，請勿調整**：
`tokens` → `base` → `game/*` → `effects` → `club-logo` → `site` → `app` → `experience` → `boot-completion` → `reduced-motion`（必須最後）。
顏色、字型、z-index 等設計變數集中在 `tokens.css`。

### 測試

測試檔放在程式旁邊（`*.test.ts(x)`）。`src/app/App.boot-contract.test.tsx` 鎖定開機過場依賴的 class 與階段；
修改開機過場的 class 或流程時，請同步更新該測試的清單。

## 部署

網站部署在 Cloudflare，已連結本 GitHub repository：推送到 `main` 後會自動建置並上線。

| 設定 | 值 |
|---|---|
| Build command | `npm run build` |
| Output directory | `dist` |
| Node.js | 20.19 以上 |
| 環境變數 | 不需要 |

網站只使用查詢參數、沒有前端路由，因此不需要額外的 SPA 轉址設定。

## 參與貢獻

歡迎社員一起維護！

1. 從 `main` 開新分支（例如 `feat/calendar-filter`、`fix/mobile-header`）。
2. 修改後執行 `npm run validate`，確認型別、lint、測試與建置都通過。
3. Commit 訊息採 [Conventional Commits](https://www.conventionalcommits.org/)（`feat:`、`fix:`、`docs:`…）。
4. 開 Pull Request，說明改了什麼、怎麼驗證；畫面有變動請附截圖。

只改內容（文字、行事曆、題目）時，請依 [CONTENT.md](CONTENT.md) 修改 JSON，並同步更新英文版。

## 其他

根目錄的 `script.js`、`questions.js`、`plot.js` 是最早的原生 JavaScript 版遊戲，僅保留參考，`index.html` 不會載入。

---

<div align="center">

Made with ❤️ by **GDG on Campus CYCU** · 中原大學開源軟體開發社

</div>
