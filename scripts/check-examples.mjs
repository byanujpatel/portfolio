// Runs the examples behind the service pages again and compares: npm run check:examples, after npm run build.
// The saved results have to be what the script gives, every language has to say what the script answered, with the same
// dates, numbers and sources, and nothing a person may not open shows up anywhere. Nothing is sent anywhere.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { families } from "../src/data/families.ts";
import { written } from "../src/i18n/families.ts";
import { proof } from "../src/i18n/proof/index.ts";
import { dateIn, fill } from "../src/i18n/ready.ts";
import { langs, pagePath } from "../src/i18n/routes.ts";

const root = "dist/client";
const tidy = (text) => text.replace(/<(style|script)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/[\s\u00a0\u202f\u2060]+/g, "");
// {2026-06-01} and {30}, the values a translation can't change
const values = (text) => [...text.matchAll(/\{(.*?)\}/g)].map(([, value]) => value).sort();
const strings = (value) => (value === undefined ? [] : typeof value === "string" ? [value] : Object.values(value).flatMap(strings));
const straight = (text) => text.replace(/[‘’]/g, "'");
const same = (a, b, where) => assert.deepEqual(values(strings(a).join(" ")), values(strings(b).join(" ")), `${where}: other dates or numbers than the English page`);
let answers = 0;

// The numbers in the text after the example, worked out from its results
const counted = {
  // missed in all, found nothing, quoted a line that isn’t the answer
  rag: ({ missed, answers }) => [missed.length, ...["declined", "answer"].map((outcome) => missed.filter((id) => answers[id].outcome === outcome).length)],
  // missed in all, then every question from every account
  memory: ({ missed, crossed }) => [missed.length, crossed.questions, crossed.accounts],
  // asked in all, harder ones added later, and how many of those the last way got right
  graph: ({ answers, harder }) => [Object.keys(answers).length, harder.asked, harder.right.both],
  // situations in which something got out: with only the model local, of how many, and with every step inside and a list
  private: ({ totals, leaks }) => [totals.model.out, Object.keys(leaks).length, totals.list.out],
};

for (const [family, { cases, folder }] of Object.entries(families)) {
  const dir = "public" + folder, from = new URL("../" + dir, import.meta.url);
  const { text, json, extra = {}, hidden = [], shown = {}, typed = {} } = await import(from + "report.mjs");
  assert.equal(readFileSync(dir + "results.txt", "utf8"), text, `${dir}results.txt is old. Run node ${dir}report.mjs --save and read what changed`);
  assert.equal(readFileSync(dir + "results.json", "utf8"), json, `${dir}results.json is old. Run node ${dir}report.mjs --save and read what changed`);
  for (const [name, saved] of Object.entries(extra)) assert.equal(readFileSync(dir + name, "utf8"), saved, `${dir}${name} is old. Run node ${dir}report.mjs --save`);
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
      // A situation that went wrong is only shown as what it is
      assert.equal(got.right, !got.miss, at + (got.miss ? " is shown as a miss, but the example got it right" : " is an answer the example got wrong"));
      if (lang === "en") {
        // The English page gives the script's own words
        assert.equal(fill(answer, "en").replaceAll("\u00a0", " "), got.text, at);
        assert.equal(straight(ask), straight(got.ask), at);
        // Who asked, and on which day
        if (got.day && example.cases[name].who) assert.deepEqual(values(example.cases[name].who), [got.day], at + " was asked on another day");
        if (got.who !== "support" && example.cases[name].who?.includes("K-")) assert(example.cases[name].who.includes(got.who), at + " was asked by " + got.who);
      } else assert.deepEqual(values(answer), values(en.example.cases[name].answer), at + " gives another date or number than the example");
      for (const part of ["title", "who", "note"]) {
        assert.equal(Boolean(example.cases[name][part]), Boolean(en.example.cases[name][part]), `${at}: only one language has a ${part}`);
        same(example.cases[name][part], en.example.cases[name][part], `${at}, ${part}`);
      }
      for (const [, code] of got.ask.matchAll(/\b([A-Z]{1,3}-\d+)\b/g)) assert(ask.includes(code), `${at} leaves out ${code}`);
      for (const id of got.from) assert(example.sources[id] || got.paths?.[id], `${at} doesn’t say what ${id} is`);
      // The answer, and right after it every source with the way to it and what it is
      const block = answer + got.from.map((id) => id + (got.paths?.[id]?.join("→") ?? "") + (example.sources[id] ?? "")).join("");
      assert(page.includes(tidy(fill(block, lang))), `${at}: the page doesn’t show “${block}”`);
      answers++;
    }
    // A source is described with the dates and numbers it really has
    for (const [id, line] of Object.entries(example.sources)) {
      assert.deepEqual(values(line), values(en.example.sources[id]), `${where}: ${id}`);
      if (shown[id]) for (const value of values(line)) assert(shown[id].includes(value), `${where}: ${id} doesn’t say ${value}`);
    }
    // Every other number the page takes from the example
    for (const part of ["title", "description", "lede", "ask", "reply", "parts", "setup", "table", "log", "map", "grid", "checklist", "steps", "scope", "end"]) same(words[part], en[part], `${where}, ${part}`);
    // Japanese and Korean count in units of a hundred million, so {7} billion is {70} there
    same(["ja", "ko"].includes(lang) ? strings(words.faqs).map((text) => text.replace(/\{70\}(?=\u5104|\uc5b5)/, "{7}")) : words.faqs, en.faqs, `${where}, faqs`);
    for (const part of ["title", "intro", "after"]) same(example[part], en.example[part], `${where}, example.${part}`);
    // The codes of invented customers, orders and records stay as they are
    const codes = (value) => [...new Set(strings(value).join(" ").match(/\b[A-Z]{1,3}-\d+(\.\d+)?\b/g))].sort();
    for (const part of ["example", "parts", "log", "table", "map", "checklist", "faqs"]) assert.deepEqual(codes(words[part]), codes(en[part]), `${where}, ${part}: other codes than the English page`);
    // The table shows what the example counted, row by row
    for (const { way, right, slip } of families[family].table ?? []) assert(page.includes(tidy(`${words.table.ways[way]}${right}${slip}`)), `${where}: the table doesn’t show ${right} and ${slip} for ${way}`);
    // Right answers by kind of question, for each way
    for (const { kind, right } of families[family].grid ?? []) {
      const name = kind === "all" ? words.grid.all : kind === "harder" ? words.grid.harder : words.grid.kinds[kind];
      assert(page.includes(tidy(fill(name, lang) + right.join(""))), `${where}: the table doesn’t show ${right.join(", ")} for “${kind}”`);
    }
    // Every link of the example with its days, and every record in the picture
    for (const { from, to, type, since, until, entered } of families[family].map?.links ?? []) {
      const days = until ? words.map.until.replace("%", dateIn(lang, until)) : words.map.since.replace("%", dateIn(lang, since));
      assert(page.includes(tidy(`${from}${entered ? `(${entered})` : ""}→${to}${words.map.types[type]}${days}`)), `${where}: the table doesn’t show the link ${from} → ${to}`);
      for (const id of [from, to]) assert(words.map.alt.includes(id) && html.includes(`>${id}</text>`), `${where}: the picture or its description leaves out ${id}`);
    }
    // The query on the page is the one in the example
    if (words.map) {
      const plain = (text) => tidy(text).replace(/&lt;|&#x3C;|&#60;/gi, "<").replace(/&gt;|&#x3E;|&#62;/gi, ">");
      assert(plain(html).includes(families[family].map.query.replace(/\s+/g, "")), where + ": the page shows another query than the example");
    }
    // What got out in each situation, with the same documents as in the example, and nothing where nothing did
    for (const [id, out] of Object.entries(families[family].leaks ?? {})) {
      const [situation, said] = words.checklist.rows[id];
      assert.deepEqual(codes(said), out.filter((what) => /^D-/.test(what)).sort(), `${where}: ${id} names other documents than the example`);
      assert.equal(said === words.checklist.rows["L-01"][1], out.length === 0, `${where}: ${id} says that ${out.length ? "nothing" : "something"} got out`);
      assert(page.includes(tidy(situation + said)), `${where}: the page doesn’t show ${id}`);
    }
    if (words.setup) {
      const { steps, facts, places, measured } = words.setup, { at } = families[family].setup;
      for (const [id, text] of Object.entries(steps)) assert(page.includes(tidy(fill(places[at[id]] + text, lang))), `${where}: the step “${id}” isn’t on the page with its place`);
      for (const [name, text] of Object.values(facts)) assert(page.includes(tidy(fill(name + text, lang))), `${where}: “${name}” isn’t on the page`);
      assert(html.includes(`href="${families[family].setup.measured}"`) && page.includes(tidy(measured)), where + " doesn’t link to the measured times");
    }
    // The story in dates, with the day and what came of it
    for (const { id, day } of results.log ?? []) assert(page.includes(tidy(fill(`{${day}}${words.log.lines[id].join("")}`, lang))), `${where}: the page doesn’t show ${id} on ${day}`);
    for (const secret of hidden) assert(!page.includes(tidy(secret)), where + " shows something only some people may open");
  }
}
// What the site says about Awaaz’s speed and mistakes is what was measured. The Mac isn’t measured again here.
{
  const dir = "public/examples/awaaz/", times = JSON.parse(readFileSync(dir + "results.json", "utf8")), text = readFileSync(dir + "results.txt", "utf8");
  const { reports } = JSON.parse(readFileSync(dir + "reports.json", "utf8")), round = (n) => String(Number(n.toFixed(1)));
  assert.equal(times.reports, reports.length);
  assert.equal(times.details.in, reports.reduce((sum, { details }) => sum + details.length, 0));
  assert.equal(times.details.left, 0, "the page says that every detail was gone");
  assert.equal(times.runs % reports.length, 0);
  for (const { median, p95 } of [times.speech, times.names, times.total]) assert(new RegExp(`${median.toFixed(2)} +${p95.toFixed(2)}`).test(text), dir + "results.txt has other times than results.json");
  for (const id of times.meaning_changed) assert(text.includes(id + ":"), `${dir}results.txt doesn’t say how ${id} changed`);
  const { hardware, speed, quality } = written.private.en.setup.facts, memory = times.computer.match(/(\d+) GB/)[1];
  assert(speed[1].includes(times.computer.split(",")[0]), "the page names another computer");
  assert.deepEqual(values(hardware[1]), [round(times.peak_memory_gb)]);
  assert.deepEqual(values(speed[1]), [memory, round(times.total.median), round(times.total.p95), times.runs, ...times.audio_seconds.map(round)].map(String).sort());
  assert.deepEqual(values(quality[1]), [times.reports, times.details.in, times.meaning_changed.length].map(String).sort());
}
// The invoice on the automation page: the same results again, and every language says what happened to each one
{
  const dir = "public/examples/invoices/", { text, json } = await import(new URL("../" + dir + "report.mjs", import.meta.url));
  assert.equal(readFileSync(dir + "results.txt", "utf8"), text, `${dir}results.txt is old. Run node ${dir}report.mjs --save and read what changed`);
  assert.equal(readFileSync(dir + "results.json", "utf8"), json, `${dir}results.json is old. Run node ${dir}report.mjs --save and read what changed`);
  const { totals, waits, invoices, missed, tests } = JSON.parse(json), en = proof.en.invoice, numbers = (list) => list.map(String).sort();
  assert.equal(tests.passed, tests.of, "a test in the invoice example fails");
  assert.deepEqual(values(en.steps.book[1]), numbers(waits));
  assert.deepEqual(values(en.checklist.rows["I-02"][0]), numbers(invoices["I-02"].text.match(/\d+/g)));
  assert.deepEqual(values(en.checklist.rows["I-04"][1]), numbers([invoices["I-04"].tries]));
  assert.deepEqual(values(en.table.caption), numbers([Object.keys(invoices).length]));
  for (const id of missed) assert(en.checklist.rows[id], `the automation page leaves out ${id}, which the example got wrong`);
  for (const lang of langs) {
    const words = proof[lang].invoice, where = `the invoice, ${lang}`, page = tidy(readFileSync(root + pagePath(lang, "automation") + "index.html", "utf8"));
    for (const [id, [situation, out]] of Object.entries(words.checklist.rows)) {
      same([situation, out], en.checklist.rows[id], `${where}, ${id}`);
      assert(page.includes(tidy(fill(situation + (missed.includes(id) ? words.miss : "") + out, lang))), `${where}: the page doesn’t show ${id}`);
      answers++;
    }
    for (const [step, [name, said]] of Object.entries(words.steps)) {
      same(said, en.steps[step][1], `${where}, ${step}`);
      assert(page.includes(tidy(fill(name + said, lang))), `${where}: the page doesn’t show the step “${step}”`);
    }
    same([words.title, words.intro, words.table, words.after], [en.title, en.intro, en.table, en.after], where);
    for (const [way, { right, wrong }] of Object.entries(totals)) assert(page.includes(tidy(`${words.table.ways[way]}${right}${wrong}`)), `${where}: the table doesn’t show ${right} and ${wrong} for ${way}`);
  }
}
// The same question to the same rows in a real database, where the computer has SQLite. It’s asked about every supplier,
// for three people and on three days, because everything that hangs on S-12 is open to purchasing.
{
  const dir = "public/examples/graph/", sql = readFileSync(dir + "graph.sql", "utf8");
  const { graph, holds, mayOpen, today, walk } = await import(new URL("../" + dir + "graph.mjs", import.meta.url));
  for (const value of ["S-12", "purchasing", today]) assert(sql.includes(`'${value}'`), `graph.sql doesn’t ask about ${value}`);
  const asked = [...graph.nodes.keys()].filter((id) => /^S-/.test(id)).flatMap((id) => ["support", "purchasing", "management"].flatMap((who) => [today, "2026-03-15", "2024-12-31"].map((day) => ({ id, who, day }))));
  const input = asked.map(({ id, who, day }) => ".print #\n" + sql.replaceAll("'S-12'", `'${id}'`).replaceAll("'purchasing'", `'${who}'`).replaceAll(`'${today}'`, `'${day}'`)).join("\n");
  const { error, status, stdout, stderr } = spawnSync("sqlite3", ["-batch"], { cwd: dir, input, encoding: "utf8" });
  if (error) console.log("SQLite isn’t on this computer, so graph.sql wasn’t run.");
  else {
    assert.equal(status, 0, stderr);
    const found = stdout.split(/^#$/m).slice(1).map((part) => [...part.matchAll(/S-\d+(?: → [A-Z]-\d+)+/g)].map(([path]) => path).sort());
    asked.forEach(({ id, who, day }, i) => {
      const paths = walk(id, graph.links.filter((link) => link.type !== "SOLD_UNDER" && mayOpen(who, link) && holds(link, day))).map(({ path }) => path).filter((path) => /^M-/.test(path.at(-1)));
      assert.deepEqual(found[i], paths.map((path) => path.join(" → ")).sort(), `graph.sql gives other paths than graph.mjs for ${id}, ${who}, ${day}`);
    });
    assert(new Set(found.map(String)).size > 8, "graph.sql gives nearly the same answer to everything");
  }
}
console.log(`${Object.keys(families).length + 1} examples give the saved results again. ${answers} answers on the pages match them, with the same dates, numbers and sources in ${langs.length} languages.`);
