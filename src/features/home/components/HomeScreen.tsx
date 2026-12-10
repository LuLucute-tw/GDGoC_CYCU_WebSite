import type { GameStory } from "../../../types/content.types";
import { ClubLogo } from "../../../components/ui/ClubLogo";
import { useAudioUI } from "../../../audio/useAudioUI";
import { Button } from "../../../components/ui/Button";
import { useI18n } from "../../../i18n/useI18n";

export function HomeScreen({ onStart, home }: { onStart: () => void; home: GameStory["home"] }) {
  const { play } = useAudioUI();
  const { messages } = useI18n();
  return <div className="home-page">
    <div className="home-noise" />
    <header className="site-header">
      <div className="brand-mark"><ClubLogo className="club-brand__mark" />GDGoC <span className="brand-muted">OPEN SOURCE</span></div>
      <nav className="top-nav" aria-label={messages.game.homeNav}>
        <span>ABOUT</span>
        <span>PROJECTS</span>
        <span>COMMUNITY</span>
      </nav>
    </header>
    <main className="home-main">
      <section className="hero">
        <div className="hero-copy">
          <div className="hero-kicker">{home.eyebrow}</div>
          <h1>{home.title}</h1>
          <p>{home.subtitle}</p>
        </div>
        <Button
          className="project-card"
          onMouseEnter={() => play("hover")}
          onClick={() => { play("launch"); onStart(); }}
          aria-label={messages.game.enterProject}
        >
          <div className="project-card-top">
            <span>PROJECT 001</span>
            <span className="status-dot">● ONLINE</span>
          </div>
          <div className="project-card-center">
            <div className="orbit"><div className="orbit-core"><ClubLogo /></div></div>
          </div>
          <div className="project-card-bottom">
            <div>
              <small>EXPERIENCE</small>
              <strong>{home.gameCardTitle}</strong>
              <span>{home.gameCardText}</span>
            </div>
            <span className="enter-arrow" aria-hidden="true">↗</span>
          </div>
          <div className="card-grid" />
        </Button>
      </section>
      <section className="home-meta">
        <div>01 / OPEN SOURCE</div>
        <div>INTERACTIVE WEB GAME</div>
        <div>STATUS: PROTOTYPE</div>
      </section>
    </main>
  </div>;
}
