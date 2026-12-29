// Run after npm run build. This reads output files only, without contacting providers.
import { existsSync, readFileSync } from "node:fs";
import { parse } from "parse5";
import assert from "node:assert/strict";
const base = "https://www.byanujpatel.online",
  root = "dist/client";
const read = (path) => readFileSync(root + path, "utf8");
const pages = [...read("/sitemap-0.xml").matchAll(/<loc>(.*?)<\/loc>/g)].map(([, href]) => href);
assert.equal(pages.length, 23);
const titles = new Set(),
  descriptions = new Set(),
  images = new Set(),
  ids = new Map(),
  links = new Map();
function walk(node, cb) {
  if (node.tagName) cb(node, Object.fromEntries(node.attrs.map(({ name, value }) => [name, value])));
  node.childNodes?.forEach((n) => walk(n, cb));
}
for (const page of pages) {
  assert(page.startsWith(base + "/") && !page.includes("/go/"));
  const path = new URL(page).pathname;
  const names = new Set();
  ids.set(path, names);
  let canonical,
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
    if (a.rel === "canonical") canonical = a.href;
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
  titles.add(title);
  descriptions.add(description);
  images.add(og);
}
for (const set of [titles, descriptions, images]) assert.equal(set.size, pages.length);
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
    links.size +
    " local targets checked.",
);
