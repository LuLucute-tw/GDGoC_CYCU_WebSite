import { GameTopBar } from "../../../components/layout/GameTopBar";
import { CyberButton } from "../../../components/ui/CyberButton";
import { TerminalWindow } from "../../../components/ui/TerminalWindow";
import { TypewriterText } from "../../../components/ui/TypewriterText";
import type { Scene, TopicId } from "../../../types/content.types";

interface Props { topic: TopicId; topicIndex: number; topicCount: number; scene: Scene; onOpen: () => void }

export function ModuleIntroScreen({ topic, topicIndex, topicCount, scene, onOpen }: Props) {
  return <div className="game-page">
    <GameTopBar
      left={`PROJECT / ${topic.toUpperCase()}`}
      right={`MODULE ${topicIndex + 1} / ${topicCount}`}
    />
    <main className="module-layout">
      <section className="terminal-column">
        <TerminalWindow label={`root@project:~/${topic}`} lines={scene.terminal} />
      </section>
      <section className="dialogue-box module-dialogue">
        <div className="dialogue-speaker">SYSTEM</div>
        <h1>{scene.title}</h1>
        <p><TypewriterText text={scene.description} /></p>
        <CyberButton onClick={onOpen}>OPEN MODULE</CyberButton>
      </section>
    </main>
  </div>;
}
