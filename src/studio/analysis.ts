// Pattern finding. All maths happens here, in code. The AI only labels posts (tagging)
// and explains these computed results (reports); it never invents numbers.
import { q } from "./db";
import { TZ_OFFSET_MIN, PLATFORMS } from "./config";

export type Metric = {
  checkpoint: string; impressions: number | null; reactions: number | null; comments: number | null;
  reposts: number | null; saves: number | null; profile_views: number | null; follows: number | null; clicks: number | null;
};

export type ScoredPost = {
  id: number; platform: string; idea_id: number | null; posted_at: string | null; url: string | null;
  format: string | null; media: string | null; text: string; hook: string;
  tags: Record<string, any> | null;
  metric: Metric | null; // best available checkpoint (7d > 48h > 24h)
  er: number | null; // engagement rate
  conv: number | null; // (follows + profile views) per 1,000 impressions
  reachIdx: number | null; engIdx: number | null; convIdx: number | null; score: number | null;
  features: Record<string, string | number | boolean>;
};

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function hookOf(text: string): string {
  return (text.split("\n").map((l) => l.trim()).find(Boolean) || "").slice(0, 300);
}

export function localDate(iso: string | null): Date | null {
  if (!iso) return null;
  const d = new Date(iso);
  return new Date(d.getTime() + TZ_OFFSET_MIN * 60_000);
}

export function features(p: { text: string; posted_at: string | null; format: string | null; media: string | null }) {
  const hook = hookOf(p.text);
  const local = localDate(p.posted_at);
  const hour = local ? local.getUTCHours() : null;
  const chars = p.text.length;
  return {
    first_line: hook.length <= 60 ? "≤60 chars" : hook.length <= 120 ? "61–120 chars" : ">120 chars",
    number_in_hook: /\d/.test(hook) ? "yes" : "no",
    question_hook: /\?\s*$/.test(hook) ? "yes" : "no",
    length: chars < 500 ? "short (<500)" : chars <= 1300 ? "medium (500–1300)" : "long (>1300)",
    link_in_body: /https?:\/\//.test(p.text) ? "yes" : "no",
    hashtags: (p.text.match(/#\w+/g) || []).length,
    emojis: (p.text.match(/\p{Extended_Pictographic}/gu) || []).length,
    format: p.format || "text",
    media: p.media ? "yes" : "no",
    day: local ? DAYS[local.getUTCDay()] : "unknown",
    time: hour === null ? "unknown" : hour < 11 ? "morning (5–11)" : hour < 15 ? "midday (11–15)" : hour < 20 ? "evening (15–20)" : "night (20–5)",
  };
}

const median = (xs: number[]) => {
  const s = xs.filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  if (!s.length) return null;
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

function bestMetric(ms: Metric[]): Metric | null {
  for (const c of ["7d", "48h", "24h"]) {
    const m = ms.find((x) => x.checkpoint === c && x.impressions);
    if (m) return m;
  }
  return null;
}

/** Loads posted posts with tags and metrics and scores each one against its platform's normal. */
export async function loadScoredPosts(opts: { since?: string } = {}): Promise<ScoredPost[]> {
  const posts = await q(
    `select p.*, row_to_json(t.*) as tags
       from posts p left join tags t on t.post_id = p.id
      where p.status = 'posted'
      order by p.posted_at asc nulls last, p.id asc`,
  );
  const metrics = await q(`select * from metrics`);
  const byPost = new Map<number, Metric[]>();
  for (const m of metrics) byPost.set(m.post_id, [...(byPost.get(m.post_id) || []), m]);

  const scored: ScoredPost[] = posts.map((p: any) => {
    const metric = bestMetric(byPost.get(p.id) || []);
    const imp = metric?.impressions || 0;
    const eng = (metric?.reactions || 0) + (metric?.comments || 0) + (metric?.reposts || 0) + (metric?.saves || 0);
    const conv = ((metric?.follows || 0) + (metric?.profile_views || 0));
    return {
      id: p.id, platform: p.platform, idea_id: p.idea_id, posted_at: p.posted_at ? new Date(p.posted_at).toISOString() : null,
      url: p.url, format: p.format, media: p.media, text: p.text, hook: hookOf(p.text),
      tags: p.tags, metric,
      er: imp ? eng / imp : null,
      conv: imp ? (conv / imp) * 1000 : null,
      reachIdx: null, engIdx: null, convIdx: null, score: null,
      features: features(p),
    };
  });

  // Baseline = median of the same platform's other posts in the 30 days before (or all, if too few).
  for (const p of scored) {
    if (!p.metric?.impressions) continue;
    const t = p.posted_at ? new Date(p.posted_at).getTime() : Date.now();
    const peers = scored.filter((o) => o.id !== p.id && o.platform === p.platform && o.metric?.impressions);
    let window = peers.filter((o) => {
      const ot = o.posted_at ? new Date(o.posted_at).getTime() : 0;
      return ot < t && ot >= t - 30 * 86_400_000;
    });
    if (window.length < 3) window = peers;
    if (!window.length) continue;
    const bImp = median(window.map((o) => o.metric!.impressions as number));
    const bEr = median(window.map((o) => o.er as number));
    const bConv = median(window.map((o) => o.conv as number));
    p.reachIdx = bImp ? (p.metric.impressions as number) / bImp : null;
    p.engIdx = bEr && p.er !== null ? p.er / bEr : null;
    p.convIdx = bConv && p.conv !== null ? p.conv / bConv : null;
    const parts = [p.reachIdx, p.engIdx].filter((x): x is number => x !== null && x > 0);
    p.score = parts.length ? Math.exp(parts.reduce((s, x) => s + Math.log(x), 0) / parts.length) : null;
  }

  if (opts.since) {
    const s = new Date(opts.since).getTime();
    return scored.filter((p) => p.posted_at && new Date(p.posted_at).getTime() >= s);
  }
  return scored;
}

export type Group = {
  dimension: string; value: string; platform: string; n: number;
  medianScore: number | null; medianReach: number | null; medianEng: number | null; medianConv: number | null;
  winRate: number; confidence: "pattern" | "early";
};

/** Groups scored posts by each label and reports how they did versus normal. */
export function findPatterns(posts: ScoredPost[], minN = 3): Group[] {
  const withScore = posts.filter((p) => p.score !== null);
  const dims: Record<string, (p: ScoredPost) => string | null> = {
    hook_type: (p) => p.tags?.hook_type ?? null,
    topic: (p) => p.tags?.topic ?? null,
    structure: (p) => p.tags?.structure ?? null,
    tone: (p) => p.tags?.tone ?? null,
    cta_type: (p) => p.tags?.cta_type ?? null,
    specificity: (p) => (p.tags?.specificity ? `${p.tags.specificity}/5` : null),
    ...Object.fromEntries(Object.keys(posts[0]?.features || {}).map((k) => [k, (p: ScoredPost) => String(p.features[k])])),
  };
  const out: Group[] = [];
  const platforms = [...new Set(withScore.map((p) => p.platform)), "all"];
  for (const platform of platforms) {
    const pool = platform === "all" ? withScore : withScore.filter((p) => p.platform === platform);
    for (const [dimension, get] of Object.entries(dims)) {
      const buckets = new Map<string, ScoredPost[]>();
      for (const p of pool) {
        const v = get(p);
        if (v === null || v === undefined || v === "unknown") continue;
        buckets.set(v, [...(buckets.get(v) || []), p]);
      }
      if (buckets.size < 2) continue; // nothing to compare against
      for (const [value, ps] of buckets) {
        if (ps.length < minN) continue;
        out.push({
          dimension, value, platform, n: ps.length,
          medianScore: median(ps.map((p) => p.score as number)),
          medianReach: median(ps.map((p) => p.reachIdx as number)),
          medianEng: median(ps.map((p) => p.engIdx as number)),
          medianConv: median(ps.map((p) => p.convIdx as number)),
          winRate: ps.filter((p) => (p.score as number) > 1).length / ps.length,
          confidence: ps.length >= 5 ? "pattern" : "early",
        });
      }
    }
  }
  return out.sort((a, b) => (b.medianScore ?? 0) - (a.medianScore ?? 0));
}

/** Same idea posted on 2+ platforms: how each version did against that platform's normal. */
export function crossPlatform(posts: ScoredPost[]) {
  const byIdea = new Map<number, ScoredPost[]>();
  for (const p of posts) if (p.idea_id && p.score !== null) byIdea.set(p.idea_id, [...(byIdea.get(p.idea_id) || []), p]);
  return [...byIdea.entries()]
    .filter(([, ps]) => new Set(ps.map((p) => p.platform)).size >= 2)
    .map(([idea_id, ps]) => ({
      idea_id,
      hook: ps[0].hook,
      versions: ps.map((p) => ({ platform: p.platform, post_id: p.id, score: round(p.score), hook_type: p.tags?.hook_type ?? null, format: p.format })),
    }));
}

export function platformSummary(posts: ScoredPost[]) {
  return Object.keys(PLATFORMS).map((platform) => {
    const ps = posts.filter((p) => p.platform === platform);
    const m = ps.filter((p) => p.metric?.impressions);
    return {
      platform, posts: ps.length, withNumbers: m.length,
      medianImpressions: median(m.map((p) => p.metric!.impressions as number)),
      medianEngagementRate: median(m.map((p) => p.er as number)),
      totalFollowsFromPosts: m.reduce((s, p) => s + (p.metric?.follows || 0), 0),
    };
  }).filter((s) => s.posts > 0);
}

export const round = (x: number | null | undefined, d = 2) => (x === null || x === undefined || !Number.isFinite(x) ? null : Math.round(x * 10 ** d) / 10 ** d);
export const pct = (x: number | null | undefined) => (x === null || x === undefined ? "–" : `${(x * 100).toFixed(1)}%`);
export const fmtIdx = (x: number | null | undefined) => (x === null || x === undefined ? "–" : `${x.toFixed(2)}×`);
