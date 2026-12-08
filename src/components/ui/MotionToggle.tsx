import { useMotionUI } from "../../motion/useMotionUI";
import { Button } from "./Button";

export function MotionToggle() {
  const { enabled, toggle } = useMotionUI();
  return <Button className="ui-toggle motion-toggle" aria-pressed={enabled} aria-label={enabled ? "關閉動畫" : "開啟動畫"} onClick={toggle}>
    <span className="motion-toggle__glyph" aria-hidden="true">✦</span>
    <span>{enabled ? "MOTION ON" : "MOTION OFF"}</span>
  </Button>;
}
