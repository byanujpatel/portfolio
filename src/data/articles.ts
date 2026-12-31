// Articles Anuj published on Medium and Substack. Each one was opened and checked by hand on the day in `checked`,
// so they stay on the site when a feed is down.
import type { Topic } from "../i18n/routes.ts";

export type Article = {
  id: string; // the number in the placement register
  platform: "Medium" | "Substack";
  url: string; // the address the article gives as its own
  title: string;
  posted?: string; // the day on the article. Without one it stays on the Writing page and never counts as the latest post.
  checked: string;
  lang: "en";
  topic: Shelf["id"];
  summary: string;
};
// Where a reader goes next: a service, a project or a role. `topic` finds the best page that is live.
export type Shelf = { id: "documents" | "memory" | "real-time" | "devrel"; name: string; back: { label: string; topic?: Topic; path?: string }[] };

export const shelves: Shelf[] = [
  { id: "documents", name: "Document search", back: [{ label: "RAG for your documents", topic: "rag" }, { label: "Smriti", path: "/projects/smriti/" }] },
  { id: "memory", name: "Memory", back: [{ label: "AI memory", topic: "memory" }, { label: "Smriti", path: "/projects/smriti/" }] },
  { id: "real-time", name: "Real-time apps", back: [{ label: "Voice AI agents", topic: "voice" }, { label: "Vani", path: "/projects/vani/" }] },
  { id: "devrel", name: "Developer advocacy", back: [{ label: "Developer Advocate role", path: "/roles/developer-advocate/" }] },
];

export const articles: Article[] = [
  {
    id: "M01",
    platform: "Medium",
    url: "https://byanujpatel.medium.com/why-ai-knows-everything-about-the-world-but-nothing-about-your-company-and-how-rag-fixes-it-f52bcb0c3c7c",
    title: "Why AI Knows Everything About the World, but Nothing About Your Company (And How RAG Fixes It)",
    posted: "2026-09-21",
    checked: "2026-12-31",
    lang: "en",
    topic: "documents",
    summary: "An AI can explain DNS and still not know when your own team deploys. What RAG changes, in plain English.",
  },
  {
    id: "S01",
    platform: "Substack",
    url: "https://byanujpatel.substack.com/p/retrieval-augmented-generation-rag",
    title: "Retrieval-Augmented Generation (RAG): How LLMs Remember What They Forgot",
    posted: "2025-11-04",
    checked: "2026-12-31",
    lang: "en",
    topic: "documents",
    summary: "The parts of RAG one by one: context windows, embeddings, the vector database, and the two pipelines that use them.",
  },
  {
    id: "S02",
    platform: "Substack",
    url: "https://byanujpatel.substack.com/p/how-the-pieces-app-became-my-second",
    title: "How the Pieces App Became My Second Brain for Work and Learning",
    posted: "2025-11-07",
    checked: "2026-12-31",
    lang: "en",
    topic: "memory",
    summary: "How I use Pieces, someone else’s app, to pick up where I left off. My own memory project is Smriti, and the two aren’t connected.",
  },
  {
    id: "S03",
    platform: "Substack",
    url: "https://byanujpatel.substack.com/p/websockets-vs-polling-vs-server-sent",
    title: "WebSockets vs Polling vs Server-Sent Events (SSE)",
    posted: "2026-06-30",
    checked: "2026-12-31",
    lang: "en",
    topic: "real-time",
    summary: "Three ways to get new data to a browser, what each one costs you, and when to pick which.",
  },
  {
    id: "M02",
    platform: "Medium",
    url: "https://byanujpatel.medium.com/what-ai-startups-actually-look-for-in-a-founding-content-engineer-research-notes-7be3f049aaa7",
    title: "What AI Startups Actually Look for in a Founding Content Engineer (Research Notes)",
    posted: "2026-06-23",
    checked: "2026-12-31",
    lang: "en",
    topic: "devrel",
    summary: "Notes from reading job posts: technical depth, proof that you build, and a feel for what developers go through.",
  },
  {
    id: "M10",
    platform: "Medium",
    url: "https://byanujpatel.medium.com/code-community-content-the-new-career-moat-for-engineers-f06b75f46bc1",
    title: "Code, Community, Content: The New Career Moat for Engineers",
    posted: "2026-06-25",
    checked: "2026-12-31",
    lang: "en",
    topic: "devrel",
    summary: "Writing code is the visible part of an engineer’s job. This one is about the part people miss when they plan to replace it with AI.",
  },
];
export const onShelf = (id: Shelf["id"]) => articles.filter((a) => a.topic === id);

// The outside reading a service page may point to, two at most.
const reading: Partial<Record<Topic, Shelf["id"]>> = { rag: "documents", memory: "memory", voice: "real-time" };
export const readings = (topic: Topic) => (reading[topic] ? onShelf(reading[topic]).slice(0, 2) : []);
