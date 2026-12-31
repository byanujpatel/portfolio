// Opens the last build in a headless browser and looks at it the way visitors do: npm run check:screens
// Every page at five widths, then the harder cases on the pages that matter most: no JavaScript, no pictures,
// reduced motion, a dark system theme and a keyboard only.
// A third of the pages, so three can run at the same time:  npm run check:screens -- 1/3
// Pictures of a few pages:  npm run check:screens -- --photos <folder> /de/ /projects/vani/  (or 320,768 for other widths)
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { launch, share } from "./browser.mjs";
import { serve } from "./serve.mjs";

const args = process.argv.slice(2);
const photos = args.includes("--photos") ? args[args.indexOf("--photos") + 1] : undefined;
const only = args.filter((a) => a.startsWith("/") && a !== photos);
const [part, parts] = args.find((a) => /^\d\/\d$/.test(a))?.split("/").map(Number) ?? [1, 1];
const all = [...readFileSync("dist/client/sitemap-0.xml", "utf8").matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => new URL(url).pathname);
const pages = (only.length ? only : all).filter((_, i) => i % parts === part - 1);
const widths = [320, 390, 768, 1024, 1440];
const { address, close } = await serve();
const browser = await launch();
const problems = [];
const say = (path, how, what) => problems.push(`${path} at ${how}: ${what}`);
const quiet = (failed) => failed.filter((f) => !f.includes("/_vercel/")); // Vercel adds its counter only on the live site

// Runs in the page.
function look() {
  const found = [];
  const name = (el) => `<${el.tagName.toLowerCase()}${el.className && typeof el.className === "string" ? "." + el.className.split(" ")[0] : ""}> “${(el.textContent || el.alt || "").replace(/\s+/g, " ").trim().slice(0, 40)}”`;
  const seen = (el) => el.checkVisibility({ visibilityProperty: true }) && el.getClientRects().length;
  const W = document.documentElement.clientWidth;
  const inBox = (el) => {
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (getComputedStyle(p).overflowX !== "visible") return true;
  };
  if (document.documentElement.scrollWidth > W) {
    const wide = [...document.querySelectorAll("body *")].filter((el) => seen(el) && el.getBoundingClientRect().right > W + 1 && !inBox(el));
    found.push(`scrolls sideways by ${document.documentElement.scrollWidth - W}px, because of ${wide.slice(-1).map(name)}`);
  }
  // Words wider than their button, heading or card
  for (const el of document.querySelectorAll("h1, h2, h3, h4, .btn, .chip, summary, .say, p, li, td, th")) {
    if (seen(el) && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflowX === "visible" && getComputedStyle(el).display !== "inline" && !inBox(el)) {
      const box = el.getBoundingClientRect();
      if (box.left + el.scrollWidth > W + 1) found.push(`text runs past the edge in ${name(el)}`);
    }
  }
  for (const img of document.images) if (img.complete && !img.naturalWidth) found.push(`missing picture ${img.currentSrc || img.src}`);
  // How much height around its middle a finger can really press, whichever element the invisible part hangs from
  const reach = (el) => {
    el.scrollIntoView({ block: "center", behavior: "instant" });
    const box = el.getClientRects()[0], x = box.left + box.width / 2, y = box.top + box.height / 2;
    const on = (dy) => el.contains(document.elementFromPoint(x, y + dy));
    let up = 0, down = 0;
    while (up < 40 && on(-up - 1)) up++;
    while (down < 40 && on(down + 1)) down++;
    return up + down + 1;
  };
  // Links and buttons that stand alone need 44px on a touch screen. Links inside a sentence don't.
  if (matchMedia("(max-width: 960px), (pointer: coarse)").matches) {
    for (const el of document.querySelectorAll("a[href], button, summary")) {
      if (!seen(el) || el.classList.contains("skip")) continue;
      const parent = el.parentElement;
      const alone = getComputedStyle(el).display !== "inline" || !/\S/.test([...parent.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(""));
      if (!alone || el.closest("p, .prose, td, .faq div, .setup, dialog") ) continue;
      const high = Math.max(el.getBoundingClientRect().height, 0);
      if (high < 43.5 && reach(el) < 43) found.push(`tap area ${reach(el)}px high: ${name(el)}`);
    }
  }
  return found;
}
const calm = () => document.fonts.ready.then(() => Promise.all([...document.images].map((i) => ((i.loading = "eager"), i.complete || new Promise((ok) => (i.onload = i.onerror = ok))))));

if (photos) {
  mkdirSync(photos, { recursive: true });
  await share(browser, pages.flatMap((path) => (args.find((a) => /^\d{3,4}(,\d{3,4})*$/.test(a))?.split(",").map(Number) ?? [390, 1440]).map((width) => ({ path, width }))), async (tab, { path, width }) => {
    await tab.size(width, width < 700 ? 844 : 900);
    await tab.run("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
    await tab.go(address + path);
    await tab.evaluate(calm);
    const file = (path.split("/").filter(Boolean).join("_") || "home") + "-" + width;
    writeFileSync(join(photos, file + ".png"), await tab.photo());
    writeFileSync(join(photos, file + "-full.png"), await tab.photo(true));
  });
} else {
  await share(browser, pages.flatMap((path) => widths.map((width) => ({ path, width }))), async (tab, { path, width }) => {
    await tab.size(width);
    await tab.go(address + path);
    await tab.evaluate(calm);
    for (const what of await tab.evaluate(look)) say(path, width + "px", what);
    for (const what of [...tab.seen.errors, ...quiet(tab.seen.failed)]) say(path, width + "px", what);
  });

  // One page of each kind, in English, German (long words) and Japanese (no spaces).
  const kinds = pages.filter((p) => /^\/(de\/|ja\/)?$/.test(p) || /^\/(de|ja)\/[^/]+\/$/.test(p) || /^\/(?!go|projects|guides|roles)[^/]{3,}\/$/.test(p) || ["/projects/vani/", "/projects/smriti/", "/guides/"].includes(p));
  await share(browser, kinds, async (tab, path) => {
    // Without JavaScript every paragraph and link still shows. Folded answers open by themselves in the browser.
    await tab.size(390);
    await tab.run("Emulation.setScriptExecutionDisabled", { value: true });
    await tab.go(address + path);
    for (const what of await tab.evaluate(() => {
      const lost = [...document.querySelectorAll("main p, main h2, main h3, main li, header nav a, footer a")].filter((el) => !el.closest("details:not([open]), .panel, .later") && !el.checkVisibility({ visibilityProperty: true })); // a project row links to its own page
      return lost.slice(0, 3).map((el) => `hidden: “${el.textContent.replace(/\s+/g, " ").trim().slice(0, 50)}”`);
    })) say(path, "no JavaScript", what);
    await tab.run("Emulation.setScriptExecutionDisabled", { value: false });

    // Pictures that fail to load leave their description, and the page keeps its shape.
    await tab.run("Network.setBlockedURLs", { urls: ["*.webp", "*.avif", "*.png"] });
    await tab.go(address + path);
    for (const what of await tab.evaluate(() => (document.documentElement.scrollWidth > innerWidth ? ["scrolls sideways"] : []).concat([...document.images].filter((i) => !i.hasAttribute("alt")).map((i) => "no description for " + i.src)))) say(path, "no pictures", what);
    await tab.run("Network.setBlockedURLs", { urls: [] });

    await tab.run("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }, { name: "prefers-color-scheme", value: "dark" }] });
    await tab.go(address + path);
    for (const what of await tab.evaluate(() => {
      const style = getComputedStyle(document.body);
      return [document.getAnimations().length && "still moves with reduced motion", (style.color !== "rgb(21, 29, 49)" || style.backgroundColor !== "rgb(237, 241, 245)") && "changes colour in a dark theme"].filter(Boolean);
    })) say(path, "reduced motion and dark", what);

    // Keyboard only: skip link first, every stop visible and marked, the menu and languages open and close.
    // Still with reduced motion, so the page doesn't glide while it is being measured.
    await tab.size(1440, 900);
    await tab.go(address + path);
    const stops = [];
    for (let i = 0; i < 14; i++) {
      await tab.key("Tab");
      stops.push(await tab.evaluate(() => {
        const el = document.activeElement, box = el.getBoundingClientRect(), style = getComputedStyle(el);
        return { skip: el.classList.contains("skip"), what: el.textContent.trim().slice(0, 30), shown: box.width > 0 && box.bottom > 0 && box.top < innerHeight, marked: style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 2 };
      }));
    }
    if (!stops[0].skip) say(path, "keyboard", "the skip link isn’t first");
    for (const s of stops) if (!s.shown || !s.marked) say(path, "keyboard", `“${s.what}” is ${s.shown ? "not marked" : "off the screen"} when it has the focus`);
    await tab.size(390);
    await tab.go(address + path);
    const menu = await tab.evaluate(() => (document.querySelector(".menu").focus(), document.activeElement.className.includes("menu")));
    await tab.key("Enter");
    const open = await tab.evaluate(() => document.querySelector(".menu").getAttribute("aria-expanded") === "true" && document.querySelector(".nav a").checkVisibility());
    await tab.evaluate(() => document.querySelector(".langs summary").focus());
    await tab.key("Enter");
    const languages = await tab.evaluate(() => document.querySelector(".langs").open);
    await tab.key("Escape");
    const back = await tab.evaluate(() => !document.querySelector(".langs").open && document.activeElement.tagName === "SUMMARY");
    await tab.key("Escape");
    const shut = await tab.evaluate(() => document.querySelector(".menu").getAttribute("aria-expanded") === "false" && document.activeElement.className.includes("menu"));
    if (!menu || !open || !languages || !back || !shut) say(path, "keyboard", `menu ${JSON.stringify({ menu, open, languages, back, shut })}`);
    await tab.run("Emulation.setEmulatedMedia", { features: [] });
  });
}
await browser.close();
close();
if (problems.length) {
  console.error(problems.sort().join("\n"));
  console.error(`\n${problems.length} problems`);
  process.exitCode = 1;
} else console.log(photos ? `Pictures of ${pages.length} pages are in ${photos}` : `${pages.length} pages look right at ${widths.join(", ")}px, without JavaScript, without pictures, with reduced motion, in a dark theme and with a keyboard.`);
