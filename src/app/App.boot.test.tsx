import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import club from "../../public/data/club.json";
import { HANDOFF_AT_MS, HANDOFF_DURATION_MS } from "../features/ending/boot-sequence";
import { clearSheetCache } from "../lib/sheets";
import { keyValueRows, sheetFetch } from "../test/sheets";
import { App } from "./App";

beforeEach(() => {
  vi.useFakeTimers();
  window.history.replaceState(null, "", "/?preview=boot");
  localStorage.clear();
  localStorage.setItem("gdgoc:motion-enabled", "true");
  vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
  vi.stubGlobal("fetch", vi.fn(sheetFetch({ club: keyValueRows(club), calendar: null })));
});
afterEach(() => {
  cleanup();
  clearSheetCache();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});

async function mountBoot() {
  render(<App />);
  await act(async () => { await vi.advanceTimersByTimeAsync(0); });
  expect(document.querySelector(".club-site-stage--preparing")).not.toBeNull();
  expect(document.querySelector(".club-site-stage")).toHaveAttribute("inert");
  expect(document.querySelector(".club-hero")).not.toBeNull();
}

function expectUsableHomepage() {
  const stage = document.querySelector(".club-site-stage");
  expect(stage).toHaveClass("club-site-stage--entered");
  expect(stage).not.toHaveAttribute("inert");
  expect(document.querySelector(".club-site-stage--preparing, .club-site-stage--revealing, .boot-completion")).toBeNull();
  expect(document.body.style.overflow).not.toBe("hidden");
  expect(document.activeElement).toHaveClass("club-brand");
  expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: "instant" });
}

it("starts the desktop with the logo release, then removes all temporary phase classes", async () => {
  await mountBoot();
  act(() => vi.advanceTimersByTime(HANDOFF_AT_MS - 1));
  expect(document.querySelector(".club-site-stage--preparing")).not.toBeNull();
  act(() => vi.advanceTimersByTime(1));
  expect(document.querySelector(".club-site-stage--revealing")).not.toBeNull();
  expect(document.querySelector(".boot-completion--handoff")).not.toBeNull();
  act(() => vi.advanceTimersByTime(HANDOFF_DURATION_MS));
  expectUsableHomepage();
});

it("turning motion off during the reveal completes the handoff and cannot replay it on toggle", async () => {
  await mountBoot();
  act(() => vi.advanceTimersByTime(HANDOFF_AT_MS));
  act(() => vi.advanceTimersByTime(400));
  fireEvent.click(screen.getByRole("button", { name: "關閉動畫" }));
  expectUsableHomepage();
  fireEvent.click(screen.getByRole("button", { name: "開啟動畫" }));
  expect(document.querySelector(".club-site-stage--revealing, .boot-completion")).toBeNull();
  act(() => vi.advanceTimersByTime(HANDOFF_DURATION_MS));
  expect(document.querySelector(".club-site-stage")).toHaveClass("club-site-stage--entered");
});
