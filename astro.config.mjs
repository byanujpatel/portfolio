import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import vercel from "@astrojs/vercel";

export default defineConfig({
  site: "https://www.byanujpatel.online",
  output: "static",
  adapter: vercel({ maxDuration: 60 }),
  integrations: [mdx(), sitemap({ filter: (page) => !page.includes("/go/") && !page.includes("/studio") })],
});
