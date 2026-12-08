import { useLayoutEffect, useMemo, useState, useSyncExternalStore, type PropsWithChildren } from "react";
import { MotionUIContext } from "./motion.types";

const MOTION_PREFERENCE_KEY = "gdgoc:motion-enabled";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/** The visitor's explicit MOTION choice, or null when they have never used the toggle. */
function readStoredPreference(): boolean | null {
  try {
    const stored = localStorage.getItem(MOTION_PREFERENCE_KEY);
    if (stored === "true") return true;
    if (stored === "false") return false;
  } catch { /* Storage unavailable: no explicit choice. */ }
  return null;
}

function reducedMotionQuery(): MediaQueryList | null {
  try { return window.matchMedia(REDUCED_MOTION_QUERY); } catch { return null; }
}

function readSystemReducedMotion(): boolean {
  return reducedMotionQuery()?.matches ?? false;
}

function subscribeToSystemReducedMotion(onChange: () => void) {
  const query = reducedMotionQuery();
  query?.addEventListener("change", onChange);
  return () => query?.removeEventListener("change", onChange);
}

function subscribeToNothing() {
  return () => undefined;
}

/**
 * Precedence: a stored MOTION toggle always wins; with none stored, MOTION follows the OS
 * prefers-reduced-motion setting, live. The OS listener is attached only while nothing is stored.
 */
export function MotionUIProvider({ children }: PropsWithChildren) {
  const [stored, setStored] = useState(readStoredPreference);
  const systemReduced = useSyncExternalStore(
    stored === null ? subscribeToSystemReducedMotion : subscribeToNothing,
    readSystemReducedMotion,
  );
  const enabled = stored ?? !systemReduced;

  useLayoutEffect(() => {
    document.documentElement.dataset.motion = enabled ? "full" : "reduced";
  }, [enabled]);

  const value = useMemo(() => ({
    enabled,
    toggle: () => {
      const next = !enabled;
      try { localStorage.setItem(MOTION_PREFERENCE_KEY, String(next)); } catch { /* Optional preference. */ }
      setStored(next);
    },
  }), [enabled]);

  return <MotionUIContext value={value}>{children}</MotionUIContext>;
}
