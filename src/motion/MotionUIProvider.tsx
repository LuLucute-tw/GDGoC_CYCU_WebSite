import { useLayoutEffect, useMemo, useState, type PropsWithChildren } from "react";
import { MotionUIContext } from "./motion.types";

const MOTION_PREFERENCE_KEY = "gdgoc:motion-enabled";

function getInitialPreference(): boolean {
  try {
    const stored = localStorage.getItem(MOTION_PREFERENCE_KEY);
    return stored === "false" ? false : true;
  } catch { return true; }
}

export function MotionUIProvider({ children }: PropsWithChildren) {
  const [preference, setPreference] = useState(getInitialPreference);
  const enabled = preference;

  useLayoutEffect(() => {
    document.documentElement.dataset.motion = enabled ? "full" : "reduced";
  }, [enabled]);

  const value = useMemo(() => ({
    enabled,
    toggle: () => setPreference((current) => {
      const next = !current;
      try { localStorage.setItem(MOTION_PREFERENCE_KEY, String(next)); } catch { /* Optional preference. */ }
      return next;
    }),
  }), [enabled]);

  return <MotionUIContext value={value}>{children}</MotionUIContext>;
}
