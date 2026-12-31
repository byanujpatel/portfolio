// Small repairs every text gets before it goes on a page.
import type { Lang } from "./routes.ts";

// Keeps "95 %", "10 000", "2–3", "2 à 3", "e-mail", "Wi-Fi", "veut-il" and the space before French punctuation on one line.
export function ready<T>(value: T): T {
  if (typeof value === "string")
    return value.replace(/ (?=[%:;!?»])|(?<=«) |(?<=\d) (?=\d{3})|(?<=\d) (?=[àao] \d)|(?<=\d [àao]) (?=\d)/g, "\u00a0").replace(/(?<=\d[–〜~])(?=\d)|(?<=\b[Ee]-)(?=[Mm]ail)|(?<=\bWi-)(?=Fi\b)|(?<=\p{L}-)(?=(?:t-)?(?:ils?|elles?|on|ce|je|tu|nous|vous|moi|toi|lui|les?|la)(?!\p{L}))/gu, "\u2060") as T;
  return each(value, ready);
}
function each<T>(value: T, change: <V>(v: V) => V): T {
  if (Array.isArray(value)) return value.map((v) => change(v)) as T;
  return Object.fromEntries(Object.entries(value as object).map(([key, v]) => [key, change(v)])) as T;
}

// {2026-06-01} becomes a date the way that language writes it, and {30} or {4.4} a number.
const tags: Record<Lang, string> = { en: "en-GB", de: "de", fr: "fr", es: "es", it: "it", nl: "nl", pt: "pt-BR", ja: "ja", ko: "ko", id: "id" };
export const dateIn = (lang: Lang, day: string) => {
  const text = new Intl.DateTimeFormat(tags[lang], { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(day)).replaceAll(" ", "\u00a0");
  return lang === "fr" ? text.replace(/^1(?=\u00a0)/, "1er") : lang === "it" ? text.replace(/^1(?=\u00a0)/, "1º") : text;
};
const blank = /\{(?:(\d{4}-\d\d-\d\d)|(\d+(?:\.\d+)?))\}/g;
export function fill<T>(value: T, lang: Lang): T {
  if (typeof value === "string") return value.replace(blank, (_, day, number) => (day ? dateIn(lang, day) : number.includes(".") ? Number(number).toLocaleString(tags[lang]) : number)) as T;
  return each(value, (v) => fill(v, lang));
}
