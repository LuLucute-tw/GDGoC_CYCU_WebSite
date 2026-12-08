import { useReducer } from "react";
import type { Question, TopicId } from "../types/content.types";
import { gameReducer, initialGameState } from "../features/game/model/game.reducer";
import { readGameCompleted, readIntroPlayed, writeGameCompleted, writeIntroPlayed } from "../lib/storage";
import { TOPIC_ORDER } from "../types/content.types";

export function useGameFlow(questionsByTopic: Record<TopicId, readonly Question[]>, openingCount: number) {
  const [state, dispatch] = useReducer(gameReducer, {
    ...initialGameState,
    phase: readGameCompleted() ? "home" : readIntroPlayed() ? "story" : "opening",
  });
  const topic = TOPIC_ORDER[state.topicIndex];
  const questions = questionsByTopic[topic];
  const question = questions[state.questionIndex];

  return {
    state,
    topic,
    questions,
    question,
    start: () => dispatch({ type: "START_GAME", skipOpening: readIntroPlayed() }),
    advanceOpening: () => {
      if (state.openingIndex + 1 >= openingCount) writeIntroPlayed();
      dispatch({ type: "ADVANCE_OPENING", openingCount: openingCount });
    },
    skipOpening: () => { writeIntroPlayed(); dispatch({ type: "SKIP_OPENING" }); },
    acceptProject: () => dispatch({ type: "ACCEPT_PROJECT" }),
    openModule: () => dispatch({ type: "OPEN_MODULE" }),
    answer: (selected: number) => {
      const correct = selected === question.answer;
      dispatch({ type: "SUBMIT_ANSWER", correct, message: correct ? question.correctText : question.wrongText });
    },
    continueFeedback: () => state.feedback?.correct
      ? dispatch({ type: "CONTINUE_QUESTION", questionCount: questions.length })
      : dispatch({ type: "RETRY_QUESTION" }),
    continueModule: () => {
      if (state.topicIndex === TOPIC_ORDER.length - 1) writeGameCompleted();
      dispatch({ type: "CONTINUE_MODULE", topicCount: TOPIC_ORDER.length });
    },
    returnHome: () => dispatch({ type: "RETURN_HOME" }),
  };
}
