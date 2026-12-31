// Writes down how every page answers: status, title, H1, canonical, languages, structured data and links in.
// Only reads. Use it before a release and again after it:
//   npm run snapshot -- https://www.byanujpatel.online ../somewhere/before.csv
//   npm run snapshot -- http://127.0.0.1:4400 ../somewhere/preview.csv      (npm run serve, after a build)
import { writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { parse } from "parse5";

const [host, out] = process.argv.slice(2);
if (!host || !out) throw new Error("Usage: npm run snapshot -- <address> <file.csv>");
const site = "https://www.byanujpatel.online";
const get = (url) => fetch(url, { redirect: "manual", headers: { "user-agent": "portfolio-snapshot" }, signal: AbortSignal.timeout(20000) });
const text = async (path) => (await get(host + path)).text();

const maps = [...(await text("/sitemap-index.xml")).matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => new URL(url).pathname);
const listed = (await Promise.all(maps.map(text))).flatMap((xml) => [...xml.matchAll(/<loc>(.*?)<\/loc>(?:<lastmod>(.*?)<\/lastmod>)?/g)].map(([, url, day]) => [new URL(url).pathname, day ?? ""]));

function walk(node, see, inside = []) {
  if (node.tagName) see(node, Object.fromEntries(node.attrs.map(({ name, value }) => [name, value])), inside);
  const next = node.tagName ? [...inside, node.tagName] : inside;
  node.childNodes?.forEach((child) => walk(child, see, next));
}
const words = (node) => (node.nodeName === "#text" ? node.value : (node.childNodes ?? []).map(words).join("")).replace(/[\s\u00a0]+/g, " ").replace(/[\u2060\u200b]/g, "").trim();

// Six at a time: quick, and gentle on the live site.
async function each(items, work) {
  const queue = [...items.entries()], done = [];
  await Promise.all(Array.from({ length: 6 }, async () => {
    for (let next; (next = queue.shift()); ) done[next[0]] = await work(next[1]);
  }));
  return done;
}

const pages = await each(listed, async ([path, lastmod]) => {
  const answer = await get(host + path);
  const html = await answer.text();
  const page = { path, status: answer.status, lastmod, title: "", h1: [], description: "", canonical: "", robots: "", header: answer.headers.get("x-robots-tag") ?? "", lang: "", alternates: {}, types: [], image: "", actions: [], links: new Set(), bytes: html.length };
  walk(parse(html), (el, a, inside) => {
    if (el.tagName === "html") page.lang = a.lang;
    if (el.tagName === "title" && !inside.includes("svg")) page.title = words(el);
    if (el.tagName === "h1") page.h1.push(words(el));
    if (a.name === "description") page.description = a.content;
    if (a.name === "robots") page.robots = a.content;
    if (a.rel === "canonical") page.canonical = a.href;
    if (a.rel === "alternate" && a.hreflang) page.alternates[a.hreflang] = a.href;
    if (a.property === "og:image") page.image = a.content;
    if (a.type === "application/ld+json") page.types = JSON.parse(el.childNodes[0].value)["@graph"].map((g) => g["@type"]);
    if (el.tagName === "a" && a.href) {
      const to = new URL(a.href, site + path);
      if (to.origin === site) page.links.add(to.pathname);
      if (inside.includes("main") && /\bbtn\b/.test(a.class ?? "")) page.actions.push(`${words(el)} > ${a.href}`);
    }
  });
  return page;
});
const art = new Map(await each([...new Set(pages.map((p) => p.image))], async (image) => [image, (await get(host + new URL(image).pathname)).status]));

const cell = (value) => `"${String(value).replaceAll('"', '""')}"`;
const rows = pages.map((p) => [
  p.path, p.status, p.lastmod, p.lang, p.title, p.h1.join(" / "), p.h1.length, p.description, p.canonical, p.canonical === site + p.path ? "self" : "other", p.robots || "none", p.header || "none",
  Object.keys(p.alternates).length, createHash("sha256").update(JSON.stringify(p.alternates)).digest("hex").slice(0, 8), pages.filter((q) => q !== p && q.links.has(p.path)).length, p.actions.slice(0, 3).join(" ; "), p.types.join(" "), p.image, art.get(p.image), p.bytes,
]);
const head = ["path", "status", "lastmod", "lang", "title", "h1", "h1_count", "description", "canonical", "canonical_is", "robots_meta", "x_robots_tag", "languages", "language_group", "pages_linking_in", "main_actions", "structured_data", "share_image", "share_image_status", "html_bytes"];
writeFileSync(out, [head, ...rows].map((row) => row.map(cell).join(",")).join("\n") + "\n");

const extra = {};
for (const path of ["/robots.txt", "/llms.txt", "/llms-full.txt", "/sitemap-index.xml", "/404-check-please/"]) extra[path] = (await get(host + path)).status;
console.log(`${pages.length} pages, ${pages.filter((p) => p.status === 200).length} answered 200, ${pages.filter((p) => p.h1.length === 1).length} with one H1, ${pages.filter((p) => p.canonical === site + p.path).length} self-canonical, ${[...art.values()].filter((s) => s === 200).length} of ${art.size} share images found`);
console.log("Pages nobody links to:", pages.filter((p) => !pages.some((q) => q !== p && q.links.has(p.path))).map((p) => p.path).join(" ") || "none");
console.log("Other files:", JSON.stringify(extra));
