import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MotionToggle } from "../components/ui/MotionToggle";
import { TypewriterText } from "../components/ui/TypewriterText";
import { MotionUIProvider } from "./MotionUIProvider";

const KEY = "gdgoc:motion-enabled";
const QUERY = "(prefers-reduced-motion: reduce)";

/** A controllable OS prefers-reduced-motion setting behind window.matchMedia. */
function stubSystemReducedMotion(initial: boolean) {
  const originalMatchMedia = window.matchMedia;
  const listeners = new Set<(event: MediaQueryListEvent) => void>();
  let matches = initial;
  vi.spyOn(window, "matchMedia").mockImplementation(query => {
    if (query !== QUERY) return originalMatchMedia(query);
    return {
      ...originalMatchMedia(query),
      get matches() { return matches; },
      addEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => { listeners.add(listener); },
      removeEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => { listeners.delete(listener); },
    } as MediaQueryList;
  });
  return {
    get listenerCount() { return listeners.size; },
    set(next: boolean) {
      matches = next;
      act(() => { listeners.forEach(listener => listener({ matches: next, media: QUERY } as MediaQueryListEvent)); });
    },
  };
}

function mount() {
  const view = render(<MotionUIProvider><MotionToggle /><TypewriterText className="typewriter" text="hello" /></MotionUIProvider>);
  return { toggle: screen.getByRole("button"), view };
}

beforeEach(() => { localStorage.clear(); delete document.documentElement.dataset.motion; });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("MotionUIProvider and the OS reduce-motion setting", () => {
  it("starts with MOTION OFF when the OS requests reduced motion and nothing is stored", () => {
    stubSystemReducedMotion(true);
    const { toggle } = mount();
    expect(toggle).toHaveTextContent("MOTION OFF");
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(document.documentElement.dataset.motion).toBe("reduced");
    // JS-driven motion follows the same default: the typewriter shows the full text at once.
    expect(document.querySelector(".typewriter [aria-hidden='true']")?.textContent).toBe("hello");
  });

  it("starts with MOTION ON when the OS does not request reduced motion and nothing is stored", () => {
    stubSystemReducedMotion(false);
    const { toggle } = mount();
    expect(toggle).toHaveTextContent("MOTION ON");
    expect(document.documentElement.dataset.motion).toBe("full");
  });

  it("does not write a preference until the visitor uses the toggle", () => {
    const os = stubSystemReducedMotion(true);
    mount();
    os.set(false);
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it("follows live OS changes while nothing is stored", () => {
    const os = stubSystemReducedMotion(false);
    const { toggle } = mount();
    os.set(true);
    expect(toggle).toHaveTextContent("MOTION OFF");
    expect(document.documentElement.dataset.motion).toBe("reduced");
    os.set(false);
    expect(toggle).toHaveTextContent("MOTION ON");
    expect(document.documentElement.dataset.motion).toBe("full");
  });

  it("a stored MOTION ON wins over the OS setting, including later OS changes", () => {
    const os = stubSystemReducedMotion(true);
    localStorage.setItem(KEY, "true");
    const { toggle } = mount();
    expect(toggle).toHaveTextContent("MOTION ON");
    expect(document.documentElement.dataset.motion).toBe("full");
    os.set(false);
    os.set(true);
    expect(document.documentElement.dataset.motion).toBe("full");
  });

  it("a stored MOTION OFF wins when the OS does not request reduced motion", () => {
    stubSystemReducedMotion(false);
    localStorage.setItem(KEY, "false");
    const { toggle } = mount();
    expect(toggle).toHaveTextContent("MOTION OFF");
    expect(document.documentElement.dataset.motion).toBe("reduced");
  });

  it("a manual toggle is stored under the existing key and overrides later OS changes", () => {
    const os = stubSystemReducedMotion(true);
    const { toggle } = mount();
    fireEvent.click(toggle);
    expect(toggle).toHaveTextContent("MOTION ON");
    expect(document.documentElement.dataset.motion).toBe("full");
    expect(localStorage.getItem(KEY)).toBe("true");
    os.set(false);
    os.set(true);
    expect(toggle).toHaveTextContent("MOTION ON");
    expect(document.documentElement.dataset.motion).toBe("full");
  });

  it("listens to the OS only while nothing is stored, and removes the listener on toggle and unmount", () => {
    const os = stubSystemReducedMotion(false);
    const { toggle, view } = mount();
    expect(os.listenerCount).toBe(1);
    fireEvent.click(toggle);
    expect(os.listenerCount).toBe(0);
    view.unmount();
    expect(os.listenerCount).toBe(0);

    localStorage.clear();
    const second = mount();
    expect(os.listenerCount).toBe(1);
    second.view.unmount();
    expect(os.listenerCount).toBe(0);
  });

  it("does not subscribe at all when a preference is already stored", () => {
    const os = stubSystemReducedMotion(true);
    localStorage.setItem(KEY, "false");
    mount();
    expect(os.listenerCount).toBe(0);
  });

  it("falls back to MOTION ON when matchMedia is unavailable", () => {
    vi.spyOn(window, "matchMedia").mockImplementation(() => { throw new Error("unsupported"); });
    const { toggle } = mount();
    expect(toggle).toHaveTextContent("MOTION ON");
    expect(document.documentElement.dataset.motion).toBe("full");
  });
});
