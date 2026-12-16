import { afterEach, describe, expect, it, vi } from "vitest";
import { ContentNotFoundError, loadJson, loadLocalizedJson } from "./content";

const host = (path: string) => `https://static.gdg-cycu.org/data/${path}`;
const json = (body: unknown) => new Response(JSON.stringify(body), { headers: { "content-type": "application/json" } });
const notFound = () => new Response("{}", { status: 404, headers: { "content-type": "application/json" } });

/** Answers each URL with the given handler; any other URL fails the test. */
function stubHost(files: Record<string, () => Response | Promise<Response>>) {
  const fetchMock = vi.fn((url: string) => {
    const handler = files[url];
    if (!handler) throw new Error(`unexpected fetch ${url}`);
    return Promise.resolve(handler());
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

describe("loadJson", () => {
  it("reads only the content host, revalidating every time", async () => {
    const fetchMock = stubHost({ [host("club.json")]: () => json({ ok: true }) });
    await expect(loadJson("club.json")).resolves.toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(host("club.json"), { cache: "no-cache" });
  });

  it.each([
    ["404", notFound],
    ["an SPA page", () => new Response("<!doctype html>", { headers: { "content-type": "text/html" } })],
  ])("treats %s as a missing file", async (_, response) => {
    stubHost({ [host("calendar/2030-01.json")]: response });
    await expect(loadJson("calendar/2030-01.json")).rejects.toBeInstanceOf(ContentNotFoundError);
  });

  it("reports a blocked or failed request as a load error, not as a missing file", async () => {
    stubHost({ [host("club.json")]: () => Promise.reject(new TypeError("Failed to fetch")) });
    await expect(loadJson("club.json")).rejects.toThrow(TypeError);
    stubHost({ [host("club.json")]: () => new Response("oops", { status: 500 }) });
    await expect(loadJson("club.json")).rejects.toThrow("HTTP 500");
  });

  it("normalises Windows line endings inside strings", async () => {
    stubHost({ [host("club.json")]: () => json({ title: "A\r\nB", list: ["C\rD"], n: 1 }) });
    await expect(loadJson("club.json")).resolves.toEqual({ title: "A\nB", list: ["C\nD"], n: 1 });
  });
});

describe("loadLocalizedJson", () => {
  it("falls back to the zh-TW file when the translation is missing", async () => {
    stubHost({ [host("en/club.json")]: notFound, [host("club.json")]: () => json({ lang: "zh" }) });
    await expect(loadLocalizedJson("club.json", "en")).resolves.toEqual({ lang: "zh" });
  });

  it("does not fall back when the translation fails for another reason", async () => {
    stubHost({ [host("en/club.json")]: () => new Response("oops", { status: 500 }) });
    await expect(loadLocalizedJson("club.json", "en")).rejects.toThrow("HTTP 500");
  });
});
