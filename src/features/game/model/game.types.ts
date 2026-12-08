export type GamePhase = "home" | "opening" | "story" | "moduleIntro" | "quiz" | "feedback" | "restored" | "ending";

export interface FeedbackState { readonly correct: boolean; readonly message: string }

export interface GameState {
  readonly phase: GamePhase;
  readonly openingIndex: number;
  readonly topicIndex: number;
  readonly questionIndex: number;
  readonly score: number;
  readonly feedback: FeedbackState | null;
}

export type GameAction =
  | { type: "START_GAME"; skipOpening: boolean }
  | { type: "ADVANCE_OPENING"; openingCount: number }
  | { type: "SKIP_OPENING" }
  | { type: "ACCEPT_PROJECT" }
  | { type: "OPEN_MODULE" }
  | { type: "SUBMIT_ANSWER"; correct: boolean; message: string }
  | { type: "RETRY_QUESTION" }
  | { type: "CONTINUE_QUESTION"; questionCount: number }
  | { type: "CONTINUE_MODULE"; topicCount: number }
  | { type: "RETURN_HOME" };
