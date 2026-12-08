import { useMotionUI } from "../../motion/useMotionUI";

export function MotionToggle() {
  const { enabled, toggle } = useMotionUI();
  return <button className="ui-toggle motion-toggle" type="button" aria-pressed={enabled} aria-label={enabled ? "關閉動畫" : "開啟動畫"} onClick={toggle}>
    <span className="motion-toggle__glyph" aria-hidden="true">✦</span>
    <span>{enabled ? "MOTION ON" : "MOTION OFF"}</span>
  </button>;
}
