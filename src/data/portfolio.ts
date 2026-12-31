import type { Shelf } from "./articles";
import { roles, site } from "./site";

// The three role pages. These are positions Anuj is looking for.
type Role = { slug: string; title: string; search?: string; intro: string; projects: string[]; reading?: Shelf["id"]; proof: { q: string; a: string; link: string; href: string }[] };
export const applications: Role[] = [
  {
    slug: "founding-ai-engineer",
    title: roles[0],
    intro: "I build a first version, put it in front of people and work through the parts that break.",
    projects: ["vani", "alphaaudit", "smriti"],
    proof: [
      {
        q: "How soon is there something to try?",
        a: "Usually 2–3 days. We agree on one task first, so you can tell whether it worked.",
        link: "How I build a first version",
        href: "/ai-mvp-development/",
      },
      {
        q: "Has your work run in production?",
        a: "Yes. At Tech Bharat AI, I worked on a document translation platform used by 10+ Andhra Pradesh government departments, with 10K+ documents a week.",
        link: "See client work",
        href: "/projects/#client",
      },
      {
        q: "How do you check an AI answer?",
        a: "I make it show where the answer came from. Smriti is told to give the date of the note behind each answer, or to say it has no record.",
        link: "See Smriti",
        href: "/projects/smriti/",
      },
    ],
  },
  {
    slug: "forward-deployed-engineer",
    title: roles[1],
    intro: "I work with customers, find where the work gets stuck and build something they can use.",
    projects: ["awaaz", "avsar", "content-repurposing-engine"],
    proof: [
      {
        q: "Can you work around a hard constraint?",
        a: "Yes. Awaaz sends a voice report from phone to phone with no internet, and I showed it live.",
        link: "Watch Awaaz",
        href: "/projects/awaaz/#demo",
      },
      {
        q: "How do you agree on what good looks like?",
        a: "I ask to see the last example that went wrong, then we agree on what you’d need to see to trust the output.",
        link: "How I build a first version",
        href: "/ai-mvp-development/",
      },
      {
        q: "Who has the final say?",
        a: "A person does. When the tool isn’t sure, someone checks the result before it moves on.",
        link: "How I approach automation",
        href: "/ai-automation/",
      },
    ],
  },
  {
    slug: "developer-advocate",
    title: roles[2],
    search: "Developer Advocate for Voice AI",
    intro: "I build with your product, make the demo and tell you where developers get stuck.",
    projects: ["awaaz", "vani", "trendchain-ai"],
    reading: "devrel",
    proof: [
      {
        q: "Can you demo it live?",
        a: "Yes. I presented Awaaz live with two phones, and the code behind it is on GitHub.",
        link: "See the presentation",
        href: "/projects/awaaz/#demo",
      },
      {
        q: "Can you build, or only talk about it?",
        a: "I build first. My voice agent guides come from making Vani with LiveKit and Sarvam AI.",
        link: "Read the Hindi voice agent guide",
        href: "/guides/voice-ai-agents-indian-languages/",
      },
      {
        q: "Do people see what you post?",
        a: "Yes. One LinkedIn post in December 2026 reached 97K impressions. I also write on Medium and Substack.",
        link: "See my posts",
        href: "/guides/",
      },
      {
        q: "What have you launched?",
        a: "The Daily You, with its own launch video. In five days it had 107 visits from 10 countries, and someone bought me a coffee.",
        link: "Read the launch notes",
        href: "/guides/#first-coffee",
      },
    ],
  },
];
export const rolePath = (slug: string) => "/roles/" + slug + "/";

export const personId = { "@id": site.url + "/#person" };
export const trail = (items: string[][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: site.url + path,
  })),
});
export const crumbs = (...items: string[][]) => trail([["Home", "/"], ...items]);
export const collection = (name: string, path: string, items: string[][]) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      name,
      url: site.url + path,
      author: personId,
      mainEntity: {
        "@type": "ItemList",
        itemListElement: items.map(([name, path], i) => ({
          "@type": "ListItem",
          position: i + 1,
          name,
          url: path.startsWith("/") ? site.url + path : path,
        })),
      },
    },
    crumbs([name, path]),
  ],
});
export const faqSchema = (faqs: readonly { q: string; a: string }[]) => ({
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
});
// An answer without its tags, for the FAQ data and the text files AI tools read.
export const plain = (html: string) =>
  html
    .replace(/<\/?(a|b|strong)\b[^>]*>/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/[ \n\t]+/g, " ")
    .trim();
