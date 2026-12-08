import type { ReactNode } from "react";
import { SectionHeading } from "./SectionHeading";

interface Props {
  /** Anchor id used by the site navigation (SiteHeader). */
  id: string;
  /** Section-specific class added after `club-section`, e.g. "about-section". */
  className: string;
  /** Standard heading. Omit eyebrow/title to render a custom heading inside children (MembersSection). */
  eyebrow?: string;
  title?: string;
  description?: string;
  children: ReactNode;
}

/** Club site section shell: `section.club-section#id > div.club-shell > [SectionHeading] + children`. */
export function SiteSection({ id, className, eyebrow, title, description, children }: Props) {
  return <section className={`club-section ${className}`} id={id}><div className="club-shell">{eyebrow && title && <SectionHeading eyebrow={eyebrow} title={title} description={description} />}{children}</div></section>;
}
