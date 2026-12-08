import { TypewriterText } from "../../../components/ui/TypewriterText";
import { GameTopBar } from "../../../components/layout/GameTopBar";
import { useAudioUI } from "../../../audio/useAudioUI";
import type { Question, TopicId } from "../../../types/content.types";
import { Button } from "../../../components/ui/Button";

interface Props { topic: TopicId; question: Question; questionIndex: number; questionCount: number; onAnswer: (index: number) => void }

export function QuizScreen({ topic, question, questionIndex, questionCount, onAnswer }: Props) {
  const { play } = useAudioUI();
  return <div className="game-page quiz-page">
    <GameTopBar
      left={`MODULE / ${topic.toUpperCase()}`}
      right={`QUERY ${questionIndex + 1} / ${questionCount}`}
    />
    <main className="quiz-event">
      <div className="glass-orb orb-one" />
      <div className="glass-orb orb-two" />
      <section className="glass-card">
        <div className="glass-kicker">SPECIAL EVENT // VERIFICATION</div>
        <h1><TypewriterText text={question.question} /></h1>
        <div className="answer-grid">
          {question.options.map((option, index) => <Button
            className="answer-option"
            key={`${question.id}-${index}`}
            onMouseEnter={() => play("hover")}
            onClick={() => { play("click"); onAnswer(index); }}
          >
            <span>{String.fromCharCode(65 + index)}</span>
            {option}
          </Button>)}
        </div>
        <div className="quiz-hint">SELECT ONE RESPONSE</div>
      </section>
    </main>
  </div>;
}
