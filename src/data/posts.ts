// The newest things Anuj has published: guides on this site, posts from ./notes.ts,
// and Beyond the Demo on Substack, which is read when the site is built.
import { guides } from "./site";
import { notes } from "./notes";

export type Post = { title: string; link: string; where: string; date: string }; // date: YYYY-MM-DD

const day = (date: string) => new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const sites: Record<string, string> = { "www.linkedin.com": "LinkedIn", "x.com": "X", "byanujpatel.medium.com": "Medium" };

async function substack(): Promise<Post[]> {
  try {
    const res = await fetch("https://byanujpatel.substack.com/feed", { signal: AbortSignal.timeout(6000) });
    if (!res.ok) return [];
    const xml = await res.text();
    return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].flatMap(([, item]) => {
      const title = item.match(/<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>/)?.[1]?.trim();
      const link = item.match(/<link>([\s\S]*?)<\/link>/)?.[1]?.trim();
      const sent = item.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1];
      if (!title || !link || !sent) return [];
      const date = new Date(sent).toISOString().slice(0, 10);
      return [{ title, link, where: "Substack, " + day(date), date }];
    });
  } catch {
    return [];
  }
}

// The newest guide, then the newest posts.
export async function latestPosts(count = 3): Promise<Post[]> {
  const newest = (list: Post[]) => list.sort((a, b) => b.date.localeCompare(a.date));
  const [guide] = newest(guides.map((g) => ({ title: g.heading, link: `/guides/${g.slug}/`, where: `Guide, ${g.minutes} min`, date: g.updated })));
  const posted = notes.flatMap((n) => {
    const [, link, date] = n.links.find((l) => l[2]) ?? [];
    return link && date ? [{ title: n.title, link, where: `${sites[new URL(link).host]}, ${day(date)}`, date }] : [];
  });
  return [guide, ...newest([...posted, ...(await substack())]).slice(0, count - 1)];
}
