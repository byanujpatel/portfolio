// The shape of one language file. TypeScript complains when a language leaves something out or invents a name,
// so every list that belongs to other data (tools, links, dates) is a record with fixed names, never a numbered list.
export type Item = [title: string, text: string];

// The sections of the automation and apps pages. The names are also the #fragments in their addresses.
export type SectionId = "rag" | "multi-source" | "graph" | "memory" | "private-ai" | "fine-tuning" | "agents" | "websites";
export type Section = {
  title: string;
  ask: string; // a question a buyer would really ask
  text: string;
  limit: string; // where it stops
};
export type OfferId = "voice" | "automation" | "rag" | "memory" | "graph" | "private" | "agents" | "apps" | "team";
export type WorkId = "translation" | "knowledge" | "healthcare" | "ngo" | "vani" | "awaaz" | "smriti" | "alphaaudit";
export type ReasonId = "quick" | "sources" | "picked" | "finalist";
export type ScopeId = "prototype" | "production" | "cost";
export type PartId = "microphone" | "livekit" | "silero" | "saaras" | "sarvam" | "bulbul"; // the ids in ../data/parts.ts
export type DailyId = "vani" | "healthlabel" | "jan-aushadhi-sugam" | "smriti" | "avsar" | "awaaz"; // the slugs of `daily` in ../data/site.ts
// How far something got. `offer` means he takes the work on and has no public project to show for it yet.
export type Status = "demo" | "code" | "retired" | "live" | "team" | "offer" | "example" | "proposed";

export type Service = {
  name: string; // short name for links, menus and share pictures
  title: string;
  description: string;
  h1: string;
  lede: string;
  cards: Item[]; // what I can build
  faqs: Item[];
  end: Item; // the ask at the bottom of the page
};

export type Words = {
  examples: string;
  sampleAnswers: string;
  roles: string;
  sections: Record<SectionId, Section>;
  voiceExample: Omit<Section, "ask">;
  retrieval: Record<"cited" | "unknown" | "restricted", Item>;
  status: Record<Status, string>;
  family: Record<"see" | "sources" | "results" | "data" | "code", string>; // labels on the pages in ./family.ts
  ui: {
    skip: string;
    home: string;
    menu: string;
    close: string;
    language: string;
    offer: string; // shown on a page in another language: "This site is also in …"
    call: string; // short button in the header
    book: string;
    demos: string; // "See the demos"
    hi: string; // "Or say hi on"
    x: string;
    linkedin: string;
    copy: string;
    copied: string;
    noCopy: string;
    open: string; // "Open to freelance, contract and remote work worldwide"
    more: string; // label for the smaller links
    social: string;
    projects: string;
    story: string;
    guides: string;
    coffee: string;
    questions: string;
    related: string;
    can: string; // heading over the cards on a service page
    how: string; // heading over the three steps
    steps: [Item, Item, Item];
    limit: string; // "Good to know"
    tools: string; // "Tools I can work with"
    see: string; // "See projects"
    mine: string; // "{name}, one of my projects."
    watch: string; // "Watch the demo"
    fromStart: string;
    original: string;
    projectPage: string;
    askTitle: string;
    askLink: string;
    askLabel: string;
    askHint: string;
    askSend: string;
    tries: [string, string, string];
    reading: string;
    askFailed: string; // also the answer when the assistant can't be reached
  };
  hire: {
    name: string;
    title: string;
    description: string;
    h1: string;
    lede: string;
    does: string; // heading
    offers: Record<OfferId, Item>; // the tools and links are in ../data/hire.ts
    work: string; // heading
    jobs: Record<WorkId, Item>; // the years and links are in ../data/hire.ts
    why: string; // heading
    reasons: Record<ReasonId, Item>;
    video: string;
    post: string;
    said: string; // who said the quote below, and about what
    scope: Record<ScopeId, Item>;
    faqs: Item[];
    end: Item;
  };
};

// Every language but English also has these pages here. The English ones are in ../pages.
export type Local = Words & {
  nav: Record<"hire" | "voice" | "automation" | "apps", string>; // the header. Keep them short.
  home: {
    title: string;
    description: string;
    h1: string;
    intro: string;
    parts: Record<PartId, string>; // what each part of Vani does
    micro: string; // the first part’s name
    cap: string;
    code: string;
    services: string; // heading
    answers: Item; // the RAG and memory row in that list
    line: string; // one line for the hiring page in the list of services
    client: string; // heading
    clientHtml: string;
    clientNote: string;
    daily: string; // heading
    jobs: Record<DailyId, string>;
    why: string; // heading
    reasons: Record<"quick" | "sources", Item>;
    end: Item;
  };
  voice: Service;
  automation: Service;
  apps: Service;
};
