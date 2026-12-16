import { afterEach, describe, expect, it, vi } from "vitest";
import { ContentNotFoundError, loadJson } from "./content";

const STATIC = "https://static.gdg-cycu.org/data/club.json";
const BUNDLED = "/data/club.json";
const json = (body: unknown) => new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } });
const notFound = () => new Response("{}", { status: 404, headers: { "content-type": "application/json" } });
const blocked = () => Promise.reject(new TypeError("Failed to fetch"));

/** Answers each URL with the given handler; any other URL fails the test. */
function stubSources(sources: Record<string, () => Response | Promise<Response>>) {
  const fetchMock = vi.fn((url: string) => {
    const handler = sources[url];
    if (!handler) throw new Error(`unexpected fetch ${url}`);
    return Promise.resolve(handler());
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

describe("loadJson content sources", () => {
  it("reads the content host first and stops there", async () => {
    const fetchMock = stubSources({ [STATIC]: () => json({ from: "static" }) });
    await expect(loadJson("club.json")).resolves.toEqual({ from: "static" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(STATIC, { cache: "no-cache" });
  });

  it.each([
    ["blocked by CORS or offline", blocked],
    ["missing the file", notFound],
    ["answering with an SPA page", () => new Response("<!doctype html>", { headers: { "content-type": "text/html" } })],
    ["failing with a server error", () => new Response("oops", { status: 500 })],
  ])("falls back to the bundled copy when the content host is %s", async (_, staticResponse) => {
    stubSources({ [STATIC]: staticResponse, [BUNDLED]: () => json({ from: "bundled" }) });
    await expect(loadJson("club.json")).resolves.toEqual({ from: "bundled" });
  });

  it("reports a missing file when no source has it, even if the content host was unreachable", async () => {
    stubSources({ [STATIC]: blocked, [BUNDLED]: notFound });
    await expect(loadJson("club.json")).rejects.toBeInstanceOf(ContentNotFoundError);
    stubSources({ [STATIC]: notFound, [BUNDLED]: notFound });
    await expect(loadJson("club.json")).rejects.toBeInstanceOf(ContentNotFoundError);
  });

  it("reports a load failure when every source errors", async () => {
    stubSources({ [STATIC]: blocked, [BUNDLED]: blocked });
    await expect(loadJson("club.json")).rejects.toThrow(TypeError);
  });

  it("normalises Windows line endings inside strings", async () => {
    stubSources({ [STATIC]: () => json({ title: "A\r\nB", list: ["C\rD"], n: 1 }) });
    await expect(loadJson("club.json")).resolves.toEqual({ title: "A\nB", list: ["C\nD"], n: 1 });
  });
});
