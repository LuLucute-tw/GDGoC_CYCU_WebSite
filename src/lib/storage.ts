export const INTRO_PLAYED_KEY = "gdgoc:intro-played";
const LEGACY_KEY = "gdgoc_intro_played";
export const INTRO_PLAYED_COOKIE = "gdgoc_intro_played";
export const GAME_COMPLETED_COOKIE = "gdgoc_game_completed";
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const prefix = `${encodeURIComponent(name)}=`;
  const entry = document.cookie.split(";").map((item) => item.trim()).find((item) => item.startsWith(prefix));
  return entry ? decodeURIComponent(entry.slice(prefix.length)) : null;
}

function writeCookie(name: string, value: string): void {
  if (typeof document === "undefined") return;
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; Path=/; Max-Age=${ONE_YEAR_SECONDS}; SameSite=Lax${secure}`;
}

export function readIntroPlayed(): boolean {
  const cookiePlayed = readCookie(INTRO_PLAYED_COOKIE) === "true" || readCookie(GAME_COMPLETED_COOKIE) === "true";
  try { return cookiePlayed || localStorage.getItem(INTRO_PLAYED_KEY) === "true" || localStorage.getItem(LEGACY_KEY) === "true"; }
  catch { return cookiePlayed; }
}

export function readGameCompleted(): boolean {
  return readCookie(GAME_COMPLETED_COOKIE) === "true";
}

export function writeIntroPlayed(): void {
  writeCookie(INTRO_PLAYED_COOKIE, "true");
  try { localStorage.setItem(INTRO_PLAYED_KEY, "true"); }
  catch { /* Storage may be unavailable; gameplay remains functional. */ }
}

export function writeGameCompleted(): void {
  writeCookie(GAME_COMPLETED_COOKIE, "true");
  writeIntroPlayed();
}
