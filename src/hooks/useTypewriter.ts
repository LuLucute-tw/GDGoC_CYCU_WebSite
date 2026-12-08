import { useContext, useEffect, useEffectEvent, useState } from "react";
import { AudioUIContext } from "../audio/audio.types";
import { useReducedMotion } from "./useReducedMotion";

export function useTypewriter(text: string, speed = 28, onDone?: () => void): string {
  const audio = useContext(AudioUIContext);
  const tick = useEffectEvent(() => audio?.play("typing"));
  const reducedMotion = useReducedMotion();
  const [progress, setProgress] = useState({ source: text, length: 0 });
  const output = reducedMotion ? text : progress.source === text ? text.slice(0, progress.length) : "";

  useEffect(() => {
    if (reducedMotion || text.length === 0) {
      const timer = window.setTimeout(() => onDone?.(), 0);
      return () => window.clearTimeout(timer);
    }
    let index = 0;
    const timer = window.setInterval(() => {
      index += 1;
      if (text[index - 1]?.trim()) tick();
      setProgress({ source: text, length: index });
      if (index >= text.length) { window.clearInterval(timer); onDone?.(); }
    }, speed);
    return () => window.clearInterval(timer);
  }, [onDone, reducedMotion, speed, text]);

  return output;
}
