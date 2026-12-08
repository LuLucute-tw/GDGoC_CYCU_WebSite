// The console, splash and desktop share one clock. CSS only animates a phase
// after React enters it; it never guesses when fetched content was mounted.
export const CONSOLE_DURATION_MS = 4800;
export const SPLASH_DURATION_MS = 5600;
export const HANDOFF_DURATION_MS = 1600;
export const HANDOFF_AT_MS = CONSOLE_DURATION_MS + SPLASH_DURATION_MS;

// Cues inside the console and splash phases, in ms from the start of the ending.
/** Console prints "Startup finished…" after the last service line (3230 ms). */
export const BOOT_READY_AT_MS = 3480;
/** Boot chime plays during the splash. */
export const BOOT_CHIME_AT_MS = 5550;
/** Splash status "Starting community-session.target…", progress 65%. */
export const SESSION_STARTING_AT_MS = 6500;
/** Splash status "Session ready" (or still loading the desktop), progress 100%. */
export const SESSION_READY_AT_MS = 8200;

export interface BootCallbacks {
  onComplete?: () => void;
  onEnding?: () => void;
  onReveal?: () => void;
  desktopReady?: boolean;
}
