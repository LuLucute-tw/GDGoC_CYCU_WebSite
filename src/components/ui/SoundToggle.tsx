import { useAudioUI } from "../../audio/useAudioUI";

export function SoundToggle() {
  const { enabled, toggle, play } = useAudioUI();
  const handleClick = () => {
    if (!enabled) play("click");
    toggle();
  };

  return <button className="ui-toggle sound-toggle" type="button" aria-pressed={enabled} aria-label={enabled ? "關閉互動音效" : "開啟互動音效"} onClick={handleClick}>
    <span className="sound-toggle__waves" aria-hidden="true"><i /><i /><i /></span>
    <span>{enabled ? "SOUND ON" : "SOUND OFF"}</span>
  </button>;
}
