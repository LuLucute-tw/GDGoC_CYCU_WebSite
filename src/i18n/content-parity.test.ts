/// <reference types="node" />
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { parseClubContent, parseGameStory, parseQuestions } from "../data/content-loader";
import { parseCalendarMonth } from "../hooks/useMonthlyCalendar";
import { LOCALES, DEFAULT_LOCALE } from "./locales";

const DATA = join(process.cwd(), "src/test/fixtures/data");
/** Fields that identify or drive behaviour (ids, answers, dates, links…) and must not change in a translation. */
const INVARIANT = new Set(["id", "answer", "date", "type", "status", "index", "tag", "code", "href", "image", "label", "host", "year", "month"]);
/** Officer names are proper names and stay as written; the club's own profile.name is translated. */
const isInvariant = (key: string, at: string) => INVARIANT.has(key) || (key === "name" && at.includes("Officers"));

function baseFiles(dir = DATA): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return LOCALES.includes(entry.name as never) ? [] : baseFiles(path);
    return entry.name.endsWith(".json") ? [relative(DATA, path).replaceAll("\\", "/")] : [];
  });
}
const read = (path: string): unknown => JSON.parse(readFileSync(join(DATA, path), "utf8"));

/** Lists every structural difference between the original and a translation. */
function differences(original: unknown, translated: unknown, at = "$", key = ""): string[] {
  if (Array.isArray(original)) {
    if (!Array.isArray(translated)) return [`${at}: expected an array`];
    if (original.length !== translated.length) return [`${at}: ${original.length} items vs ${translated.length}`];
    return original.flatMap((item, i) => differences(item, translated[i], `${at}[${i}]`, key));
  }
  if (original && typeof original === "object") {
    if (!translated || typeof translated !== "object" || Array.isArray(translated)) return [`${at}: expected an object`];
    const a = Object.keys(original).sort(), b = Object.keys(translated).sort();
    if (a.join() !== b.join()) return [`${at}: keys ${a.join()} vs ${b.join()}`];
    return a.flatMap(k => differences((original as Record<string, unknown>)[k], (translated as Record<string, unknown>)[k], `${at}.${k}`, k));
  }
  if (typeof original !== typeof translated) return [`${at}: ${typeof original} vs ${typeof translated}`];
  if ((typeof original !== "string" || isInvariant(key, at)) && original !== translated) return [`${at}: ${JSON.stringify(original)} vs ${JSON.stringify(translated)}`];
  return [];
}

function validate(path: string, value: unknown) {
  if (path === "club.json") return parseClubContent(value);
  if (path === "game/questions.json") return parseQuestions(value);
  if (path === "game/story.json") return parseGameStory(value);
  const month = /^calendar\/(\d{4})-(\d{2})\.json$/.exec(path);
  if (month) return parseCalendarMonth(value, Number(month[1]), Number(month[2]));
  throw new Error(`No validator for ${path}`);
}

const files = baseFiles();
const translations = LOCALES.filter(locale => locale !== DEFAULT_LOCALE);

describe("translated content", () => {
  it("finds the original content files", () => {
    expect(files).toEqual(expect.arrayContaining(["club.json", "game/questions.json", "game/story.json", "calendar/2026-12.json"]));
  });

  for (const locale of translations) {
    for (const file of files) {
      it(`${locale}/${file} has the same structure, ids, answers and dates as the original and passes validation`, () => {
        const path = `${locale}/${file}`;
        // A missing translation is allowed (loadLocalizedJson falls back to the original), but every file is translated today.
        expect(existsSync(join(DATA, path)), `${path} is missing`).toBe(true);
        expect(differences(read(file), read(path))).toEqual([]);
        expect(() => validate(file, read(path))).not.toThrow();
        if (file.startsWith("calendar/")) {
          const month = /(\d{4})-(\d{2})/.exec(file)!;
          expect(parseCalendarMonth(read(path), Number(month[1]), Number(month[2])).events.length)
            .toBe(parseCalendarMonth(read(file), Number(month[1]), Number(month[2])).events.length);
        }
      });
    }
  }
});
