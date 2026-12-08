import { useTerminalTypewriter } from "../../hooks/useTerminalTypewriter";

interface Props { label: string; lines: readonly string[]; large?: boolean; onDone?: () => void }

export function TerminalWindow({ label, lines, large = false, onDone }: Props) {
  const output = useTerminalTypewriter(lines, large ? 7 : 18, onDone);
  return <div className={`terminal-window ${large ? "large-terminal" : ""}`.trim()}>
    <div className="terminal-bar"><span /><span /><span /><label>{label}</label></div>
    <pre aria-hidden="true">{output}<span className="terminal-cursor">▋</span></pre><span className="sr-only">{lines.join("\n")}</span>
  </div>;
}
