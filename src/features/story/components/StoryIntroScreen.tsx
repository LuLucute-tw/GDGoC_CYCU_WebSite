import { GameTopBar } from "../../../components/layout/GameTopBar";
import { CyberButton } from "../../../components/ui/CyberButton";

import type { GameStory } from "../../../types/content.types";

export function StoryIntroScreen({ onAccept, intro }: { onAccept: () => void; intro: GameStory["intro"] }) {
  return <div className="game-page">
    <GameTopBar left="GDGoC_CYCU // PROJECT UNKNOWN" right="MODULES 0 / 4" />
    <main className="story-layout">
      <section className="story-visual">
        <div className="system-radar">
          <div className="radar-ring ring-1" />
          <div className="radar-ring ring-2" />
          <div className="radar-ring ring-3" />
          <div className="radar-sweep" />
          <div className="radar-point" />
        </div>
        <div className="visual-code">PROJECT: UNKNOWN<br />CORE: MISSING<br />ACCESS: DENIED</div>
      </section>
      <section className="story-panel">
        <div className="panel-kicker">SYSTEM MESSAGE</div>
        <h1>{intro.title}</h1>
        {intro.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        <CyberButton onClick={onAccept}>ACCEPT TASK</CyberButton>
      </section>
    </main>
  </div>;
}
