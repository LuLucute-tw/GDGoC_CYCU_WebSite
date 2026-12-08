import { Button } from "./Button";
interface Props {
  /** Small mono label above the message, e.g. "GDG / CYCU". */
  label: string;
  message: string;
  /** When given, shows the 重新載入 button. App.tsx focuses `.content-loading button` after leaving the game. */
  onRetry?: () => void;
}

/** Full-screen placeholder while public/data content loads, or a retryable error. */
export function ContentLoadingState({ label, message, onRetry }: Props) {
  return <div className="content-loading" role="status"><span>{label}</span><h1>{message}</h1>{onRetry && <Button onClick={onRetry}>重新載入</Button>}</div>;
}
