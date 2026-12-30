// Run after npm run build. This reads output files only, without contacting providers.
import { existsSync, readFileSync } from "node:fs";
import { parse } from "parse5";
import assert from "node:assert/strict";
const base = "https://www.byanujpatel.online",
  root = "dist/client";
const read = (path) => readFileSync(root + path, "utf8");
const dates = new Map([...read("/sitemap-0.xml").matchAll(/<loc>(.*?)<\/loc><lastmod>(\d{4}-\d\d-\d\d)<\/lastmod>/g)].map(([, href, day]) => [href, day]));
const pages = [...dates.keys()];
assert.equal(pages.length, 69, "every page needs a date in the sitemap: 24 in English, and 5 in each of the other 9 languages");
// Google measures a title and a description in width. A Japanese or Korean character takes the room of two.
const wide = (text) => [...text].reduce((sum, c) => sum + (/[\u1100-\u11ff\u3000-\u30ff\u3130-\u318f\u3400-\u9fff\uac00-\ud7af\uff00-\uffef]/.test(c) ? 2 : 1), 0);
const summary = read("/llms.txt");
const titles = new Set(),
  descriptions = new Set(),
  images = new Set(),
  ids = new Map(),
  links = new Map(),
  versions = new Map();
function walk(node, cb) {
  if (node.tagName) cb(node, Object.fromEntries(node.attrs.map(({ name, value }) => [name, value])));
  node.childNodes?.forEach((n) => walk(n, cb));
}
for (const page of pages) {
  assert(page.startsWith(base + "/") && !page.includes("/go/"));
  const path = new URL(page).pathname;
  const names = new Set();
  ids.set(path, names);
  const alternates = {};
  let lang,
    canonical,
    og,
    main = 0,
    graph,
    title,
    description;
  walk(parse(read(path + "index.html")), (el, a) => {
    if (a.id) names.add(a.id);
    if (el.tagName === "h1") main++;
    if (el.tagName === "title") title = el.childNodes[0].value;
    if (a.name === "description") description = a.content;
    if (el.tagName === "html") lang = a.lang;
    if (a.rel === "canonical") canonical = a.href;
    if (a.rel === "alternate" && a.hreflang) alternates[a.hreflang] = a.href;
    if (a.property === "og:image") og = a.content;
    if (a.type === "application/ld+json") graph = JSON.parse(el.childNodes[0].value)["@graph"];
    if (a.href || a.src) {
      const dest = new URL(a.href || a.src, page);
      if (dest.origin === base) links.set(dest.pathname + dest.hash, path);
    }
  });
  assert.equal(main, 1, page);
  assert.equal(canonical, page, page);
  assert(title && description && og && og.startsWith(base + "/social/"), page);
  assert(
    graph.some((g) => g["@id"] === base + "/#person"),
    page,
  );
  assert(existsSync(root + new URL(og).pathname), og);
  // Google cuts titles near 60 characters and descriptions near 160
  assert(wide(title) <= 62 && wide(description) <= 162, `${path} title ${wide(title)}, description ${wide(description)}`);
  assert(![title, description].some((t) => /[|\u2060{}]/.test(t.replace(" | Anuj Patel", "").replace("Anuj Patel | ", ""))), `${path} has a layout mark in its title or description`);
  const folder = path.match(/^\/([a-z]{2})\//)?.[1] ?? "en";
  assert.equal(lang.slice(0, 2), folder, `${path} says it is in "${lang}"`);
  if (Object.keys(alternates).length) versions.set(page, { lang: folder, alternates });
  else assert.equal(folder, "en", `${path} doesn’t link to its other languages`);
  // The same person, in the same words, on every page and in llms.txt
  const person = graph.find((g) => g["@id"] === base + "/#person");
  assert(existsSync(root + new URL(person.image).pathname), person.image);
  assert(summary.includes(person.description.replace(/\.$/, "")), "llms.txt describes Anuj in other words than site.about");
  assert(path === "/" || summary.includes(page), `llms.txt leaves out ${path}`);
  for (const g of graph) {
    if (g["@type"] === "VideoObject") assert(/T.*(Z|[+-]\d\d:\d\d)$/.test(g.uploadDate), `${path} video date needs a time zone`);
    if (g["@type"] === "TechArticle") assert(g.dateModified.startsWith(dates.get(page) + "T"), `${path} changed, so set its \`updated\` date in site.ts`);
  }
  titles.add(title);
  descriptions.add(description);
  images.add(og);
}
for (const set of [titles, descriptions, images]) assert.equal(set.size, pages.length);
// Every version of a page lists the same ten addresses, its own included, and English is the default.
assert.equal(versions.size, 50, "five pages in ten languages");
for (const [page, { lang, alternates }] of versions) {
  assert.equal(Object.keys(alternates).length, 11, `${page} needs ten languages and x-default`);
  assert.equal(alternates[lang], page, `${page} doesn’t list itself`);
  assert.equal(alternates["x-default"], alternates.en, page);
  for (const href of Object.values(alternates)) assert.deepEqual(versions.get(href)?.alternates, alternates, `${page} and ${href} don’t agree on their languages`);
}
// vercel.json sends a visitor from / to their language. Each one needs a home page.
const { redirects } = JSON.parse(readFileSync("vercel.json", "utf8"));
const homes = redirects.filter((r) => r.source === "/").map((r) => base + r.destination);
assert.deepEqual(new Set([base + "/", ...homes]), new Set(Object.values(versions.get(base + "/").alternates)), "vercel.json and the pages list different languages");
const errors = [];
for (const [dest, from] of links) {
  const [path, id] = dest.split("#");
  if (!existsSync(root + path + (path.endsWith("/") ? "index.html" : ""))) errors.push({ from, dest });
  else if (id && !ids.get(path)?.has(id) && !["coffee", "ask"].includes(id)) errors.push({ from, dest });
}
for (const f of ["/llms.txt", "/llms-full.txt"]) assert(!read(f).includes("undefined"), f);
assert.deepEqual(errors, []);
console.log(
  pages.length +
    " pages with unique metadata, one H1, canonical, JSON-LD and share art. " +
    versions.size +
    " of them link to each other in ten languages. " +
    links.size +
    " local targets checked.",
);
