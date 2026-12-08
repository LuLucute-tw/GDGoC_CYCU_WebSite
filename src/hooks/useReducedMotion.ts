import { useMotionUI } from "../motion/useMotionUI";

export function useReducedMotion(): boolean {
  return !useMotionUI().enabled;
}
