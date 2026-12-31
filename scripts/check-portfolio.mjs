// Run after npm run build. This reads output files only, without contacting providers.
import assert from "node:assert/strict";
import { existsSync, openSync, readFileSync, readSync, closeSync } from "node:fs";
import { parse } from "parse5";
import { alone, families, order, page, sections, topic } from "./routes.mjs";
const base = "https://www.byanujpatel.online",
  root = "dist/client",
  call = "https://cal.com/anuj-patel-xhrcwq/intro-call",
  email = "mailto:byanujpatel@gmail.com";
const read = (path) => readFileSync(root + path, "utf8");
const tidy = (text) => text.replace(/[\s\u00a0\u202f\u2060]+/g, " ").trim();

// ---------- What should be there, from the list written by hand
for (const [name, paths] of families) assert.equal(paths.length, order.length, `[${name}] in scripts/routes.txt needs ten addresses`);
const expected = [...sections.keys()];

// ---------- The sitemap, read as XML
function xml(text) {
  const open = [];
  assert(!/&(?!(amp|lt|gt|quot|apos|#\d+);)/.test(text), "the sitemap has a stray &");
  for (const [, close, name, rest, self] of text.matchAll(/<(\/?)([\w:]+)((?:\s+[\w:]+="[^"<]*")*)\s*(\/?)>|<(?!\?xml)/g)) {
    assert(name, "the sitemap has a broken tag");
    if (close) assert.equal(open.pop(), name, "the sitemap closes the wrong tag");
    else if (!self) open.push(name);
    void rest;
  }
  assert.deepEqual(open, [], "the sitemap leaves a tag open");
}
const sitemap = read("/sitemap-0.xml");
for (const file of [sitemap, read("/sitemap-index.xml")]) xml(file);
assert(read("/sitemap-index.xml").includes(`<loc>${base}/sitemap-0.xml</loc>`));
assert(sitemap.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'));
const dates = new Map(),
  mapped = new Map();
for (const [, url] of sitemap.matchAll(/<url>(.*?)<\/url>/gs)) {
  const href = url.match(/<loc>(.*?)<\/loc>/)[1];
  assert(!dates.has(href), href + " is in the sitemap twice");
  dates.set(href, url.match(/<lastmod>(\d{4}-\d\d-\d\d)<\/lastmod>/)?.[1]);
  assert(dates.get(href), href + " needs a date in the sitemap");
  mapped.set(href, Object.fromEntries([...url.matchAll(/hreflang="(.*?)" href="(.*?)"/g)].map(([, lang, to]) => [lang, to])));
}
const pages = [...dates.keys()];
assert.deepEqual(pages.map((p) => new URL(p).pathname).sort(), [...expected].sort(), "the sitemap and scripts/routes.txt list different pages");
assert(/^User-agent: \*/m.test(read("/robots.txt")) && read("/robots.txt").includes(`Sitemap: ${base}/sitemap-index.xml`) && !/Disallow: \/(go)?\/?$/m.test(read("/robots.txt")), "robots.txt");

// ---------- Every page
// Google measures a title and a description in width. A Japanese or Korean character takes the room of two.
const wide = (text) => [...text].reduce((sum, c) => sum + (/[\u1100-\u11ff\u3000-\u30ff\u3130-\u318f\u3400-\u9fff\uac00-\ud7af\uff00-\uffef]/.test(c) ? 2 : 1), 0);
// Blanks that weren't filled in, and the impressions number that has no export behind it
const slip = /\{(name|reach|text)\}|\bundefined\b|\bNaN\b|\[object |350\s?K/;
const summary = read("/llms.txt");
const titles = new Set(),
  descriptions = new Set(),
  images = new Set(),
  headings = new Map(),
  ids = new Map(),
  links = new Map(),
  outgoing = new Map(),
  versions = new Map();
function walk(node, cb) {
  if (node.tagName) cb(node, Object.fromEntries(node.attrs.map(({ name, value }) => [name, value])));
  node.childNodes?.forEach((n) => walk(n, cb));
}
const textOf = (node) => (node.nodeName === "#text" ? node.value : ["script", "style"].includes(node.tagName) ? "" : (node.childNodes ?? []).map(textOf).join(""));
const size = (file) => {
  const head = Buffer.alloc(24), f = openSync(file, "r");
  readSync(f, head, 0, 24, 0);
  closeSync(f);
  return [head.readUInt32BE(16), head.readUInt32BE(20)];
};
for (const href of pages) {
  const path = new URL(href).pathname;
  const names = new Set();
  ids.set(path, names);
  outgoing.set(path, new Set());
  const alternates = {};
  let lang, canonical, og, robots, graph, title, description, h1;
  const tree = parse(read(path + "index.html"));
  walk(tree, (el, a) => {
    if (a.id) {
      assert(!names.has(a.id), path + " repeats #" + a.id);
      names.add(a.id);
    }
    if (el.tagName === "a" && a.href) outgoing.get(path).add(a.href);
    if (el.tagName === "h1") (assert(!h1, path + " has two H1s"), (h1 = tidy(textOf(el))));
    if (el.tagName === "title") title = el.childNodes[0].value;
    if (a.name === "description") description = a.content;
    if (a.name === "robots") robots = a.content;
    if (el.tagName === "html") lang = a.lang;
    if (el.tagName === "img") assert(a.alt !== undefined, `${path} has a picture without a description: ${a.src}`);
    if (a.rel === "canonical") canonical = a.href;
    if (a.rel === "alternate" && a.hreflang) alternates[a.hreflang] = a.href;
    if (a.property === "og:image") og = a.content;
    if (a.type === "application/ld+json") graph = JSON.parse(el.childNodes[0].value)["@graph"];
    if (a.href || a.src) {
      const dest = new URL(a.href || a.src, href);
      if (dest.origin === base) links.set(dest.pathname + dest.hash, path);
    }
  });
  assert(h1, path + " has no H1");
  headings.set(path, h1);
  assert.equal(canonical, href, href);
  assert.deepEqual(mapped.get(href), alternates, `the sitemap and ${path} don’t agree on the other languages`);
  assert(/^index, follow/.test(robots), path + " is hidden from search");
  assert(title && description && og && og.startsWith(base + "/social/"), href);
  assert(existsSync(root + new URL(og).pathname), og);
  assert.deepEqual(size(root + new URL(og).pathname), [1200, 630], og);
  for (const id of sections.get(path)) assert(names.has(id), `${path}#${id} is gone, and links point to it`);
  // Google cuts titles near 60 characters and descriptions near 160
  assert(wide(title) <= 62 && wide(description) <= 162, `${path} title ${wide(title)}, description ${wide(description)}`);
  assert(![title, description].some((t) => /[|\u2060{}]/.test(t.replace(" | Anuj Patel", "").replace("Anuj Patel | ", ""))), `${path} has a layout mark in its title or description`);
  const folder = path.match(/^\/([a-z]{2})\//)?.[1] ?? "en";
  assert.equal(lang.slice(0, 2), folder, `${path} says it is in "${lang}"`);
  if (Object.keys(alternates).length) versions.set(href, { lang: folder, alternates });
  else assert(alone.includes(path), `${path} doesn’t link to its other languages`);
  // The same person, in the same words, on every page and in llms.txt
  const person = graph.find((g) => g["@id"] === base + "/#person");
  assert(person, href);
  assert(existsSync(root + new URL(person.image).pathname), person.image);
  assert(summary.includes(person.description.replace(/\.$/, "")), "llms.txt describes Anuj in other words than site.about");
  assert(path === "/" || summary.includes(href), `llms.txt leaves out ${path}`);
  const text = tidy(textOf(tree));
  const seen = text.replace(/\s/g, "");
  assert(!slip.test(text), `${path} shows “${text.match(slip)?.[0]}”`);
  for (const g of graph) {
    if (g["@type"] === "VideoObject") assert(/T.*(Z|[+-]\d\d:\d\d)$/.test(g.uploadDate), `${path} video date needs a time zone`);
    if (g["@type"] === "TechArticle") assert(g.dateModified.startsWith(dates.get(href) + "T"), `${path} changed, so set its \`updated\` date in site.ts`);
    // What the hidden data says has to be on the page too
    if (g["@type"] === "FAQPage")
      for (const q of g.mainEntity) for (const said of [q.name, q.acceptedAnswer.text]) assert(seen.includes(said.replace(/[\s\u2060]/g, "")), `${path} tells search engines something the page doesn’t show: “${said.slice(0, 80)}”`);
    if (g["@type"] === "BreadcrumbList") for (const c of g.itemListElement) if (c.item) links.set(new URL(c.item).pathname, path + " (breadcrumb)");
    if (g["@type"] === "Service") {
      assert.equal(g.url, href, path);
      for (const o of g.hasOfferCatalog?.itemListElement ?? []) if (o.itemOffered.url) links.set(o.itemOffered.url.replace(base, ""), path + " (offers)");
    }
  }
  titles.add(title);
  descriptions.add(description);
  images.add(og);
}
for (const set of [titles, descriptions, images]) assert.equal(set.size, pages.length);

// ---------- Languages
// Every version of a page lists the same ten addresses, its own included, and English is the default.
assert.equal(versions.size, families.size * order.length);
for (const [name, paths] of families) {
  const wanted = Object.fromEntries([...order.map((lang, i) => [lang, base + paths[i]]), ["x-default", base + paths[0]]]);
  for (const path of paths) assert.deepEqual(versions.get(base + path)?.alternates, wanted, `[${name}] ${path} lists other languages than scripts/routes.txt`);
}
// Never redirect the English default based on a guessed language.
const { redirects } = JSON.parse(readFileSync("vercel.json", "utf8"));
assert(!redirects.some((r) => r.source === "/"), "Visitors choose a language at /");

// ---------- The links people need
function needs(path, href) {
  assert(outgoing.get(path)?.has(href), path + " should link to " + href);
}
const roles = ["founding-ai-engineer", "forward-deployed-engineer", "developer-advocate"];
for (const lang of order) {
  const [home, hire, automation, apps, voice] = ["home", "hire", "automation", "apps", "voice"].map((name) => page(name, lang));
  const rag = topic(lang, "rag", "", "automation", "rag"),
    multi = topic(lang, "rag", "multi-source", "automation", "multi-source"),
    memory = topic(lang, "memory", "", "automation", "memory"),
    graph = topic(lang, "graph", "", "automation", "graph"),
    own = topic(lang, "private", "", "automation", "private-ai");
  for (const href of [voice, automation, rag, apps, hire]) needs(home, href);
  for (const href of [voice, automation, rag, multi, memory, graph, own, automation + "#fine-tuning", apps + "#agents", apps + "#websites"]) needs(hire, href);
  for (const slug of roles) needs(hire, "/roles/" + slug + "/");
  for (const path of [hire, automation, apps, voice, home]) {
    const html = read(path + "index.html");
    assert(!/95[\s\u00a0]*%/.test(html.replace(/<style[^>]*>[\s\S]*?<\/style>/g, "")), path + " contains an unsupported accuracy claim");
    if (![voice, apps].includes(path)) assert(html.includes("Tech Bharat AI"), path + " needs employment attribution");
  }
  for (const own of [...families.values()].map((paths) => paths[order.indexOf(lang)])) if (own !== hire) needs(own, hire);
  needs(automation, "/projects/smriti/");
  needs(automation, "/projects/awaaz/#android");
  // The pages about one service: the work behind them, the example to run again and the guide
  if (page("rag", lang)) for (const href of ["/projects/smriti/", "/projects/alphaaudit/", "/guides/rag-evidence-and-retries/", "/examples/rag/results.txt", graph, memory, own, automation, apps]) needs(page("rag", lang), href);
  if (page("memory", lang)) {
    for (const href of ["/projects/smriti/", "/projects/vani/", "/examples/memory/results.txt", rag, voice, own, automation]) needs(page("memory", lang), href);
    needs(voice, page("memory", lang) + "#voice");
  }
  if (page("graph", lang)) {
    for (const href of ["/projects/alphaaudit/", ...["results.txt", "rows.json", "graph.mjs", "graph.cypher", "graph.sql"].map((name) => "/examples/graph/" + name), rag, own, automation, apps]) needs(page("graph", lang), href);
    needs(apps, page("graph", lang) + "#neo4j");
  }
  if (page("private", lang)) {
    for (const href of ["/projects/awaaz/", "/examples/awaaz/results.txt", ...["results.txt", "situations.json", "office.mjs"].map((name) => "/examples/private/" + name), rag, graph, automation]) needs(page("private", lang), href);
    needs(automation, page("private", lang));
  }
  for (const name of ["results.txt", "invoices.json", "workflow.mjs"]) needs(automation, "/examples/invoices/" + name);
  needs(voice, "/projects/vani/");
  needs(voice, "https://github.com/byanujpatel/Sarvam-AI/tree/main/VANI-Project");
  needs(apps, "/projects/alphaaudit/");
}
for (const path of outgoing.keys()) if (/^\/projects\/[^/]+\/$/.test(path)) needs(path, "/freelance-ai-engineer/");
const en = (...where) => topic("en", ...where);
for (const [slug, ...hrefs] of [
  ["vani", "/voice-ai-agents/", "/guides/voice-ai-agents-indian-languages/"],
  ["smriti", en("memory", "", "automation", "memory"), en("rag", "", "automation", "rag"), "https://byanujpatel.substack.com/p/how-the-pieces-app-became-my-second"],
  ["awaaz", en("private", "", "automation", "private-ai"), "/private-ai-deployment/#setup", "/examples/awaaz/results.txt"],
  ["alphaaudit", "/ai-mvp-development/#agents", "/rag-development/#multi-agent"],
  ["the-daily-you", "/ai-mvp-development/#websites"],
  ["avsar", "/ai-mvp-development/#websites"],
  ["jan-aushadhi-sugam", "/ai-mvp-development/"],
  ["ingredient-analyser", "/ai-mvp-development/"],
  ["healthlabel", "/ai-automation/"],
  ["content-repurposing-engine", "/ai-automation/"],
  ["trendchain-ai", "/ai-automation/"],
]) for (const href of hrefs) needs(`/projects/${slug}/`, href);
// Contact works from everywhere: the call, and an address that needs no provider
for (const path of expected) for (const href of ["/go/call/", email]) needs(path, href);
assert(read("/go/call/index.html").includes(call), "/go/call/ leads somewhere else");
// Beside an article on another site there is always a way to hire him, and a service shows two articles at most
for (const path of expected) {
  const main = read(path + "index.html").match(/<main[\s\S]*<\/main>/)[0];
  const away = new Set([...main.matchAll(/href="(https:\/\/byanujpatel\.(?:medium|substack)\.com\/[^"#?]+)"/g)].map((m) => m[1]));
  if (!away.size) continue;
  assert(/href="[^"]*(?:\/go\/call\/|\/freelance-ai-engineer\/)"/.test(main), path + " links to an article and has no way back to hiring");
  if (!/^\/(?:guides\/|my-story\/)?$/.test(path)) assert(away.size <= 2, `${path} links to ${away.size} articles`);
}
// Nobody can only be reached by switching language. Somebody in the same language has to link here.
const folder = (path) => path.match(/^\/([a-z]{2})\//)?.[1] ?? "en";
const plain = (href) => href.split(/[?#]/)[0];
for (const path of expected) assert([...outgoing].some(([from, hrefs]) => from !== path && folder(from) === folder(path) && [...hrefs].some((h) => plain(h) === path)), `no page in the same language links to ${path}`);

const errors = [];
for (const [dest, from] of links) {
  const [path, id] = dest.split("#");
  const file = root + decodeURI(path) + (path.endsWith("/") ? "index.html" : "");
  if (!existsSync(file)) errors.push({ from, dest });
  else if (id && !ids.get(path)?.has(id) && !["coffee", "ask"].includes(id)) errors.push({ from, dest });
  if (path.startsWith("/go/") && existsSync(file)) assert(/<meta name="robots" content="noindex/.test(readFileSync(file, "utf8")), path + " should stay out of search");
}
for (const f of ["/llms.txt", "/llms-full.txt"]) {
  assert(!slip.test(read(f)), f);
  // Every address of ours in the text files has to exist too
  for (const [, dest] of read(f).matchAll(/https:\/\/www\.byanujpatel\.online(\/[^\s)“”"]*)/g)) {
    const [path, id] = dest.replace(/[.,;:]+$/, "").split("#");
    if (!existsSync(root + path + (path.endsWith("/") ? "index.html" : "")) || (id && ids.has(path) && !ids.get(path).has(id))) errors.push({ from: f, dest });
  }
}
assert.deepEqual(errors, []);
console.log(
  pages.length +
    " pages with unique metadata, one H1, canonical, JSON-LD and share art. " +
    versions.size +
    " of them link to each other in ten languages. " +
    links.size +
    " local targets checked.",
);
