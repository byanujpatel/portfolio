import type { PrivateWords } from "../family.ts";
import type { Lang } from "../routes.ts";
import { en } from "./en.ts";
import { de } from "./de.ts";
import { fr } from "./fr.ts";
import { es } from "./es.ts";
import { it } from "./it.ts";
import { nl } from "./nl.ts";
import { pt } from "./pt.ts";
import { ja } from "./ja.ts";
import { ko } from "./ko.ts";
import { id } from "./id.ts";

// A language with a missing or misspelled line stops the build.
export const local: Record<Lang, PrivateWords> = { en, de, fr, es, it, nl, pt, ja, ko, id };
