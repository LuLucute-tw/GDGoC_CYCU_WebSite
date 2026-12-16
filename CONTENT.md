# 社團內容維護

## 內容放在哪裡

網站執行時依序讀取兩個來源（`src/lib/content.ts`）：

1. **內容主機 `https://static.gdg-cycu.org/data/<路徑>`**：正式內容。更新這裡的 JSON，訪客重新整理即可看到，不需要重新部署網站。
2. **網站內建備援 `public/data/<路徑>`**：隨網站一起部署。內容主機無法連線、被瀏覽器擋下（CORS）、出錯，或還沒有該檔案（例如英文版 `en/…`）時使用。

兩邊的路徑一樣，例如 `game/story.json` 對應 `https://static.gdg-cycu.org/data/game/story.json` 與 `public/data/game/story.json`。改內容時請兩邊同步，備援才不會過期。下面以 `public/data/` 說明欄位。

> 網站與內容主機不同網域，內容主機必須回傳 `Access-Control-Allow-Origin`（允許網站的網域），瀏覽器才讀得到；否則網站會一直使用備援副本。

## 檔案與欄位

- `public/data/club.json`：介紹、展望、現任與上一屆幹部、活動、社課與社群連結。首頁載入時 Fetch 一次；請維持欄位名稱。`socialLinks` 的 `href` 必須是 https 網址，否則整份檔案驗證失敗、首頁顯示可重試的錯誤畫面。
- `public/data/game/questions.json`：依 python / ai / godot / web 分組。每組至少一題、可新增任意數量；每題需有 `id`、`question`、`options`（至少 2 個）、`answer`、`correctText`、`wrongText`。id 在所有分組間不可重複，answer 為從 0 起算的選項索引。答對後逐題前進，全部模組完成才寫 Cookie。
- `public/data/game/story.json`：遊戲載入時 Fetch，包含開場、任務說明、四幕對話、答對／答錯的劇情回應和每幕完成後的銜接；問題和答案仍由 questions.json 管理。每組全部答完才解鎖一份權限，最後取得虛擬管理員卡、返回現實，接原有 Linux 開機過場。
- `public/data/calendar/YYYY-MM.json`：只 Fetch 目前選擇月份；沒有檔案的月份顯示為沒有活動（不是錯誤）。每個活動必填 `date`（YYYY-MM-DD，且須落在該檔案的月份）、`title`、`type`（meeting / activity / course / project / holiday），缺少或不符的活動會被略過；尚未確定的時間不要填成正式開始時間。
- 每月 `notice` 說明規劃狀態；每個活動可填 `host`、`status`（planned / tentative / confirmed）。最新學期為 2026-09 至 2027-01，仍待教學組確認；未提供的正式報名連結不預先填寫。
- Bevy 報名開放後，在活動填入 `registrationUrl`（完整 HTTPS 網址；非 https 不會產生連結）。日期框與清單會自動出現活動連結；同日有多場時分別顯示。tentative 活動不提供報名跳轉，確認後請更新狀態。
- `club.json` 的 `activityRecap` 管理活動回顧照片及圖說。目前使用 2025 LINE 參訪合照；這張照片不代表本學期 Google 參訪。
- `public/images/gdgoc-logo.png` 為提供的去背 < > 圖標，供導覽、首頁、遊戲與開機畫面共用。

## 英文版內容（i18n）

- 英文翻譯放在 `public/data/en/`，檔名與路徑與原始檔相同（例如 `public/data/en/calendar/2026-12.json`）。中文原始檔仍是主要內容。
- **修改中文內容時，請同步修改對應的英文檔。** 英文檔只翻譯文字欄位；`id`、`answer`、`date`、`type`、`status`、`index`、`tag`、`code`、`href`、`image`、`label`、`host`、幹部 `name` 等欄位必須和中文檔完全相同，陣列項目數與順序也要一致（`src/i18n/content-parity.test.ts` 會檢查，`npm test` 不一致即失敗）。
- 新增月份行事曆時若還沒有英文版，英文頁面會改讀中文檔，不會顯示成「沒有活動」；補上英文檔後即改用英文。
- 程式內的介面文字（導覽、按鈕、Section 標題等）在 `src/i18n/messages.ts`，兩種語言並列。
- 英文翻譯由 Claude 草擬，人名採拼音（遊戲角色：程士袁 Cheng Shi-Yuan、柯季仁 Ke Ji-Ren）；正式公開前建議請社員校對。

導覽、UI 標籤、動效設定與遊戲場景流程保留於 TypeScript／CSS，避免把不需編輯的程式設定變成額外網路請求。JSON 在使用前會檢查必要欄位（規則見 `src/data/content-loader.ts`、`src/hooks/useMonthlyCalendar.ts`）；載入或驗證失敗提供重試。每次請求都會向伺服器確認是否有新版，部署新的 JSON 後訪客重新整理即可看到。

第一次進站（無 gdgoc_game_completed Cookie）自動進入遊戲，完成後可進入社團首頁。返回社團按鈕不會偽造完成紀錄。完成 Cookie 有效期間依 src/lib/storage.ts 設定；清除 Cookie 後會重新自動進入。

音效以 Web Audio 合成，不下載音檔。首次自動開機先靜音，使用者點擊或按鍵後才解鎖。右下角可切換語言（LANG）、關閉音效／動畫，偏好儲存在 localStorage。語言在使用者未手動切換前依瀏覽器語言決定（中文 → 繁體中文，其他 → 英文）。動畫在使用者未手動切換前跟隨作業系統的「減少動態效果」設定（即時跟隨；系統要求減少動態時預設關閉）；使用者手動切換後一律以儲存的偏好為準。

## 完成遊戲後的開機過場

- 先逐行顯示 `[ OK ]` 服務啟動訊息（4.8 秒），再顯示 Logo（0.6 秒淡入＋5 秒停留）。
- 首頁資料就緒後，圓形視窗以 Logo 為圓心展開，Logo 放大發光淡出，導覽與 Hero 同步進場（1.6 秒）。各階段長度與提示時間點集中於 `src/features/ending/boot-sequence.ts`；每行服務訊息的出現時間在 `src/features/ending/components/EndingScreen.tsx` 的 `BOOT_SERVICES`；動畫曲線與元素進場延遲在 `src/styles/boot-completion.css`。
- 關閉動畫仍保留開機訊息和 Logo 停留，但直接進入首頁；展開途中關閉動畫也會立即完成。
- 首頁載入失敗會顯示可重試的錯誤畫面，不會一直停在 Logo。過場期間首頁不可操作，結束後恢復捲動與鍵盤焦點。
- 開發時啟動 `npm run dev`，開啟 `/?preview=boot` 可單次驗證同一套過場，不會修改遊戲完成 Cookie；此預覽入口不會在正式 build 生效。
- 過場依賴的 class 名稱由 `src/app/App.boot-contract.test.tsx` 鎖定；修改過場的 class 或階段時，請同步更新該測試的清單。
