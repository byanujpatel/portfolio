// The pages about one service each: RAG, AI memory, graphs and private AI. Their words are in ./<family>/<language>.ts.
// Every language has the same shape, so a page can't miss a part, a case or a source.
// {2026-06-01} becomes a date the way that language writes it, and {30} a number. `npm run check:examples` compares both
// with what the example really answered.
import type { Item, ScopeId, Section } from "./words.ts";

export type Case = { who?: string; ask: string; answer: string; note?: string };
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
    sources: Record<Source, string>; // one line for each record an answer cites
    after: string;
  };
  steps: [Item, Item, Item];
  scope: Record<ScopeId, string>;
  faqs: Item[];
  end: Item;
};

export type RagWords = Page<"documents" | "multi-source" | "multi-agent" | "graph" | "memory", "order" | "conflict" | "unknown" | "closed", "O-1042" | "POL-R2.1" | "O-1048" | "T-301"> & {
  table: { caption: string; way: string; right: string; cameUp: string; ways: Record<"plain" | "filtered" | "routed", string> };
};
export type FamilyWords = Page<string, string, string>;
