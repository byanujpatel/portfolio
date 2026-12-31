// Tries "Latest posts" with the Substack feed working, down and broken: npm run check:posts
// Nothing here goes online. The feed is replaced by the answers below.
import assert from "node:assert/strict";
import { articles, onShelf, readings, shelves } from "../src/data/articles.ts";
import { address, latestPosts, newest } from "../src/data/posts.ts";

const item = (title, link, date) => `<item><title><![CDATA[${title}]]></title><link>${link}</link>${date ? `<pubDate>${date}</pubDate>` : ""}</item>`;
const xml = (...items) => async () => new Response(`<rss><channel><title><![CDATA[Beyond the Demo]]></title>${items.join("")}</channel></rss>`);
const cases = {
  empty: xml(),
  down: async () => { throw new TypeError("fetch failed"); },
  "slow to answer": async () => { throw new DOMException("The operation timed out.", "TimeoutError"); },
  "error 500": async () => new Response("Sorry", { status: 500 }),
  "not a feed": async () => new Response("<!doctype html><title>Sign in</title>"),
};
const run = async (answer) => {
  globalThis.fetch = answer;
  return latestPosts();
};

const usual = await run(cases.empty);
assert.equal(usual.length, 3);
assert(usual[0].link.startsWith("/guides/"), "a guide comes first");
for (const [name, answer] of Object.entries(cases)) assert.deepEqual(await run(answer), usual, `with the feed ${name}, the home page shows the same posts`);

// A new Substack post goes to the top of the posts.
const fresh = "https://byanujpatel.substack.com/p/a-new-post";
let list = await run(xml(item("A new post", fresh, "Thu, 01 Jan 2099 08:00:00 GMT"), item("An older one", "https://byanujpatel.substack.com/p/older", "Mon, 06 Jan 2025 08:00:00 GMT")));
assert.deepEqual([list.length, list[1].link, list[1].date], [3, fresh, "2099-01-01"]);

// The same post with another ending counts once, and the record checked by hand wins.
const known = articles.find((a) => a.platform === "Substack");
for (const link of [known.url + "/", known.url + "?utm_source=feed&r=1", known.url.replace("https://", "https://www."), known.url.replace("byanujpatel.substack.com", "ByAnujPatel.Substack.com") + "#top"]) {
  assert.equal(address(link), address(known.url), link);
  const both = newest([{ title: known.title, link: known.url, where: "", date: known.posted }], [{ title: "The same again", link, where: "", date: "2099-01-01" }]);
  assert.deepEqual(both.map((p) => p.title), [known.title], link);
}
assert.notEqual(address(articles[0].url), address(articles[1].url));

// No date, a broken date or no address: it never becomes the latest post.
list = await run(xml(item("No date", "https://byanujpatel.substack.com/p/undated"), item("Broken date", "https://byanujpatel.substack.com/p/broken", "someday"), item("No address", "nowhere", "Thu, 01 Jan 2099 08:00:00 GMT")));
assert.deepEqual(list, usual, "a post without a date can’t be the latest");
const [first] = articles;
const { posted } = first;
delete first.posted;
first.title = "Undated";
assert(!(await latestPosts(100)).some((p) => p.title === "Undated"), "an article without a date stays out of the latest posts");
assert(onShelf(first.topic).includes(first), "and stays on the Writing page");
first.posted = posted;

// The records themselves.
assert.equal(new Set(articles.map((a) => address(a.url))).size, articles.length, "two records share an address");
assert.equal(new Set(articles.map((a) => a.id)).size, articles.length);
for (const a of articles) {
  assert(/^\d{4}-\d\d-\d\d$/.test(a.checked) && (!a.posted || (/^\d{4}-\d\d-\d\d$/.test(a.posted) && a.posted <= a.checked)), a.id);
  assert.equal(a.url, "https://" + address(a.url), `${a.id} should keep the plain address`);
  assert(shelves.some((s) => s.id === a.topic), a.id);
}
for (const s of shelves) assert(onShelf(s.id).length && s.back.length && s.back.every((b) => b.topic || b.path), s.id);
for (const topic of ["rag", "memory", "voice", "graph"]) assert(readings(topic).length <= 2);
console.log(`Latest posts holds up with the feed ${Object.keys(cases).join(", ")}, with a new post, repeats and missing dates. ${articles.length} articles checked.`);
