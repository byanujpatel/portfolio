// Ten languages. The words for each are in this folder, and the addresses are in ./routes.ts.
// The English home, voice, automation and apps pages keep their words in ../pages.
// To change a page, change it in every language, then run npm run check:portfolio.
import type { Local, Words } from "./words.ts";
import { localLangs, type Lang, type LocalLang } from "./routes.ts";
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
const written: Record<LocalLang, Local> = { de, fr, es, it, nl, pt, ja, ko, id };

// Keeps "95 %", "10 000", "2–3", "2 à 3" and the space before French punctuation on one line.
function ready<T>(value: T): T {
  if (typeof value === "string")
    return value.replace(/ (?=[%:;!?»])|(?<=«) |(?<=\d) (?=\d{3})|(?<=\d) (?=[àao] \d)|(?<=\d [àao]) (?=\d)/g, "\u00a0").replace(/(?<=\d[–〜~])(?=\d)/g, "\u2060") as T;
  if (Array.isArray(value)) return value.map((v) => ready(v)) as T;
  return Object.fromEntries(Object.entries(value as object).map(([key, v]) => [key, ready(v)])) as T;
}
export const locals = Object.fromEntries(localLangs.map((lang) => [lang, ready(written[lang])])) as Record<LocalLang, Local>;
export const words: Record<Lang, Words> = { en: ready(en), ...locals };
export * from "./routes.ts";

// Keeps a code such as S-12 on one line. Browsers may break a line after its hyphen.
export const whole = (text: string) => text.replace(/([A-Z]{1,4}-)(?=\d)/g, "$1\u2060");

// Titles, descriptions and schema leave out the invisible joiner in "2–3".
export const bare = (text: string) => text.replaceAll("\u2060", "");
// Headlines, as HTML. "|" marks where a Japanese line may break, and a short word stays with its hyphen ("KI-Apps").
export const headline = (text: string) => text.replaceAll("|", "<wbr>").replace(/\S*-\p{L}{1,5}(?!\p{L})\S*/gu, '<span class="nb">$&</span>');

// `html` goes in <html lang>, `hreflang` in the links search engines follow.
export const about: Record<Lang, { name: string; html: string; og: string }> = {
  en: { name: "English", html: "en", og: "en_US" },
  de: { name: "Deutsch", html: "de", og: "de_DE" },
  fr: { name: "Français", html: "fr", og: "fr_FR" },
  es: { name: "Español", html: "es", og: "es_ES" },
  it: { name: "Italiano", html: "it", og: "it_IT" },
  nl: { name: "Nederlands", html: "nl", og: "nl_NL" },
  pt: { name: "Português", html: "pt-BR", og: "pt_BR" },
  ja: { name: "日本語", html: "ja", og: "ja_JP" },
  ko: { name: "한국어", html: "ko", og: "ko_KR" },
  id: { name: "Bahasa Indonesia", html: "id", og: "id_ID" },
};
