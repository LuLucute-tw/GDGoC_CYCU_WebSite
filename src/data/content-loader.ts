import type { GameStory, Question, TopicId } from "../types/content.types";
import { TOPIC_ORDER } from "../types/content.types";

export interface ClubContent {
  activityRecap?: { title: string; label: string; description: string; image: string; alt: string };
  profile: { name: string; description: string; intro: string; welcome: string; vision: string };
  currentOfficers: { name: string; role: string }[];
  previousOfficers: { name: string; role: string }[];
  activities: { index: string; date: string; title: string; description: string; tag: string }[];
  courses: { code: string; title: string; description: string }[];
  socialLinks: { label: string; href: string }[];
}
function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid content object");
  return value as Record<string, unknown>;
}
function strings(value: unknown, keys: string[]) {
  const item = record(value);
  if (keys.some(key => typeof item[key] !== "string")) throw new Error("Invalid content fields");
}
function textArray(value: unknown): void {
  if (!Array.isArray(value) || !value.length || value.some(item => typeof item !== "string")) throw new Error("Invalid story text");
}
export function parseGameStory(value: unknown): GameStory {
  const root = record(value);
  strings(root.home, ["eyebrow", "title", "subtitle", "gameCardTitle", "gameCardText"]);
  strings(root.intro, ["title"]);
  textArray(record(root.intro).paragraphs);
  if (!Array.isArray(root.opening) || !root.opening.length) throw new Error("Missing opening");
  for (const entry of root.opening) {
    const item = record(entry);
    if (item.type === "dialogue") strings(item, ["speaker", "text"]);
    else if (item.type === "terminal") textArray(item.lines);
    else throw new Error("Invalid opening scene");
  }
  const scenes = record(root.scenes);
  for (const topic of TOPIC_ORDER) {
    strings(scenes[topic], ["title", "description", "restored", "correctReaction", "wrongReaction"]);
    textArray(record(scenes[topic]).terminal);
  }
  return value as GameStory;
}
export function parseClubContent(value: unknown): ClubContent {
  const root = record(value);
  if (root.activityRecap !== undefined) strings(root.activityRecap, ["title", "label", "description", "image", "alt"]);
  strings(root.profile, ["name", "description", "intro", "welcome", "vision"]);
  for (const [key, fields] of Object.entries({ currentOfficers: ["name", "role"], previousOfficers: ["name", "role"], activities: ["index", "date", "title", "description", "tag"], courses: ["code", "title", "description"], socialLinks: ["label", "href"] })) {
    const items = root[key];
    if (!Array.isArray(items)) throw new Error(`Invalid ${key}`);
    items.forEach(item => strings(item, fields));
  }
  for (const link of root.socialLinks as { href: string }[]) {
    if (new URL(link.href).protocol !== "https:") throw new Error("Invalid social URL");
  }
  return value as ClubContent;
}
export function parseQuestions(value: unknown): Record<TopicId, readonly Question[]> {
  const root = record(value);
  const ids = new Set<string>();
  for (const topic of TOPIC_ORDER) {
    const questions = root[topic];
    if (!Array.isArray(questions) || !questions.length) throw new Error(`Empty topic ${topic}`);
    for (const value of questions) {
      strings(value, ["id", "question", "correctText", "wrongText"]);
      const q = record(value);
      if (ids.has(q.id as string)) throw new Error("Duplicate question id");
      ids.add(q.id as string);
      if (!Array.isArray(q.options) || q.options.length < 2 || q.options.some(option => typeof option !== "string") || !Number.isInteger(q.answer) || (q.answer as number) < 0 || (q.answer as number) >= q.options.length) throw new Error("Invalid question options");
    }
  }
  return value as Record<TopicId, readonly Question[]>;
}

/** 試算表一律回傳文字，題目的 answer 需轉回整數索引。 */
function withNumericAnswers(value: unknown): unknown {
  const root = record(value);
  return Object.fromEntries(Object.entries(root).map(([topic, questions]) => [topic, Array.isArray(questions)
    ? questions.map(question => {
      const item = record(question);
      return typeof item.answer === "string" && /^\d+$/.test(item.answer.trim()) ? { ...item, answer: Number(item.answer) } : item;
    })
    : questions]));
}
/** game 分頁：key 以 questions. 或 story. 開頭。 */
export const parseQuestionsSheet = (game: Record<string, unknown>) => parseQuestions(withNumericAnswers(game.questions));
export const parseStorySheet = (game: Record<string, unknown>) => parseGameStory(game.story);