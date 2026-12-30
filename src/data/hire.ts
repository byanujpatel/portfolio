// What people can hire him for, the work behind it and the proof. The words are in ../i18n, in the same order.
// Tools: n8n, Make, Vapi, Retell AI, Twilio and ElevenLabs are what he offers to build with (Anuj, 2026-12-30).
// These are offers, so keep them apart from past work.
import type { PageKey } from "../i18n/index.ts";

export const specialtyTargets = [
  { page: "automation", id: "rag", project: "smriti" },
  { page: "automation", id: "private-ai", project: "awaaz" },
  { page: "automation", id: "fine-tuning", project: null },
  { page: "apps", id: "agents", project: "alphaaudit" },
  { page: "apps", id: "websites", project: null },
] as const;

export const offers: { tools: string[]; page?: PageKey; id?: string }[] = [
  { tools: ["LiveKit", "Vapi", "Retell AI", "Twilio", "ElevenLabs"], page: "voice" },
  { tools: ["n8n", "Make", "Python"], page: "automation" },
  { tools: ["LangChain", "pgvector", "OCR"], ...specialtyTargets[0] },
  { tools: ["LangGraph", "Agno", "MCP"], ...specialtyTargets[3] },
  { tools: ["React", "FastAPI", "Supabase"], ...specialtyTargets[4] },
  { tools: ["Python", "TypeScript", "AWS"] },
];
export const allTools = [...new Set(offers.flatMap((o) => o.tools))];

// Client and team work first, then his own projects. `slug` links to the project page.
export const work: { when: string; slug?: string }[] = [
  { when: "2025–2026" },
  { when: "2025–2026" },
  { when: "2025" },
  { when: "2026" },
  { when: "2026", slug: "vani" },
  { when: "2026", slug: "awaaz" },
  { when: "2026", slug: "smriti" },
  { when: "2026", slug: "alphaaudit" },
];

export const proof = {
  // Posted by a Logos team member on 30 October 2026 and reposted by Zu-Grama. Awaaz is on screen from 0:25 to 0:35.
  residency: "https://x.com/Crypto_marina/status/2116102260287824090",
  hackathon: "https://www.linkedin.com/feed/update/urn:li:activity:7493272232878804992/",
  foundation: "https://www.linkedin.com/feed/update/urn:li:activity:7540687940012769281/",
};
// Word for word from Yeh Ek Soch Foundation’s public LinkedIn post, December 2026. Never translate or shorten it.
export const quote = "For us, this has been one of the most valuable interventions we’ve had.";
