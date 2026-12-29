import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import vercel from "@astrojs/vercel";
import { guides } from "./src/data/site.ts";

const site = "https://www.byanujpatel.online";

// Set lastmod only on guides with an editorial date.
// The launch notes index also contains social posts and launch results.
const lastmod = Object.fromEntries(guides.map((g) => [`${site}/guides/${g.slug}/`, g.updated]));

export default defineConfig({
  site,
  output: "static",
  devToolbar: { enabled: false },
  adapter: vercel(),
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => !page.includes("/go/"),
      serialize: (item) => (lastmod[item.url] ? { ...item, lastmod: lastmod[item.url] } : item),
    }),
  ],
});
