import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import vercel from "@astrojs/vercel";

export default defineConfig({
  site: "https://byanujpatel.online",
  output: "static",
  adapter: vercel(),
  integrations: [mdx(), sitemap()],
});
