# byanujpatel.online — portfolio

Astro site (not Next.js), deployed on Vercel. Pages are static; only `src/pages/api/ask.ts` (the "Ask the portfolio" chat) runs on the server.

- Content and positioning come from `../AGENT-CONTEXT.md` (identity, proof bank, approved wording, search keywords). Site copy lives in `src/data/site.ts`, project copy in `src/data/projects.ts`, and the other nine languages in `src/i18n/`. Don't invent metrics, ratings or reviews.
- AP government project: say "used by 10+ Andhra Pradesh government departments (at Tech Bharat AI)". Never "for the AP Government" alone, never link to it, and never call it open source.
- Name is "Anuj Patel"; location is "Works globally". Don't mention India in profile copy. Technical writing about Indian languages is fine.
- Wording follows Anuj's own words (2026-12-29): plain and human, real-world apps for daily life. Never "AI that listens", never toy projects or POCs, never teaching. The story is a timeline of one short line a step (`journey`) and names no organizations: company names go in `experience` and in the folded answers.
- He does freelance and contract work, so "freelance" is fine (Anuj, 2026-12-30).
- n8n, Make, Vapi, Retell AI, Twilio, ElevenLabs and WhatsApp chatbots are services he offers. Keep offers apart from past work, and out of `knowsAbout`.
- Hackathon: say "finalist", with Smriti at the Best Possible AI Hackathon in Dharamshala. Residency: say he was selected for Field Station by ZuGrama and Logos and built Awaaz there.
- **Short, and phone first (2026-12-29):** most visitors are on phones. Keep the home page near 7 phone screens. New detail goes behind "How it works", in a folded question or on its own page, never as another home section. iPad and desktop get the same content in a wider layout.
- Build: `npm run build` (runs `astro check` first).

## Pages and search (SEO, AEO, GEO)
- One page per search intent, written for the person searching. No keyword stuffing.
- Hiring page: `/freelance-ai-engineer/` (`src/components/HirePage.astro`) says what he does, what he worked on, why to hire him and how, in one-liners. The tools under each offer, the dates and the proof links are in `src/data/hire.ts`; the words are in `src/i18n/`. The foundation's quote there is word for word: never translate or shorten it.
- Service pages: `/voice-ai-agents/`, `/ai-automation/`, `/ai-mvp-development/`. They share `src/components/ServicePage.astro` (Service, FAQPage and BreadcrumbList schema): short cards and steps stay visible, and longer explanations are questions that start folded. The schema text is made from each answer's `html`. Keep shipped work separate from things he can build.
- Guides: add the metadata to `guides` in `src/data/site.ts`, then create `src/pages/guides/<slug>.astro` with `src/components/GuideLayout.astro` (TechArticle, FAQPage and BreadcrumbList schema, plus a sources list). Every fact needs a source or comes from Anuj's own code. `published` is the day a guide first goes live. When you edit a guide, bump its `updated` date: it feeds dateModified and the sitemap lastmod.
- Link to The Daily You (https://2027.byanujpatel.online/) directly, not through `/go/`, so the link passes search value. `/go/<key>/` pages are tracked redirects marked noindex: keep them out of the sitemap, and crawlable in robots.txt so the noindex is seen.
- `public/llms.txt` is written by hand, so update it when pages or the numbers in `site.ts` change. It also lists every translated page. `/llms-full.txt` and the chat's context are built from `site.ts`, `projects.ts`, `hire.ts` and `src/i18n/`.
- Who he is for search: `about`, `which` and `photo` in `site.ts` feed the Person data on every page. Use the `about` sentence word for word in `llms.txt` and on profiles, so every source agrees.
- `src/data/changed.json` is written by the build. It holds the day each page's words last changed, and the sitemap uses it. Commit it with the change.
- `vercel.json` holds the short addresses (`/about`, `/blog`, `/contact`) and how long browsers keep files. Fonts are kept for a year and pictures for a week, so give a replaced file a new name.
- After a deploy that adds or changes pages, run `npm run indexnow`. It pings Bing (which also feeds ChatGPT search and Copilot) and the other IndexNow engines with every URL in the live sitemap. The key file `public/4afcaa54c14e984696a04af9d3fa2d94.txt` is public by design.

## Ten languages
- English, German (Sie), French (vous), Spanish (tú), Italian (tu), Dutch (je), Brazilian Portuguese (você), Japanese, Korean and Indonesian (Anda). No Arabic and no Chinese (Anuj, 2026-12-30).
- Five pages in each: home, hire, voice, automation and apps. My story, the guides, the projects and the role pages stay in English.
- The words are in `src/i18n/<language>.ts`, one file a language with the same shape (`words.ts`). When you change one of these pages, change it in all ten. English pages keep their words in `src/pages/`, except the hiring page (`en.ts`).
- Addresses are in `slugs` in `src/i18n/index.ts`. Once live, an address only changes with a redirect in `vercel.json`.
- `{reach}` becomes the impressions number the way that language writes it. In Japanese headlines `|` marks where a line may break. `headline()` turns a headline into HTML, and `bare()` cleans text for titles, descriptions and schema.
- Titles are 62 characters at most and descriptions 162. A Japanese or Korean character counts as two.
- `/` opens in the browser's first language through the redirects in `vercel.json`, unless the visitor picked a language (cookie `lang`). Googlebot sends no language and gets English. Inner pages show a small bar that offers the visitor's language.
- Calls and messages are in English, and every hiring page says so.
- To add a language: a file in `src/i18n/`, its lines in `src/i18n/index.ts`, a redirect in `vercel.json`, its pages in `public/llms.txt`, then `npm run art:share` and the page count in `scripts/check-portfolio.mjs`.

## How the site is put together
- **Projects live in `src/data/projects.ts`.** One entry feeds the home page (the first four, then a button for the rest, so the order in the file matters), `/projects/` (sorted by stack, with the filter), its own page, the chat, `/llms-full.txt` and the `/go/<slug>-demo|code/` links. Facts come from each repository's code. To add one: add the entry, a screenshot in `public/shots/`, an excerpt in `src/excerpts/`, a card in `scripts/social.mjs`, and its line in `public/llms.txt`; then raise the page count in `scripts/check-portfolio.mjs`.
- Say "code on GitHub", not "open source": the project repositories have no licence file.
- The translation platform is private client work: its numbers are fine, its code and how it works are not. No résumé on the site.
- Smriti has no live link. The Daily You launch giveaway is closed.
- Awaaz: set `apk` on its entry once the Android file is public on GitHub. The buttons and install steps change by themselves.
- All 69 pages share `src/layouts/Base.astro` and `src/styles/site.css`. Role pages are in `src/data/portfolio.ts`.
- "Latest posts" on the home page (`src/data/posts.ts`) shows three: the newest guide, then the newest posts from `src/data/notes.ts` and Substack. To add a post, add a note with the link and the day it went out.
- Experience: `short` is the home and role page line, `text` the full one on `/my-story/`. Both say what he did.
- Phones and iPads: a stand-alone link needs a 44px tap area. Small ones get it from the `::after` rule in the `(max-width: 960px), (pointer: coarse)` block of `site.css`. The header folds into a Menu button at 1080px, because German and French words are longer.
- The impressions number is `reach` in `site.ts`. The everyday uses on the home page are `daily` in the same file.
- The chat (`src/pages/api/ask.ts`) answers in the visitor's language. It gets the approved sentence about the translation platform from `hire.jobs[0]`, and keeps the tools he offers apart from past work. Try a few questions after changing its rules.
- Run `npm run art:share` after changing share titles or pictures (`npm run art:share -- de- vani` redraws only those), then `npm run build` and `npm run check:portfolio`.
- Local review: `npm run dev -- --host 127.0.0.1 --port 4321`. Keep publishing, Git pushes and IndexNow submissions separate from local review.
