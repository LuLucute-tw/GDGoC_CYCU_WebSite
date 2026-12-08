/*
 * plot.js
 * 劇情資料：之後改故事、台詞、標題主要改這個檔案。
 */

const PLOT = {
  home: {
    eyebrow: "GDGoC_CYCU // OPEN SOURCE GAME",
    title: "BUILD SOMETHING\nTHAT OTHERS CAN OPEN.",
    subtitle:
      "一個開源軟體開發社的互動式體驗。\n\n點擊進入遊戲，看看一個失控的開源專案最後會發生什麼。",
    gameCardTitle: "UNKNOWN PROJECT",
    gameCardText: "Interactive story / quiz experience",
    gameButton: "ENTER PROJECT"
  },

  opening: [
    {
      type: "dialogue",
      speaker: "SYSTEM",
      text: "PROJECT INITIALIZING..."
    },
    {
      type: "dialogue",
      speaker: "SYSTEM",
      text: "Loading open-source environment..."
    },
    {
      type: "terminal",
      lines: [
        "$ ./initialize",
        "PROJECT: UNKNOWN",
        "STATUS: CRITICAL",
        "MODULES: 4 MISSING",
        "",
        "WARNING: UNAUTHORIZED USER DETECTED"
      ]
    },
    {
      type: "dialogue",
      speaker: "???",
      text: "……等等。這裡是哪裡？"
    },
    {
      type: "dialogue",
      speaker: "SYSTEM",
      text: "USER IDENTIFICATION FAILED."
    }
  ],

  scenes: {
    python: {
      title: "PYTHON MODULE",
      description:
        "第一個模組正在崩潰。\n你需要修復其中的程式，才能繼續前進。",
      terminal: [
        "$ cd /project/python",
        "$ ./repair",
        "ERROR: FUNCTION BEHAVIOR UNKNOWN",
        "ACTION REQUIRED: ANSWER QUERY"
      ]
    },

    ai: {
      title: "SEARCH / AI MODULE",
      description:
        "這裡沒有直接給你的答案。\n你必須找到資訊、理解問題，再做出判斷。",
      terminal: [
        "$ cd /project/search",
        "$ ./query",
        "INDEX: INCOMPLETE",
        "KNOWLEDGE: PARTIAL",
        "ACTION REQUIRED: FIND ANSWER"
      ]
    },

    godot: {
      title: "GODOT MODULE",
      description:
        "一個空白的場景正在等待內容。\n這個模組負責把想法變成可以互動的世界。",
      terminal: [
        "$ cd /project/world",
        "$ ./build",
        "SCENE: EMPTY",
        "OBJECTS: 0",
        "ACTION REQUIRED: RESTORE WORLD"
      ]
    },

    web: {
      title: "WEB / GITHUB MODULE",
      description:
        "最後一個模組負責讓完成的作品被看見。\n專案還沒有準備好公開。",
      terminal: [
        "$ cd /project/web",
        "$ ./publish",
        "REPOSITORY: FOUND",
        "STATUS: NOT READY",
        "ACTION REQUIRED: VERIFY PROJECT"
      ]
    }
  },

  ending: [
    "ALL MODULES RESTORED.",
    "PROJECT STATUS: READY TO SHARE.",
    "",
    "You fixed it.",
    "Now someone else can build on it."
  ]
};
