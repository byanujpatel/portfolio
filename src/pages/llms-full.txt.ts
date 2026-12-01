import type { APIRoute } from "astro";
import { site, socials, proof, capabilities, projects, production, alsoShipped, channels, roles, stack, faqs, journey, now, offClock } from "../data/site";

export const prerender = true;

export const GET: APIRoute = () => {
  const body = `# ${site.name}: ${site.role}

${site.name} is an AI engineer and developer advocate who builds real-time voice AI agents, AI agents and RAG systems, ships client prototypes in 2–3 days, and publishes open-source builds and breakdowns. ${site.availability}.

${site.intro}

Portfolio: ${site.url}

## Proof
${proof.map((p) => `- ${p.value} ${p.label}`).join("\n")}

## What he can do for a team
${capabilities.map((c) => `- ${c.title}: ${c.text}`).join("\n")}

## Production work
- ${production.name} (${production.kind}): ${production.text} ${production.note}
${alsoShipped.map((a) => `- ${a}`).join("\n")}

## Projects
${projects
  .map(
    (p) => `### ${p.name} (${p.kind})
${p.oneLiner}
- Problem: ${p.problem}
- What he built: ${p.built}
- Stack: ${p.stack.join(", ")}
- Page: ${site.url}/projects/${p.slug}/
- Demo: ${p.demo}
- Code: ${p.code}${p.live ? `\n- Live: ${p.live}` : ""}`,
  )
  .join("\n\n")}

## Journey
${journey.map((j) => `- ${j.when} · ${j.place}: ${j.title}. ${j.lesson}`).join("\n")}

## Now (updated ${now.updated})
${now.items.map((i) => `- ${i}`).join("\n")}

## Off the clock
${offClock.map((o) => `- ${o.title}: ${o.text}`).join("\n")}

## Roles he fits
${roles.map((r) => `- ${r}`).join("\n")}

## Stack
${stack.join(", ")}

## Writing and talks
${channels.map((c) => `- ${c.label} (${c.title}): ${c.text} ${c.href}`).join("\n")}

## FAQ
${faqs.map((f) => `Q: ${f.q}\nA: ${f.a}`).join("\n\n")}

## Contact
- Book a 15-minute call: ${site.bookingUrl}
- Email: ${site.email}
${socials.map((s) => `- ${s.label}: ${s.href}`).join("\n")}
- Buy me a coffee: ${site.coffeeUrl}
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
