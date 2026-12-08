export const TOPIC_ORDER = ["python", "ai", "godot", "web"] as const;
export type TopicId = (typeof TOPIC_ORDER)[number];

export interface Question {
  readonly id: string;
  readonly question: string;
  readonly options: readonly string[];
  readonly answer: number;
  readonly correctText: string;
  readonly wrongText: string;
}

export type OpeningItem =
  | { readonly type: "dialogue"; readonly speaker: string; readonly text: string }
  | { readonly type: "terminal"; readonly lines: readonly string[] };

export interface Scene {
  readonly title: string;
  readonly description: string;
  readonly terminal: readonly string[];
  readonly restored: string;
  readonly correctReaction: string;
  readonly wrongReaction: string;
}

export interface GameStory {
  readonly home: { eyebrow: string; title: string; subtitle: string; gameCardTitle: string; gameCardText: string };
  readonly opening: readonly OpeningItem[];
  readonly intro: { title: string; paragraphs: readonly string[] };
  readonly scenes: Record<TopicId, Scene>;
}
