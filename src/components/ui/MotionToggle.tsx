import { useMotionUI } from "../../motion/useMotionUI";
import { Button } from "./Button";
import { useI18n } from "../../i18n/useI18n";

export function MotionToggle() {
  const { enabled, toggle } = useMotionUI();
  const { messages } = useI18n();
  return <Button className="ui-toggle motion-toggle" aria-pressed={enabled} aria-label={enabled ? messages.controls.motionOn : messages.controls.motionOff} onClick={toggle}>
    <span className="motion-toggle__glyph" aria-hidden="true">✦</span>
    <span>{enabled ? "MOTION ON" : "MOTION OFF"}</span>
  </Button>;
}
