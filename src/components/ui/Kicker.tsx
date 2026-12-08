import type { ReactNode } from "react";

/**
 * Small mono label above a game screen heading. Each variant keeps its existing
 * class (and therefore its own size, spacing and colour in style.css / effects.css);
 * the only shared declaration today is font-family: var(--mono).
 * The club site's labels are separate: `.club-eyebrow` (ClubHero) and
 * `.section-heading > span` (SectionHeading).
 */
const VARIANT_CLASS = {
  hero: "hero-kicker",        // HomeScreen
  panel: "panel-kicker",      // StoryIntroScreen, ModuleRestoredScreen
  glass: "glass-kicker",      // QuizScreen
  feedback: "feedback-label", // QuizFeedbackScreen
  opening: "opening-label",   // OpeningScreen
} as const;

export type KickerVariant = keyof typeof VARIANT_CLASS;

export function Kicker({ variant, children }: { variant: KickerVariant; children: ReactNode }) {
  return <div className={VARIANT_CLASS[variant]}>{children}</div>;
}
