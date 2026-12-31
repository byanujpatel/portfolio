// Reads scripts/routes.txt, the address list written by hand, for the checks.
import { readFileSync } from "node:fs";
export const order = ["en", "de", "fr", "es", "it", "nl", "pt", "ja", "ko", "id"];
export const families = new Map(); // "rag" → its ten addresses
export const sections = new Map(); // address → the sections it needs
let family;
for (const line of readFileSync("scripts/routes.txt", "utf8").split("\n").filter((l) => /^[[/]/.test(l))) {
  const name = line.match(/^\[(.*?)\]/)?.[1];
  const wanted = [...line.matchAll(/#([\w-]+)/g)].map(([, id]) => id);
  if (name) families.set(name, []), (family = { name, wanted });
  else {
    const path = line.split(" ")[0];
    families.get(family.name).push(path);
    sections.set(path, [...family.wanted, ...wanted]);
  }
}
export const alone = families.get("only in English");
families.delete("only in English");
export const page = (name, lang) => families.get(name)?.[order.indexOf(lang)];
// Where a topic is explained: its own page once that is live, and the section of an older page until then.
export const topic = (lang, own, id, older, olderId) => (page(own, lang) ? page(own, lang) + (id ? "#" + id : "") : page(older, lang) + "#" + olderId);
