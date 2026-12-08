import { useAudioUI } from "../../audio/useAudioUI";
import { Button } from "./Button";

export function SoundToggle() {
  const { enabled, toggle, play } = useAudioUI();
  const handleClick = () => {
    if (!enabled) play("click");
    toggle();
  };

  return <Button className="ui-toggle sound-toggle" aria-pressed={enabled} aria-label={enabled ? "關閉互動音效" : "開啟互動音效"} onClick={handleClick}>
    <span className="sound-toggle__waves" aria-hidden="true"><i /><i /><i /></span>
    <span>{enabled ? "SOUND ON" : "SOUND OFF"}</span>
  </Button>;
}
