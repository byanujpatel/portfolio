// What stands behind each page about one service: the work that shows each part, the example and its files.
// The words are in ../i18n/<family>/, under the same names. The numbers come from the example’s own results.
import ragResults from "../../public/examples/rag/results.json" with { type: "json" };
import type { Topic } from "../i18n/routes.ts";
import type { Status, WorkId } from "../i18n/words.ts";

// `topic` leads to the page about it, `project` or `job` to work that shows it. `status` is for a part without either.
export type Part = { topic?: Topic; project?: string; job?: WorkId; status?: Status };
type Result = { ask: string; who: string; outcome: string; text: string; from: string[]; right: boolean };
type Data = {
  service: string; // for search engines
  tools: string[];
  parts: Record<string, Part>;
  cases: Record<string, Result>; // the first one is at the top of the page
  folder: string;
  files: { data: string; code: string };
  related: Topic[];
};

const rag = ragResults.answers;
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
    folder: "/examples/rag/",
    files: { data: "records.json", code: "search.mjs" },
    related: ["hire", "automation", "apps", "private-ai"],
  },
} satisfies Record<string, Data>;
export const ragTotals = ragResults.totals;
