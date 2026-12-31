import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import vercel from "@astrojs/vercel";

const site = "https://www.byanujpatel.online";

// Puts the day each page's words last changed into the sitemap. Google and Bing use these dates only while they are true,
// so a page gets a new one when its text differs from the last build. Commit src/data/changed.json with your change.
// A list of other pages, marked data-more, doesn’t count: a new guide isn’t a change to the older ones.
// The other languages of a page go in too, so Google learns about them before it has read every page again.
const pageDates = {
  name: "page-dates",
  hooks: {
    "astro:build:done": ({ dir }) => {
      const saved = new URL("./src/data/changed.json", import.meta.url);
      const before = JSON.parse(readFileSync(saved, "utf8"));
      const after = {};
      const today = new Date().toISOString().slice(0, 10);
      const map = new URL("sitemap-0.xml", dir);
      const dated = readFileSync(map, "utf8").replace(/<loc>(.*?)<\/loc>/g, (loc, url) => {
        const path = new URL(url).pathname;
        const html = readFileSync(new URL("." + path + "index.html", dir), "utf8");
        const words = [/<title>.*?<\/title>/s, /<meta name="description"[^>]*>/, /<main.*<\/main>/s]
          .map((part) => html.match(part)?.[0] ?? "")
          .join(" ")
          .replace(/<section[^>]* data-more\b.*?<\/section>/gs, " ")
          .replace(/<(script|style)\b.*?<\/\1>/gs, " ")
          .replace(/<(?!meta)[^>]+>/g, " ")
          .replace(/\s+/g, " ");
        const print = createHash("sha256").update(words).digest("hex").slice(0, 12);
        after[path] = { on: before[path]?.print === print ? before[path].on : today, print };
        const languages = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)]
          .map(([, lang, href]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${href}"/>`)
          .join("");
        return `${loc}<lastmod>${after[path].on}</lastmod>${languages}`;
      });
      writeFileSync(map, dated);
      writeFileSync(saved, JSON.stringify(after, null, 2) + "\n");
    },
  },
};

export default defineConfig({
  site,
  output: "static",
  devToolbar: { enabled: false },
  adapter: vercel(),
  integrations: [mdx(), sitemap({ filter: (page) => !page.includes("/go/") }), pageDates],
});
