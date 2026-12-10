import { Button } from "./Button";
import { useI18n } from "../../i18n/useI18n";
interface Props {
  /** Small mono label above the message, e.g. "GDG / CYCU". */
  label: string;
  message: string;
  /** When given, shows the retry (重新載入 / Reload) button. App.tsx focuses `.content-loading button` after leaving the game. */
  onRetry?: () => void;
}

/** Full-screen placeholder while public/data content loads, or a retryable error. */
export function ContentLoadingState({ label, message, onRetry }: Props) {
  const { messages } = useI18n();
  return <div className="content-loading" role="status"><span>{label}</span><h1>{message}</h1>{onRetry && <Button onClick={onRetry}>{messages.loading.retry}</Button>}</div>;
}
