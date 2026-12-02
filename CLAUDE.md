# byanujpatel.online — portfolio

Astro site (not Next.js), deployed on Vercel. Pages are static; only `src/pages/api/ask.ts` (the "Ask the portfolio" chat) runs on the server.

- Content and positioning come from `../KNOWLEDGE-BASE.md` (the source of truth for Anuj's identity, proof bank and approved wording). Don't invent metrics.
- AP government project: say "used by 10+ Andhra Pradesh government departments (at Tech Bharat AI)". Never "for the AP Government" alone, never link to it, and never call it open source.
- Name is "Anuj Patel"; location is "Works globally". Don't mention India in profile copy.
- Build: `npm run build` (runs `astro check` first).

## Content Studio (`/studio`, private)
- Password-protected (STUDIO_PASSWORD) via `src/middleware.ts`; noindex; excluded from sitemap/robots.
- Data: Neon Postgres via DATABASE_URL (Vercel Storage). Local dev without it uses PGlite in `./.studio-db` (gitignored). Tables are created automatically (`src/studio/db.ts`).
- AI is provider-agnostic (`src/studio/llm.ts`): any OpenAI-compatible API via LLM_BASE_URL / LLM_API_KEY (falls back to GROQ_API_KEY) / LLM_TAGGER_MODEL / LLM_ANALYST_MODEL / LLM_FALLBACK_MODEL. Prompts are versioned files in `src/studio/prompts/`.
- Code does all statistics (`src/studio/analysis.ts`); the AI only tags posts and explains computed numbers.
- Reports: Vercel Cron Mon (weekly) and Thu (mid-week) 03:30 UTC, added to `.vercel/output/config.json` by `scripts/vercel-crons.mjs` because the Astro adapter drops vercel.json crons.
