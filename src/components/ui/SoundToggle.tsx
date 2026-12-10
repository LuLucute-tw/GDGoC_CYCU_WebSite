import { useAudioUI } from "../../audio/useAudioUI";
import { Button } from "./Button";
import { useI18n } from "../../i18n/useI18n";

export function SoundToggle() {
  const { enabled, toggle, play } = useAudioUI();
  const { messages } = useI18n();
  const handleClick = () => {
    if (!enabled) play("click");
    toggle();
  };

  return <Button className="ui-toggle sound-toggle" aria-pressed={enabled} aria-label={enabled ? messages.controls.soundOn : messages.controls.soundOff} onClick={handleClick}>
    <span className="sound-toggle__waves" aria-hidden="true"><i /><i /><i /></span>
    <span>{enabled ? "SOUND ON" : "SOUND OFF"}</span>
  </Button>;
}
