import { CyberButton } from "../../../components/ui/CyberButton";
import { TOPIC_ORDER, type TopicId } from "../../../types/content.types";

import { TypewriterText } from "../../../components/ui/TypewriterText";

interface Props { story: string; topic: TopicId; topicIndex: number; onContinue: () => void }

export function ModuleRestoredScreen({ story, topic, topicIndex, onContinue }: Props) {
  return <div className="game-page restored-page">
    <div className="restore-core">
      <div className="restore-icon">+</div>
      <div className="panel-kicker">SYSTEM UPDATE</div>
      <h1>{topic.toUpperCase()} MODULE RESTORED</h1>
      <p className="story-transcript"><TypewriterText text={story} /></p>
      <div className="restore-progress">
        {TOPIC_ORDER.map((item, index) => <span className={index <= topicIndex ? "done" : ""} key={item}>{item.toUpperCase()}</span>)}
      </div>
      <CyberButton onClick={onContinue}>CONTINUE</CyberButton>
    </div>
  </div>;
}
