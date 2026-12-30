// Ten languages, five pages each. English lives in ../pages; the words for the other nine are in this folder.
// To change a page, change it in every language, then run npm run check:portfolio.
import type { Local, Words } from "./words.ts";
import { reach } from "../data/site.ts";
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

const written = { de, fr, es, it, nl, pt, ja, ko, id } satisfies Record<string, Local>;
export type LocalLang = keyof typeof written;
export type Lang = "en" | LocalLang;

// The impressions number from ../data/site.ts, the way each language writes it. {reach} in the words becomes this.
const k = parseInt(reach);
const reached: Record<Lang, string> = {
  en: reach,
  de: `${k}.000`,
  fr: `${k} 000`,
  es: `${k} 000`,
  it: `${k}.000`,
  nl: `${k}.000`,
  pt: `${k} mil`,
  ja: `${k / 10}万`,
  ko: `${k / 10}만`,
  id: `${k}.000`,
};
// Also keeps "95 %", "10 000", "2–3", "2 à 3" and the space before French punctuation on one line.
function ready<T>(value: T, lang: Lang): T {
  if (typeof value === "string")
    return value.replaceAll("{reach}", reached[lang]).replace(/ (?=[%:;!?»])|(?<=«) |(?<=\d) (?=\d{3})|(?<=\d) (?=[àao] \d)|(?<=\d [àao]) (?=\d)/g, "\u00a0").replace(/(?<=\d[–〜~])(?=\d)/g, "\u2060") as T;
  if (Array.isArray(value)) return value.map((v) => ready(v, lang)) as T;
  return Object.fromEntries(Object.entries(value as object).map(([key, v]) => [key, ready(v, lang)])) as T;
}
export const localLangs = Object.keys(written) as LocalLang[];
export const langs: Lang[] = ["en", ...localLangs];
export const locals = Object.fromEntries(localLangs.map((lang) => [lang, ready(written[lang], lang)])) as Record<LocalLang, Local>;
export const words: Record<Lang, Words> = { en: ready(en, "en"), ...locals };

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

export type PageKey = "home" | "hire" | "voice" | "automation" | "apps";
export const pageKeys: PageKey[] = ["home", "hire", "voice", "automation", "apps"];

// The words people search for, as addresses. Don't change one after it is live without a redirect in vercel.json.
const slugs: Record<Lang, Record<Exclude<PageKey, "home">, string>> = {
  en: { hire: "freelance-ai-engineer", voice: "voice-ai-agents", automation: "ai-automation", apps: "ai-mvp-development" },
  de: { hire: "ki-freelancer", voice: "ki-telefonassistent", automation: "ki-automatisierung", apps: "ki-agenten-und-apps" },
  fr: { hire: "ingenieur-ia-freelance", voice: "agent-vocal-ia", automation: "automatisation-ia", apps: "agents-et-applications-ia" },
  es: { hire: "desarrollador-ia-freelance", voice: "agente-de-voz-ia", automation: "automatizacion-con-ia", apps: "agentes-y-apps-de-ia" },
  it: { hire: "ai-engineer-freelance", voice: "agenti-vocali-ai", automation: "automazione-ai", apps: "agenti-e-app-ai" },
  nl: { hire: "freelance-ai-engineer", voice: "ai-telefoonassistent", automation: "ai-automatisering", apps: "ai-agents-en-apps" },
  pt: { hire: "engenheiro-de-ia-freelancer", voice: "atendimento-com-ia", automation: "automacao-com-ia", apps: "agentes-e-apps-de-ia" },
  ja: { hire: "freelance-ai-engineer", voice: "ai-phone-agent", automation: "ai-automation", apps: "ai-agents-and-apps" },
  ko: { hire: "freelance-ai-engineer", voice: "ai-phone-agent", automation: "ai-automation", apps: "ai-agents-and-apps" },
  id: { hire: "freelance-ai-engineer", voice: "ai-voice-agent", automation: "otomatisasi-ai", apps: "jasa-ai-agent" },
};
export const slugOf = (lang: Lang, key: Exclude<PageKey, "home">) => slugs[lang][key];
export const pagePath = (lang: Lang, key: PageKey) => (lang === "en" ? "/" : `/${lang}/`) + (key === "home" ? "" : slugs[lang][key] + "/");

// The name of a share picture in public/social/
export const shareName = (lang: Lang, key: PageKey) => (lang === "en" ? (key === "home" ? "home" : slugs.en[key]) : `${lang}-${key}`);
