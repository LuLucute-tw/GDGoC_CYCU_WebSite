import { describe, expect, it } from "vitest";
import { gameReducer, initialGameState } from "../model/game.reducer";

describe("gameReducer", () => {
  it("starts at the opening for a first-time player", () => {
    expect(gameReducer(initialGameState, { type: "START_GAME", skipOpening: false }).phase).toBe("opening");
  });
  it("skips the opening for a returning player", () => {
    expect(gameReducer(initialGameState, { type: "START_GAME", skipOpening: true }).phase).toBe("story");
  });
  it("does not award a point for a wrong answer", () => {
    const state = gameReducer({ ...initialGameState, phase: "quiz" }, { type: "SUBMIT_ANSWER", correct: false, message: "retry" });
    expect(state.score).toBe(0);
    expect(gameReducer(state, { type: "RETRY_QUESTION" }).phase).toBe("quiz");
  });
  it("restores a module after its final correct answer", () => {
    const feedback = gameReducer({ ...initialGameState, phase: "quiz" }, { type: "SUBMIT_ANSWER", correct: true, message: "ok" });
    expect(feedback.score).toBe(1);
    expect(gameReducer(feedback, { type: "CONTINUE_QUESTION", questionCount: 1 }).phase).toBe("restored");
  });
});
