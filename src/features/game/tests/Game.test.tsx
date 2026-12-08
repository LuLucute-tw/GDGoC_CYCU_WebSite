import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import story from "../../../../public/data/game/story.json";
import bank from "../../../../public/data/game/questions.json";
import club from "../../../../public/data/club.json";
import { App } from "../../../app/App";
import { AudioUIProvider } from "../../../audio/AudioUIProvider";
import { Game } from "../components/Game";
import { clearSheetCache } from "../../../lib/sheets";
import { keyValueRows, sheetFetch } from "../../../test/sheets";

describe("Game", () => {
  afterEach(() => { cleanup(); clearSheetCache(); vi.unstubAllGlobals(); });

  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn(sheetFetch({ game: keyValueRows({ questions: bank, story }), club: keyValueRows(club), calendar: null })));
    localStorage.clear();
    document.cookie = "gdgoc_intro_played=; Path=/; Max-Age=0";
    document.cookie = "gdgoc_game_completed=; Path=/; Max-Age=0";
  });

  it("automatically opens the game and can skip the opening sequence", async () => {
    render(<AudioUIProvider><Game /></AudioUIProvider>);
    expect(await screen.findByRole("button", { name: /skip/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /skip/i }));
    expect(screen.getByRole("heading", { name: "THE PROJECT IS BROKEN." })).toBeInTheDocument();
  });

  it("returns completed players to the home screen", async () => {
    document.cookie = "gdgoc_game_completed=true; Path=/; SameSite=Lax";
    render(<AudioUIProvider><Game /></AudioUIProvider>);
    expect(await screen.findByRole("button", { name: "進入 Unknown Project" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "THE PROJECT IS BROKEN." })).not.toBeInTheDocument();
  });
  it("asks every fetched question, completes the cookie, and opens the club on the next visit", async () => {
    render(<App />);
    fireEvent.click(await screen.findByRole("button", { name: /skip/i }));
    fireEvent.click(screen.getByRole("button", { name: "ACCEPT TASK" }));
    for (const questions of Object.values(bank)) {
      fireEvent.click(screen.getByRole("button", { name: "OPEN MODULE" }));
      for (const question of questions) {
        expect(screen.getByRole("heading", { name: question.question })).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: `${String.fromCharCode(65 + question.answer)}${question.options[question.answer]}` }));
        fireEvent.click(screen.getByRole("button", { name: "CONTINUE" }));
      }
      fireEvent.click(screen.getByRole("button", { name: "CONTINUE" }));
    }
    expect(document.cookie).toContain("gdgoc_game_completed=true");
    expect(document.querySelector(".club-site-stage--preparing")).not.toBeNull();
    cleanup();
    render(<App />);
    expect(await screen.findByRole("heading", { name: /OPEN SOURCE/ })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "THE PROJECT IS BROKEN." })).not.toBeInTheDocument();
  });
});
