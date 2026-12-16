import type { Locale } from "./locales";

/**
 * UI text that lives in code. Content that club officers edit (club profile, members, courses,
 * game story, quiz, calendar) lives on the content host (static.gdg-cycu.org/data) instead — see CONTENT.md.
 * Stylised English HUD labels (OPEN MODULE, PROJECT: UNKNOWN, MOTION ON …) are part of the design
 * and stay in English in every locale.
 */
const zhTW = {
  dateLocale: "zh-TW",
  meta: {
    title: "GDG on Campus CYCU｜中原大學開源軟體開發社",
    description: "中原大學開源軟體開發社 × GDG on Campus CYCU｜程式、AI、開源專案與校園技術社群。",
  },
  controls: {
    motionOn: "關閉動畫",
    motionOff: "開啟動畫",
    soundOn: "關閉互動音效",
    soundOff: "開啟互動音效",
    /** The language toggle names the language it switches to. */
    languageGlyph: "EN",
    languageLabel: "ENGLISH",
    languageAction: "切換為英文（English）",
  },
  loading: {
    retry: "重新載入",
    club: "正在連接社群…",
    game: "正在載入修復任務…",
    failed: "內容載入失敗，請確認連線後重試。",
  },
  header: {
    home: "回到首頁",
    nav: "社團網站導覽",
    about: "關於我們",
    members: "幹部成員",
    activities: "活動",
    courses: "社課",
    calendar: "行事曆",
    vision: "未來展望",
  },
  hero: {
    play: "進入互動體驗",
    about: "認識我們",
  },
  about: {
    title: "技術不該是一個人的冒險。",
    description: "我們相信最好的學習，發生在一起動手、一起踩坑，也一起把成果開放給更多人的過程裡。",
    learn: "由基礎到實作，建立真正能帶走的技術能力。",
    build: "把學到的知識放進專案，與夥伴共同完成作品。",
    share: "擁抱開源文化，讓經驗、程式與想法持續流動。",
  },
  members: {
    title: "把社群運轉起來的人",
    description: "每一場活動、每一堂社課與每一個專案，都來自不同角色的協作。",
    termGroup: "選擇幹部屆別",
    current: "現任幹部",
    previous: "歷屆幹部",
  },
  activities: {
    title: "不只聽課，更要一起發生",
    description: "從社群聚會、趣味互動到真實專案，每次活動都是認識夥伴與交換想法的入口。",
  },
  courses: {
    title: "把好奇心變成實作能力",
    description: "社課從觀念出發，以練習與作品收尾。你不需要先成為高手，只需要願意開始。",
  },
  calendar: {
    title: "下一次，一起出現",
    description: "一起安排下次見面。活動開放報名後，可點選日期前往活動頁；尚未公告的場次請留意社群更新。",
    previousMonth: "上一個月",
    nextMonth: "下一個月",
    registerDay: (date: string, title: string) => `${date} ${title}：開啟活動報名頁（新分頁）`,
    tentative: "待定",
    host: (host: string) => `帶領：${host}`,
    register: "活動資訊與報名",
    empty: "本月尚無公開活動。",
    failed: "這個月份暫時無法載入",
  },
  vision: {
    title: "讓下一個人，能從我們的成果繼續前進。",
  },
  footer: {
    clubName: "中原大學開源軟體開發社",
  },
  game: {
    homeNav: "主要導覽",
    enterProject: "進入 Unknown Project",
    openingLabel: "CYCU OS / 開源冒險啟動中 · 點擊或按鍵啟用鍵盤音效",
  },
  ending: {
    label: "專案修復完成",
    sessionReady: "Session ready · 正在進入社團首頁",
    loadingDesktop: "Loading community desktop · 正在載入首頁",
    progress: "啟動社群工作階段",
    consoleStatus: "遊戲完成，正在載入模組與系統服務。",
    splashStatus: "服務已啟動，正在準備社群工作階段，稍後自動進入首頁。",
  },
};

export type Messages = typeof zhTW;

const en: Messages = {
  dateLocale: "en",
  meta: {
    title: "GDG on Campus CYCU | Open Source Software Development Club",
    description: "GDG on Campus CYCU × CYCU Open Source Software Development Club | Code, AI, open-source projects and a campus tech community.",
  },
  controls: {
    motionOn: "Turn animations off",
    motionOff: "Turn animations on",
    soundOn: "Turn interface sounds off",
    soundOff: "Turn interface sounds on",
    languageGlyph: "中",
    languageLabel: "中文",
    languageAction: "Switch to Traditional Chinese (中文)",
  },
  loading: {
    retry: "Reload",
    club: "Connecting to the community…",
    game: "Loading the repair mission…",
    failed: "Couldn't load the content. Check your connection and try again.",
  },
  header: {
    home: "Back to top",
    nav: "Club site navigation",
    about: "About",
    members: "Team",
    activities: "Events",
    courses: "Courses",
    calendar: "Calendar",
    vision: "Vision",
  },
  hero: {
    play: "Play the interactive story",
    about: "Get to know us",
  },
  about: {
    title: "Tech shouldn't be a solo adventure.",
    description: "We believe the best learning happens when we build together, hit the same bugs together, and open what we make to more people.",
    learn: "From the basics to real builds: skills you can actually take with you.",
    build: "Put what you learn into projects and ship them with your teammates.",
    share: "Embrace open source, so experience, code and ideas keep flowing.",
  },
  members: {
    title: "The people who keep the community running",
    description: "Every event, every course and every project comes from people in different roles working together.",
    termGroup: "Choose officer term",
    current: "Current team",
    previous: "Past teams",
  },
  activities: {
    title: "More than lectures: things happen together",
    description: "From meetups and playful sessions to real projects, every event is a way to meet teammates and trade ideas.",
  },
  courses: {
    title: "Turn curiosity into hands-on skills",
    description: "Courses start with concepts and finish with practice and something you built. You don't need to be an expert, just ready to start.",
  },
  calendar: {
    title: "See you at the next one",
    description: "Plan the next time we meet. Once registration opens, select a date to go to the event page; for sessions not yet announced, watch the community channels.",
    previousMonth: "Previous month",
    nextMonth: "Next month",
    registerDay: (date: string, title: string) => `${date} ${title}: open the registration page (new tab)`,
    tentative: "TBC",
    host: (host: string) => `Led by ${host}`,
    register: "Event details & registration",
    empty: "No public events this month.",
    failed: "This month couldn't be loaded right now",
  },
  vision: {
    title: "So the next person can build on what we leave behind.",
  },
  footer: {
    clubName: "CYCU Open Source Software Development Club",
  },
  game: {
    homeNav: "Main navigation",
    enterProject: "Enter Unknown Project",
    openingLabel: "CYCU OS / Open-source adventure starting · Click or press a key to enable keyboard sounds",
  },
  ending: {
    label: "Project restored",
    sessionReady: "Session ready · Entering the club site",
    loadingDesktop: "Loading community desktop · Loading the club site",
    progress: "Starting the community session",
    consoleStatus: "Game complete. Loading modules and system services.",
    splashStatus: "Services started. Preparing the community session; the club site opens automatically.",
  },
};

export const MESSAGES: Record<Locale, Messages> = { "zh-TW": zhTW, en };
