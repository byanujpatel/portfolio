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
- Pages about one service in depth (`rag-development`, `ai-memory`, `graphrag-neo4j` and `private-ai-deployment` so far): `src/components/FamilyPage.astro`, the same in ten languages. The words are in `src/i18n/<family>/<language>.ts`, the proof, links and results in `src/data/families.ts`. A page goes live when `published` in `src/i18n/routes.ts` says so, and then every link, menu, status and the chat follow. It needs all ten languages, share pictures, its lines in `public/llms.txt` and `scripts/routes.txt`.
- Each of these pages has an example with invented data in `public/examples/<family>/`: plain Node, no language model, no network, so anyone gets the same result. The page shows its real answers, misses included. Fix the questions before the first run, and never change the rules afterwards to raise the score. `report.mjs --save` writes the results, `check:examples` compares them with all ten languages. In the words, `{2026-06-01}` becomes a date and `{30}` or `{4.4}` a number. A case marked `miss` in `families.ts` is one the example got wrong. A case with a `title` shows that line while folded, `log` is a timeline, and `slip` in the table counts what must never happen.
- The graph page draws its links from the example's results (`src/components/Links.astro`). Each record has a fixed place there, and a new one without a place stops the build. The Neo4j query hasn't been run in Neo4j yet: the page, `graph.cypher`, the results and `llms.txt` say so. Change all of them together once it has.
- The automation page shows an invoice example (`public/examples/invoices/`), the apps page what this website does. Their words are in `src/i18n/proof/`. It’s plain code: n8n and Make stay offers.
- Awaaz’s times and mistakes come from `public/examples/awaaz/`, measured on a Mac with invented reports. Never change the reports or call it phone-only AI. `measure.py` needs the hub’s own environment.
- Guides: add the metadata to `guides` in `src/data/site.ts`, then create `src/pages/guides/<slug>.astro` with `src/components/GuideLayout.astro` (TechArticle, FAQPage and BreadcrumbList schema, plus a sources list). Every fact needs a source or comes from Anuj's own code. `published` is the day a guide first goes live. `service` is the page it links with, both ways, and `ask` the line over the call button. When you edit a guide, bump its `updated` date: it feeds dateModified and the sitemap lastmod. A list of other pages, marked `data-more`, doesn’t count as a change.
- Link to The Daily You (https://2027.byanujpatel.online/) directly, not through `/go/`, so the link passes search value. `/go/<key>/` pages are tracked redirects marked noindex: keep them out of the sitemap, and crawlable in robots.txt so the noindex is seen.
- `public/llms.txt` is written by hand, so update it when pages or the numbers in `site.ts` change. It also lists every translated page. `/llms-full.txt` and the chat's context are built from `site.ts`, `projects.ts`, `hire.ts` and `src/i18n/`.
- Who he is for search: `about`, `which` and `photo` in `site.ts` feed the Person data on every page. Use the `about` sentence word for word in `llms.txt` and on profiles, so every source agrees.
- `src/data/changed.json` is written by the build. It holds the day each page's words last changed, and the sitemap uses it. Commit it with the change.
- `vercel.json` holds the short addresses (`/about`, `/blog`, `/contact`) and how long browsers keep files. Fonts are kept for a year and pictures for a week, so give a replaced file a new name.
- After a deploy that adds or changes pages, run `npm run indexnow`. It pings Bing (which also feeds ChatGPT search and Copilot) and the other IndexNow engines with every URL in the live sitemap. The key file `public/4afcaa54c14e984696a04af9d3fa2d94.txt` is public by design.

## Ten languages
- English, German (Sie), French (vous), Spanish (tú), Italian (tu), Dutch (je), Brazilian Portuguese (você), Japanese, Korean and Indonesian (Anda). No Arabic and no Chinese (Anuj, 2026-12-30).
- In all ten: home, hire, voice, automation, apps and the pages about one service. My story, the guides, the projects and the role pages stay in English.
- The words are in `src/i18n/<language>.ts`, one file a language with the same shape (`words.ts`). When you change one of these pages, change it in all ten. English pages keep their words in `src/pages/`, except the hiring page (`en.ts`).
- Addresses are in `src/i18n/routes.ts`. Link with `to(lang, topic)`: it goes to the topic’s own page once `published` says that page is live, and to a section of an older page until then. Once live, an address only changes with a redirect in `vercel.json`.
- Offers, sections, reasons and projects have a name (`hire.offers.memory`, `automation.sections.graph`), never a position in a list. The build stops when one language lacks one.
- In Japanese headlines `|` marks where a line may break. `headline()` turns a headline into HTML, and `bare()` cleans text for titles, descriptions and schema.
- Titles are 62 characters at most and descriptions 162. A Japanese or Korean character counts as two.
- `/` always serves the English default. The multilingual pages offer a matching translation based on an explicit selection (cookie `lang`) or browser preference. English-only pages label the destinations as homepages. Keep this behavior when adding languages.
- Calls and messages are in English, and every hiring page says so.
- To add a language: a file in `src/i18n/`, its lines in `src/i18n/index.ts` and `routes.ts`, its answers in `src/data/answers.ts`, its pages in `public/llms.txt` and `scripts/routes.txt`, then `npm run art:share`.

## How the site is put together
- **Projects live in `src/data/projects.ts`.** One entry feeds the home page (the first four, then a button for the rest, so the order in the file matters), `/projects/` (sorted by stack, with the filter), its own page, the chat, `/llms-full.txt` and the `/go/<slug>-demo|code/` links. Facts come from each repository's code. To add one: add the entry, a screenshot in `public/shots/`, an excerpt in `src/excerpts/`, a card in `scripts/social.mjs`, and its line in `public/llms.txt`; then its address in `scripts/routes.txt` and its services in `src/components/ProjectNext.astro`.
- Say "code on GitHub", not "open source": the project repositories have no licence file.
- The translation platform is private client work: its numbers are fine, its code and how it works are not. No résumé on the site.
- `closer` on a project entry is a closer look at one thing it does (Smriti `#memory`, Vani `#lesson`, Awaaz `#setup`, AlphaAudit `#steps`). It feeds the page, the chat and `/llms-full.txt`.
- Supermemory: say only what its documentation says, with a link. “Forget” hides a fact and keeps its history, deleting removes it. Never suggest that Pieces runs on it.
- Smriti has no live link. The Daily You launch giveaway is closed.
- Awaaz: set `apk` on its entry once the Android file is public on GitHub. The buttons and install steps change by themselves.
- All pages share `src/layouts/Base.astro` and `src/styles/site.css`. Role pages are in `src/data/portfolio.ts`.
- "Latest posts" on the home page (`src/data/posts.ts`) shows three: the newest guide, then the newest posts from `src/data/notes.ts` and Substack. To add a post, add a note with the link and the day it went out.
- Experience: `short` is the home and role page line, `text` the full one on `/my-story/`. Both say what he did.
- Phones and iPads: a stand-alone link needs a 44px tap area. Small ones get it from the `::after` rule in the `(max-width: 960px), (pointer: coarse)` block of `site.css`. The header folds into a Menu button at 1080px, because German and French words are longer.
- No impressions or follower numbers on the site: the 350K+ had no evidence on file and is gone (2026-12-31). The LinkedIn post with 97K stays on the Developer Advocate page. The everyday uses on the home page are `daily` in `site.ts`.
- Every project and offer shows what is public (`statusOf` in `src/data/hire.ts`): demo, code, private team work, an example with invented data, or an offer without a public project. Change the status when the proof changes, never before.
- Articles on Medium and Substack are in `src/data/articles.ts`. A service shows two at most.
- The chat (`src/pages/api/ask.ts`) answers in the visitor's language. It gets the approved sentence about the translation platform from `hire.jobs[0]`, and keeps the tools he offers apart from past work. Ten sensitive questions (private clients, government, cost, what a project really does) get a checked answer from `src/data/answers.ts` without asking the model. Run `npm run check:chat` after changing either file.
- Codes such as S-12 stay on one line through `whole()` on pages and `still()` on share pictures.
- Run `npm run art:share` after changing share titles or pictures (`npm run art:share -- de- vani` redraws only those), then `npm run build` and the checks. `npm run art:phones` redraws the three phones on the apps page.
- Checks, each on the last build: `check:portfolio` (addresses, languages, schema, links, compared with the list in `scripts/routes.txt`, which is written by hand), `check:chat`, `check:posts`, `check:examples`, `check:journeys` (clicks from home to the call in every language) and `check:screens` (five widths, keyboard, no JavaScript, no pictures; `-- 1/3`, `-- 2/3` and `-- 3/3` split it so they can run at the same time). `npm run serve` shows the last build, `npm run lab -- <file.csv>` measures speed on a slow phone.
- Local review: `npm run dev -- --host 127.0.0.1 --port 4321`. Keep publishing, Git pushes and IndexNow submissions separate from local review.
