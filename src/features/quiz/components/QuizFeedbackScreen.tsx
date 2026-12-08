import { CyberButton } from "../../../components/ui/CyberButton";
import type { FeedbackState } from "../../game/model/game.types";

export function QuizFeedbackScreen({ feedback, reaction, onContinue }: { reaction: string; feedback: FeedbackState; onContinue: () => void }) {
  const { play } = useAudioUI();
  useEffect(() => play(feedback.correct ? "success" : "error"), [feedback.correct, play]);
  return <div className={`game-page feedback-page ${feedback.correct ? "feedback-correct" : "feedback-wrong"}`}>
    <div className="feedback-panel">
      <div className="feedback-icon">{feedback.correct ? "✓" : "!"}</div>
      <div className="feedback-label">
        {feedback.correct ? "VERIFICATION PASSED" : "VERIFICATION FAILED"}
      </div>
      <h1>{feedback.correct ? "MODULE RESPONSE ACCEPTED" : "SYSTEM REJECTED THE RESPONSE"}</h1>
      <p className="story-reaction">{reaction}</p>
      <p>{feedback.message}</p>
      <CyberButton onClick={onContinue}>
        {feedback.correct ? "CONTINUE" : "TRY AGAIN"}
      </CyberButton>
    </div>
  </div>;
}
import { useEffect } from "react";
import { useAudioUI } from "../../../audio/useAudioUI";
