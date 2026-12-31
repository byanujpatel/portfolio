// Everything on the site that isn't a project. Wording follows ../AGENT-CONTEXT.md.
// Projects live in ./projects.ts.
import type { Topic } from "../i18n/routes.ts";
import { projects, dailyYou } from "./projects.ts";
export { projects, dailyYou };

export const site = {
  url: "https://www.byanujpatel.online",
  name: "Anuj Patel",
  handle: "byanujpatel",
  role: "Freelance AI Engineer & Developer Advocate",
  availability: "Open to freelance, contract and remote work worldwide",
  intro:
    "I’m Anuj Patel, a freelance AI engineer and developer advocate. I build Hindi-English voice agents and help teams find answers in their documents, databases and past conversations.",
  // Who he is in one sentence, for search and AI tools. Use the same sentence on every profile.
  about:
    "Anuj Patel is a freelance AI engineer and developer advocate who builds voice agents, automates workflows and creates RAG systems that cite their sources.",
  // Several people share his name. This tells Google and AI tools which one he is.
  which: "The freelance AI engineer and developer advocate known online as @byanujpatel.",
  photo: "/shots/awaaz-talk.webp", // the picture of him that Google can use
  email: "byanujpatel@gmail.com",
  bookingUrl: "https://cal.com/anuj-patel-xhrcwq/intro-call",
  coffeeUrl: "https://buymeacoffee.com/byanujpatel",
  repos: "https://github.com/byanujpatel?tab=repositories",
  title: "Anuj Patel | Freelance AI Engineer: Voice AI & Automation",
  description:
    "Anuj Patel is a freelance AI engineer and developer advocate. Explore Hindi-English voice agents, AI automation and RAG systems with demos and code.",
} as const;

export const socials = [
  { key: "linkedin", label: "LinkedIn", handle: "in/byanujpatel", href: "https://www.linkedin.com/in/byanujpatel" },
  { key: "x", label: "X", handle: "@byanujpatel", href: "https://x.com/byanujpatel" },
  { key: "github", label: "GitHub", handle: "byanujpatel", href: "https://github.com/byanujpatel" },
  { key: "substack", label: "Substack", handle: "Beyond the Demo", href: "https://byanujpatel.substack.com" },
  { key: "youtube", label: "YouTube", handle: "@byanujpatel", href: "https://www.youtube.com/@byanujpatel" },
  { key: "medium", label: "Medium", handle: "@byanujpatel", href: "https://byanujpatel.medium.com" },
] as const;

// Client work. Numbers can be shared. How it works, the code and screenshots can't.
export const client = {
  name: "Document translation platform",
  html: "At Tech Bharat AI, I worked on a document translation platform used by <b>10+ Andhra Pradesh government departments</b>, with <b>10K+ documents a week</b> and <b>200+ daily users</b>.",
  text: "A document translation platform used by 10+ Andhra Pradesh government departments (at Tech Bharat AI), with 10K+ documents a week and 200+ daily users.",
  note: "Client project. The code stays private.",
} as const;

// Company names appear in this list and in the folded answers below. Attribute the translation platform to Tech Bharat AI wherever it appears.
// `short` is for the home and role pages. /my-story/ shows `text` and `how` as well.
export const experience = [
  {
    company: "Stealth AI startup",
    short: "AI engineering and DevRel",
    text: "AI engineering and DevRel for an agentic testing platform",
    how: "Remote",
    when: "2026 to now",
  },
  {
    company: "Infolanze",
    short: "AI website generator and knowledge assistant",
    text: "AI website generator, and a knowledge assistant that cites sources",
    how: "Full time",
    when: "2025–2026",
  },
  {
    company: "Tech Bharat AI",
    short: "Document translation platform",
    text: "Document translation platform for a client",
    how: "Remote, fellowship-style",
    when: "2025–2026",
  },
  {
    company: "10x Impact Labs",
    short: "Healthcare data extraction",
    text: "Healthcare data extraction with OCR and LLMs",
    how: "Full time",
    when: "2025",
  },
  {
    company: "SBI Foundation",
    short: "Brought 50+ mountain springs back to life",
    text: "Led 200+ volunteers and brought 50+ mountain springs back to life",
    how: "On site, Himalayas",
    when: "2023–2024",
  },
] as const;

// Home page: everyday jobs, and the app that does each one. `how` is for the text files AI tools read.
export const daily = [
  { slug: "vani", job: "Practise English out loud", how: "Vani talks with you in Hindi and English" },
  { slug: "healthlabel", job: "Know what’s in your food", how: "HealthLabel reads the label and rates it" },
  { slug: "jan-aushadhi-sugam", job: "Pay less for medicine", how: "Jan Aushadhi Sugam finds the cheaper generic" },
  { slug: "smriti", job: "Remember what the doctor said", how: "Smriti answers with the date of the visit" },
  { slug: "avsar", job: "Find a job near you", how: "Avsar finds them and flags the fake ones" },
  { slug: "awaaz", job: "Speak up about a problem", how: "Awaaz doesn’t need your name" },
] as const;

// Service pages. Each one targets one kind of search (see ../AGENT-CONTEXT.md §5, "Search keywords").
export const services = [
  {
    slug: "voice-ai-agents",
    name: "Voice AI agents",
    text: "AI receptionists and voice agents that answer, book and hand over to a person, in your customers’ language.",
  },
  {
    slug: "ai-automation",
    name: "AI automation",
    text: "Workflows in n8n, Make or Python, RAG pipelines and document processing a person can check.",
  },
  {
    slug: "ai-mvp-development",
    name: "AI agents, SaaS and MVPs",
    text: "From an idea to an AI app people use. A working version in 2–3 days, then production.",
  },
] as const;

// Guides published on this site (src/pages/guides/<slug>.astro). Newest first.
export type Guide = {
  slug: string;
  title: string; // <title> without the " | Anuj Patel" suffix
  heading: string; // h1
  description: string;
  published: string; // YYYY-MM-DD
  updated: string; // YYYY-MM-DD
  minutes: number;
  topics: string[];
  service: Topic; // the service it belongs to. Both link to each other
  ask: string; // over the call button at the end
};

export const guides: Guide[] = [
  {
    slug: "rag-evidence-and-retries",
    title: "RAG With Conflicting Sources: Evidence & Retries",
    heading: "When RAG sources disagree: choosing evidence and retrying",
    description:
      "How a RAG system picks its sources, handles two that disagree, says when it found nothing, and retries with a limit. With code and a test you can run.",
    published: "2026-12-31",
    updated: "2026-12-31",
    minutes: 6,
    topics: ["RAG", "Conflicting sources", "Access rights", "Retries"],
    service: "rag",
    ask: "Want answers from your own documents?",
  },
  {
    slug: "voice-ai-agents-indian-languages",
    title: "Voice AI Agents for Indian Languages: Hindi Guide",
    heading: "Voice AI agents for Indian languages: building a Hindi agent",
    description:
      "How to build a voice AI agent that speaks Hindi and other Indian languages with LiveKit and Sarvam AI: the pipeline, Hinglish, and what I learned building Vani.",
    published: "2026-12-29",
    updated: "2026-12-29",
    minutes: 8,
    topics: ["Voice AI", "Indian languages", "Sarvam AI", "LiveKit"],
    service: "voice",
    ask: "Building a voice agent?",
  },
  {
    slug: "voice-agent-turn-detection",
    title: "Turn Detection in Voice AI Agents, Explained",
    heading: "Why voice agents interrupt you: turn detection, explained",
    description:
      "Why voice agents cut people off or pause too long, how silence-based endpointing works, and what LiveKit’s turn detector does differently. With code.",
    published: "2026-12-29",
    updated: "2026-12-29",
    minutes: 6,
    topics: ["Voice AI", "LiveKit", "Turn detection"],
    service: "voice",
    ask: "Building a voice agent?",
  },
];

export const roles = ["Founding AI Engineer", "Forward-Deployed Engineer", "Developer Advocate"] as const;

// Shown folded on /my-story/. Each one is something people search for, so merge them but don't drop a topic.
export const faqs = [
  {
    q: "Who is Anuj Patel?",
    a: "Anuj Patel is a freelance AI engineer and developer advocate who taught himself to code. He builds voice agents like Vani, automates workflows and creates RAG systems that cite their sources. He works with teams anywhere and makes content about what he builds. Online he is @byanujpatel.",
  },
  {
    q: "What does Anuj build?",
    a: "Voice agents, AI automation and RAG systems that cite their sources. Vani is a voice tutor for Hindi and English. HealthLabel rates a food label. Jan Aushadhi Sugam finds cheaper versions of a medicine. Each one has its code on GitHub.",
  },
  {
    q: "What has Anuj shipped to production?",
    a: "A document translation platform used by 10+ Andhra Pradesh government departments (at Tech Bharat AI), with 200+ daily users and 10K+ documents a week. Also a company knowledge assistant that cites its sources, and healthcare data extraction with OCR and LLMs at 10x Impact Labs.",
  },
  {
    q: "How did Anuj get into AI?",
    a: "AI was booming and he was curious, so he taught himself and got hooked on coding on the way. Before that he studied agriculture at the University of Göttingen. After a year in the Himalayas, he came back to build AI and started working with startups.",
  },
  {
    q: "What did Anuj do in the Himalayas?",
    a: "He worked with SBI Foundation and led 200+ volunteers across 10+ villages. Together they brought 50+ mountain springs back to life, and spring flow rose 35–40% in a year.",
  },
  {
    q: "Is Anuj available for freelance work or a job?",
    a: "Yes, to both. He freelances and takes contract work: voice agents, AI automation, RAG, AI memory, GraphRAG with Neo4j, AI agents, websites, private AI on your own servers and fine-tuning. He is also looking for a remote role as a Founding AI Engineer, Forward-Deployed Engineer or Developer Advocate. He works with teams anywhere, with overlap hours and async updates.",
  },
  {
    q: "How fast can Anuj build an AI app?",
    a: "A working version usually takes 2–3 days, and a week at most for harder ones. Then he takes it to production.",
  },
  {
    q: "How do I contact Anuj?",
    a: "Book a 15-minute call at cal.com/anuj-patel-xhrcwq/intro-call, say hi on X or LinkedIn (@byanujpatel), or email byanujpatel@gmail.com.",
  },
] as const;

// The story, one line a step and no organization names (Anuj, 2026-12-29).
// The facts behind it are in the faqs above and in `experience`.
export const journey = [
  { when: "Before code", text: "Studied agriculture in Germany." },
  { when: "2022–23", text: "Got curious about AI and hooked on coding." },
  { when: "2023–24", text: "Moved to the Himalayas and helped bring 50+ springs back to life." },
  { when: "2025", text: "Started working with startups." },
  { when: "Now", text: "I build AI apps, freelance and share what I make." },
] as const;

// For the site chat and /llms-full.txt. The pages end the timeline with "Now" instead.
export const now = {
  updated: "2026-12-31",
  items: [
    "Building voice agents and AI automation, and sharing what I learn on LinkedIn and X.",
    "Taking on freelance and contract work: voice agents, AI automation, RAG, AI memory, AI agents and websites.",
    "Also looking for a remote role as a Founding AI Engineer, Forward-Deployed Engineer or Developer Advocate.",
  ],
} as const;

export const offClock = [
  { title: "Mountains", text: "For over a year, my office had a mountain view." },
  {
    title: "Mentors",
    text: "Named a Super ADPList Learner (Jul–Sep 2026) for booking calls with people way ahead of me.",
  },
  {
    title: "Strangers’ stories",
    text: "Travellers who quit, got laid off or just got bored, and ended up at the same hostel table.",
  },
] as const;

// Tracked outbound links. Each /go/<key>/ page records a Vercel Analytics page view,
// then forwards the visitor. That gives per-destination click counts on the free plan.
export const goTargets: Record<string, { label: string; href: string }> = {
  call: { label: "Book a 15-minute call", href: site.bookingUrl },
  coffee: { label: "Buy me a coffee", href: site.coffeeUrl },
  ...Object.fromEntries(socials.map((s) => [s.key, { label: s.label, href: s.href }])),
  ...Object.fromEntries(
    projects.flatMap((p) => [
      ...(p.demo ? [[`${p.slug}-demo`, { label: `${p.name} demo`, href: p.demo.source }]] : []),
      ...(p.apk ? [[`${p.slug}-apk`, { label: `${p.name} for Android`, href: p.apk }]] : []),
      ...(p.code ? [[`${p.slug}-code`, { label: `${p.name} code`, href: p.code }]] : []),
    ]),
  ),
  "the-daily-you-demo": { label: "The Daily You demo", href: dailyYou.demo.source },
  "the-daily-you-live": { label: "The Daily You", href: dailyYou.url },
  // The live app is retired. Old links now land on the project page.
  "smriti-live": { label: "Smriti", href: site.url + "/projects/smriti/" },
};

export const go = (key: string) => `/go/${key}/`;
