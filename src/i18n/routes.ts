// The one list of pages that exist in ten languages, and where each topic is explained.
// Pages, menus, the chat, the text files and the share pictures all read their addresses from here.
// scripts/routes.txt lists the same addresses by hand, so a page that goes missing fails the check.
export const langs = ["en", "de", "fr", "es", "it", "nl", "pt", "ja", "ko", "id"] as const;
export type Lang = (typeof langs)[number];
export type LocalLang = Exclude<Lang, "en">;
export const localLangs = langs.filter((lang): lang is LocalLang => lang !== "en");

export type Family = "rag" | "memory" | "graph" | "private";
export type PageKey = "home" | "hire" | "voice" | "automation" | "apps" | Family;

// A family gets its page once its words, example and share pictures are ready in all ten languages.
// Until then nothing can link to it: its topics lead to the section that covers them.
export const published: Record<Family, boolean> = { rag: true, memory: true, graph: false, private: false };
const isLive = (key: PageKey) => published[key as Family] ?? true;
const allKeys: PageKey[] = ["home", "hire", "voice", "automation", "apps", "rag", "memory", "graph", "private"];
export const pageKeys = allKeys.filter(isLive);

// The words people search for, as addresses. Don't change one after it is live without a redirect in vercel.json.
const slugs: Record<Lang, Record<Exclude<PageKey, "home">, string>> = {
  en: { hire: "freelance-ai-engineer", voice: "voice-ai-agents", automation: "ai-automation", apps: "ai-mvp-development", rag: "rag-development", memory: "ai-memory", graph: "graphrag-neo4j", private: "private-ai-deployment" },
  de: { hire: "ki-freelancer", voice: "ki-telefonassistent", automation: "ki-automatisierung", apps: "ki-agenten-und-apps", rag: "rag-entwicklung", memory: "ki-gedaechtnis", graph: "graphrag-neo4j", private: "ki-on-premises" },
  fr: { hire: "ingenieur-ia-freelance", voice: "agent-vocal-ia", automation: "automatisation-ia", apps: "agents-et-applications-ia", rag: "developpement-rag", memory: "memoire-ia", graph: "graphrag-neo4j", private: "ia-sur-site" },
  es: { hire: "desarrollador-ia-freelance", voice: "agente-de-voz-ia", automation: "automatizacion-con-ia", apps: "agentes-y-apps-de-ia", rag: "desarrollo-rag", memory: "memoria-ia", graph: "graphrag-neo4j", private: "ia-en-servidores-propios" },
  it: { hire: "ai-engineer-freelance", voice: "agenti-vocali-ai", automation: "automazione-ai", apps: "agenti-e-app-ai", rag: "sviluppo-rag", memory: "memoria-ia", graph: "graphrag-neo4j", private: "ia-su-server-privati" },
  nl: { hire: "freelance-ai-engineer", voice: "ai-telefoonassistent", automation: "ai-automatisering", apps: "ai-agents-en-apps", rag: "rag-ontwikkeling", memory: "ai-geheugen", graph: "graphrag-neo4j", private: "ai-op-eigen-servers" },
  pt: { hire: "engenheiro-de-ia-freelancer", voice: "atendimento-com-ia", automation: "automacao-com-ia", apps: "agentes-e-apps-de-ia", rag: "desenvolvimento-rag", memory: "memoria-ia", graph: "graphrag-neo4j", private: "ia-em-servidores-proprios" },
  ja: { hire: "freelance-ai-engineer", voice: "ai-phone-agent", automation: "ai-automation", apps: "ai-agents-and-apps", rag: "rag-development", memory: "ai-memory", graph: "graphrag-neo4j", private: "on-premise-ai" },
  ko: { hire: "freelance-ai-engineer", voice: "ai-phone-agent", automation: "ai-automation", apps: "ai-agents-and-apps", rag: "rag-development", memory: "ai-memory", graph: "graphrag-neo4j", private: "on-premise-ai" },
  id: { hire: "freelance-ai-engineer", voice: "ai-voice-agent", automation: "otomatisasi-ai", apps: "jasa-ai-agent", rag: "pengembangan-rag", memory: "memori-ai", graph: "graphrag-neo4j", private: "ai-di-server-sendiri" },
};
export const slugOf = (lang: Lang, key: Exclude<PageKey, "home">) => slugs[lang][key];
export const pagePath = (lang: Lang, key: PageKey) => {
  if (!isLive(key)) throw new Error(`The ${key} page isn’t published, so nothing should link to it. Use to("${lang}", …).`);
  return (lang === "en" ? "/" : `/${lang}/`) + (key === "home" ? "" : slugs[lang][key] + "/");
};

// The name of a share picture in public/social/
export const shareName = (lang: Lang, key: PageKey) => (lang === "en" ? (key === "home" ? "home" : slugs.en[key]) : `${lang}-${key}`);

// Where each topic is explained, best place first. The next one is used while that page isn't live.
type Place = { page: PageKey; id?: string };
const places = {
  hire: [{ page: "hire" }],
  voice: [{ page: "voice" }],
  automation: [{ page: "automation" }],
  apps: [{ page: "apps" }],
  agents: [{ page: "apps", id: "agents" }],
  websites: [{ page: "apps", id: "websites" }],
  rag: [{ page: "rag" }, { page: "automation", id: "rag" }],
  "multi-source": [{ page: "rag", id: "multi-source" }, { page: "automation", id: "multi-source" }],
  "multi-agent": [{ page: "rag", id: "multi-agent" }, { page: "apps", id: "agents" }],
  memory: [{ page: "memory" }, { page: "automation", id: "memory" }],
  supermemory: [{ page: "memory", id: "supermemory" }, { page: "automation", id: "memory" }],
  "voice-memory": [{ page: "memory", id: "voice" }, { page: "automation", id: "memory" }],
  graph: [{ page: "graph" }, { page: "automation", id: "graph" }],
  neo4j: [{ page: "graph", id: "neo4j" }, { page: "automation", id: "graph" }],
  graphrag: [{ page: "graph", id: "graphrag" }, { page: "automation", id: "graph" }],
  "private-ai": [{ page: "private" }, { page: "automation", id: "private-ai" }],
  "on-premises": [{ page: "private", id: "on-premises" }, { page: "automation", id: "private-ai" }],
  "phone-only": [{ page: "automation", id: "private-ai" }],
  "fine-tuning": [{ page: "automation", id: "fine-tuning" }],
} satisfies Record<string, Place[]>;
export type Topic = keyof typeof places;
export const topics = Object.keys(places) as Topic[];
export function to(lang: Lang, topic: Topic) {
  const { page, id } = (places[topic] as Place[]).find((place) => isLive(place.page))!;
  return pagePath(lang, page) + (id ? "#" + id : "");
}
