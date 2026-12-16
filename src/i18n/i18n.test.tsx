/// <reference types="node" />
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../app/App";
import { AudioUIProvider } from "../audio/AudioUIProvider";
import { ClubSite } from "../features/site/components/ClubSite";
import { I18nProvider } from "./I18nProvider";
import { browserLocale, LOCALE_PREFERENCE_KEY } from "./locales";

const DATA = join(process.cwd(), "src/test/fixtures/data");

/** Serves the content fixtures from disk; paths listed in `missing` answer 404 like a static host. */
function diskFetch(missing: readonly string[] = []) {
  return vi.fn((url: string) => {
    const path = url.slice(url.indexOf("/data/") + "/data/".length);
    if (missing.includes(path) || !existsSync(join(DATA, path))) return Promise.resolve(new Response("Not found", { status: 404 }));
    return Promise.resolve(new Response(readFileSync(join(DATA, path), "utf8"), { headers: { "content-type": "application/json" } }));
  });
}

function setBrowserLanguages(languages: readonly string[]) {
  Object.defineProperty(window.navigator, "languages", { configurable: true, value: languages });
}

const clearCookies = () => {
  document.cookie = "gdgoc_intro_played=; Path=/; Max-Age=0";
  document.cookie = "gdgoc_game_completed=; Path=/; Max-Age=0";
};

beforeEach(() => { localStorage.clear(); clearCookies(); });
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  setBrowserLanguages(["zh-TW"]);
  document.documentElement.lang = "zh-TW";
});

describe("browserLocale", () => {
  it.each([
    [["zh-TW"], "zh-TW"], [["zh-CN", "en"], "zh-TW"], [["zh-Hant-HK"], "zh-TW"],
    [["en-US", "zh-TW"], "en"], [["ja", "zh-TW"], "zh-TW"], [["ja", "ko"], "en"], [[], "zh-TW"],
  ] as const)("%j → %s", (languages, expected) => {
    expect(browserLocale(languages)).toBe(expected);
  });
});

describe("language switching", () => {
  it("follows the browser language on a first visit and remembers the LANG choice over it", async () => {
    document.cookie = "gdgoc_game_completed=true; Path=/";
    setBrowserLanguages(["en-US"]);
    vi.stubGlobal("fetch", diskFetch());
    render(<App />);

    expect(await screen.findByRole("heading", { name: "The people who keep the community running" })).toBeInTheDocument();
    expect(await screen.findByText("President")).toBeInTheDocument();
    expect(document.documentElement.lang).toBe("en");
    expect(document.title).toBe("GDG on Campus CYCU | Open Source Software Development Club");

    fireEvent.click(screen.getByRole("button", { name: "Switch to Traditional Chinese (中文)" }));
    expect(screen.getByRole("heading", { name: "把社群運轉起來的人" })).toBeInTheDocument();
    expect(await screen.findByText("社長")).toBeInTheDocument();
    expect(document.documentElement.lang).toBe("zh-TW");
    expect(localStorage.getItem(LOCALE_PREFERENCE_KEY)).toBe("zh-TW");

    cleanup();
    render(<App />);
    expect(await screen.findByRole("heading", { name: "把社群運轉起來的人" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "切換為英文（English）" })).toBeInTheDocument();
  });

  it("keeps the club site on screen while the other language loads", async () => {
    document.cookie = "gdgoc_game_completed=true; Path=/";
    vi.stubGlobal("fetch", diskFetch());
    render(<App />);
    expect(await screen.findByText("社長")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "切換為英文（English）" }));
    // UI text switches at once; club.json content stays in the previous language until en/club.json arrives.
    expect(document.querySelector(".content-loading")).toBeNull();
    expect(screen.getByText("社長")).toBeInTheDocument();
    expect(await screen.findByText("President")).toBeInTheDocument();
    expect(document.querySelector(".content-loading")).toBeNull();
  });

  it("switches language mid-game without losing progress", async () => {
    vi.stubGlobal("fetch", diskFetch());
    render(<App />);
    fireEvent.click(await screen.findByRole("button", { name: /skip/i }));
    fireEvent.click(screen.getByRole("button", { name: "ACCEPT TASK" }));
    expect(screen.getByRole("heading", { name: "ACT I / 第一台維修終端機" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "切換為英文（English）" }));
    expect(await screen.findByRole("heading", { name: "ACT I / THE FIRST MAINTENANCE TERMINAL" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "OPEN MODULE" }));
    expect(screen.getByRole("heading", { name: /At midnight, the club's Discord bot printed "snack" three times/ })).toBeInTheDocument();
  });

  it("falls back to the original zh-TW file when a translation does not exist yet", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 1));
    localStorage.setItem(LOCALE_PREFERENCE_KEY, "en");
    vi.stubGlobal("fetch", diskFetch(["en/calendar/2026-12.json"]));
    render(<I18nProvider><AudioUIProvider><ClubSite onPlay={vi.fn()} /></AudioUIProvider></I18nProvider>);

    expect(await screen.findByRole("heading", { name: "See you at the next one" })).toBeInTheDocument();
    expect(await screen.findByRole("heading", { name: /聯合社課 with 中央/ })).toBeInTheDocument();
    expect(screen.queryByText("No public events this month.")).not.toBeInTheDocument();
  });

  it("shows translated calendar events, host and tentative labels", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 1));
    localStorage.setItem(LOCALE_PREFERENCE_KEY, "en");
    vi.stubGlobal("fetch", diskFetch());
    render(<I18nProvider><AudioUIProvider><ClubSite onPlay={vi.fn()} /></AudioUIProvider></I18nProvider>);

    expect(await screen.findByRole("heading", { name: /Joint Course with NCU/ })).toBeInTheDocument();
    expect(screen.getByText("Led by 琦")).toBeInTheDocument();
    expect(screen.getByText("TBC")).toBeInTheDocument();
    await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Next month" })); });
    expect(await screen.findByRole("heading", { name: /Final Exam Week/ })).toBeInTheDocument();
  });
});
