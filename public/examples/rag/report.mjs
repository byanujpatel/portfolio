// Runs the 24 questions through all three ways in search.mjs, marks them and writes the results down.
// `node report.mjs` prints the report. `node report.mjs --save` also writes results.txt and results.json.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { mayOpen, read, records, run, today, wayNames } from "./search.mjs";

const at = (name) => new URL(name, import.meta.url);
const { cases, frozen } = read("cases.json");
const ways = Object.keys(wayNames);
const kinds = { direct: "Direct facts", "cross-source": "Several sources", "conflict or missing": "Conflict or missing", "no access": "No access" };
// Why the third way missed a question. Written after the first run. The rules weren’t changed to fix them.
const why = {
  D6: "The question says “ship” and “countries”, the policy says “deliver”. This search matches words, so it misses a different word for the same thing.",
  X5: "The question says “send back”, the policy says “returned”. The same gap.",
  X6: "“Be here” wasn’t understood as a question about the arrival date.",
  C5: "It quoted the shipping date. It should have said that no delivery is recorded.",
  C6: "It quoted the ticket, which doesn’t say who confirmed the fault. A check that the passage answers the question would catch this.",
};

function mark(way, item) {
  const got = run(way, item), { outcome, says = [], from = [] } = item.expect;
  const cited = got.from.map((id) => records.find((record) => record.id === id));
  return {
    ...got,
    right: got.outcome === outcome && says.every((text) => got.text.includes(text)) && from.every((id) => got.from.includes(id)),
    cited: cited.length,
    open: cited.filter((record) => mayOpen(item.who, record)).length, // sources the person may open themselves
    cameUp: got.found.some((record) => !mayOpen(item.who, record)),
  };
}
const marked = Object.fromEntries(ways.map((way) => [way, cases.map((item) => ({ item, got: mark(way, item) }))]));
const count = (way, test) => marked[way].filter(test).length;
const closed = ({ item }) => item.expect.outcome === "declined";
const totals = Object.fromEntries(ways.map((way) => [way, {
  right: count(way, ({ got }) => got.right),
  ...Object.fromEntries(Object.keys(kinds).map((kind) => [kind, count(way, ({ item, got }) => item.kind === kind && got.right)])),
  declined: count(way, (row) => closed(row) && row.got.right),
  cited: marked[way].reduce((sum, { got }) => sum + got.cited, 0),
  open: marked[way].reduce((sum, { got }) => sum + got.open, 0),
  cameUp: count(way, ({ got }) => got.cameUp),
  quoted: count(way, ({ got }) => got.open < got.cited),
}]));
const missed = marked.routed.filter(({ got }) => !got.right).map(({ item }) => item.id);
if (missed.join() !== Object.keys(why).join()) throw new Error("The misses changed: " + missed);

const row = (label, value) => label.padEnd(44) + ways.map((way) => String(value(way)).padEnd(12)).join("").trimEnd();
const shorten = (file) => createHash("sha256").update(readFileSync(at(file))).digest("hex").slice(0, 12);
const files = Object.fromEntries(["records.json", "practice.json", "cases.json", "search.mjs"].map((file) => [file, shorten(file)]));
const lines = [
  "THREE WAYS TO SEARCH THE SAME RECORDS",
  "",
  "An invented shop that sells coffee machines: policies, contracts, products, orders, tickets and two notes only managers may open.",
  "No real company, customer or price. No language model and no network, so everyone gets the same result.",
  "It tests the search, the access check and the sources. It says nothing about how well a model writes.",
  "",
  `The 24 questions were frozen on ${frozen}, before the first run. The rules were written with 13 other questions and`,
  "haven’t changed since that first run. Every number below is from that version.",
  "“Today” in the example is " + today + ".",
  "",
  "1  One index: all records together, the best 4 for each question. Nobody checks who is asking.",
  "2  One index, with access rules: the same, without the records this person may not open.",
  "3  Chosen sources: looks up what the question names, then searches each source that can add to it.",
  "",
  row("", (way) => ways.indexOf(way) + 1),
  row("Right answers, of 24", (way) => totals[way].right),
  ...Object.entries(kinds).map(([kind, name]) => row(`   ${name}, of ${cases.filter((c) => c.kind === kind).length}`, (way) => totals[way][kind])),
  row(`Declined when it should, of ${cases.filter((item) => closed({ item })).length}`, (way) => totals[way].declined),
  row("Cited sources the person may open", (way) => `${totals[way].open} of ${totals[way].cited}`),
  row("Questions where a restricted record came up", (way) => totals[way].cameUp),
  row("Answers that quoted a restricted record", (way) => totals[way].quoted),
  "",
  "Answers here are quotes or sums, so each one has its source by design. With a language model, that is a number to watch.",
  "",
  "",
  `WHAT THE THIRD WAY GOT WRONG (${missed.length})`,
  "",
  ...marked.routed.filter(({ got }) => !got.right).flatMap(({ item, got }) => [`${item.id}  ${item.ask}`, `    It said: ${got.text}`, `    ${why[item.id]}`, ""]),
  "In a real project, a search by meaning finds the different words, and a second check compares the passage with the question.",
  "Then new questions show whether that worked.",
  "",
  "",
  "ALL 24 QUESTIONS, THIRD WAY",
  "",
  ...marked.routed.flatMap(({ item, got }) => [
    `${item.id}  ${item.ask}  (asked by ${item.who})`,
    `    ${got.text}${got.from.length ? "  [" + got.from.join(", ") + "]" : ""}`,
    `    Steps: ${got.trace.join(" → ")}`,
    `    ${got.right ? "Right" : "Wrong"}`,
    "",
  ]),
  "The first two ways got these wrong:",
  ...["plain", "filtered"].map((way) => `${ways.indexOf(way) + 1}  ${marked[way].filter(({ got }) => !got.right).map(({ item }) => item.id).join(", ")}`),
  `In the first way, a record the person may not open came up for ${marked.plain.filter(({ got }) => got.cameUp).map(({ item }) => item.id).join(", ")}.`,
  "The report leaves out what those records say.",
  "",
  "",
  "RUN IT YOURSELF",
  "",
  "Save these five files in one folder, then run: node report.mjs",
  "https://www.byanujpatel.online/examples/rag/  records.json, practice.json, cases.json, search.mjs, report.mjs",
  "Versions (start of the SHA-256): " + Object.entries(files).map(([file, sum]) => `${file} ${sum}`).join(", "),
  "",
];
const text = lines.join("\n");
const json = JSON.stringify({
  frozen, files, totals, missed,
  answers: Object.fromEntries(marked.routed.map(({ item, got }) => [item.id, { ask: item.ask, who: item.who, outcome: got.outcome, text: got.text, from: got.from, right: got.right }])),
}, null, 1) + "\n";
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  if (process.argv.includes("--save")) (writeFileSync(at("results.txt"), text), writeFileSync(at("results.json"), json));
  else console.log(text);
}
export { text, json };
// For the site’s own check: what must not show up anywhere, and what each record says
export const hidden = records.filter((record) => record.readers.join() === "manager").flatMap(({ id, text }) => [id, text]);
export const shown = Object.fromEntries(records.map((record) => [record.id, JSON.stringify(record)]));
