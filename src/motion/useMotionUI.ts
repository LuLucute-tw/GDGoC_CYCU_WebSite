import { useContext } from "react";
import { MotionUIContext } from "./motion.types";

export function useMotionUI() {
  return useContext(MotionUIContext);
}
