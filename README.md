<div align="center">

<img src="public/images/gdgoc-logo.png" alt="GDG on Campus CYCU" width="120" />

# GDG on Campus CYCU

**中原大學開源軟體開發社 官方網站**

🌐 **[www.gdg-cycu.org](https://www.gdg-cycu.org/)**

[Instagram](https://www.instagram.com/gdg.on.campus_cycu/) ·
[LinkedIn](https://www.linkedin.com/company/%E4%B8%AD%E5%8E%9F%E5%A4%A7%E5%AD%B8%E9%96%8B%E6%BA%90%E8%BB%9F%E9%AB%94%E9%96%8B%E7%99%BC%E7%A4%BE-x-gdg-on-campus-cycu/) ·
[GDG Community](https://gdg.community.dev/gdg-on-campus-chung-yuan-christian-university-taoyuan-taiwan/)

</div>

## 關於

GDG on Campus CYCU 是由 Google 官方支持的學生技術社群。這個網站是社團首頁，也是一款互動解謎遊戲：
第一次造訪會先進入遊戲，通關後展開社團首頁；之後可隨時從 **PLAY GAME** 重玩。網站支援繁體中文與英文。

## 開發

需要 Node.js 20.19 以上。

```bash
npm install
npm run dev
```

送出 PR 前請執行 `npm run validate`（型別檢查、lint、測試、建置）。

## 內容維護

社團介紹、幹部、遊戲劇情、題目與行事曆都是 JSON，放在內容主機 `static.gdg-cycu.org/data/`，更新後不需重新部署。
格式與規則見 [CONTENT.md](CONTENT.md)。

## 部署

推送到 `main` 後由 Cloudflare 自動建置部署（`npm run build`，輸出 `dist/`），不需要環境變數。

---

<div align="center">

Made with ❤️ by GDG on Campus CYCU

</div>
