# byanujpatel.online — portfolio

Astro site (not Next.js), deployed on Vercel. Pages are static; only `src/pages/api/ask.ts` (the "Ask the portfolio" chat) runs on the server.

- Content and positioning come from `../KNOWLEDGE-BASE.md` (the source of truth for Anuj's identity, proof bank and approved wording). Don't invent metrics.
- AP government project: say "used by 10+ Andhra Pradesh government departments (at Tech Bharat AI)". Never "for the AP Government" alone, never link to it, and never call it open source.
- Name is "Anuj Patel"; location is "Works globally". Don't mention India in profile copy.
- Build: `npm run build` (runs `astro check` first).
