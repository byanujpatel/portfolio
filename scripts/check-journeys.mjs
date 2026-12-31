// Clicks through the last build the way a client would, on a phone, in every language: npm run check:journeys
// Home → service → proof → back → hire → call, hiring → graphs, memory and private AI, the language switch, a guide,
// the chat and a demo that fails to load. Nothing is booked, and nothing leaves this computer.
import assert from "node:assert/strict";
import { launch, share } from "./browser.mjs";
import { order, page, topic } from "./routes.mjs";
import { serve } from "./serve.mjs";

const { address, close } = await serve();
const browser = await launch();
const problems = [];
let steps = 0;

await share(browser, order, async (tab, lang) => {
  const at = (where, what, ok) => {
    steps++;
    if (!ok) problems.push(`${lang}, ${where}: ${what}`);
  };
  const place = () => tab.evaluate(() => location.pathname + location.search + location.hash);
  // Clicks the first visible link to `href` inside `scope`, and waits for the next page or section.
  const click = async (href, scope = "body") => {
    const loaded = new Promise((ok) => (tab.seen.loaded = ok));
    const from = (await place()).split("#")[0];
    const found = await tab.evaluate(`(() => { const a = [...document.querySelectorAll(${JSON.stringify(scope)} + " a[href]")].find((a) => a.getAttribute("href") === ${JSON.stringify(href)} && a.checkVisibility()); if (!a) return false; a.removeAttribute("target"); setTimeout(() => a.click()); return true; })()`);
    if (!found) return false;
    await (href.split("#")[0] !== from ? Promise.race([loaded, new Promise((ok) => setTimeout(ok, 8000))]) : new Promise((ok) => setTimeout(ok, 60)));
    return true;
  };
  // The section named in the address has to be in view, below the fixed header.
  const inView = () => tab.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((ok) => setTimeout(ok, 120));
    const el = location.hash ? document.getElementById(location.hash.slice(1)) : document.querySelector("h1");
    const top = el?.getBoundingClientRect().top, bar = document.querySelector("header").getBoundingClientRect();
    return Boolean(el) && top >= (getComputedStyle(document.querySelector("header")).position === "sticky" ? bar.bottom - 6 : -6) && top < innerHeight * 0.6;
  });
  await tab.size(390);
  await tab.run("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await tab.run("Network.setBlockedURLs", { urls: ["*youtube.com*", "*youtube-nocookie.com*", "*loom.com*", "*twitter.com*", "*x.com/*", "*cal.com*"] });
  const [home, hire, automation, voice] = ["home", "hire", "automation", "voice"].map((name) => page(name, lang));
  const rag = topic(lang, "rag", "", "automation", "rag"), memory = topic(lang, "memory", "", "automation", "memory"), graph = topic(lang, "graph", "", "automation", "graph"), own = topic(lang, "private", "", "automation", "private-ai");

  // Home, with the first screen a visitor needs: who, the demo button and the call
  await tab.go(address + home + "?utm_source=check");
  at("home", "the call or the demo button isn’t on the first screen", await tab.evaluate(() => ["/go/call/", "#projects"].every((href) => { const box = [...document.querySelectorAll("main a")].find((a) => a.getAttribute("href") === href)?.getBoundingClientRect(); return box && box.bottom < innerHeight; })));
  at("home", "no link to " + rag, await click(rag, "main"));
  at("home → " + rag, "ended at " + (await place()), (await place()) === rag);
  at(rag, "the section isn’t in view", await inView());
  // To the proof and back
  at(rag, "no link to Smriti", await click("/projects/smriti/", "main"));
  at("Smriti", "ended at " + (await place()), (await place()) === "/projects/smriti/");
  await tab.evaluate(() => void setTimeout(() => history.back()));
  await new Promise((ok) => setTimeout(ok, 400));
  at("Back", "ended at " + (await place()), (await place()) === rag);
  // Hire, and the call
  at(rag, "no link to hire", await click(hire));
  at(hire, "ended at " + (await place()), (await place()) === hire);
  at(hire, "the call button isn’t on the first screen", await tab.evaluate(() => { const box = document.querySelector('main a[href="/go/call/"]').getBoundingClientRect(); return box.top > 0 && box.bottom < innerHeight; }));
  for (const href of [graph, memory, own]) {
    await tab.go(address + hire);
    at(hire, "no link to " + href, await click(href, "main"));
    at(hire + " → " + href, "ended at " + (await place()), (await place()) === href);
    at(href, "the section isn’t in view", await inView());
    at(href, "no way to the call", await tab.evaluate(() => Boolean(document.querySelector('main a[href="/go/call/"]'))));
  }
  // The language switch keeps the page, the campaign tag and the section, also after moving on the page
  const next = order[(order.indexOf(lang) + 1) % order.length];
  await tab.go(address + automation + "?ref=check#rag");
  await tab.evaluate(() => void (location.hash = "#fine-tuning"));
  await tab.evaluate(() => (document.querySelector(".menu").click(), document.querySelector(".langs summary").click()));
  const loaded = new Promise((ok) => (tab.seen.loaded = ok));
  await tab.evaluate(`void setTimeout(() => document.querySelector('.langs [data-lang="${next}"]').click())`);
  await loaded;
  at("language switch", "ended at " + (await place()), (await place()) === page("automation", next) + "?ref=check#fine-tuning");
  at("language switch", "the page is in another language", (await tab.evaluate(() => document.documentElement.lang)).startsWith(next));
  at("language switch", "the section isn’t in view", await inView());
  // The chat answers in this language, and its link works
  await tab.go(address + hire);
  const asked = await tab.evaluate(async () => {
    document.querySelector("[data-ask]").click();
    const box = document.getElementById("ask-box"), form = document.getElementById("ask-form"), answer = document.getElementById("answer");
    document.getElementById("question").value = "n8n, fine-tuning & RAG";
    form.requestSubmit();
    for (let i = 0; i < 60 && !answer.querySelector("a"); i++) await new Promise((ok) => setTimeout(ok, 50));
    return { open: box.open, href: answer.querySelector("a")?.getAttribute("href"), text: answer.textContent };
  });
  at("chat", "no answer with a link: " + asked.text, asked.open && asked.href);
  if (asked.href) at("chat", "its link is broken: " + asked.href, (await tab.evaluate(`fetch(${JSON.stringify(asked.href)}).then((r) => r.ok)`)) && asked.href.startsWith(lang === "en" ? "/" : `/${lang}/`));
  // A demo that can't load still says what it is and where to watch it, and closing it goes back to the button
  await tab.go(address + voice);
  const demo = await tab.evaluate(async () => {
    const play = document.querySelector("main [data-play]");
    play.focus();
    play.click();
    await new Promise((ok) => setTimeout(ok, 60));
    const box = document.getElementById("cinema");
    return { open: box.open, title: document.getElementById("clip-title").textContent, source: document.getElementById("clip-source").href };
  });
  await tab.key("Escape");
  await new Promise((ok) => setTimeout(ok, 80));
  const after = await tab.evaluate(() => ({ shut: !document.getElementById("cinema").open, back: document.activeElement.hasAttribute("data-play") }));
  at("demo", JSON.stringify({ ...demo, ...after }), demo.open && demo.title && /^https:/.test(demo.source) && after.shut && after.back);

  if (lang === "en") {
    for (const [from, to] of [["/guides/voice-ai-agents-indian-languages/", voice], ["/guides/voice-agent-turn-detection/", voice], ["/guides/rag-evidence-and-retries/", rag], ["/guides/", rag], ["/guides/", memory], ["/projects/smriti/", memory], ["/projects/awaaz/", own], ["/roles/developer-advocate/", hire]]) {
      await tab.go(address + from);
      at(from, "no link to " + to, await click(to));
      at(from + " → " + to, "ended at " + (await place()), (await place()) === to);
      at(from + " → " + to, "the section isn’t in view", await inView());
      if (to !== hire) at(from + " → " + to, "no link to hire", await click(hire));
    }
  }
  for (const error of tab.seen.errors.filter((e) => !/ERR_BLOCKED/.test(e))) at("script", error, false);
}, 5);
await browser.close();
close();
assert.deepEqual(problems, []);
console.log(`${steps} steps in ${order.length} languages: every path from the home page to a call works, the language switch keeps the section, the chat answers and a demo that can’t load says where to watch it.`);
