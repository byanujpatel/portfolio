// Everything on the site as plain text, for AI search and assistants. Built from the same data as the pages.
import type { APIRoute } from "astro";
import { missed } from "../../public/examples/invoices/results.json" with { type: "json" };
import { articles } from "../data/articles";
import { site, socials, client, daily, experience, faqs, journey, now, offClock, services, guides, dailyYou } from "../data/site";
import { offerIds, offers, progress, proof, quote, sectionIds, sections, statusOf, work, workIds, workStatus } from "../data/hire";
import { findProject, plain, projects, projectPath, toolIndex } from "../data/projects";
import { applications, plain as noLinks, rolePath } from "../data/portfolio";
import { families } from "../data/families";
import { about, bare, localLangs, locals, pageKeys, pagePath, to, words, type LocalLang, type PageKey } from "../i18n";
import { familyWords, liveFamilies, type FamilyWords } from "../i18n/families";
import { proofWords } from "../i18n/proof";

export const prerender = true;
const page = (path: string) => site.url + path;
const { hire, status } = words.en;
const links: Record<string, string> = { picked: ` Video: ${proof.residency}`, finalist: ` Post: ${proof.hackathon}` };
// The work behind a service, and how far it got
const shows = (item: Parameters<typeof statusOf>[0]) =>
  item.project ? `Shown by ${item.project === dailyYou.slug ? dailyYou.name : findProject(item.project).name} (${status[progress[item.project]]}): ${page(projectPath(item.project))}` : `${status[statusOf(item)]}.`;

const { invoice, website } = proofWords("en");
const wordsOf = (lang: LocalLang, key: PageKey) => {
  const family = liveFamilies.find((name) => name === key);
  return family ? familyWords(family, lang) : locals[lang][key as "home"];
};
// The pages about one service: what a buyer asks, the parts, the example with its answers, and the questions
const inDepth = liveFamilies.map((key) => {
  const copy: FamilyWords = familyWords(key, "en");
  const { cases, folder } = families[key];
  return `### ${copy.name}
${copy.lede} Page: ${page(pagePath("en", key))}
A buyer might ask: ${copy.ask}
${copy.reply}

${Object.values(copy.parts).map((part) => `- ${part.title}: ${part.text} Good to know: ${part.limit}`).join("\n")}

Example. ${copy.example.intro}
${Object.entries(cases).map(([name, got]) => { const { who, ask, answer, note } = copy.example.cases[name]; return `- ${who ? who + ": " : ""}“${ask}” ${answer}${got.from.length ? ` Sources: ${got.from.join(", ")}.` : ""}${note ? " " + note : ""}`; }).join("\n")}
${copy.example.after}
All results: ${page(folder + "results.txt")}

${copy.faqs.map(([q, a]) => `Q: ${q}\nA: ${noLinks(a)}`).join("\n\n")}`;
}).join("\n\n");

export const GET: APIRoute = () => {
  const body = `# ${site.name}: ${site.role}

${site.about} Most prototypes take 2–3 days. ${site.availability}.

Several people share this name. He is ${site.which.replace(/^The/, "the")}

## Hire him
Freelance, contract or remote, worldwide. Hiring page: ${page(pagePath("en", "hire"))}

What he can be hired for, and tools he can work with:
${offerIds
  .map((id) => {
    const { tools, topic, job } = offers[id];
    return `- ${hire.offers[id].join(": ")} Tools: ${tools.join(", ")}. ${job ? `Shown by ${hire.jobs[job][0].toLowerCase()} (${status[workStatus(job)]}).` : shows(offers[id])}${topic ? ` More: ${page(to("en", topic))}` : ""}`;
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
- Good to know: ${p.limits.join(" ")}${p.closer ? `\n- ${p.closer.title}. ${p.closer.intro}\n${p.closer.points.map(([name, html]) => `  - ${name}: ${noLinks(html)}`).join("\n")}` : ""}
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

### ${invoice.title}
${invoice.intro} ${status.example}.
${Object.values(invoice.steps).map(([name, text], i) => `${i + 1}. ${name}. ${text}`).join("\n")}
${Object.entries(invoice.checklist.rows).map(([id, [situation, out]]) => `- ${situation}: ${missed.includes(id) ? invoice.miss + " " : ""}${out}.`).join("\n")}
${invoice.after}
Page: ${page(pagePath("en", "automation") + "#invoice")} All results: ${page("/examples/invoices/results.txt")}

### ${website.title}
${Object.values(website.parts).map(([name, text]) => `- ${name}: ${text}`).join("\n")}

${sectionIds
  .map((id) => {
    const { title, ask, text, limit } = words.en.sections[id];
    return `### ${title}\nA buyer might ask: ${ask}\n${text}\nGood to know: ${limit}\n${shows(sections[id])}\nPage: ${page(to("en", sections[id].topic))}`;
  })
  .join("\n\n")}

## Services in depth

${inDepth}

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
