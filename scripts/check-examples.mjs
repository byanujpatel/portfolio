// Runs the examples behind the service pages again and compares: npm run check:examples, after npm run build.
// The saved results have to be what the script gives, every language has to say what the script answered, with the same
// dates, numbers and sources, and nothing a person may not open shows up anywhere. Nothing is sent anywhere.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { families } from "../src/data/families.ts";
import { written } from "../src/i18n/families.ts";
import { fill } from "../src/i18n/ready.ts";
import { langs, pagePath } from "../src/i18n/routes.ts";

const root = "dist/client";
const tidy = (text) => text.replace(/<(style|script)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/[\s\u00a0\u202f\u2060]+/g, "");
// {2026-06-01} and {30}, the values a translation can't change
const values = (text) => [...text.matchAll(/\{(.*?)\}/g)].map(([, value]) => value).sort();
const strings = (value) => (typeof value === "string" ? [value] : Object.values(value).flatMap(strings));
let answers = 0;

for (const [family, { cases, folder }] of Object.entries(families)) {
  const dir = "public" + folder, from = new URL("../" + dir, import.meta.url);
  const { text, json, hidden = [], shown = {} } = await import(from + "report.mjs");
  assert.equal(readFileSync(dir + "results.txt", "utf8"), text, `${dir}results.txt is old. Run node ${dir}report.mjs --save and read what changed`);
  assert.equal(readFileSync(dir + "results.json", "utf8"), json, `${dir}results.json is old. Run node ${dir}report.mjs --save and read what changed`);
  for (const secret of hidden) for (const [name, saved] of [["results.txt", text], ["results.json", json]]) assert(!saved.includes(secret), `${dir}${name} shows something only some people may open`);

  const en = written[family].en;
  for (const lang of langs) {
    const words = written[family][lang], { example } = words, where = `${family}, ${lang}`;
    assert(lang === "en" || words.lede !== en.lede, where + " isn’t translated");
    const file = root + pagePath(lang, family) + "index.html";
    assert(existsSync(file), file + " is missing. Run npm run build");
    const page = tidy(readFileSync(file, "utf8"));
    assert.deepEqual(Object.keys(example.cases), Object.keys(cases), where + " shows other cases than src/data/families.ts");
    for (const [name, got] of Object.entries(cases)) {
      const { ask, answer } = example.cases[name], at = `${where}, ${name}`;
      assert(got.right, at + " is an answer the example got wrong");
      if (lang === "en") {
        // The English page gives the script's own words
        assert.equal(fill(answer, "en").replaceAll("\u00a0", " "), got.text, at);
        assert.equal(ask, got.ask, at);
      } else assert.deepEqual(values(answer), values(en.example.cases[name].answer), at + " gives another date or number than the example");
      for (const [, code] of got.ask.matchAll(/\b([A-Z]{1,3}-\d+)\b/g)) assert(ask.includes(code), `${at} leaves out ${code}`);
      for (const id of got.from) assert(example.sources[id], `${at} doesn’t say what ${id} is`);
      // The answer, and right after it every source with what it is
      const block = answer + got.from.map((id) => id + example.sources[id]).join("");
      assert(page.includes(tidy(fill(block, lang))), `${at}: the page doesn’t show “${block}”`);
      answers++;
    }
    // A source is described with the dates and numbers it really has
    for (const [id, line] of Object.entries(example.sources)) {
      assert.deepEqual(values(line), values(en.example.sources[id]), `${where}: ${id}`);
      if (shown[id]) for (const value of values(line)) assert(shown[id].includes(value), `${where}: ${id} doesn’t say ${value}`);
    }
    // Every other number the page takes from the example
    for (const part of ["title", "description", "lede", "ask", "reply", "parts", "steps", "scope", "faqs", "end"]) assert.deepEqual(values(strings(words[part]).join(" ")), values(strings(en[part]).join(" ")), `${where}, ${part}: other numbers than the English page`);
    for (const part of ["title", "intro", "after"]) assert.deepEqual(values(example[part]), values(en.example[part]), `${where}, example.${part}: other numbers than the English page`);
    for (const secret of hidden) assert(!page.includes(tidy(secret)), where + " shows something only some people may open");
  }
}
console.log(`${Object.keys(families).length} example${Object.keys(families).length > 1 ? "s give" : " gives"} the saved results again. ${answers} answers on the pages match them, with the same dates, numbers and sources in ${langs.length} languages.`);
