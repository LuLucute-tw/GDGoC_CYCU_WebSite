import type { ButtonHTMLAttributes, PropsWithChildren } from "react";
import { useAudioUI } from "../../audio/useAudioUI";
import { Button } from "./Button";

export function CyberButton({ children, className = "", onClick, onMouseEnter, ...props }: PropsWithChildren<ButtonHTMLAttributes<HTMLButtonElement>>) {
  const { play } = useAudioUI();
  return <Button className={`cyber-button ${className}`.trim()} onMouseEnter={(event) => { play("hover"); onMouseEnter?.(event); }} onClick={(event) => { play("click"); onClick?.(event); }} {...props}><span>{children}</span></Button>;
}
