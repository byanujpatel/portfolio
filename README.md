# byanujpatel.online

Anuj Patel's portfolio, built with Astro and hosted on Vercel. Every page is static except the site chat, which runs on the server.

## Commands

```bash
npm run dev -- --host 127.0.0.1 --port 4321   # local preview at http://127.0.0.1:4321/
npm run build                                 # type check, then build
npm run check:portfolio                       # after a build: addresses, languages, links, titles, share images
npm run check:examples                        # the examples give their saved results, and all ten languages match them
npm run check:chat                            # 200 chat answers, with and without the language model
npm run check:posts                           # latest posts when a feed is empty, slow or down
npm run check:journeys                        # from the home page to the call, in every language
npm run check:screens                         # every page at five widths. -- 1/3, 2/3 and 3/3 can run side by side
npm run serve                                 # shows the last build
npm run lab -- result.csv / /guides/          # speed on a slow phone
npm run art:share                             # redraw share images and icons (needs Chrome, Brave or Edge)
```

The browser checks need Chrome, Brave or Edge. `npm run preview` doesn't work with the Vercel adapter.

## Where things live

- `src/data/projects.ts`: every project. One entry feeds the home page, `/projects/`, its own page, the chat and the llms files.
- `src/data/site.ts`: experience, services, guides, questions and links.
- `src/i18n/`: the words of the nine pages that exist in ten languages. Change a page in every language.
- `src/data/families.ts`: proof and results for the RAG, memory, graph and private AI pages.
- `public/examples/`: the examples behind those pages, with invented data. Each has a `report.mjs` anyone can run.
- `src/data/articles.ts`: articles on Medium and Substack.
- `scripts/routes.txt`: every address of the site, written by hand.
- `src/data/hire.ts`: the offers, tools and proof on the hiring page.
- `src/data/notes.ts`: build stories on `/guides/`.
- `src/styles/site.css`: the whole design.
- `public/shots/`: project screenshots.
- `src/excerpts/`: the code shown on project pages, copied from each repository.

## Chat

The chat uses `GROQ_API_KEY` on the server. Without a key, or if the model can't be reached, it answers from the same data as the pages.
