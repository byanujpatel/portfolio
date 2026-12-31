// What people can hire him for, the work behind it and the proof. The words are in ../i18n, under the same names.
// Tools: n8n, Make, Vapi, Retell AI, Twilio, ElevenLabs and Neo4j are what he offers to build with (Anuj, 2026-12-30 and 2026-12-31).
// These are offers, so keep them apart from past work.
import { published, type Family, type Topic } from "../i18n/routes.ts";
import type { OfferId, SectionId, Status, WorkId } from "../i18n/words.ts";

// How far each project got. Everything that names one shows this next to it.
export const progress: Record<string, Status> = {
  vani: "demo",
  awaaz: "demo",
  smriti: "retired",
  alphaaudit: "code",
  "content-repurposing-engine": "demo",
  "the-daily-you": "live",
};

// `topic` is the next step, `project` or `job` the work that shows it. `example` is the page with an example on invented data.
// Without any of them it is only an offer, and the page says so.
type Offer = { tools: string[]; topic?: Topic; project?: string; job?: WorkId; example?: Family };
export const offers: Record<OfferId, Offer> = {
  voice: { tools: ["LiveKit", "Vapi", "Retell AI", "Twilio", "ElevenLabs"], topic: "voice", project: "vani" },
  automation: { tools: ["n8n", "Make", "Python"], topic: "automation", project: "content-repurposing-engine" },
  rag: { tools: ["LangChain", "pgvector", "OCR"], topic: "rag", project: "smriti" },
  memory: { tools: ["Supermemory", "FastAPI"], topic: "memory", project: "smriti" },
  graph: { tools: ["Neo4j", "Cypher"], topic: "graph", example: "graph" },
  private: { tools: ["MLX", "FastAPI", "Docker"], topic: "private-ai", project: "awaaz" },
  agents: { tools: ["LangGraph", "Agno", "MCP"], topic: "agents", project: "alphaaudit" },
  apps: { tools: ["React", "FastAPI", "Supabase"], topic: "websites", project: "the-daily-you" },
  team: { tools: ["Python", "TypeScript", "AWS"], job: "translation" }, // the roles are on the hiring page itself
};
export const offerIds = Object.keys(offers) as OfferId[];

// The sections of the automation and apps pages, in order.
type Section = { page: "automation" | "apps"; topic: Topic; project?: string; example?: Family };
export const sections: Record<SectionId, Section> = {
  rag: { page: "automation", topic: "rag", project: "smriti" },
  "multi-source": { page: "automation", topic: "multi-source", example: "rag" },
  graph: { page: "automation", topic: "graph", example: "graph" },
  memory: { page: "automation", topic: "memory", project: "smriti" },
  "private-ai": { page: "automation", topic: "private-ai", project: "awaaz" },
  "fine-tuning": { page: "automation", topic: "fine-tuning" },
  agents: { page: "apps", topic: "agents", project: "alphaaudit" },
  websites: { page: "apps", topic: "websites", project: "the-daily-you" },
};
export const sectionIds = Object.keys(sections) as SectionId[];

// Client and team work first, then his own projects. `slug` links to the project page.
export const work: Record<WorkId, { when: string; slug?: string }> = {
  translation: { when: "2025–2026" },
  knowledge: { when: "2025–2026" },
  healthcare: { when: "2025" },
  ngo: { when: "2026" },
  vani: { when: "2026", slug: "vani" },
  awaaz: { when: "2026", slug: "awaaz" },
  smriti: { when: "2026", slug: "smriti" },
  alphaaudit: { when: "2026", slug: "alphaaudit" },
};
export const workIds = Object.keys(work) as WorkId[];
export const workStatus = (id: WorkId): Status => progress[work[id].slug ?? ""] ?? "team";
// The status next to an offer or a section. An example counts once its page is live.
export const statusOf = ({ project, job, example }: { project?: string; job?: WorkId; example?: Family }): Status =>
  project ? progress[project] : job ? workStatus(job) : example && published[example] ? "example" : "offer";

export const proof = {
  // Posted by a Logos team member on 30 October 2026 and reposted by Zu-Grama. Awaaz is on screen from 0:25 to 0:35.
  residency: "https://x.com/Crypto_marina/status/2116102260287824090",
  hackathon: "https://www.linkedin.com/feed/update/urn:li:activity:7493272232878804992/",
  foundation: "https://www.linkedin.com/feed/update/urn:li:activity:7540687940012769281/",
};
// Word for word from Yeh Ek Soch Foundation’s public LinkedIn post, December 2026. Never translate or shorten it.
export const quote = "For us, this has been one of the most valuable interventions we’ve had.";
