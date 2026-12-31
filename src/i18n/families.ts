// The words of the pages about one service each, ready to show.
import type { FamilyWords } from "./family.ts";
import { graph } from "./graph/index.ts";
import { memory } from "./memory/index.ts";
import { local } from "./private/index.ts";
import { rag } from "./rag/index.ts";
import { fill, ready } from "./ready.ts";
import { published, type Family, type Lang } from "./routes.ts";

export const written = { rag, memory, graph, private: local };
export type Written = keyof typeof written;
export const liveFamilies = (Object.keys(published) as Family[]).filter((key) => published[key]) as Written[];
export const familyWords = <Key extends Written>(key: Key, lang: Lang) => ready(fill(written[key][lang], lang)) as (typeof written)[Key][Lang];
export type { FamilyWords };
