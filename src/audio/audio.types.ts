import { createContext } from "react";

export type UISound = "hover" | "click" | "launch" | "success" | "error" | "typing" | "boot";

export interface AudioUIValue {
  readonly enabled: boolean;
  readonly toggle: () => void;
  readonly play: (sound: UISound) => void;
}

export const AudioUIContext = createContext<AudioUIValue | null>(null);
