import { useClubContent } from "../ClubContentContext";
import { SiteSection } from "../../../components/layout/SiteSection";
import { useI18n } from "../../../i18n/useI18n";

export function AboutSection() {
  const { profile } = useClubContent();
  const { messages } = useI18n();
  return <SiteSection
    id="about"
    className="about-section"
    eyebrow="01 / ABOUT"
    title={messages.about.title}
    description={messages.about.description}
  >
    <div className="about-grid">
      <article className="about-manifesto">
        <span className="manifesto-quote">“</span>
        <p>{profile.intro}</p>
        <p>{profile.welcome}</p>
      </article>
      <div className="about-values">
        <article><span>01</span><div><h3>LEARN</h3><p>{messages.about.learn}</p></div></article>
        <article><span>02</span><div><h3>BUILD</h3><p>{messages.about.build}</p></div></article>
        <article><span>03</span><div><h3>SHARE</h3><p>{messages.about.share}</p></div></article>
      </div>
    </div>
  </SiteSection>;
}
