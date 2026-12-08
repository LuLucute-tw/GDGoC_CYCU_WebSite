import { useMemo } from "react";
import { useTypewriter } from "./useTypewriter";

export function useTerminalTypewriter(lines: readonly string[], speed = 22, onDone?: () => void): string {
  return useTypewriter(useMemo(() => lines.join("\n"), [lines]), speed, onDone);
}
