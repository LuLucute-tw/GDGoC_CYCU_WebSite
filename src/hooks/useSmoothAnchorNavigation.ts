import { useCallback, useEffect, useRef, type MouseEvent } from "react";
import { useReducedMotion } from "./useReducedMotion";

const easeInOutCubic = (progress: number) => progress < 0.5
  ? 4 * progress * progress * progress
  : 1 - Math.pow(-2 * progress + 2, 3) / 2;

export function useSmoothAnchorNavigation() {
  const reduced = useReducedMotion();
  const frameRef = useRef<number | null>(null);

  const cancel = useCallback(() => {
    if (frameRef.current === null) return;
    cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
  }, []);

  useEffect(() => {
    const cancelOnNavigationKey = (event: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) cancel();
    };
    window.addEventListener("wheel", cancel, { passive: true });
    window.addEventListener("touchstart", cancel, { passive: true });
    window.addEventListener("keydown", cancelOnNavigationKey);
    return () => {
      cancel();
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("touchstart", cancel);
      window.removeEventListener("keydown", cancelOnNavigationKey);
    };
  }, [cancel]);

  return useCallback((event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(id);
    if (!target) return;

    event.preventDefault();
    cancel();
    const headerHeight = document.querySelector<HTMLElement>(".club-header")?.getBoundingClientRect().height ?? 0;
    const start = window.scrollY;
    const destination = Math.max(0, target.getBoundingClientRect().top + start - headerHeight - 12);
    history.pushState(null, "", `#${id}`);

    if (reduced || Math.abs(destination - start) < 2) {
      window.scrollTo({ top: destination, left: 0, behavior: "auto" });
      return;
    }

    const distance = destination - start;
    const duration = Math.min(1100, Math.max(650, Math.abs(distance) * 0.45));
    let startedAt: number | null = null;
    const step = (timestamp: number) => {
      startedAt ??= timestamp;
      const progress = Math.min(1, (timestamp - startedAt) / duration);
      window.scrollTo({ top: start + distance * easeInOutCubic(progress), left: 0, behavior: "auto" });
      if (progress < 1) frameRef.current = requestAnimationFrame(step);
      else frameRef.current = null;
    };
    frameRef.current = requestAnimationFrame(step);
  }, [cancel, reduced]);
}
