import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ClubSite } from "../components/ClubSite";
import club from "../../../../public/data/club.json";

/** club.json 回傳社團內容；行事曆月份檔回傳 404，視為當月無活動。 */
const jsonFetch = (url: string) => Promise.resolve(url.endsWith("/data/club.json")
  ? new Response(JSON.stringify(club), { headers: { "content-type": "application/json" } })
  : new Response("Not found", { status: 404 }));

describe("ClubSite", () => {
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

  it("shows the club as the primary experience and exposes the game entry", async () => {
    const onPlay = vi.fn();
    vi.stubGlobal("fetch", vi.fn(jsonFetch));
    render(<ClubSite onPlay={onPlay} />);

    expect(await screen.findByRole("heading", { name: /OPEN SOURCE\s*STARTS HERE/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "把社群運轉起來的人" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /進入互動體驗/i }));
    expect(onPlay).toHaveBeenCalledOnce();
    vi.unstubAllGlobals();
  });

  it("makes the retry screen available to the boot handoff if fetching fails", async () => {
    const onReady = vi.fn();
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Network unavailable")));
    render(<ClubSite onPlay={vi.fn()} onReady={onReady} />);
    expect(await screen.findByRole("button", { name: "重新載入" })).toBeInTheDocument();
    await waitFor(() => expect(onReady).toHaveBeenCalledOnce());
  });

  it("scrolls nav anchors with ease-in-out movement and a sticky-header offset", async () => {
    const frames: FrameRequestCallback[] = [];
    const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
    vi.spyOn(window, "scrollY", "get").mockReturnValue(120);
    vi.stubGlobal("requestAnimationFrame", vi.fn((callback: FrameRequestCallback) => {
      frames.push(callback);
      return frames.length;
    }));
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    vi.stubGlobal("fetch", vi.fn(jsonFetch));
    render(<ClubSite onPlay={vi.fn()} />);
    await screen.findByRole("navigation", { name: "社團網站導覽" });
    const header = document.querySelector<HTMLElement>(".club-header");
    const target = document.getElementById("about");
    if (!header || !target) throw new Error("Expected site header and about section");
    vi.spyOn(header, "getBoundingClientRect").mockReturnValue({ height: 72 } as DOMRect);
    vi.spyOn(target, "getBoundingClientRect").mockReturnValue({ top: 800 } as DOMRect);

    fireEvent.click(screen.getByRole("link", { name: "關於我們" }));
    expect(location.hash).toBe("#about");
    expect(frames).toHaveLength(1);
    act(() => frames.shift()?.(100));
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 120, left: 0, behavior: "auto" });
    act(() => frames.shift()?.(2000));
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 836, left: 0, behavior: "auto" });
  });
});