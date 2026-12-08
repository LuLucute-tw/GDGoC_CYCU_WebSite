import type { ButtonHTMLAttributes, PropsWithChildren } from "react";
import { useAudioUI } from "../../audio/useAudioUI";

export function CyberButton({ children, className = "", onClick, onMouseEnter, ...props }: PropsWithChildren<ButtonHTMLAttributes<HTMLButtonElement>>) {
  const { play } = useAudioUI();
  return <button className={`cyber-button ${className}`.trim()} onMouseEnter={(event) => { play("hover"); onMouseEnter?.(event); }} onClick={(event) => { play("click"); onClick?.(event); }} {...props}><span>{children}</span></button>;
}
