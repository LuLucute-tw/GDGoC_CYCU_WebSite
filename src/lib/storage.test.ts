import { beforeEach, describe, expect, it } from "vitest";
import { GAME_COMPLETED_COOKIE, readGameCompleted, readIntroPlayed, writeGameCompleted, writeIntroPlayed } from "./storage";

describe("game persistence", () => {
  beforeEach(() => {
    localStorage.clear();
    document.cookie = "gdgoc_intro_played=; Path=/; Max-Age=0";
    document.cookie = `${GAME_COMPLETED_COOKIE}=; Path=/; Max-Age=0`;
  });

  it("persists the intro in storage and a cookie", () => {
    writeIntroPlayed();
    expect(readIntroPlayed()).toBe(true);
    expect(document.cookie).toContain("gdgoc_intro_played=true");
  });

  it("records game completion in a cookie", () => {
    writeGameCompleted();
    expect(document.cookie).toContain(`${GAME_COMPLETED_COOKIE}=true`);
    expect(readGameCompleted()).toBe(true);
    expect(readIntroPlayed()).toBe(true);
  });
});
