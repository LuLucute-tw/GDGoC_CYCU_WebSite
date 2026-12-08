/// <reference types="node" />
/**
 * Boot transition class contract (refactor-risks.md R1).
 *
 * boot-completion.css animates the boot by selecting classes that are rendered by
 * App.tsx, EndingScreen, Game, ClubSite, SiteHeader and ClubHero, and App.tsx
 * restores focus with `.club-brand, .content-loading button`. Renaming one of those
 * classes, or rendering it in a different phase, silently breaks the transition
 * without failing a behaviour test. This file pins that contract:
 *
 * 1. Every class selected by boot-completion.css must be listed in CONTRACT_CLASSES,
 *    so a new or renamed selector forces this contract to be updated.
 * 2. Each selector the stylesheet depends on must match the rendered DOM in the
 *    phase where the stylesheet expects it (console → splash → handoff → entered,
 *    plus the low-motion variants).
 * 3. Both App focus-restore targets stay reachable after leaving the game.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import story from "../../public/data/game/story.json";
import bank from "../../public/data/game/questions.json";
import club from "../../public/data/club.json";
import { AudioUIProvider } from "../audio/AudioUIProvider";
import { MotionUIProvider } from "../motion/MotionUIProvider";
import { BOOT_READY_AT_MS, CONSOLE_DURATION_MS, HANDOFF_AT_MS, HANDOFF_DURATION_MS } from "../features/ending/boot-sequence";
import { EndingScreen } from "../features/ending/components/EndingScreen";
import { App } from "./App";

const bootCss = readFileSync(join(process.cwd(), "src/styles/boot-completion.css"), "utf8");

/** Every class boot-completion.css selects. Update together with the stylesheet. */
const CONTRACT_CLASSES = [
  // App shell / stage (App.tsx)
  "app-shell", "ui-controls", "club-site-stage", "club-site-stage--preparing", "club-site-stage--revealing",
  "club-site-stage--entered", "club-site-surface", "game-experience--completing", "game-scene",
  // Club site elements animated by the reveal (SiteHeader, ClubHero)
  "club-header", "club-hero__copy", "club-hero__visual", "community-stats",
  // EndingScreen
  "boot-completion", "boot-completion--splash", "boot-completion--handoff", "boot-completion--low-motion",
  "boot-blackout", "boot-console", "boot-os", "boot-command", "boot-services", "boot-service", "boot-ok",
  "boot-ready", "boot-cursor", "boot-splash", "boot-logo-halo", "boot-emblem", "boot-wordmark",
  "boot-spinner", "boot-session", "boot-welcome", "boot-session-progress", "boot-footer",
];

const REVEAL_TARGETS = [".club-header", ".club-hero__copy", ".club-hero__visual", ".community-stats"];

const CONSOLE_SELECTORS = [
  ".app-shell[data-boot-motion=\"full\"] .boot-completion",
  ".app-shell .ui-controls",
  ".club-site-stage.club-site-stage--preparing .club-site-surface",
  ...REVEAL_TARGETS.map(target => `.club-site-stage--preparing ${target}`),
  ".game-experience--completing .game-scene .boot-completion",
  ".boot-completion .boot-blackout",
  ".boot-completion .boot-console .boot-os span",
  ".boot-console .boot-command",
  ".boot-console .boot-services",
  ".boot-completion .boot-splash .boot-logo-halo",
  ".boot-splash .boot-emblem .club-logo",
  ".boot-splash .boot-wordmark h1",
  ".boot-wordmark p",
  ".boot-wordmark span",
  ".boot-splash .boot-spinner",
  ".boot-splash .boot-session .boot-welcome",
  ".boot-session .boot-session-progress span",
  ".boot-session small",
  ".boot-completion .boot-footer",
];

const HANDOFF_SELECTORS = [
  ".boot-completion--handoff .boot-console",
  ".boot-completion--handoff .boot-splash",
  ".boot-completion--handoff .boot-blackout",
  ".boot-completion--handoff .boot-emblem",
  ".boot-completion--handoff .boot-logo-halo",
  ...[".boot-wordmark", ".boot-spinner", ".boot-session", ".boot-footer"].map(target => `.boot-completion--handoff ${target}`),
  ".club-site-stage.club-site-stage--revealing .club-site-surface",
  ...REVEAL_TARGETS.map(target => `.club-site-stage--revealing ${target}`),
  ".game-experience--completing .game-scene .boot-completion",
];

function cssClasses(css: string): string[] {
  const withoutComments = css.replace(/\/\*[\s\S]*?\*\//g, "");
  return [...new Set([...withoutComments.matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)].map(match => match[1]))].sort();
}

function expectRendered(selectors: string[]) {
  const missing = selectors.filter(selector => document.querySelector(selector) === null);
  expect(missing).toEqual([]);
}

function expectAbsent(selectors: string[]) {
  const present = selectors.filter(selector => document.querySelector(selector) !== null);
  expect(present).toEqual([]);
}

const advance = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
const flush = () => act(async () => { await vi.advanceTimersByTimeAsync(0); });

function stubFetch(clubStatus = 200) {
  vi.stubGlobal("fetch", vi.fn((url: string) => {
    if (url.includes("club.json") && clubStatus !== 200) return Promise.resolve(new Response("unavailable", { status: clubStatus }));
    const body = url.includes("story.json") ? story : url.includes("questions") ? bank : url.includes("club.json") ? club : { events: [] };
    return Promise.resolve(new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } }));
  }));
}

/** Plays the real game (not the dev preview route) up to the ending screen. */
async function playToEnding() {
  render(<App />);
  await flush();
  fireEvent.click(screen.getByRole("button", { name: /skip/i }));
  fireEvent.click(screen.getByRole("button", { name: "ACCEPT TASK" }));
  for (const questions of Object.values(bank)) {
    fireEvent.click(screen.getByRole("button", { name: "OPEN MODULE" }));
    for (const question of questions) {
      fireEvent.click(screen.getByRole("button", { name: `${String.fromCharCode(65 + question.answer)}${question.options[question.answer]}` }));
      fireEvent.click(screen.getByRole("button", { name: "CONTINUE" }));
    }
    fireEvent.click(screen.getByRole("button", { name: "CONTINUE" }));
  }
  await flush(); // club.json for the stage behind the boot overlay
}

beforeEach(() => {
  vi.useFakeTimers();
  window.history.replaceState(null, "", "/");
  localStorage.clear();
  document.cookie = "gdgoc_intro_played=; Path=/; Max-Age=0";
  document.cookie = "gdgoc_game_completed=; Path=/; Max-Age=0";
  vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
  stubFetch();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
  document.cookie = "gdgoc_intro_played=; Path=/; Max-Age=0";
  document.cookie = "gdgoc_game_completed=; Path=/; Max-Age=0";
});

describe("boot transition class contract", () => {
  it("lists every class that boot-completion.css selects", () => {
    expect(cssClasses(bootCss)).toEqual([...CONTRACT_CLASSES].sort());
  });

  it("renders each selected class in the phase the stylesheet expects", async () => {
    localStorage.setItem("gdgoc:motion-enabled", "true");
    await playToEnding();

    // Console phase (0 ms): stage hidden behind the overlay, console printing.
    expectRendered(CONSOLE_SELECTORS);
    expectAbsent([".boot-service", ".boot-ready", ".boot-completion--splash", ".boot-completion--handoff", ".club-site-stage--revealing", ".club-site-stage--entered"]);

    advance(1000);
    expectRendered([".boot-console .boot-services .boot-service .boot-ok"]);

    advance(BOOT_READY_AT_MS - 1000);
    expectRendered([".boot-console .boot-ready .boot-cursor"]);

    // Splash phase: the console fades out, the logo splash fades in.
    advance(CONSOLE_DURATION_MS - BOOT_READY_AT_MS);
    expectRendered([".boot-completion--splash .boot-console", ".boot-completion--splash .boot-splash", ".club-site-stage--preparing .club-site-surface"]);
    expectAbsent([".boot-completion--handoff", ".club-site-stage--revealing"]);

    // Handoff phase: logo release and desktop reveal run together.
    advance(HANDOFF_AT_MS - CONSOLE_DURATION_MS);
    expectRendered(HANDOFF_SELECTORS);
    expectAbsent([".boot-completion--splash", ".club-site-stage--preparing"]);

    // Entered: overlay gone, entrance animations disabled, focus on the brand link.
    advance(HANDOFF_DURATION_MS);
    expectRendered(REVEAL_TARGETS.map(target => `.club-site-stage.club-site-stage--entered ${target}`));
    expectAbsent([".boot-completion", ".game-experience--completing", ".game-scene", ".club-site-stage--preparing", ".club-site-stage--revealing"]);
    expect(document.activeElement?.matches(".club-site-stage .club-brand")).toBe(true);
  });

  it("keeps the low-motion classes on the boot screen through the handoff", () => {
    localStorage.setItem("gdgoc:motion-enabled", "false");
    render(<MotionUIProvider><AudioUIProvider><EndingScreen onPublish={() => undefined} desktopReady /></AudioUIProvider></MotionUIProvider>);

    expectRendered([".boot-completion.boot-completion--low-motion .boot-spinner", ".boot-completion--low-motion .boot-logo-halo", ".boot-completion--low-motion .boot-console"]);
    advance(HANDOFF_AT_MS);
    expectRendered([".boot-completion--low-motion.boot-completion--handoff .boot-blackout", ".boot-completion--low-motion.boot-completion--handoff .boot-emblem"]);
  });

  it("marks the shell reduced and completes the boot without a reveal when motion starts off", async () => {
    localStorage.setItem("gdgoc:motion-enabled", "false");
    await playToEnding();
    expectRendered([
      ".app-shell[data-boot-motion=\"reduced\"] .club-site-stage .club-site-surface",
      ...REVEAL_TARGETS.map(target => `.app-shell[data-boot-motion="reduced"] .club-site-stage ${target}`),
      ".boot-completion--low-motion",
    ]);
    advance(HANDOFF_AT_MS);
    expect(document.querySelector(".club-site-stage")).toHaveClass("club-site-stage--entered");
    expectAbsent([".boot-completion", ".club-site-stage--revealing"]);
  });

  it("applies the reduced shell to a stage that is mid-reveal when motion is turned off", async () => {
    localStorage.setItem("gdgoc:motion-enabled", "true");
    await playToEnding();
    advance(HANDOFF_AT_MS + 400);
    expectRendered([".app-shell[data-boot-motion=\"full\"] .club-site-stage--revealing"]);

    // The reduced shell and the revealing stage coexist for exactly one commit
    // before the handoff completes, so read the mutation order instead of sampling.
    const shell = document.querySelector(".app-shell")!;
    const stage = document.querySelector(".club-site-stage")!;
    const observer = new MutationObserver(() => undefined);
    observer.observe(shell, { subtree: true, attributes: true, attributeFilter: ["class", "data-boot-motion"], attributeOldValue: true });
    fireEvent.click(screen.getByRole("button", { name: "關閉動畫" }));
    const records = observer.takeRecords();
    observer.disconnect();

    const shellReduced = records.findIndex(record => record.target === shell && record.attributeName === "data-boot-motion" && record.oldValue === "full");
    const stageLeftReveal = records.findIndex(record => record.target === stage && record.attributeName === "class" && record.oldValue?.split(" ").includes("club-site-stage--revealing"));
    expect(shellReduced).toBeGreaterThanOrEqual(0);
    expect(stageLeftReveal).toBeGreaterThan(shellReduced);
    expect(stage).toHaveClass("club-site-stage--entered");
    expect(shell).toHaveAttribute("data-boot-motion", "reduced");
  });
});

describe("App focus-restore targets", () => {
  it("focuses .club-brand after BACK TO CLUB once the club content has loaded", async () => {
    render(<App />);
    await flush();
    fireEvent.click(screen.getByRole("button", { name: "← BACK TO CLUB" }));
    await flush();
    expect(document.activeElement?.matches(".club-site-stage .club-brand")).toBe(true);
  });

  it("focuses .content-loading button after BACK TO CLUB when the club content fails", async () => {
    stubFetch(500);
    render(<App />);
    await flush();
    fireEvent.click(screen.getByRole("button", { name: "← BACK TO CLUB" }));
    await flush();
    expect(document.activeElement?.matches(".club-site-stage .content-loading button")).toBe(true);
    expect(document.activeElement).toHaveTextContent("重新載入");
  });
});
