import { useTypewriter } from "../../hooks/useTypewriter";

interface Props { text: string; className?: string }

export function TypewriterText({ text, className }: Props) {
  const output = useTypewriter(text);
  return <span className={className}><span aria-hidden="true">{output}</span><span className="sr-only">{text}</span></span>;
}
