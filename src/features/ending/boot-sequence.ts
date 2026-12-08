// The console, splash and desktop share one clock. CSS only animates a phase
// after React enters it; it never guesses when fetched content was mounted.
export const CONSOLE_DURATION_MS = 4800;
export const SPLASH_DURATION_MS = 5600;
export const HANDOFF_DURATION_MS = 1600;
export const HANDOFF_AT_MS = CONSOLE_DURATION_MS + SPLASH_DURATION_MS;

export interface BootCallbacks {
  onComplete?: () => void;
  onEnding?: () => void;
  onReveal?: () => void;
  desktopReady?: boolean;
}
