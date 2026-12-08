import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AudioUIProvider } from "../../audio/AudioUIProvider";
import { MotionUIProvider } from "../../motion/MotionUIProvider";
import { MotionUIContext } from "../../motion/motion.types";
import { EndingScreen } from "./components/EndingScreen";
import { CONSOLE_DURATION_MS, SPLASH_DURATION_MS, HANDOFF_AT_MS, HANDOFF_DURATION_MS } from "./boot-sequence";

beforeEach(() => { vi.useFakeTimers(); localStorage.clear(); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); vi.useRealTimers(); });
function mount(onPublish = vi.fn()) {
  render(<MotionUIProvider><AudioUIProvider><EndingScreen onPublish={onPublish} /></AudioUIProvider></MotionUIProvider>);
  return onPublish;
}
it("progresses through service messages, splash, handoff and completes once", () => {
  const done = mount();
  act(() => vi.advanceTimersByTime(3230));
  expect(document.querySelectorAll(".boot-service")).toHaveLength(10);
  expect(done).not.toHaveBeenCalled();
  act(() => vi.advanceTimersByTime(1570));
  expect(document.querySelector(".boot-completion--splash")).not.toBeNull();
  act(() => vi.advanceTimersByTime(SPLASH_DURATION_MS - 1));
  expect(document.querySelector(".boot-completion--splash")).not.toBeNull();
  expect(done).not.toHaveBeenCalled();
  act(() => vi.advanceTimersByTime(1));
  expect(document.querySelector(".boot-completion--handoff")).not.toBeNull();
  act(() => vi.advanceTimersByTime(HANDOFF_DURATION_MS));
  expect(done).toHaveBeenCalledTimes(1);
});
it("reduced motion keeps the console, five-second splash hold and automatic completion", () => {
  localStorage.setItem("gdgoc:motion-enabled", "false");
  const done = mount();
  expect(document.querySelector(".boot-completion--console")).not.toBeNull();
  act(() => vi.advanceTimersByTime(3230));
  expect(document.querySelectorAll(".boot-service")).toHaveLength(10);
  act(() => vi.advanceTimersByTime(1570));
  expect(document.querySelector(".boot-completion--splash.boot-completion--low-motion")).not.toBeNull();
  act(() => vi.advanceTimersByTime(SPLASH_DURATION_MS - 1));
  expect(document.querySelector(".boot-completion--splash")).not.toBeNull();
  expect(done).not.toHaveBeenCalled();
  act(() => vi.advanceTimersByTime(1));
  act(() => vi.advanceTimersByTime(HANDOFF_DURATION_MS));
  expect(done).toHaveBeenCalledOnce();
});
it("defaults to MOTION OFF when the system requests reduced motion", () => {
  const originalMatchMedia = window.matchMedia;
  vi.spyOn(window, "matchMedia").mockImplementation(query => ({ ...originalMatchMedia(query), matches: true }));
  mount();
  expect(document.querySelector(".boot-completion--low-motion")).not.toBeNull();
  expect(document.documentElement.dataset.motion).toBe("reduced");
});
it("keeps an explicit MOTION ON preference enabled", () => {
  const originalMatchMedia = window.matchMedia;
  vi.spyOn(window, "matchMedia").mockImplementation(query => ({ ...originalMatchMedia(query), matches: true }));
  localStorage.setItem("gdgoc:motion-enabled", "true");
  mount();
  expect(document.querySelector(".boot-completion--low-motion")).toBeNull();
  expect(document.documentElement.dataset.motion).toBe("full");
});
it("unmount clears the pending completion and restores page scrolling", () => {
  const previousOverflow = document.body.style.overflow;
  const done = mount();
  expect(document.body.style.overflow).toBe("hidden");
  cleanup();
  expect(document.body.style.overflow).toBe(previousOverflow);
  act(() => vi.advanceTimersByTime(12000));
  expect(done).not.toHaveBeenCalled();
});

it("waits for fetched desktop content before starting the synchronized reveal", () => {
  const done = vi.fn();
  const reveal = vi.fn();
  const tree = (ready: boolean) => <AudioUIProvider><EndingScreen onPublish={done} onReveal={reveal} desktopReady={ready} /></AudioUIProvider>;
  const view = render(tree(false));
  act(() => vi.advanceTimersByTime(HANDOFF_AT_MS + 20000));
  expect(document.querySelector(".boot-completion--splash")).not.toBeNull();
  expect(reveal).not.toHaveBeenCalled();
  expect(done).not.toHaveBeenCalled();
  view.rerender(tree(true));
  expect(reveal).toHaveBeenCalledOnce();
  expect(document.querySelector(".boot-completion--handoff")).not.toBeNull();
  act(() => vi.advanceTimersByTime(HANDOFF_DURATION_MS));
  expect(done).toHaveBeenCalledOnce();
});

it("motion changes during the splash do not restart its clock", () => {
  const done = vi.fn();
  const tree = (enabled: boolean) => <MotionUIContext value={{ enabled, toggle: () => undefined }}><AudioUIProvider><EndingScreen onPublish={done} /></AudioUIProvider></MotionUIContext>;
  const view = render(tree(true));
  act(() => vi.advanceTimersByTime(CONSOLE_DURATION_MS));
  view.rerender(tree(false));
  expect(document.querySelector(".boot-completion--low-motion")).not.toBeNull();
  act(() => vi.advanceTimersByTime(SPLASH_DURATION_MS));
  expect(document.querySelector(".boot-completion--handoff")).not.toBeNull();
  view.rerender(tree(true));
  act(() => vi.advanceTimersByTime(HANDOFF_DURATION_MS));
  expect(done).toHaveBeenCalledOnce();
});

it("turning motion off mid-reveal completes immediately and cancels its fallback timer", () => {
  const done = vi.fn();
  const tree = (enabled: boolean) => <MotionUIContext value={{ enabled, toggle: () => undefined }}><AudioUIProvider><EndingScreen onPublish={done} /></AudioUIProvider></MotionUIContext>;
  const view = render(tree(true));
  act(() => vi.advanceTimersByTime(HANDOFF_AT_MS));
  act(() => vi.advanceTimersByTime(400));
  expect(done).not.toHaveBeenCalled();
  view.rerender(tree(false));
  expect(done).toHaveBeenCalledOnce();
  view.rerender(tree(true));
  act(() => vi.advanceTimersByTime(HANDOFF_DURATION_MS));
  expect(done).toHaveBeenCalledOnce();
});
