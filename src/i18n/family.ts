// The pages about one service each: RAG, AI memory, graphs and private AI. Their words are in ./<family>/<language>.ts.
// Every language has the same shape, so a page can't miss a part, a case or a source.
// {2026-06-01} becomes a date the way that language writes it, and {30} or {4.4} a number. `npm run check:examples` compares both
// with what the example really answered.
import type { Item, ScopeId, Section } from "./words.ts";

// `title` is the line you see while a case is folded. Without one, that is the question.
export type Case = { title?: string; who?: string; ask: string; answer: string; note?: string };
// The results of the example: right answers, and `slip`, the thing that must never happen
export type Table<Way extends string> = { caption: string; way: string; right: string; slip: string; ways: Record<Way, string> };
// Right answers by kind of question, for three ways to answer
type Grid<Way extends string, Kind extends string> = { caption: string; question: string; ways: Record<Way, string>; kinds: Record<Kind, string>; all: string; harder: string };
// The links in the example as a picture and as a table, and the query that follows them. In `since` and `until`, % is the day.
type LinkMap = {
  title: string;
  alt: string; // the picture in words
  key: [affected: string, ended: string, unknown: string];
  letters: string; // what the letters in the IDs stand for
  table: [summary: string, link: string, meaning: string, days: string];
  types: Record<"SUPPLIES" | "PART_OF" | "SOLD_UNDER", string>;
  since: string;
  until: string;
  query: [summary: string, text: string];
};
// A setup that exists. Each step says where it runs, and each fact answers what a buyer would ask about it.
type Setup<Step extends string, Fact extends string> = {
  title: string;
  intro: string;
  places: Record<"phone" | "mac", string>;
  steps: Record<Step, string>;
  facts: Record<Fact, Item>;
  measured: string; // the link to the measured times
};
// What got out while only the model was local, one row for each situation of the example
export type Checklist<Id extends string> = { caption: string; situation: string; out: string; rows: Record<Id, [situation: string, out: string]> };
// What someone said, one line a day. The days come from the example.
type Log<Id extends string> = { caption: string; lines: Record<Id, [said: string, then: string]> };
type Page<Part extends string, Name extends string, Source extends string> = {
  name: string; // short name for menus, links and the breadcrumb
  title: string;
  description: string;
  h1: string;
  lede: string;
  kinds: string; // heading over the parts
  ask: string; // what a buyer asks
  reply: string;
  parts: Record<Part, Section>;
  example: {
    title: string;
    intro: string;
    cases: Record<Name, Case>; // the first one is at the top of the page
    sources: Record<Source, string>; // one line for each record an answer cites, unless its path says enough
    after: string;
  };
  steps: [Item, Item, Item];
  scope: Record<ScopeId, string>;
  faqs: Item[];
  end: Item;
};

export type RagWords = Page<"documents" | "multi-source" | "multi-agent" | "graph" | "memory", "order" | "conflict" | "unknown" | "closed", "O-1042" | "POL-R2.1" | "O-1048" | "T-301"> & { table: Table<"plain" | "filtered" | "routed"> };
export type MemoryWords = Page<"conversation" | "customer" | "company" | "voice" | "supermemory", "changed" | "withdrawn" | "corrected" | "deleted" | "other" | "missing" | "down", "N-103" | "N-110" | "N-114"> & {
  log: Log<"C-503" | "C-509" | "C-516">;
  table: Table<"shared" | "separate" | "dated">;
};
export type GraphWords = Page<"neo4j" | "graphrag" | "data", "notify" | "products" | "ended" | "closed" | "double" | "conflict", "C-41.7" | "A-42.1" | "C-43" | "M-60" | "P-36" | "P-39" | "L-03" | "L-04" | "S-22" | "C-44.3" | "X-44.1"> & {
  map: LinkMap;
  grid: Grid<"text" | "graph" | "both", "one document" | "several links" | "versions that differ" | "a link is missing" | "closed to this person" | "out of date">;
};
export type PrivateWords = Page<"on-premises" | "cloud-account" | "local-network" | "on-device", "down" | "ordinary" | "picture" | "summary", "model.internal" | "cloud.example" | "pictures.example" | "mail.internal" | "partner.example"> & {
  setup: Setup<"speak" | "text" | "names" | "read" | "send" | "keep", "hardware" | "speed" | "quality" | "internet" | "outage" | "updates" | "handover" | "gaps">;
  checklist: Checklist<"L-01" | "L-02" | "L-03" | "L-04" | "L-05" | "L-06" | "L-07" | "L-08" | "L-09" | "L-10">;
  table: Table<"model" | "settings" | "list">;
};
// Any of them
export type FamilyWords = Page<string, string, string> & { table?: Table<string>; log?: Log<string>; map?: LinkMap; grid?: Grid<string, string>; setup?: Setup<string, string>; checklist?: Checklist<string> };
