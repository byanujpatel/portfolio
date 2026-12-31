// Everything on the site as plain text, for AI search and assistants. Built from the same data as the pages.
import type { APIRoute } from "astro";
import { articles } from "../data/articles";
import { site, socials, client, daily, experience, faqs, journey, now, offClock, services, guides, dailyYou } from "../data/site";
import { offerIds, offers, progress, proof, quote, sectionIds, sections, work, workIds, workStatus } from "../data/hire";
import { findProject, plain, projects, projectPath, toolIndex } from "../data/projects";
import { applications, plain as noLinks, rolePath } from "../data/portfolio";
import { about, bare, localLangs, locals, pageKeys, pagePath, to, words, type LocalLang, type PageKey } from "../i18n";

export const prerender = true;
const page = (path: string) => site.url + path;
const { hire, status } = words.en;
const links: Record<string, string> = { picked: ` Video: ${proof.residency}`, finalist: ` Post: ${proof.hackathon}` };
// The work behind a service, and how far it got
const shows = (project?: string) =>
  project ? `Shown by ${project === dailyYou.slug ? dailyYou.name : findProject(project).name} (${status[progress[project]]}): ${page(projectPath(project))}` : `${status.offer}.`;

const wordsOf = (lang: LocalLang, key: PageKey) => locals[lang][key as "home"];

export const GET: APIRoute = () => {
  const body = `# ${site.name}: ${site.role}

${site.about} Most prototypes take 2–3 days. ${site.availability}.

Several people share this name. He is ${site.which.replace(/^The/, "the")}

## Hire him
Freelance, contract or remote, worldwide. Hiring page: ${page(pagePath("en", "hire"))}

What he can be hired for, and tools he can work with:
${offerIds
  .map((id) => {
    const { tools, topic, project, job } = offers[id];
    return `- ${hire.offers[id].join(": ")} Tools: ${tools.join(", ")}. ${job ? `Shown by ${hire.jobs[job][0].toLowerCase()} (${status[workStatus(job)]}).` : shows(project)}${topic ? ` More: ${page(to("en", topic))}` : ""}`;
  })
  .join("\n")}

What a project includes, and what it costs:
${Object.values(hire.scope).map((item) => `- ${item.join(": ")}`).join("\n")}

Projects he has worked on, in one line each:
${workIds.map((id) => `- ${hire.jobs[id][0]} (${work[id].when}): ${hire.jobs[id][1]} ${status[workStatus(id)]}.`).join("\n")}

Why hire him, in his words:
${Object.entries(hire.reasons).map(([id, item]) => `- ${item.join(": ")}${links[id] ?? ""}`).join("\n")}
- Yeh Ek Soch Foundation, on LinkedIn, after three months with two AI Changemakers (he was one of them): “${quote}” ${proof.foundation}

Questions people ask before hiring him, answered in his words:

${hire.faqs.map(([q, a]) => `Q: ${q}\nA: ${noLinks(a)}`).join("\n\n")}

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

${sectionIds
  .map((id) => {
    const { title, ask, text, limit } = words.en.sections[id];
    return `### ${title}\nA buyer might ask: ${ask}\n${text}\nGood to know: ${limit}\n${shows(sections[id].project)}\nPage: ${page(to("en", sections[id].topic))}`;
  })
  .join("\n\n")}

## Guides he has written
${guides.map((g) => `- ${g.title} (updated ${g.updated}): ${g.description} ${page(`/guides/${g.slug}/`)}`).join("\n")}

## Articles he wrote elsewhere
${articles.map((a) => `- ${a.title} (${a.platform}${a.posted ? ", " + a.posted : ""}): ${a.summary} ${a.url}`).join("\n")}

## Roles he is looking for
${applications.map((r) => `- ${r.title}: ${r.intro} ${page(rolePath(r.slug))}`).join("\n")}

## Content
- Demos, guides and launch videos, and posts about what he builds on LinkedIn and X. ${page("/guides/")}

## His story, in his words
${journey.map((j) => `- ${j.when}: ${j.text}`).join("\n")}

## Now (updated ${now.updated})
${now.items.map((i) => `- ${i}`).join("\n")}

## Outside work
${offClock.map((o) => `- ${o.title}: ${o.text}`).join("\n")}

## FAQ
${faqs.map((f) => `Q: ${f.q}\nA: ${f.a}`).join("\n\n")}

## In other languages
${localLangs
  .map((lang) => {
    const rest = locals[lang];
    return `### ${about[lang].name}\n${pageKeys.map((key) => `- ${wordsOf(lang, key).title}: ${wordsOf(lang, key).description} ${page(pagePath(lang, key))}`).join("\n")}
${sectionIds.map((id) => `- ${rest.sections[id].title} ${page(to(lang, sections[id].topic))}`).join("\n")}`;
  })
  .join("\n\n")}

## Contact
- Book a 15-minute call: ${site.bookingUrl}
- Email: ${site.email}
${socials.map((s) => `- ${s.label}: ${s.href}`).join("\n")}
- Buy him a coffee: ${site.coffeeUrl}
`;
  return new Response(bare(body), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
