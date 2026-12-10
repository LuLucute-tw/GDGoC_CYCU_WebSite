import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { useAudioUI } from "../../../audio/useAudioUI";
import { useReducedMotion } from "../../../hooks/useReducedMotion";
import { TypewriterText } from "../../../components/ui/TypewriterText";
import { BOOT_CHIME_AT_MS, BOOT_READY_AT_MS, CONSOLE_DURATION_MS, HANDOFF_AT_MS, HANDOFF_DURATION_MS, SESSION_READY_AT_MS, SESSION_STARTING_AT_MS } from "../boot-sequence";

import { ClubLogo } from "../../../components/ui/ClubLogo";
import { useI18n } from "../../../i18n/useI18n";

const BOOT_SERVICES = [
  { at: 1000, text: "Finished systemd-modules-load.service - Load Kernel Modules." },
  { at: 1130, text: "Started python-runtime.service - Python Runtime." },
  { at: 1260, text: "Started ai-companion.service - AI Companion." },
  { at: 1620, text: "Started godot-engine.service - Interactive World Engine." },
  { at: 1810, text: "Started git-network.service - Open Source Network." },
  { at: 2080, text: "Reached target network-online.target - Network is Online." },
  { at: 2370, text: "Finished project-repair.service - Restore Project Modules." },
  { at: 2600, text: "Reached target multi-user.target - Multi-User System." },
  { at: 2880, text: "Started display-manager.service - Community Display Manager." },
  { at: 3230, text: "Reached target graphical.target - Graphical Interface." },
] as const;

export function EndingScreen({ onPublish, onPrepare, onReveal, desktopReady = true }: { onPublish: () => void; onPrepare?: () => void; onReveal?: () => void; desktopReady?: boolean }) {
  const reduced = useReducedMotion();
  const { play } = useAudioUI();
  const { messages } = useI18n();
  const [elapsed, setElapsed] = useState(0);
  const finished = useRef(false);
  const finish = useEffectEvent(() => {
    if (finished.current) return;
    finished.current = true;
    onPublish();
  });
  const prepare = useEffectEvent(() => onPrepare?.());
  const reveal = useEffectEvent(() => onReveal?.());
  const chime = useEffectEvent(() => play("boot"));
  useEffect(() => {
    prepare();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const marks = [...BOOT_SERVICES.map(row => row.at), BOOT_READY_AT_MS, CONSOLE_DURATION_MS, BOOT_CHIME_AT_MS, SESSION_STARTING_AT_MS, SESSION_READY_AT_MS, HANDOFF_AT_MS];
    const timers = marks.map(at => window.setTimeout(() => {
      if (finished.current) return;
      setElapsed(at);
      if (at === BOOT_CHIME_AT_MS) chime();
    }, at));
    return () => {
      timers.forEach(window.clearTimeout);
      document.body.style.overflow = previousOverflow;
    };
  }, []);
  const handoff = elapsed >= HANDOFF_AT_MS && desktopReady;
  useLayoutEffect(() => { if (handoff) reveal(); }, [handoff]);
  useEffect(() => {
    if (!handoff) return;
    // Turning motion off is an immediate, terminal handoff, never a CSS restart.
    if (reduced) { finish(); return; }
    const timer = window.setTimeout(() => finish(), HANDOFF_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [handoff, reduced]);
  const phase = handoff ? "handoff" : elapsed >= CONSOLE_DURATION_MS ? "splash" : "console";
  const bootStatus = elapsed >= SESSION_READY_AT_MS ? desktopReady ? messages.ending.sessionReady : messages.ending.loadingDesktop : elapsed >= SESSION_STARTING_AT_MS ? "Starting community-session.target…" : "Starting user session for administrator-2…";
  return <section className={`boot-completion boot-completion--${phase}${reduced ? " boot-completion--low-motion" : ""}`} aria-label={messages.ending.label}>
    <div className="boot-blackout" />
    <div className="boot-console" aria-hidden="true">
      <p className="boot-os">CYCU OS 2026.09 LTS <span>tty1</span></p>
      <p className="boot-command">root@cycu:~# {reduced ? "systemctl isolate graphical.target" : <TypewriterText text="systemctl isolate graphical.target" />}</p>
      <div className="boot-services">{BOOT_SERVICES.filter(row => elapsed >= row.at).map(row => <div className="boot-service" key={row.at}><span className="boot-ok">[  OK  ]</span><span>{row.text}</span></div>)}</div>
      {elapsed >= BOOT_READY_AT_MS && <p className="boot-ready">Startup finished in 3.230s (userspace).<br />All four project modules restored.<br /><span className="boot-cursor">_</span></p>}
    </div>
    <div className="boot-splash" aria-hidden={phase === "console"}>
      <div className="boot-logo-halo" aria-hidden="true" />
      <div className="boot-emblem" aria-hidden="true"><ClubLogo /></div>
      <div className="boot-wordmark"><h1>GDG on Campus</h1><p>CYCU</p><span>LEARN · BUILD · SHARE</span></div>
      <div className="boot-spinner" aria-hidden="true" />
      <div className="boot-session"><p className="boot-welcome">{bootStatus}</p><div className="boot-session-progress" role="progressbar" aria-label={messages.ending.progress} aria-valuemin={0} aria-valuemax={100} aria-valuenow={elapsed >= SESSION_READY_AT_MS ? 100 : elapsed >= SESSION_STARTING_AT_MS ? 65 : 25}><span style={{ width: elapsed >= SESSION_READY_AT_MS ? "100%" : elapsed >= SESSION_STARTING_AT_MS ? "65%" : "25%" }} /></div><small>CYCU OS / Linux · graphical session</small></div>
    </div>
    <p className="sr-only" role="status">{phase === "console" ? messages.ending.consoleStatus : messages.ending.splashStatus}</p>
    <span className="boot-footer" aria-hidden="true">GDG ON CAMPUS CYCU · COMMUNITY EDITION</span>
  </section>;
}
