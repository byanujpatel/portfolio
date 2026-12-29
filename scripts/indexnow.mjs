// Tell IndexNow search engines (Bing, Yandex, Seznam, Naver and others) that pages changed.
// Bing's index also feeds ChatGPT search and Copilot, so this is the fastest way into them.
//
// Run it after a deploy:   npm run indexnow
// Only some URLs:          npm run indexnow -- https://www.byanujpatel.online/guides/
// See what would be sent:  npm run indexnow -- --dry-run
//
// The key is public by design. It's served at /<key>.txt so the engines can check the site is ours.

const SITE = "https://www.byanujpatel.online";
const KEY = "4afcaa54c14e984696a04af9d3fa2d94";
const KEY_URL = `${SITE}/${KEY}.txt`;

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const given = args.filter((a) => a.startsWith("http"));

async function get(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} returned ${res.status}`);
  return res.text();
}
const locs = (xml) => [...xml.matchAll(/<loc>\s*(.*?)\s*<\/loc>/g)].map((m) => m[1]);

async function sitemapUrls() {
  const urls = [];
  for (const sitemap of locs(await get(`${SITE}/sitemap-index.xml`))) urls.push(...locs(await get(sitemap)));
  return urls;
}

// Without a live key file every engine rejects the batch, so check it first.
const liveKey = await get(KEY_URL).catch(() => "");
if (liveKey.trim() !== KEY) {
  console.error(`${KEY_URL} isn't live yet. Deploy first, then run this again.`);
  process.exit(1);
}

const urlList = given.length ? given : await sitemapUrls();
const offSite = urlList.filter((u) => !u.startsWith(`${SITE}/`));
if (offSite.length) {
  console.error(`Only ${SITE} URLs can be sent:\n${offSite.join("\n")}`);
  process.exit(1);
}

console.log(`${urlList.length} URLs:\n${urlList.join("\n")}`);
if (dryRun) process.exit(0);

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: KEY_URL, urlList }),
});

// 200: accepted. 202: accepted, key check pending. 403: key not valid. 422: URLs don't match the host. 429: too many requests.
console.log(`IndexNow answered ${res.status} ${res.statusText}`);
process.exit(res.ok ? 0 : 1);
