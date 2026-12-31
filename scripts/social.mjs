// Draws the 1200 × 630 link previews and the browser icons: npm run art:share
// To redraw a few, name them or a part of their name: npm run art:share -- vani de-
// Uses an installed Chrome, Brave, Edge or Chromium, so the text is set in the site's own font.
import sharp from "sharp";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rm, writeFile, copyFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { families } from "../src/data/families.ts";
import { familyWords, liveFamilies } from "../src/i18n/families.ts";
import { about, bare, langs, localLangs, locals, shareName, whole as codes, words } from "../src/i18n/index.ts";

const browser = [
  process.env.BROWSER_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((path) => path && existsSync(path));
if (!browser) throw new Error("Install Chrome, or set BROWSER_PATH to a Chromium browser.");

const pub = "file://" + resolve("public");
const part = (n) => ({ part: n });
const code = (file) => ({ code: file });
// title, line under it, picture. A picture is a screenshot in public/shots, one of Vani's six parts,
// an excerpt from the project's code, or an answer from an example with its sources.
const cards = {
  home: ["I build voice agents and<br>automate workflows.", "", { row: true }],
  projects: ["Projects by stack", "Find the tool you use. The code is on GitHub.", { row: true }],
  guides: ["Writing", "Voice agents, RAG, AI memory and build stories.", part(2)],
  "my-story": ["My story", "How I got from agriculture to AI.", { photo: "/images/desk-in-the-mountains.webp" }],
  vani: ["Vani", "A Hindi-English voice tutor built with LiveKit and Sarvam AI.", "vani"],
  awaaz: ["Awaaz", "Report a problem by voice, without giving your name.", { photo: "/shots/awaaz-talk.webp", at: "56% 0" }],
  alphaaudit: ["AlphaAudit", "Checks claims in SEC filings against live web data.", code("alphaaudit.py")],
  "content-repurposing-engine": ["Content Repurposing Engine", "One article in. Posts for each platform out.", "content-repurposing-engine"],
  smriti: ["Smriti", "Ask about past doctor visits, get answers with dates.", "smriti"],
  avsar: ["Avsar", "Finds local jobs, and flags fake ones.", "avsar"],
  healthlabel: ["HealthLabel", "Scan a food label, get a health rating.", "healthlabel"],
  "ingredient-analyser": ["Ingredient Analyser", "Photograph a label, see what’s inside.", code("ingredient-analyser.py")],
  "jan-aushadhi-sugam": ["Jan Aushadhi Sugam", "Scan a prescription, find cheaper generics.", "jan-aushadhi-sugam"],
  "trendchain-ai": ["TrendChain AI", "Turns live crypto trends into content ideas.", "trendchain-ai"],
  "the-daily-you": ["The Daily You", "A newspaper about your year, dated 2027.", "the-daily-you"],
  "voice-agent-turn-detection": ["Why voice agents interrupt you", "Turn detection, explained.", part(2)],
  "voice-ai-agents-indian-languages": ["Building a Hindi voice agent", "With LiveKit and Sarvam AI.", part(3)],
  "voice-ai-agents": ["Voice AI agents", "Talk to a first version in 2–3 days.", part(5)],
  "ai-automation": ["AI automation", "Work that reads, writes or talks.", part(4)],
  "ai-mvp-development": ["AI agents, SaaS and MVPs", "From an idea to an app people use.", part(1)],
  "freelance-ai-engineer": ["Freelance AI engineer for hire", "Voice agents, automation, RAG and AI agents.", { photo: "/shots/awaaz-talk.webp", at: "56% 0" }],
  "founding-ai-engineer": ["Founding AI Engineer", "Open to remote roles worldwide.", part(4)],
  "forward-deployed-engineer": ["Forward-Deployed Engineer", "Open to remote roles worldwide.", part(1)],
  "developer-advocate": ["Developer Advocate", "Open to remote roles worldwide.", part(5)],
};
{
  const { cases, sources } = familyWords("rag", "en").example;
  cards["rag-evidence-and-retries"] = ["When RAG sources disagree", "Choosing evidence and retrying.", { answer: cases.conflict, from: families.rag.cases.conflict.from, sources }];
}
// The five pages in every other language, with the words from src/i18n. "|" marks where a Japanese line may break,
// and a word with a hyphen stays whole.
const whole = (t) => t.replaceAll("|", "<wbr>").replace(/\S+-\S+/g, '<span class="nb">$&</span>');
for (const lang of localLangs) {
  const { ui, home, hire, voice, automation, apps } = locals[lang];
  const quick = home.reasons.quick[1]; // "A working prototype in 2–3 days."
  const add = (key, ...card) => (cards[shareName(lang, key)] = [...card, about[lang].html]);
  add("home", whole(home.h1), "", { row: true });
  add("hire", whole(hire.h1), ui.open, { photo: "/shots/awaaz-talk.webp", at: "56% 0" });
  add("voice", whole(voice.h1), quick, part(5));
  add("automation", whole(automation.h1), quick, part(4));
  add("apps", whole(apps.h1), quick, part(1));
}
// The pages about one service each: the question at the top of the page, its answer and where it comes from
for (const lang of langs)
  for (const key of liveFamilies) {
    const { h1, example } = familyWords(key, lang), [[name, { from, paths }]] = Object.entries(families[key].cases);
    cards[shareName(lang, key)] = [whole(h1), words[lang].ui.open, { answer: example.cases[name], from, paths, sources: example.sources }, about[lang].html];
  }

const names = process.argv.slice(2);
const chosen = Object.entries(cards).filter(([key]) => !names.length || names.some((n) => key.includes(n)));

const text = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
const picture = async (p) => {
  if (p.row) return `<div class="row">${[0, 1, 2, 3, 4, 5].map((n) => `<img src="${pub}/art/part${n}.webp">`).join("")}</div>`;
  if (typeof p.part === "number") return `<img class="part" src="${pub}/art/part${p.part}.webp">`;
  if (p.code) return `<div class="shot"><pre>${text(await readFile("src/excerpts/" + p.code, "utf8"))}</pre></div>`;
  if (p.answer) return `<div class="shot said"><b>${codes(text(p.answer.ask))}</b><i>${codes(text(p.answer.answer))}</i>${p.from.map((id) => `<span><em>${id}</em> ${codes(text(p.paths?.[id]?.join(" → ") ?? p.sources[id]))}</span>`).join("")}</div>`;
  const { photo, at = "0 0" } = typeof p === "string" ? { photo: `/shots/${p}.webp` } : p;
  return `<div class="shot"><img src="${pub}${photo}" style="object-position:${at}"></div>`;
};
// The card's font has no sign for "don't break here", so a code like C-41 and a word like e-mail are held together with a span
const still = (t) => bare(t.replace(/[\p{Script=Latin}\d.–〜~\u2060-]*\u2060[\p{Script=Latin}\d.–〜~-]*/gu, '<span class="nb">$&</span>'));
const size = (t) => (t.length > 22 ? 76 : t.length > 12 ? 84 : Math.max(...t.split(" ").map((w) => w.length)) > 9 ? 92 : 104);
const html = async ([title, line, pic, lang = "en"]) => `<meta charset="utf-8"><style>
@font-face{font-family:"Geist Mono";src:url("${pub}/type/geist-mono.woff2");font-weight:100 900}
@font-face{font-family:Geist;src:url("${pub}/type/geist.woff2");font-weight:100 900}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;overflow:hidden;position:relative;background:#edf1f5;color:#151d31;font:400 34px/1.32 Geist}
:lang(ja) body{font-family:Geist,"Hiragino Sans","Noto Sans JP",sans-serif}
:lang(ko) body{font-family:Geist,"Apple SD Gothic Neo","Noto Sans KR",sans-serif}
:is(:lang(ja),:lang(ko)) h1{letter-spacing:-.02em;line-height:1.16}
:is(:lang(ja),:lang(ko)) :is(h1,p){word-break:keep-all}
:is(:lang(ja),:lang(ko)) p{overflow-wrap:anywhere}
.nb{white-space:nowrap}
html:not(:lang(en)) :is(h1,p){text-wrap:balance}
html:not(:lang(en)) .wide{top:132px;height:210px;display:flex;align-items:center}
header{position:absolute;left:64px;top:52px;display:flex;align-items:center;gap:20px;font-size:34px;font-weight:600;letter-spacing:-.02em}
svg{width:98px;fill:none;stroke:#d8370e;stroke-width:3;stroke-linejoin:round;stroke-linecap:round}
h1{font-weight:600;letter-spacing:-.05em;line-height:1}
p{color:#535d76;letter-spacing:-.01em}
.side{position:absolute;left:64px;top:0;height:630px;width:556px;padding-top:60px;display:flex;flex-direction:column;justify-content:center;gap:24px}
.side h1{font-size:${size(title)}px}
.part{position:absolute;right:34px;top:112px;width:500px;filter:drop-shadow(0 34px 26px #1b254033)}
.shot{position:absolute;left:660px;top:128px;width:640px;height:560px;border-radius:20px;overflow:hidden;background:#fff;box-shadow:0 0 0 1px #151d311f,0 24px 60px #1b254030}
.shot img{height:100%;width:100%;object-fit:cover}
pre{padding:34px 36px;font:500 21px/1.62 "Geist Mono";letter-spacing:-.02em;color:#151d31}
.said{padding:44px 40px;font-size:26px;line-height:1.4;display:flex;flex-direction:column;gap:.85em}
.said>*{max-width:460px}
.said b{font-weight:600;font-size:1.3em;line-height:1.24;letter-spacing:-.025em}
.said i{font-style:normal;padding-bottom:.85em;border-bottom:1px solid #151d311f}
.said>span{font-size:.81em;color:#535d76}
:lang(ko) .said{word-break:keep-all}
:lang(ja) .said{word-break:auto-phrase}
.said em{font:500 .9em "Geist Mono";color:#c4320c;margin-right:8px;white-space:nowrap}
.wide{position:absolute;left:64px;right:0;top:142px}
.wide h1{font-size:${title.includes("<br>") || lang !== "en" ? 80 : 118}px;margin-left:-5px;margin-right:64px}
:lang(en) .wide h1{line-height:1.04;white-space:nowrap}
.wide p{margin-top:18px}
.row{position:absolute;left:44px;top:352px;display:flex}
.row img{width:206px;margin-right:-20px;filter:drop-shadow(0 16px 13px #1b254026)}
</style><header><svg viewBox="0 0 105 40"><path d="M2 32 28 12 39 21 57 3 73 24 78 19 80 29 83 9 86 36 90 2 93 31 98 15 101 22 104 20"/></svg>Anuj Patel</header>
<div class="${pic.row ? "wide" : "side"}"><h1>${title}</h1>${line ? `<p>${line}</p>` : ""}</div>${await picture(pic)}`;

// One browser draws every card, driven over its own debugging connection.
const work = await mkdtemp(join(tmpdir(), "share-"));
const app = spawn(browser, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${join(work, "profile")}`, "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", "--allow-file-access-from-files", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
const address = await new Promise((ok, no) => {
  let text = "";
  const late = setTimeout(() => no(new Error("The browser did not start.")), 20000);
  app.stderr.on("data", (d) => {
    const found = (text += d).match(/ws:\/\/\S+/);
    if (found) (clearTimeout(late), ok(found[0]));
  });
});
const socket = new WebSocket(address);
await new Promise((ok) => (socket.onopen = ok));
let count = 0;
const waiting = new Map();
socket.onmessage = ({ data }) => {
  const m = JSON.parse(data);
  if (!m.id) return;
  const { ok, no } = waiting.get(m.id);
  waiting.delete(m.id);
  m.error ? no(new Error(m.error.message)) : ok(m.result);
};
const send = (method, params = {}, sessionId) => new Promise((ok, no) => {
  waiting.set(++count, { ok, no });
  socket.send(JSON.stringify({ id: count, method, params, sessionId }));
});
await mkdir("public/social", { recursive: true });
try {
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
  await send("Emulation.setDeviceMetricsOverride", { width: 1200, height: 630, deviceScaleFactor: 1, mobile: false }, sessionId);
  const evaluate = async (expression) => {
    const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }, sessionId);
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  for (const [key, card] of chosen) {
    const file = join(work, key + ".html");
    await writeFile(file, `<!doctype html><html lang="${card[3] ?? "en"}"><title>${key}</title>` + still(await html(card)));
    await send("Page.navigate", { url: "file://" + file }, sessionId);
    for (let tries = 0; !(await evaluate(`document.title === ${JSON.stringify(key)} && document.readyState === "complete"`).catch(() => false)); tries++) {
      if (tries > 300) throw new Error(key + " did not load.");
      await new Promise((ok) => setTimeout(ok, 30));
    }
    const fonts = await evaluate(`Promise.all([document.fonts.load("600 40px Geist"), document.fonts.load("500 21px 'Geist Mono'"), ...[...document.images].map((i) => i.decode())]).then(() => document.fonts.check("600 40px Geist"))`);
    if (!fonts) throw new Error(key + ": the font did not load.");
    // A long title gets smaller until it fits: beside the picture, or in two lines above the row of parts. So does an answer.
    await evaluate(`(() => {
      const h1 = document.querySelector("h1"), box = h1.parentElement, said = document.querySelector(".said");
      for (let px = 26; said && px > 18 && said.lastElementChild.getBoundingClientRect().bottom > 600; px -= 0.5) said.style.fontSize = px + "px";
      const most = box.className === "wide" ? 196 : said ? 450 : 500;
      for (let px = parseFloat(getComputedStyle(h1).fontSize); px > 40 && (h1.scrollWidth > h1.clientWidth + 1 || [...box.children].reduce((all, el) => all + el.offsetHeight, 0) > most); px -= 2) h1.style.fontSize = px - 2 + "px";
    })()`);
    const { data } = await send("Page.captureScreenshot", { format: "png" }, sessionId);
    await sharp(Buffer.from(data, "base64")).png({ palette: true, quality: 92 }).toFile(`public/social/${key}.png`);
  }
} finally {
  socket.close();
  const closed = new Promise((ok) => app.once("exit", ok));
  app.kill();
  await closed;
  await rm(work, { recursive: true, force: true, maxRetries: 5 });
}

// Icons. og-image.png is an older address that some sites still use.
await sharp("public/favicon.svg").resize(180, 180).flatten({ background: "#172039" }).png().toFile("public/apple-touch-icon.png");
await sharp("public/favicon.svg").resize(512, 512).png().toFile("public/icon-512.png");
await copyFile("public/social/home.png", "public/og-image.png");
const icon = await sharp("public/favicon.svg").resize(64, 64).png().toBuffer();
const header = Buffer.alloc(22);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(1, 4);
header[6] = header[7] = 64;
header.writeUInt16LE(1, 10);
header.writeUInt16LE(32, 12);
header.writeUInt32LE(icon.length, 14);
header.writeUInt32LE(22, 18);
await writeFile("public/favicon.ico", Buffer.concat([header, icon]));
console.log(chosen.length + " link previews and the icons are drawn.");
