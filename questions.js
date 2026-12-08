/*
 * questions.js
 * 題目資料：之後主要改這個檔案即可。
 */

const QUESTIONS = {
  python: [
    {
      id: "python-01",
      question: "Python 中，哪個符號可以用來連接兩個字串？",
      options: ["+", "-", "*", "/"],
      answer: 0,
      correctText: "正確。字串可以使用 + 進行串接。",
      wrongText: "答案不對。再試一次。"
    }
  ],

  ai: [
    {
      id: "ai-01",
      question: "遇到完全不知道怎麼解決的程式問題時，哪個做法比較合理？",
      options: [
        "直接放棄",
        "搜尋文件、範例與相關資訊",
        "隨機修改程式",
        "把電腦關掉"
      ],
      answer: 1,
      correctText: "正確。搜尋、閱讀文件與驗證資訊，本來就是開發的一部分。",
      wrongText: "系統表示：你可能需要先找資料。"
    }
  ],

  godot: [
    {
      id: "godot-01",
      question: "Godot 主要是一套用來做什麼的工具？",
      options: ["製作遊戲", "編輯文件", "管理郵件", "製作試算表"],
      answer: 0,
      correctText: "正確。Godot 是開源的遊戲引擎。",
      wrongText: "這個模組似乎不是拿來處理這個的。"
    }
  ],

  web: [
    {
      id: "web-01",
      question: "GitHub 最主要的用途之一是什麼？",
      options: [
        "保存與管理程式碼",
        "只能看影片",
        "只能聊天",
        "只能玩遊戲"
      ],
      answer: 0,
      correctText: "正確。GitHub 可以用來管理、分享與協作程式碼。",
      wrongText: "請重新確認 GitHub 的用途。"
    }
  ]
};
