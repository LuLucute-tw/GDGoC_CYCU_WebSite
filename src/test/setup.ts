import "@testing-library/jest-dom/vitest";

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  }),
});

// jsdom reports en-US; the app follows the browser language, and existing tests assert the original
// zh-TW copy. English rendering is covered explicitly in src/i18n/i18n.test.tsx.
Object.defineProperty(window.navigator, "languages", { configurable: true, value: ["zh-TW"] });
Object.defineProperty(window.navigator, "language", { configurable: true, value: "zh-TW" });
