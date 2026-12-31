// The newest things Anuj has published: guides on this site, posts from ./notes.ts, articles from ./articles.ts,
// and Beyond the Demo on Substack, which is read when the site is built. When the feed is down, the rest still shows.
// scripts/check-posts.mjs tries each of these cases.
import { articles } from "./articles.ts";
import { notes } from "./notes.ts";
import { guides } from "./site.ts";

export type Post = { title: string; link: string; where: string; date: string }; // date: YYYY-MM-DD

export const day = (date: string) => new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const sites: Record<string, string> = { "www.linkedin.com": "LinkedIn", "x.com": "X", "byanujpatel.medium.com": "Medium" };
// Set SUBSTACK_FEED to another address to see the site without the feed.
const feed = process.env.SUBSTACK_FEED ?? "https://byanujpatel.substack.com/feed";

// The same post can be linked with or without www, a final slash or a tracking tag.
export const address = (link: string) => {
  const { host, pathname } = new URL(link);
  return host.replace(/^www\./, "") + pathname.replace(/\/+$/, "");
};

async function substack(): Promise<Post[]> {
  try {
    const res = await fetch(feed, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) return [];
    const xml = await res.text();
    return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].flatMap(([, item]) => {
      const title = item.match(/<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>/)?.[1]?.trim();
      const link = item.match(/<link>([\s\S]*?)<\/link>/)?.[1]?.trim();
      const sent = item.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1];
      if (!title || !link || !sent || Number.isNaN(Date.parse(sent)) || !URL.canParse(link)) return [];
      const date = new Date(sent).toISOString().slice(0, 10);
      return [{ title, link, where: "Substack, " + day(date), date }];
    });
  } catch {
    return [];
  }
}

// Newest first. The first list wins when two name the same post, so put the ones checked by hand first.
export function newest(...lists: Post[][]) {
  const seen = new Set<string>();
  return lists
    .flat()
    .filter(({ link }) => !link.startsWith("http") || (!seen.has(address(link)) && seen.add(address(link))))
    .sort((a, b) => b.date.localeCompare(a.date));
}

// The newest guide, then the newest posts.
export async function latestPosts(count = 3): Promise<Post[]> {
  const [guide] = newest(guides.map((g) => ({ title: g.heading, link: `/guides/${g.slug}/`, where: `Guide, ${g.minutes} min`, date: g.updated })));
  const posted = notes.flatMap((n) => {
    const [, link, date] = n.links.find((l) => l[2]) ?? [];
    return link && date ? [{ title: n.title, link, where: `${sites[new URL(link).host]}, ${day(date)}`, date }] : [];
  });
  const written = articles.flatMap(({ title, url, platform, posted: date }) => (date ? [{ title, link: url, where: `${platform}, ${day(date)}`, date }] : []));
  return [guide, ...newest(posted, written, await substack()).slice(0, count - 1)];
}
