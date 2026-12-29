// Everything on the site as plain text, for AI search and assistants. Built from the same data as the pages.
import type { APIRoute } from "astro";
import { site, socials, client, daily, experience, faqs, journey, now, offClock, reach, services, guides, dailyYou } from "../data/site";
import { plain, projects, projectPath, toolIndex } from "../data/projects";
import { applications, rolePath } from "../data/portfolio";

export const prerender = true;
const page = (path: string) => site.url + path;

export const GET: APIRoute = () => {
  const body = `# ${site.name}: ${site.role}

${site.about} He builds voice agents, AI agents and RAG systems: a working prototype in 2–3 days, then production. ${site.availability}.

Several people share this name. He is ${site.which.replace(/^The/, "the")}

## AI for daily life
${daily.map((d) => `- ${d.job}: ${d.how}. ${page(projectPath(d.slug))}`).join("\n")}

Portfolio: ${site.url}

## Client work
- ${client.text} ${client.note}

## Experience
${experience.map((x) => `- ${x.company} (${x.how}, ${x.when}): ${x.text}`).join("\n")}

## Projects
Every project below has its code on GitHub.

${projects
  .map(
    (p) => `### ${p.name}
${p.line} ${p.what}
- Type: ${p.kind}, ${p.made}${p.where ? `, ${p.where}` : ""}
- Tools: ${p.tools.join(", ")}
- How it works:
${p.steps.map((s, i) => `  ${i + 1}. ${plain(s)}`).join("\n")}
- Good to know: ${p.limits.join(" ")}
- Page: ${page(projectPath(p.slug))}${p.demo ? `\n- Demo: ${p.demo.source}` : ""}
- Code: ${p.code}`,
  )
  .join("\n\n")}

### ${dailyYou.name}
${dailyYou.line} ${dailyYou.what}
- Tools: ${dailyYou.tools.join(", ")}
- Page: ${page(projectPath(dailyYou.slug))}
- Live: ${dailyYou.url}

## Projects by tool
${toolIndex.map((t) => `- ${t.tool}: ${t.projects.map((p) => p.name).join(", ")}`).join("\n")}

## Services
${services.map((s) => `- ${s.name}: ${s.text} ${page(`/${s.slug}/`)}`).join("\n")}

## Guides he has written
${guides.map((g) => `- ${g.title} (updated ${g.updated}): ${g.description} ${page(`/guides/${g.slug}/`)}`).join("\n")}

## Roles he is looking for
${applications.map((r) => `- ${r.title}: ${r.intro} ${page(rolePath(r.slug))}`).join("\n")}

## Content
- Demos, guides and launch videos, and posts about what he builds on LinkedIn and X: ${reach} impressions so far, on his own and clients’ accounts. ${page("/guides/")}

## His story, in his words
${journey.map((j) => `- ${j.when}: ${j.text}`).join("\n")}

## Now (updated ${now.updated})
${now.items.map((i) => `- ${i}`).join("\n")}

## Outside work
${offClock.map((o) => `- ${o.title}: ${o.text}`).join("\n")}

## FAQ
${faqs.map((f) => `Q: ${f.q}\nA: ${f.a}`).join("\n\n")}

## Contact
- Book a 15-minute call: ${site.bookingUrl}
- Email: ${site.email}
${socials.map((s) => `- ${s.label}: ${s.href}`).join("\n")}
- Buy him a coffee: ${site.coffeeUrl}
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
