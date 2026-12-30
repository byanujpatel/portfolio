# byanujpatel.online

Anuj Patel's portfolio, built with Astro and hosted on Vercel. Every page is static except the site chat, which runs on the server.

## Commands

```bash
npm run dev -- --host 127.0.0.1 --port 4321   # local preview at http://127.0.0.1:4321/
npm run build                                 # type check, then build
npm run check:portfolio                       # after a build: links, titles, share images
npm run art:share                             # redraw share images and icons (needs Chrome, Brave or Edge)
```

`npm run preview` doesn't work with the Vercel adapter.

## Where things live

- `src/data/projects.ts`: every project. One entry feeds the home page, `/projects/`, its own page, the chat and the llms files.
- `src/data/site.ts`: experience, services, guides, questions and links.
- `src/i18n/`: the words of the five main pages in ten languages. Change a page in every language.
- `src/data/hire.ts`: the offers, tools and proof on the hiring page.
- `src/data/notes.ts`: build stories on `/guides/`.
- `src/styles/site.css`: the whole design.
- `public/shots/`: project screenshots.
- `src/excerpts/`: the code shown on project pages, copied from each repository.

## Chat

The chat uses `GROQ_API_KEY` on the server. Without a key, or if the model can't be reached, it answers from the same data as the pages.
