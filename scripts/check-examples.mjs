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
const strings = (value) => (value === undefined ? [] : typeof value === "string" ? [value] : Object.values(value).flatMap(strings));
const same = (a, b, where) => assert.deepEqual(values(strings(a).join(" ")), values(strings(b).join(" ")), `${where}: other dates or numbers than the English page`);
let answers = 0;

// The numbers in the text after the example, worked out from its results
const counted = {
  // missed in all, found nothing, quoted a line that isn’t the answer
  rag: ({ missed, answers }) => [missed.length, ...["declined", "answer"].map((outcome) => missed.filter((id) => answers[id].outcome === outcome).length)],
  // missed in all, then every question from every account
  memory: ({ missed, crossed }) => [missed.length, crossed.questions, crossed.accounts],
};

for (const [family, { cases, folder }] of Object.entries(families)) {
  const dir = "public" + folder, from = new URL("../" + dir, import.meta.url);
  const { text, json, hidden = [], shown = {}, typed = {} } = await import(from + "report.mjs");
  assert.equal(readFileSync(dir + "results.txt", "utf8"), text, `${dir}results.txt is old. Run node ${dir}report.mjs --save and read what changed`);
  assert.equal(readFileSync(dir + "results.json", "utf8"), json, `${dir}results.json is old. Run node ${dir}report.mjs --save and read what changed`);
  for (const secret of hidden) for (const [name, saved] of [["results.txt", text], ["results.json", json]]) assert(!saved.includes(secret), `${dir}${name} shows something only some people may open`);

  const en = written[family].en, results = JSON.parse(json);
  assert.deepEqual(values(en.example.after).map(Number).sort((a, b) => a - b), counted[family](results).sort((a, b) => a - b), family + ": the text after the example counts something else than its results");
  // What an invented customer typed is on the English page word for word, with the day it was said
  for (const { id, day } of results.log ?? []) {
    assert.equal(en.log.lines[id][0], typed[id].text, `${family}: ${id} says something else than the data`);
    assert.equal(day, typed[id].day, id);
  }
  for (const [id, line] of Object.entries(en.example.sources)) for (const [, quoted] of line.matchAll(/“(.*?)”/g)) assert(shown[id]?.includes(quoted), `${family}: ${id} never said “${quoted}”`);
  for (const lang of langs) {
    const words = written[family][lang], { example } = words, where = `${family}, ${lang}`;
    assert(lang === "en" || words.lede !== en.lede, where + " isn’t translated");
    const file = root + pagePath(lang, family) + "index.html";
    assert(existsSync(file), file + " is missing. Run npm run build");
    const html = readFileSync(file, "utf8"), page = tidy(html);
    // What search engines are told about the page is on the page, word for word
    const graph = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(([, data]) => JSON.parse(data)["@graph"] ?? []);
    const told = graph.flatMap((item) => item.hasOfferCatalog?.itemListElement ?? []).flatMap(({ itemOffered }) => [itemOffered.name, itemOffered.description]);
    assert(told.length, where + " tells search engines nothing about its parts");
    for (const line of told) assert(page.includes(tidy(line)), `${where} tells search engines “${line}”, which isn’t on the page`);
    assert.deepEqual(Object.keys(example.cases), Object.keys(cases), where + " shows other cases than src/data/families.ts");
    for (const [name, got] of Object.entries(cases)) {
      const { ask, answer } = example.cases[name], at = `${where}, ${name}`;
      assert(got.right, at + " is an answer the example got wrong");
      if (lang === "en") {
        // The English page gives the script's own words
        assert.equal(fill(answer, "en").replaceAll("\u00a0", " "), got.text, at);
        assert.equal(ask, got.ask, at);
        // Who asked, and on which day
        if (got.day && example.cases[name].who) assert.deepEqual(values(example.cases[name].who), [got.day], at + " was asked on another day");
        if (got.who !== "support" && example.cases[name].who?.includes("K-")) assert(example.cases[name].who.includes(got.who), at + " was asked by " + got.who);
      } else assert.deepEqual(values(answer), values(en.example.cases[name].answer), at + " gives another date or number than the example");
      for (const part of ["title", "who", "note"]) {
        assert.equal(Boolean(example.cases[name][part]), Boolean(en.example.cases[name][part]), `${at}: only one language has a ${part}`);
        same(example.cases[name][part], en.example.cases[name][part], `${at}, ${part}`);
      }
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
    for (const part of ["title", "description", "lede", "ask", "reply", "parts", "table", "log", "steps", "scope", "faqs", "end"]) same(words[part], en[part], `${where}, ${part}`);
    for (const part of ["title", "intro", "after"]) same(example[part], en.example[part], `${where}, example.${part}`);
    // The codes of invented customers, orders and records stay as they are
    const codes = (value) => [...new Set(strings(value).join(" ").match(/\b[A-Z]{1,3}-\d+(\.\d+)?\b/g))].sort();
    for (const part of ["example", "log", "table"]) assert.deepEqual(codes(words[part]), codes(en[part]), `${where}, ${part}: other codes than the English page`);
    // The table shows what the example counted, row by row
    for (const { way, right, slip } of families[family].table ?? []) assert(page.includes(tidy(`${words.table.ways[way]}${right}${slip}`)), `${where}: the table doesn’t show ${right} and ${slip} for ${way}`);
    // The story in dates, with the day and what came of it
    for (const { id, day } of results.log ?? []) assert(page.includes(tidy(fill(`{${day}}${words.log.lines[id].join("")}`, lang))), `${where}: the page doesn’t show ${id} on ${day}`);
    for (const secret of hidden) assert(!page.includes(tidy(secret)), where + " shows something only some people may open");
  }
}
console.log(`${Object.keys(families).length} example${Object.keys(families).length > 1 ? "s give" : " gives"} the saved results again. ${answers} answers on the pages match them, with the same dates, numbers and sources in ${langs.length} languages.`);
