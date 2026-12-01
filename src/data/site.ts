// Single source of content for the site. Wording follows ../KNOWLEDGE-BASE.md.

export const site = {
  url: "https://www.byanujpatel.online",
  name: "Anuj Patel",
  role: "AI Engineer & Developer Advocate",
  availability: "Open to remote roles · Works globally",
  intro:
    "I build voice agents, RAG systems and AI agents that hold up with real users, and I explain them so developers and customers trust them.",
  email: "byanujpatel@gmail.com",
  bookingUrl: "https://cal.com/anuj-patel-xhrcwq/intro-call",
  coffeeUrl: "https://buymeacoffee.com/byanujpatel",
  photo: "", // set to "/anuj.jpg" once the photo is in public/
  title: "Anuj Patel | AI Engineer & Developer Advocate, Voice AI",
  description:
    "Anuj Patel builds real-time voice AI agents, AI agents and RAG systems. Shipped AI used by 10+ government departments. Live demos, code and client POCs.",
} as const;

export const socials = [
  { key: "linkedin", label: "LinkedIn", handle: "in/byanujpatel", href: "https://www.linkedin.com/in/byanujpatel" },
  { key: "x", label: "X", handle: "@byanujpatel", href: "https://x.com/byanujpatel" },
  { key: "github", label: "GitHub", handle: "byanujpatel", href: "https://github.com/byanujpatel" },
  { key: "substack", label: "Substack", handle: "Beyond the Demo", href: "https://byanujpatel.substack.com" },
  { key: "youtube", label: "YouTube", handle: "@byanujpatel", href: "https://www.youtube.com/@byanujpatel" },
  { key: "medium", label: "Medium", handle: "@byanujpatel", href: "https://byanujpatel.medium.com" },
] as const;

export const proof = [
  { value: "10+", label: "government departments use an AI platform I built" },
  { value: "10K+", label: "documents a week through that pipeline" },
  { value: "2–3 days", label: "from idea to a working prototype" },
] as const;

export const capabilities = [
  {
    title: "Build",
    text: "A working AI prototype in 2–3 days, then taken to production with evals, guardrails and human review.",
  },
  {
    title: "Explain",
    text: "Demos, tutorials, talks and workshops that help developers understand and adopt what you've built.",
  },
  {
    title: "Work with customers",
    text: "Scope the problem with them, ship something they can use, and turn their feedback into the next version.",
  },
] as const;

export type Project = {
  slug: string;
  name: string;
  meaning?: string;
  kind: string;
  oneLiner: string;
  problem: string;
  built: string;
  stack: string[];
  demo?: string;
  code?: string;
  live?: string;
};

export const projects: Project[] = [
  {
    slug: "vani",
    name: "Vani",
    meaning: "वाणी · speech",
    kind: "Real-time voice agent",
    oneLiner: "Speak in your own language and learn English through a live voice conversation.",
    problem: "Text-first AI leaves out people who would rather speak, especially across languages.",
    built:
      "A multilingual voice tutor: it detects the language you speak and replies in real time over a LiveKit session, with Sarvam AI handling speech in and out.",
    stack: ["LiveKit", "Sarvam AI", "Python", "LLMs"],
    demo: "https://x.com/byanujpatel/status/2089730103928598667",
    code: "https://github.com/byanujpatel/Sarvam-AI/tree/main/VANI-Project",
  },
  {
    slug: "smriti",
    name: "Smriti",
    meaning: "स्मृति · memory",
    kind: "Voice-first AI memory",
    oneLiner: "A health memory for seniors: speak, type or upload, then ask and get dated, cited answers.",
    problem: "Prescriptions, reports and doctor visits end up scattered across chats, PDFs and paper.",
    built:
      "A voice-first memory companion that records a health journey over months and answers questions with dates and citations. It can run fully offline.",
    stack: ["Python", "Groq Whisper", "Llama 3.3", "Supermemory"],
    demo: "https://www.loom.com/share/f6fe1c9af4114ef2beac02f61ad1bc37",
    code: "https://github.com/byanujpatel/Smriti-Health-Companion",
    live: "https://smriti-health-companion.onrender.com/",
  },
  {
    slug: "awaaz",
    name: "Awaaz",
    meaning: "आवाज़ · voice",
    kind: "Anonymous voice reports",
    oneLiner: "Speak up without anyone knowing it was you.",
    problem: "Most people never report a problem because they're afraid of being identified.",
    built:
      "You speak, a self-hosted speech and anonymity service removes names and identifying details, and the post goes out encrypted over Logos Messaging. No accounts and no central server.",
    stack: ["Expo / React Native", "TypeScript", "Parakeet STT", "Qwen on MLX", "Logos / Waku"],
    demo: "https://www.youtube.com/watch?v=tnFQhlZLNxo",
    code: "https://github.com/byanujpatel/Awaaz",
  },
];

export const production = {
  name: "AI translation platform",
  kind: "Production · Tech Bharat AI · Sep 2025 – Feb 2026",
  text:
    "Used by 10+ Andhra Pradesh government departments, with 200+ daily users and 10K+ documents a week. I engineered the LLM pipeline end to end: ingestion, inference, validation and human-in-the-loop feedback.",
  stack: ["Gemini", "Python", "LLM pipelines", "Human-in-the-loop"],
  note: "Client system. Numbers are shareable; the code is private.",
};

export const alsoShipped = [
  "Enterprise knowledge assistant that answers from private documents, with citations (RAG)",
  "OCR + LLM healthcare extraction at 95%+ accuracy",
];

export const channels = [
  {
    key: "substack",
    label: "Substack",
    title: "Beyond the Demo",
    text: "Weekly breakdowns of voice agents, RAG and agents: the code, the numbers and what broke.",
    href: "https://byanujpatel.substack.com",
    cta: "Subscribe",
  },
  {
    key: "youtube",
    label: "YouTube",
    title: "Build videos",
    text: "Demos and walkthroughs of what I build, from voice pipelines to agents.",
    href: "https://www.youtube.com/@byanujpatel",
    cta: "Watch",
  },
  {
    key: "medium",
    label: "Medium",
    title: "Guides",
    text: "Plain-English guides, like how RAG gives AI knowledge about your company.",
    href: "https://byanujpatel.medium.com",
    cta: "Read",
  },
  {
    key: "call",
    label: "Talks & workshops",
    title: "Teaching",
    text: "Talks for residency programs and hands-on AI workshops with 10x Impact Labs.",
    href: "https://cal.com/anuj-patel-xhrcwq/intro-call",
    cta: "Invite me",
  },
] as const;

export const roles = [
  "Developer Advocate / DevRel",
  "Solutions Engineer",
  "Forward-Deployed Engineer",
  "AI Engineer (voice & agents)",
] as const;

export const stack = [
  "Python", "FastAPI", "LangGraph", "LiveKit", "Sarvam AI", "pgvector", "AWS", "Gemini", "OpenAI", "Agno",
] as const;

export const faqs = [
  {
    q: "What roles is Anuj looking for?",
    a: "Remote roles with global teams: Developer Advocate or DevRel, Solutions or Forward-Deployed Engineer, and AI Engineer on voice or agent products.",
  },
  {
    q: "What has Anuj shipped to production?",
    a: "An AI translation platform used by 10+ Andhra Pradesh government departments (at Tech Bharat AI), with 200+ daily users and 10K+ documents a week. Also an enterprise RAG knowledge assistant with citations and an OCR + LLM healthcare extractor at 95%+ accuracy.",
  },
  {
    q: "How fast can Anuj build an AI prototype?",
    a: "Usually 2–3 days for a working proof of concept, and a week at most for more complex ones. Then it can be taken to production with evals, guardrails and human review.",
  },
  {
    q: "Can Anuj build real-time voice agents?",
    a: "Yes. Vani is a real-time multilingual voice agent built with LiveKit and Sarvam AI, and Smriti and Awaaz are voice-first apps. Each has a demo and public code.",
  },
  {
    q: "Does Anuj work remotely with global teams?",
    a: "Yes. He works remotely with teams anywhere, with overlap hours and async updates.",
  },
  {
    q: "How do I contact Anuj?",
    a: "Book a 15-minute intro call at cal.com/anuj-patel-xhrcwq/intro-call or email byanujpatel@gmail.com. He replies within a day.",
  },
] as const;

// Personality: the path so far. Every line is from Anuj's own LinkedIn / posts.
export const journey = [
  {
    when: "MSc",
    place: "Göttingen",
    coords: "51.54° N, 9.93° E",
    title: "Studied agriculture in Germany",
    lesson: "Systems thinking starts with soil, water and people, long before code.",
  },
  {
    when: "2022–23",
    place: "Frontend",
    coords: "React · Tailwind",
    title: "Learned to ship for real users",
    lesson: "Built client sites and grew their organic traffic 30% with technical SEO.",
  },
  {
    when: "2023–24",
    place: "The Himalayas",
    coords: "29.38° N, 79.45° E",
    title: "Revived 50+ mountain springs",
    lesson: "Led 200+ volunteers across 10+ villages. Spring flow rose 35–40% in a year. The system around the fix decides whether it lasts.",
  },
  {
    when: "2025–26",
    place: "AI engineering",
    coords: "RAG · agents · evals",
    title: "Took AI to production",
    lesson: "Enterprise RAG with citations, then a platform used by 10+ government departments at 10K+ documents a week.",
  },
  {
    when: "Now",
    place: "Voice AI, in public",
    coords: "LiveKit · Sarvam · open source",
    title: "Building AI that listens",
    lesson: "Real-time voice agents, shared openly, and explained so other developers can build on them.",
  },
] as const;

export const now = {
  updated: "2026-12-01",
  items: [
    "Building real-time voice agents and writing up what breaks in Beyond the Demo.",
    "Running a 30-day build-in-public experiment across LinkedIn, X, YouTube and Substack.",
    "Looking for a remote DevRel, Solutions or AI Engineer role with a global team.",
  ],
} as const;

export const offClock = [
  { title: "Mountains", text: "A year in the Himalayas taught me patience and how water actually moves." },
  { title: "Mentors", text: "Named a Super ADPList Learner (Jul–Sep 2026) for booking calls with people way ahead of me." },
  { title: "Strangers' stories", text: "Travellers who quit, got laid off, or just got bored, and ended up at the same hostel table in Jaipur." },
  { title: "Building in public", text: "Every build, failure and lesson goes out on LinkedIn, X and Substack." },
] as const;

// Tracked outbound links. Each /go/<key>/ page records a Vercel Analytics page view,
// then forwards the visitor. That gives per-destination click counts on the free plan.
export const goTargets: Record<string, { label: string; href: string }> = {
  call: { label: "Book a 15-min call", href: site.bookingUrl },
  coffee: { label: "Buy me a coffee", href: site.coffeeUrl },
  ...Object.fromEntries(socials.map((s) => [s.key, { label: s.label, href: s.href }])),
  ...Object.fromEntries(
    projects.flatMap((p) => [
      ...(p.demo ? [[`${p.slug}-demo`, { label: `${p.name} demo`, href: p.demo }]] : []),
      ...(p.code ? [[`${p.slug}-code`, { label: `${p.name} code`, href: p.code }]] : []),
      ...(p.live ? [[`${p.slug}-live`, { label: `${p.name} live app`, href: p.live }]] : []),
    ]),
  ),
};

export const go = (key: string) => `/go/${key}/`;
