import { useContext } from "react";
import { AudioUIContext } from "./audio.types";

export function useAudioUI() {
  const value = useContext(AudioUIContext);
  if (!value) throw new Error("useAudioUI must be used within AudioUIProvider");
  return value;
}
