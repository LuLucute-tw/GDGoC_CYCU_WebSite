import { useCallback, useEffect, useMemo, useRef, useState, type PropsWithChildren } from "react";
import { AudioUIContext, type UISound } from "./audio.types";

const SOUND_PREFERENCE_KEY = "gdgoc:audio-enabled";

function getInitialPreference(): boolean {
  try { return localStorage.getItem(SOUND_PREFERENCE_KEY) !== "false"; }
  catch { return true; }
}

export function AudioUIProvider({ children }: PropsWithChildren) {
  const [enabled, setEnabled] = useState(getInitialPreference);
  const contextRef = useRef<AudioContext | null>(null);
  const lastTick = useRef(0);

  useEffect(() => {
    const unlock = () => {
      if (!enabled || !window.AudioContext) return;
      const context = contextRef.current ?? new AudioContext();
      contextRef.current = context;
      if (context.state === "suspended") void context.resume().catch(() => undefined);
    };
    document.addEventListener("pointerdown", unlock);
    document.addEventListener("keydown", unlock);
    return () => {
      document.removeEventListener("pointerdown", unlock);
      document.removeEventListener("keydown", unlock);
    };
  }, [enabled]);
  useEffect(() => () => {
    if (contextRef.current) void contextRef.current.close().catch(() => undefined);
    contextRef.current = null;
  }, []);

  const play = useCallback((sound: UISound) => {
    if (!enabled) return;
    if ((sound === "hover" || sound === "typing" || sound === "boot") && contextRef.current?.state !== "running") return;
    const AudioContextConstructor = window.AudioContext;
    if (!AudioContextConstructor) return;

    const context = contextRef.current ?? new AudioContextConstructor();
    contextRef.current = context;
    if (context.state === "suspended") void context.resume().catch(() => undefined);
    if (sound === "typing") {
      if (context.currentTime - lastTick.current < 0.055) return;
      lastTick.current = context.currentTime;
      const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * 0.025), context.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * Math.exp(-i / (samples.length / 5));
      const source = context.createBufferSource();
      const filter = context.createBiquadFilter();
      const gain = context.createGain();
      source.buffer = buffer;
      filter.type = "bandpass";
      filter.frequency.value = 1400 + Math.random() * 600;
      gain.gain.value = 0.055;
      source.connect(filter).connect(gain).connect(context.destination);
      source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect(); };
      source.start();
      return;
    }

    const tone = (frequency: number, duration: number, delay = 0, type: OscillatorType = "sine", endFrequency = frequency) => {
      const start = context.currentTime + delay;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, start);
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), start + duration);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(sound === "hover" ? 0.018 : 0.035, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.02);
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    };

    switch (sound) {
      case "boot": tone(261.63, 0.65, 0, "sine"); tone(392, 0.6, 0.12); tone(523.25, 0.7, 0.25); tone(659.25, 0.65, 0.4); break;
      case "hover": tone(520, 0.045, 0, "sine", 680); break;
      case "click": tone(240, 0.07, 0, "triangle", 360); break;
      case "launch": tone(110, 0.18, 0, "sawtooth", 440); tone(660, 0.11, 0.08); break;
      case "success": tone(440, 0.11); tone(660, 0.13, 0.09); tone(880, 0.18, 0.19); break;
      case "error": tone(210, 0.14, 0, "triangle", 130); tone(150, 0.16, 0.1, "sine", 95); break;
    }
  }, [enabled]);

  const toggle = useCallback(() => {
    setEnabled((current) => {
      const next = !current;
      try { localStorage.setItem(SOUND_PREFERENCE_KEY, String(next)); } catch { /* Optional preference. */ }
      return next;
    });
  }, []);

  const value = useMemo(() => ({ enabled, toggle, play }), [enabled, play, toggle]);
  return <AudioUIContext value={value}>{children}</AudioUIContext>;
}
