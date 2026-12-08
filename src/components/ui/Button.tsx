import type { ComponentPropsWithRef } from "react";

/**
 * Native <button> with type="button" as the default (there are no forms, so this
 * only makes the intent explicit). Every prop, including ref, handlers and
 * disabled, is passed straight through.
 *
 * Button adds no sounds or listeners of its own. Sound stays where it was wired:
 * CyberButton (hover + click), HomeScreen's project card, QuizScreen's answers,
 * SoundToggle, and the club site's delegated listener on `.club-site`, which
 * relies on clicks bubbling from a real <button>.
 */
export function Button({ type = "button", ...props }: ComponentPropsWithRef<"button">) {
  return <button type={type} {...props} />;
}
