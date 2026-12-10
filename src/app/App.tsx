import { AudioUIProvider } from "../audio/AudioUIProvider";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { MotionToggle } from "../components/ui/MotionToggle";
import { SoundToggle } from "../components/ui/SoundToggle";
import { Game } from "../features/game/components/Game";
import { ClubSite } from "../features/site/components/ClubSite";
import { MotionUIProvider } from "../motion/MotionUIProvider";
import { readGameCompleted } from "../lib/storage";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { HANDOFF_DURATION_MS } from "../features/ending/boot-sequence";
import { EndingScreen } from "../features/ending/components/EndingScreen";
import { Button } from "../components/ui/Button";
import { I18nProvider } from "../i18n/I18nProvider";
import { LanguageToggle } from "../components/ui/LanguageToggle";

export function App() {
  return <I18nProvider><MotionUIProvider><AudioUIProvider><AppShell /></AudioUIProvider></MotionUIProvider></I18nProvider>;
}

function AppShell() {
  // Development-only replay route: no quiz bypass or completion-cookie mutation in production.
  const preview = import.meta.env.DEV && new URLSearchParams(window.location.search).get("preview") === "boot";
  const [gameOpen, setGameOpen] = useState(() => preview || !readGameCompleted());
  const [bootPhase, setBootPhase] = useState<"idle" | "preparing" | "revealing">(preview ? "preparing" : "idle");
  const [desktopReady, setDesktopReady] = useState(false);
  const [enteredFromBoot, setEnteredFromBoot] = useState(false);
  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const returningFromGame = useRef(false);
  const ending = bootPhase !== "idle";
  useLayoutEffect(() => {
    if (gameOpen) { returningFromGame.current = true; return; }
    if (!returningFromGame.current || !desktopReady) return;
    returningFromGame.current = false;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    stageRef.current?.querySelector<HTMLElement>(".club-brand, .content-loading button")?.focus({ preventScroll: true });
  }, [gameOpen, desktopReady]);
  const complete = () => { setEnteredFromBoot(ending); setGameOpen(false); setBootPhase("idle"); };
  const start = () => { setEnteredFromBoot(false); setDesktopReady(false); setBootPhase("idle"); setGameOpen(true); };
  const bootProps = { onPrepare: () => setBootPhase("preparing"), onReveal: () => setBootPhase("revealing"), onPublish: complete, desktopReady };
  return <div className="app-shell" data-boot-motion={reduced ? "reduced" : "full"} style={{ "--boot-handoff-duration": `${HANDOFF_DURATION_MS}ms` } as CSSProperties}>
    {(!gameOpen || ending) && <div ref={stageRef} className={`club-site-stage${ending ? ` club-site-stage--${bootPhase}` : enteredFromBoot ? " club-site-stage--entered" : ""}`} inert={gameOpen} aria-hidden={gameOpen}>
      <div className="club-site-surface"><ClubSite onPlay={start} onReady={() => setDesktopReady(true)} /></div>
    </div>}
    {gameOpen && <div className={`game-experience ${ending ? "game-experience--completing" : ""}`}>
      {!ending && <Button className="game-exit" onClick={complete}>← BACK TO CLUB</Button>}
      {preview ? <EndingScreen {...bootProps} /> : <Game onComplete={complete} onEnding={bootProps.onPrepare} onReveal={bootProps.onReveal} desktopReady={desktopReady} />}
    </div>}
    <div className="ui-controls"><LanguageToggle /><MotionToggle /><SoundToggle /></div>
  </div>;
}
