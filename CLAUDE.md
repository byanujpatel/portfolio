# byanujpatel.online — portfolio

Astro site (not Next.js), deployed on Vercel. Pages are static; only `src/pages/api/ask.ts` (the "Ask the portfolio" chat) runs on the server.

- Content and positioning come from `../AGENT-CONTEXT.md` (identity, proof bank, approved wording, search keywords). Site copy lives in `src/data/site.ts`, project copy in `src/data/projects.ts`. Don't invent metrics.
- AP government project: say "used by 10+ Andhra Pradesh government departments (at Tech Bharat AI)". Never "for the AP Government" alone, never link to it, and never call it open source.
- Name is "Anuj Patel"; location is "Works globally". Don't mention India in profile copy. Technical writing about Indian languages is fine.
- Wording follows Anuj's own words (2026-12-29): plain and human, real-world apps for daily life. Never "AI that listens", never toy projects or POCs, never teaching. The story is a timeline of one short line a step (`journey`) and names no organizations: company names go in `experience` and in the folded answers.
- **Short, and phone first (2026-12-29):** most visitors are on phones. Keep the home page near 7 phone screens. New detail goes behind "How it works", in a folded question or on its own page, never as another home section. iPad and desktop get the same content in a wider layout.
- Build: `npm run build` (runs `astro check` first).

## Pages and search (SEO, AEO, GEO)
- One page per search intent, written for the person searching. No keyword stuffing.
- Service pages: `/voice-ai-agents/`, `/ai-automation/`, `/ai-mvp-development/`. They share `src/components/ServicePage.astro` (Service, FAQPage and BreadcrumbList schema): short cards and steps stay visible, and longer explanations are questions that start folded. The schema text is made from each answer's `html`. Keep shipped work separate from things he can build.
- Guides: add the metadata to `guides` in `src/data/site.ts`, then create `src/pages/guides/<slug>.astro` with `src/components/GuideLayout.astro` (TechArticle, FAQPage and BreadcrumbList schema, plus a sources list). Every fact needs a source or comes from Anuj's own code. `published` is the day a guide first goes live. When you edit a guide, bump its `updated` date: it feeds dateModified and the sitemap lastmod.
- Link to The Daily You (https://2027.byanujpatel.online/) directly, not through `/go/`, so the link passes search value. `/go/<key>/` pages are tracked redirects marked noindex: keep them out of the sitemap, and crawlable in robots.txt so the noindex is seen.
- `public/llms.txt` is written by hand, so update it when pages or the numbers in `site.ts` change. `/llms-full.txt` and the chat's context are built from `site.ts` and `projects.ts`.
- Who he is for search: `about`, `which` and `photo` in `site.ts` feed the Person data on every page. Use the `about` sentence word for word in `llms.txt` and on profiles, so every source agrees.
- `src/data/changed.json` is written by the build. It holds the day each page's words last changed, and the sitemap uses it. Commit it with the change.
- `vercel.json` holds the short addresses (`/about`, `/blog`, `/contact`) and how long browsers keep files. Fonts are kept for a year and pictures for a week, so give a replaced file a new name.
- After a deploy that adds or changes pages, run `npm run indexnow`. It pings Bing (which also feeds ChatGPT search and Copilot) and the other IndexNow engines with every URL in the live sitemap. The key file `public/4afcaa54c14e984696a04af9d3fa2d94.txt` is public by design.

## How the site is put together
- **Projects live in `src/data/projects.ts`.** One entry feeds the home page (the first four, then a button for the rest, so the order in the file matters), `/projects/` (sorted by stack, with the filter), its own page, the chat, `/llms-full.txt` and the `/go/<slug>-demo|code/` links. Facts come from each repository's code. To add one: add the entry, a screenshot in `public/shots/`, an excerpt in `src/excerpts/`, a card in `scripts/social.mjs`, and its line in `public/llms.txt`; then raise the page count in `scripts/check-portfolio.mjs`.
- Say "code on GitHub", not "open source": the project repositories have no licence file.
- The translation platform is private client work: its numbers are fine, its code and how it works are not. No résumé on the site.
- Smriti has no live link. The Daily You launch giveaway is closed.
- Awaaz: set `apk` on its entry once the Android file is public on GitHub. The buttons and install steps change by themselves.
- All 23 pages share `src/layouts/Base.astro` and `src/styles/site.css`. Role pages are in `src/data/portfolio.ts`.
- "Latest posts" on the home page (`src/data/posts.ts`) shows three: the newest guide, then the newest posts from `src/data/notes.ts` and Substack. To add a post, add a note with the link and the day it went out.
- Experience: `short` is the home and role page line, `text` the full one on `/my-story/`. Both say what he did.
- Phones and iPads: a stand-alone link needs a 44px tap area. Small ones get it from the `::after` rule in the 960px block of `site.css`.
- The impressions number is `reach` in `site.ts`. The everyday uses on the home page are `daily` in the same file.
- `astro.config.mjs` imports `site.ts`, so `site.ts` has to import other data files with their `.ts` ending.
- Run `npm run art:share` after changing share titles or pictures, then `npm run build` and `npm run check:portfolio`.
- Local review: `npm run dev -- --host 127.0.0.1 --port 4321`. Keep publishing, Git pushes and IndexNow submissions separate from local review.
