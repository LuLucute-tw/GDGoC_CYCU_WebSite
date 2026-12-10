import { useClubContent } from "../ClubContentContext";
import { ClubLogo } from "../../../components/ui/ClubLogo";
import { Button } from "../../../components/ui/Button";
import { useI18n } from "../../../i18n/useI18n";
export function ClubHero({ onPlay }: { onPlay: () => void }) {
  const { profile } = useClubContent();
  const { messages } = useI18n();
  return <section className="club-hero" id="top"><div className="hero-aurora hero-aurora--one" /><div className="hero-aurora hero-aurora--two" /><div className="club-shell club-hero__grid"><div className="club-hero__copy"><div className="club-eyebrow"><span>●</span> GOOGLE DEVELOPER GROUPS ON CAMPUS</div><h1>OPEN SOURCE<br /><em>STARTS HERE.</em></h1><p className="club-hero__lead">{profile.name}</p><p>{profile.description}</p><div className="club-hero__actions"><Button className="primary-action" onClick={onPlay}>{messages.hero.play} <span>→</span></Button><a className="secondary-action" href="#about">{messages.hero.about}</a></div></div><div className="club-hero__visual" aria-hidden="true"><div className="community-orbit"><span className="orbit-label orbit-label--a">CODE</span><span className="orbit-label orbit-label--b">AI</span><span className="orbit-label orbit-label--c">OPEN</span><div className="community-orbit__ring ring-a" /><div className="community-orbit__ring ring-b" /><div className="community-orbit__core"><ClubLogo /><small>CYCU</small></div></div><div className="hero-status"><span>COMMUNITY STATUS</span><strong><i /> ONLINE</strong></div></div></div><div className="club-shell community-stats"><div><strong>01</strong><span>LEARN</span></div><div><strong>02</strong><span>BUILD</span></div><div><strong>03</strong><span>SHARE</span></div><p>BUILD · LEARN · SHARE · TOGETHER</p></div></section>;
}
