// What stands behind each page about one service: the work that shows each part, the example and its files.
// The words are in ../i18n/<family>/, under the same names. The numbers come from the example’s own results.
import memoryResults from "../../public/examples/memory/results.json" with { type: "json" };
import ragResults from "../../public/examples/rag/results.json" with { type: "json" };
import type { Topic } from "../i18n/routes.ts";
import type { Status, WorkId } from "../i18n/words.ts";

// `topic` leads to the page about it, `project` or `job` to work that shows it. `status` is for a part without either.
export type Part = { topic?: Topic; project?: string; job?: WorkId; status?: Status };
type Result = { ask: string; who: string; day?: string; outcome: string; text: string; from: string[]; right: boolean };
type Data = {
  service: string; // for search engines
  tools: string[];
  parts: Record<string, Part>;
  cases: Record<string, Result>; // the first one is at the top of the page
  table: { way: string; right: number; slip: number }[]; // `slip` counts what must never happen
  log?: { id: string; day: string }[]; // what someone said, one line a day
  folder: string;
  files: { data: string; code: string };
  related: Topic[];
};

const rag = ragResults.answers, memory = memoryResults.answers;
const { plain, filtered, routed } = ragResults.totals, { shared, separate, dated } = memoryResults.totals;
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
} satisfies Record<string, Data>;
export const ragTotals = ragResults.totals;
