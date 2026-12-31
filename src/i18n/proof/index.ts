// What the automation and apps pages show for themselves: an invoice on its way to accounting, and what this website does.
// The numbers in {brackets} come from public/examples/invoices/, and `npm run check:examples` compares them.
import type { Checklist, Table } from "../family.ts";
import { fill, ready } from "../ready.ts";
import type { Lang } from "../routes.ts";
import type { Item } from "../words.ts";
import { de } from "./de.ts";
import { en } from "./en.ts";
import { es } from "./es.ts";
import { fr } from "./fr.ts";
import { id } from "./id.ts";
import { it } from "./it.ts";
import { ja } from "./ja.ts";
import { ko } from "./ko.ts";
import { nl } from "./nl.ts";
import { pt } from "./pt.ts";

export type ProofWords = {
  invoice: {
    title: string;
    intro: string;
    steps: Record<"read" | "check" | "ask" | "book", Item>;
    checklist: Checklist<"I-02" | "I-03" | "I-06" | "I-09" | "I-04" | "I-12">;
    miss: string; // stands before the result of every invoice the example got wrong
    table: Table<"plain" | "checked" | "safe">;
    after: string;
  };
  website: {
    title: string;
    phones: string; // under the picture of this site on three phones
    parts: Record<"languages" | "booking" | "questions" | "posts" | "enquiries", Item>;
  };
};

export const proof: Record<Lang, ProofWords> = { en, de, fr, es, it, nl, pt, ja, ko, id };
export const proofWords = (lang: Lang) => ready(fill(proof[lang], lang));
