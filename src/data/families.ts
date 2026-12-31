// What stands behind each page about one service: the work that shows each part, the example and its files.
// The words are in ../i18n/<family>/, under the same names. The numbers come from the example’s own results.
import graphResults from "../../public/examples/graph/results.json" with { type: "json" };
import memoryResults from "../../public/examples/memory/results.json" with { type: "json" };
import localResults from "../../public/examples/private/results.json" with { type: "json" };
import ragResults from "../../public/examples/rag/results.json" with { type: "json" };
import type { Topic } from "../i18n/routes.ts";
import type { Status, WorkId } from "../i18n/words.ts";

// `topic` leads to the page about it, `project` or `job` to work that shows it. `status` is for a part without either.
export type Part = { topic?: Topic; project?: string; job?: WorkId; status?: Status };
type Result = { ask: string; who: string; day?: string; outcome: string; text: string; from: string[]; paths?: Record<string, string[] | undefined>; right: boolean; miss?: boolean };
// One link between two records. `entered` is another ID the same company had in one of the lists.
export type Link = { id: string; from: string; type: string; to: string; since: string; until?: string; entered?: string };
export type Data = {
  service: string; // for search engines
  tools: string[];
  parts: Record<string, Part>;
  cases: Record<string, Result>; // the first one is at the top of the page
  table?: { way: string; right: number; slip: number }[]; // `slip` counts what must never happen
  grid?: { kind: string; right: number[] }[]; // right answers of each way, by kind of question
  map?: { today: string; start: string; links: Link[]; query: string };
  log?: { id: string; day: string }[]; // what someone said, one line a day
  leaks?: Record<string, string[]>; // what got out in each situation, while only the model was local
  setup?: { project: string; at: Record<string, "phone" | "mac">; measured: string }; // a setup that exists, and where each step runs
  folder: string;
  files: { data: string; code: string };
  related: Topic[];
};

const rag = ragResults.answers, memory = memoryResults.answers, graph = graphResults.answers, local = localResults.answers;
const { plain, filtered, routed } = ragResults.totals, { shared, separate, dated } = memoryResults.totals;
const { right: rightAnswers, misleads, ...kindsOfQuestion } = graphResults.totals.both, { text, graph: linksOnly, both } = graphResults.totals;
export const families = {
  rag: {
    service: "Retrieval-augmented generation (RAG) development",
    tools: ["LangChain", "LangGraph", "pgvector", "OCR"],
    parts: {
      documents: { job: "knowledge" },
      "multi-source": { status: "example" },
      "multi-agent": { status: "proposed", project: "alphaaudit" },
      graph: { topic: "graph" },
      memory: { topic: "memory", project: "smriti" },
    },
    cases: { order: rag.X1, conflict: rag.C1, unknown: rag.C4, closed: rag.A1 },
    // a restricted record came up
    table: [{ way: "plain", right: plain.right, slip: plain.cameUp }, { way: "filtered", right: filtered.right, slip: filtered.cameUp }, { way: "routed", right: routed.right, slip: routed.cameUp }],
    folder: "/examples/rag/",
    files: { data: "records.json", code: "search.mjs" },
    related: ["hire", "automation", "apps", "private-ai"],
  },
  memory: {
    service: "Long-term memory for AI agents and assistants",
    tools: ["Supermemory", "Python", "FastAPI", "Postgres"],
    parts: {
      conversation: {},
      customer: { status: "example" },
      company: { topic: "rag" },
      voice: { topic: "voice", project: "vani" },
      supermemory: { project: "smriti" },
    },
    cases: { changed: memory.U1, withdrawn: memory.U2, corrected: memory.U3, deleted: memory.R1, other: memory.A1, missing: memory.N1, down: memory.DOWN },
    // gave someone else’s fact, a deleted one or one that no longer held
    table: [{ way: "shared", right: shared.right, slip: shared.misused }, { way: "separate", right: separate.right, slip: separate.misused }, { way: "dated", right: dated.right, slip: dated.misused }],
    log: memoryResults.log,
    folder: "/examples/memory/",
    files: { data: "messages.json", code: "memory.mjs" },
    related: ["hire", "automation", "private-ai"],
  },
  graph: {
    service: "Neo4j and GraphRAG development",
    tools: ["Neo4j", "Cypher", "Python", "Postgres"],
    parts: {
      neo4j: { status: "example" },
      graphrag: { topic: "rag", status: "example" },
      data: {},
    },
    cases: { notify: graph.H2, products: graph.H1, ended: graph.O1, closed: graph.F1, double: graph.M4, conflict: graph.V3 },
    grid: [
      ...(Object.keys(kindsOfQuestion) as (keyof typeof kindsOfQuestion)[]).map((kind) => ({ kind, right: [text[kind], linksOnly[kind], both[kind]] })),
      { kind: "all", right: [text.right, linksOnly.right, both.right] },
      { kind: "harder", right: [graphResults.harder.right.text, graphResults.harder.right.graph, graphResults.harder.right.both] },
    ],
    map: { today: graphResults.today, start: "S-12", links: graphResults.map, query: graphResults.query },
    folder: "/examples/graph/",
    files: { data: "rows.json", code: "graph.mjs" },
    related: ["hire", "automation", "apps", "private-ai"],
  },
  private: {
    service: "On-premises AI and private LLM deployment",
    tools: ["MLX", "vLLM", "Ollama", "FastAPI", "Docker"],
    parts: {
      "on-premises": { status: "offer" },
      "cloud-account": { status: "offer" },
      "local-network": { project: "awaaz" },
      "on-device": { status: "offer" },
    },
    // The last one is the situation that no setup stopped. The page says so.
    cases: { down: local["L-02"], ordinary: local["L-01"], picture: local["L-09"], summary: { ...local["L-10"], from: [...local["L-10"].from, ...local["L-10"].out], miss: true } },
    table: (["model", "settings", "list"] as const).map((way) => ({ way, right: localResults.totals[way].right, slip: localResults.totals[way].out })),
    leaks: localResults.leaks,
    setup: { project: "awaaz", at: { speak: "phone", text: "mac", names: "mac", read: "phone", send: "phone", keep: "mac" }, measured: "/examples/awaaz/results.txt" },
    folder: "/examples/private/",
    files: { data: "situations.json", code: "office.mjs" },
    related: ["hire", "automation", "rag", "graph"],
  },
} satisfies Record<string, Data>;
export const ragTotals = ragResults.totals;
