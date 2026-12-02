// Content Studio settings. Edit these lists freely; the AI tagger reads them too.

export const PLATFORMS = {
  linkedin: { label: "LinkedIn", baseline: 1335, target: 10000 },
  x: { label: "X", baseline: 323, target: 1000 },
  substack: { label: "Substack", baseline: 34, target: 1000 },
  medium: { label: "Medium", baseline: 2, target: 1000 },
  youtube: { label: "YouTube", baseline: 4, target: 1000 },
} as const;
export type Platform = keyof typeof PLATFORMS;
export const PLATFORM_KEYS = Object.keys(PLATFORMS) as Platform[];

// 30-day experiment window (see KNOWLEDGE-BASE.md).
export const EXPERIMENT = { start: "2026-12-02", end: "2026-12-31" };

// Post type: what you published. "repost" = a reshare of someone else's post (with or without your comment).
export const FORMATS = ["text", "image", "video", "carousel", "repost", "thread", "article", "note", "short", "poll"] as const;
export const FORMAT_LABELS: Record<string, string> = {
  text: "Text", image: "Image", video: "Video", carousel: "Carousel / PDF", repost: "Repost",
  thread: "Thread", article: "Article", note: "Note", short: "Short", poll: "Poll",
};
export const CHECKPOINTS = ["24h", "48h", "7d"] as const;

export const HOOK_TYPES = {
  stat: "Opens with a number or statistic",
  contrarian: "Challenges a common belief",
  insight: "States a surprising reason or insight up front (e.g. 'One reason X happens: Y')",
  story: "Opens a personal or client story",
  question: "Opens with a question to the reader",
  how_to: "Promises a how-to or steps",
  list: "Promises a list (N things, N lessons)",
  news: "News or update about a release or event",
  confession: "Admits a mistake or vulnerable moment",
  before_after: "Contrasts a before and after",
  curiosity: "Teases something without revealing it",
  myth_bust: "Names a myth and corrects it",
  demo: "Shows something working (demo, build)",
  other: "None of the above",
} as const;

export const TOPICS = {
  how_it_works: "How it works: internals, numbers, code",
  built_in_n_days: "Built in N days: build in public, demos",
  shipping_ai: "Shipping AI for real: production, evals, clients",
  learning_in_public: "Learning in public: career, mentors, talks",
  other: "Outside the four pillars",
} as const;

export const TONES = ["practical", "personal", "opinion", "celebratory", "educational", "humorous", "other"] as const;
export const STRUCTURES = ["story", "list", "explainer", "announcement", "opinion", "qna", "other"] as const;
export const CTA_TYPES = ["question", "follow", "link_in_comment", "comment_keyword", "repost", "none", "other"] as const;

// Posting time zone, used for day/hour patterns and for the date inputs.
export const TZ_OFFSET = "+05:30";
export const TZ_OFFSET_MIN = 330;
