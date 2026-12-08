import { createContext } from "react";

export interface MotionUIValue {
  readonly enabled: boolean;
  readonly toggle: () => void;
}

export const MotionUIContext = createContext<MotionUIValue>({ enabled: true, toggle: () => undefined });
