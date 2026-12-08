import type { GameAction, GameState } from "./game.types";

export const initialGameState: GameState = { phase: "home", openingIndex: 0, topicIndex: 0, questionIndex: 0, score: 0, feedback: null };

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "START_GAME": return { ...initialGameState, phase: action.skipOpening ? "story" : "opening" };
    case "ADVANCE_OPENING":
      if (state.phase !== "opening") return state;
      return state.openingIndex + 1 >= action.openingCount ? { ...state, phase: "story" } : { ...state, openingIndex: state.openingIndex + 1 };
    case "SKIP_OPENING": return state.phase === "opening" ? { ...state, phase: "story" } : state;
    case "ACCEPT_PROJECT": return state.phase === "story" ? { ...state, phase: "moduleIntro", topicIndex: 0, questionIndex: 0 } : state;
    case "OPEN_MODULE": return state.phase === "moduleIntro" ? { ...state, phase: "quiz" } : state;
    case "SUBMIT_ANSWER": return state.phase === "quiz" ? { ...state, phase: "feedback", score: state.score + Number(action.correct), feedback: { correct: action.correct, message: action.message } } : state;
    case "RETRY_QUESTION": return state.phase === "feedback" && state.feedback?.correct === false ? { ...state, phase: "quiz", feedback: null } : state;
    case "CONTINUE_QUESTION":
      if (state.phase !== "feedback" || !state.feedback?.correct) return state;
      return state.questionIndex + 1 < action.questionCount ? {
        ...state, phase: "quiz", questionIndex: state.questionIndex + 1, feedback: null,
      } : { ...state, phase: "restored", feedback: null };
    case "CONTINUE_MODULE":
      if (state.phase !== "restored") return state;
      return state.topicIndex + 1 < action.topicCount ? { ...state, phase: "moduleIntro", topicIndex: state.topicIndex + 1, questionIndex: 0 } : { ...state, phase: "ending" };
    case "RETURN_HOME": return initialGameState;
  }
}
