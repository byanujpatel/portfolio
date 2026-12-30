// The shape of one language file. TypeScript complains when a language leaves something out.
export type Item = [title: string, text: string];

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
  specialties: [Item, Item, Item, Item, Item]; // Same order as specialtyTargets in data/hire.ts.
  voiceExample: Item;
  retrieval: [Item, Item, Item]; // Cited, unknown, restricted.
  ui: {
    skip: string;
    home: string;
    menu: string;
    close: string;
    language: string;
    offer: string; // shown on a page in another language: "This site is also in …"
    call: string; // short button in the header
    book: string;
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
    offers: [Item, Item, Item, Item, Item, Item]; // same order as `offers` in ../data/hire.ts
    work: string; // heading
    jobs: [Item, Item, Item, Item, Item, Item, Item, Item]; // same order as `work` in ../data/hire.ts
    why: string; // heading
    reasons: [Item, Item, Item, Item, Item];
    video: string;
    post: string;
    said: string; // who said the quote below, and about what
    faqs: Item[];
    end: Item;
  };
};

// Every language but English also has these pages here. The English ones are in ../pages.
export type Local = Words & {
  nav: [string, string, string, string]; // header: hire, voice, automation, apps. Keep them short.
  home: {
    title: string;
    description: string;
    h1: string;
    intro: string;
    parts: [string, string, string, string, string, string]; // what each part of Vani does
    micro: string; // the first part’s name
    cap: string;
    code: string;
    services: string; // heading
    line: string; // one line for the hiring page in the list of services
    client: string; // heading
    clientHtml: string;
    clientNote: string;
    daily: string; // heading
    jobs: [string, string, string, string, string, string]; // same order as `daily` in ../data/site.ts
    why: string; // heading
    reasons: [Item, Item, Item];
    end: Item;
  };
  voice: Service;
  automation: Service;
  apps: Service;
};
