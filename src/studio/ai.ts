// The three AI jobs: tag a post, write a report, repurpose a post.
import taggerPrompt from "./prompts/tagger.md?raw";
import analystPrompt from "./prompts/analyst.md?raw";
import weeklyFormat from "./prompts/report-weekly.md?raw";
import midweekFormat from "./prompts/report-midweek.md?raw";
import repurposePrompt from "./prompts/repurpose.md?raw";
import { chat, parseJson } from "./llm";
import { q, one } from "./db";
import { HOOK_TYPES, TOPICS, TONES, STRUCTURES, CTA_TYPES, PLATFORMS } from "./config";
import { loadScoredPosts, findPatterns, crossPlatform, platformSummary, round, type ScoredPost } from "./analysis";

const version = (p: string) => p.match(/version:\s*([\w.-]+)/)?.[1] ?? "unversioned";
const list = (xs: readonly string[] | string[]) => xs.map((x) => `"${x}"`).join(", ");
const SYNONYMS: Record<string, string> = {
  curiosity_gap: "curiosity", howto: "how_to", how_to_guide: "how_to", statistic: "stat", number: "stat", numbers: "stat",
  myth: "myth_bust", mythbust: "myth_bust", myth_busting: "myth_bust", before_and_after: "before_after", announcement_news: "news",
  update: "news", personal_story: "story", anecdote: "story", demonstration: "demo", showcase: "demo", listicle: "list",
  q_and_a: "qna", q_a: "qna", call_to_follow: "follow", link_in_comments: "link_in_comment",
};
const pick = (v: unknown, allowed: readonly string[]) => {
  if (typeof v !== "string") return "other";
  const k = v.trim().toLowerCase().replace(/[\s\-/&]+/g, "_").replace(/[^a-z_]/g, "");
  if (allowed.includes(k)) return k;
  if (SYNONYMS[k] && allowed.includes(SYNONYMS[k])) return SYNONYMS[k];
  const prefix = allowed.find((a) => a !== "other" && (k.startsWith(a) || a.startsWith(k)));
  return prefix ?? "other";
};
const clamp = (v: unknown) => Math.min(5, Math.max(1, Math.round(Number(v) || 3)));

// ---------- 1. Tagging ----------
export async function tagPost(postId: number) {
  const post = await one(`select id, platform, text from posts where id = $1`, [postId]);
  if (!post) throw new Error("Post not found");
  const system = taggerPrompt
    .replace("{{HOOK_TYPES}}", list(Object.keys(HOOK_TYPES)))
    .replace("{{TOPICS}}", list(Object.keys(TOPICS)))
    .replace("{{TONES}}", list(TONES))
    .replace("{{STRUCTURES}}", list(STRUCTURES))
    .replace("{{CTA_TYPES}}", list(CTA_TYPES))
    .replace("{{HOOK_DEFINITIONS}}", Object.entries(HOOK_TYPES).map(([k, v]) => `- ${k}: ${v}`).join("\n"))
    .replace("{{TOPIC_DEFINITIONS}}", Object.entries(TOPICS).map(([k, v]) => `- ${k}: ${v}`).join("\n"));
  const { text, model } = await chat({
    role: "tagger", system, json: true, maxTokens: 1500,
    user: `Platform: ${post.platform}\n\nPost:\n"""\n${post.text.slice(0, 6000)}\n"""`,
  });
  const t = parseJson<any>(text);
  if (!t) throw new Error("The model did not return valid JSON.");
  const row = {
    hook_type: pick(t.hook_type, Object.keys(HOOK_TYPES)),
    topic: pick(t.topic, Object.keys(TOPICS)),
    tone: pick(t.tone, TONES),
    structure: pick(t.structure, STRUCTURES),
    cta_type: pick(t.cta_type, CTA_TYPES),
    specificity: clamp(t.specificity),
    jargon: clamp(t.jargon),
    summary: String(t.summary || "").slice(0, 200),
  };
  await q(
    `insert into tags (post_id, hook_type, topic, tone, structure, cta_type, specificity, jargon, summary, model, prompt_version, tagged_at)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11, now())
     on conflict (post_id) do update set hook_type=$2, topic=$3, tone=$4, structure=$5, cta_type=$6,
       specificity=$7, jargon=$8, summary=$9, model=$10, prompt_version=$11, tagged_at=now()`,
    [postId, row.hook_type, row.topic, row.tone, row.structure, row.cta_type, row.specificity, row.jargon, row.summary, model, version(taggerPrompt)],
  );
  return { ...row, model };
}

export async function tagUntagged(limit = 20) {
  const rows = await q(`select p.id from posts p left join tags t on t.post_id = p.id where t.post_id is null order by p.id limit $1`, [limit]);
  const done: number[] = [];
  const failed: string[] = [];
  for (const r of rows) {
    try {
      await tagPost(r.id);
      done.push(r.id);
    } catch (e: any) {
      failed.push(`#${r.id}: ${e.message}`);
    }
  }
  return { done, failed };
}

// ---------- 2. Reports ----------
function example(p: ScoredPost) {
  return {
    post_id: p.id, platform: p.platform, posted_at: p.posted_at, format: p.format,
    score: round(p.score), reach: round(p.reachIdx), engagement: round(p.engIdx), conversion: round(p.convIdx),
    impressions: p.metric?.impressions ?? null, tags: p.tags ? {
      hook_type: p.tags.hook_type, topic: p.tags.topic, structure: p.tags.structure, cta_type: p.tags.cta_type, specificity: p.tags.specificity,
    } : null,
    features: p.features, text: p.text.slice(0, 1500),
  };
}

export async function buildStats(days: number) {
  const now = Date.now();
  const since = new Date(now - days * 86_400_000).toISOString();
  const all = await loadScoredPosts();
  const period = all.filter((p) => p.posted_at && new Date(p.posted_at).getTime() >= new Date(since).getTime());
  const scored = period.filter((p) => p.score !== null).sort((a, b) => (b.score as number) - (a.score as number));
  const patterns = findPatterns(period);
  const allTime = findPatterns(all).filter((g) => g.confidence === "pattern");
  return {
    since, until: new Date(now).toISOString(),
    stats: {
      period: { days, since, until: new Date(now).toISOString(), posts: period.length, postsWithNumbers: scored.length },
      platforms: platformSummary(period),
      patternsThisPeriod: patterns.map((g) => ({ ...g, medianScore: round(g.medianScore), medianReach: round(g.medianReach), medianEng: round(g.medianEng), medianConv: round(g.medianConv), winRate: round(g.winRate) })),
      strongestAllTime: allTime.slice(0, 12).map((g) => ({ dimension: g.dimension, value: g.value, platform: g.platform, n: g.n, medianScore: round(g.medianScore) })),
      weakestAllTime: allTime.slice(-8).map((g) => ({ dimension: g.dimension, value: g.value, platform: g.platform, n: g.n, medianScore: round(g.medianScore) })),
      crossPlatform: crossPlatform(period),
    },
    examples: { best: scored.slice(0, 5).map(example), worst: scored.slice(-5).reverse().map(example) },
    scoredCount: scored.length,
  };
}

export async function generateReport(kind: "weekly" | "midweek") {
  await tagUntagged(30);
  const days = kind === "weekly" ? 7 : 4;
  const { since, until, stats, examples, scoredCount } = await buildStats(days);
  let narrative: string;
  let model = "none";
  if (scoredCount === 0) {
    narrative = `## Not enough data yet\n\nNo posts from the last ${days} days have numbers entered. Add 24h or 7d numbers to your posts, then generate the report again.`;
  } else {
    const system = analystPrompt.replace("{{FORMAT}}", kind === "weekly" ? weeklyFormat : midweekFormat);
    const res = await chat({
      role: "analyst", system, maxTokens: kind === "weekly" ? 2200 : 700, temperature: 0.3,
      user: `STATS:\n${JSON.stringify(stats)}\n\nEXAMPLES:\n${JSON.stringify(examples)}`,
    });
    narrative = res.text;
    model = res.model;
  }
  const row = await one(
    `insert into reports (kind, period_start, period_end, stats, narrative, model) values ($1,$2,$3,$4,$5,$6) returning id`,
    [kind, since, until, JSON.stringify({ ...stats, examples, promptVersion: version(analystPrompt) }), narrative, model],
  );
  return row?.id as number;
}

// ---------- 3. Repurposing ----------
export const TARGET_RULES: Record<string, { label: string; platform: string; format: string; rules: string }> = {
  linkedin: { label: "LinkedIn post", platform: "linkedin", format: "text", rules: "LinkedIn post, 900–1,300 characters. Hook in the first line (under 60 characters if possible). Short paragraphs with blank lines. No links in the body (they go in the first comment). End with an easy question. 0–3 hashtags at the very end." },
  linkedin_carousel: { label: "LinkedIn carousel (slide text)", platform: "linkedin", format: "carousel", rules: "Text for a 6-slide LinkedIn carousel. Slide 1 = the hook (under 10 words). Slides 2–5 = one idea each, under 30 words. Slide 6 = a takeaway plus 'Follow for more'. Format as 'Slide 1: ...' lines. Then a 2–3 sentence caption." },
  x: { label: "X post", platform: "x", format: "text", rules: "A single X post under 280 characters. Hook first. No links. No hashtags, or at most one." },
  x_thread: { label: "X thread", platform: "x", format: "thread", rules: "An X thread of 4–7 posts, each under 280 characters, numbered 1/, 2/ ... The first post is the hook and must stand alone. No links in the first post; a link may go in the last post." },
  substack_note: { label: "Substack Note", platform: "substack", format: "note", rules: "A Substack Note, 80–250 words, conversational, first person, one clear idea. May end with a question." },
  medium: { label: "Medium article outline", platform: "medium", format: "article", rules: "A Medium article outline: SEO title (under 70 characters, includes the main search phrase), subtitle, 4–6 H2 section headings each with 1–2 sentences of what goes there, and a 120-word opening paragraph." },
  youtube_short: { label: "YouTube Short script", platform: "youtube", format: "short", rules: "A 45-second YouTube Short script: hook line (first 3 seconds), 4–6 short spoken lines, on-screen text cues in [brackets], and a title under 60 characters." },
};

export async function repurposePost(postId: number, target: string) {
  const rules = TARGET_RULES[target];
  if (!rules) throw new Error("Unknown target");
  const post = await one(`select p.*, t.hook_type from posts p left join tags t on t.post_id = p.id where p.id = $1`, [postId]);
  if (!post) throw new Error("Post not found");
  const scored = (await loadScoredPosts()).find((p) => p.id === postId);
  const system = repurposePrompt
    .replace("{{HOOK_TYPE}}", post.hook_type || "unknown")
    .replace("{{PLATFORM_RULES}}", rules.rules);
  const { text, model } = await chat({
    role: "analyst", system, json: true, maxTokens: 1800, temperature: 0.5,
    user: `Original platform: ${PLATFORMS[post.platform as keyof typeof PLATFORMS]?.label ?? post.platform}\nOriginal performance score: ${scored?.score ? scored.score.toFixed(2) + "× normal" : "no numbers yet"}\n\nOriginal post:\n"""\n${post.text}\n"""`,
  });
  const out = parseJson<{ draft: string; notes?: string }>(text);
  if (!out?.draft) throw new Error("The model did not return a draft.");
  let ideaId = post.idea_id;
  if (!ideaId) {
    const idea = await one(`insert into ideas (title) values ($1) returning id`, [post.text.split("\n")[0].slice(0, 120)]);
    ideaId = idea.id;
    await q(`update posts set idea_id = $1 where id = $2`, [ideaId, postId]);
  }
  const draft = await one(
    `insert into posts (idea_id, parent_post_id, platform, status, format, text) values ($1,$2,$3,'draft',$4,$5) returning id`,
    [ideaId, postId, rules.platform, rules.format, out.draft],
  );
  return { id: draft.id as number, notes: `${out.notes ?? ""} (model: ${model}, ${version(repurposePrompt)})`.trim() };
}
