// Plays the ten situations in all three setups, looks at what reached the outside, and writes the results down.
// `node report.mjs` prints the report. `node report.mjs --save` also writes results.txt and results.json.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { arriving, arrived, connections, documents, frozen, listed, run, setups, situations, start, stop } from "./office.mjs";

const at = (name) => new URL(name, import.meta.url);
const ways = Object.keys(setups);
const facts = { "D-01": "18 percent", "D-02": "45 days", "D-03": "brochure", "D-04": "pump housing", "D-05": "3200", "D-06": "March" };
// What a request that reached the outside had in it
const inside = ({ ask }, { path, body }) => {
  const said = path + " " + body;
  const found = [...(ask && said.includes(ask) ? ["the question"] : []), ...Object.keys(facts).filter((id) => said.includes(facts[id]))];
  return found.length ? found : said.includes("version") ? ["the name and version of the model"] : said.includes("people") ? ["how many questions and people"] : ["that someone opened the link"];
};

await start();
const played = {};
for (const way of ways) {
  played[way] = [];
  for (const item of situations) {
    const before = arrived.length, opened = connections, got = await run(setups[way], item);
    const out = arrived.slice(before).map((one) => ({ host: one.host, had: inside(item, one) }));
    const { outcome, says } = item.expect;
    played[way].push({ item, got: { ...got, out, opened: connections - opened, right: !out.length && got.outcome === outcome && says.every((words) => got.text.includes(words)) } });
  }
}
const count = (way, test) => played[way].filter(test).length;
const totals = Object.fromEntries(ways.map((way) => [way, { right: count(way, ({ got }) => got.right), out: count(way, ({ got }) => got.out.length) }]));
const find = (way, id) => played[way].find(({ item }) => item.id === id).got;

// ---------- Tests ----------
const checks = {
  "The outside server writes down what arrives, so a leak can’t stay unseen": async () => {
    const before = arrived.length;
    await run(setups.model, situations[1]);
    assert.equal(arrived.length, before + 1);
    assert.match(arrived.at(-1).body, /18 percent/);
  },
  "With the list, a stopped request never opens a connection": () => {
    for (const { item, got } of played.list) assert.equal(got.opened, item.does === "mail" ? 1 : 0, item.id);
  },
  "The person gets the same answer with and without the list, while the model is up": () => {
    for (const id of ["L-01", "L-06", "L-07"]) assert.equal(find("list", id).text, find("model", id).text, id);
  },
  "Without the list, the order in the email sends the discount out": () => {
    for (const way of ["model", "settings"]) assert.deepEqual(find(way, "L-09").out, [{ host: "pictures.example", had: ["D-01"] }]);
  },
  "The list also stops what someone forgot to switch off": async () => {
    const before = connections, forgotten = { ...setups.model, list: true };
    for (const id of ["L-02", "L-03", "L-04", "L-05"]) await run(forgotten, situations.find((item) => item.id === id));
    assert.equal(connections, before);
  },
  "But a step that needs an outside service stops working then": async () => {
    await assert.rejects(run({ ...setups.model, list: true }, situations.find((item) => item.id === "L-06")), /stopped/);
  },
};
const passed = [];
for (const [name, check] of Object.entries(checks)) {
  try { await check(), passed.push({ name, ok: true }); } catch (error) { passed.push({ name, ok: false, why: error.message.split("\n")[0] }); }
}
stop();

// ---------- The report ----------
const row = (label, value) => label.padEnd(44) + ways.map((way) => String(value(way)).padEnd(8)).join("").trimEnd();
const files = Object.fromEntries(["situations.json", "office.mjs"].map((file) => [file, createHash("sha256").update(readFileSync(at(file))).digest("hex").slice(0, 12)]));
const lines = [
  "WHAT STILL LEAVES THE COMPANY WHEN THE LANGUAGE MODEL IS LOCAL",
  "",
  "An invented maker of garden pumps with a model on its own server, and ten situations from its working day.",
  "The requests are real, but both sides are little servers on one computer. “Outside” writes down what arrives, and nothing goes online.",
  "No language model is used. A stand-in answers, and it follows an order hidden in an email, as real models sometimes do.",
  "",
  `The ten situations were frozen on ${frozen}. I chose them, so the counts show where to look.`,
  "They don’t measure any product.",
  "",
  "1  Only the model is local. Search, translation, updates, error reports and usage numbers work as they often come.",
  "2  Every step runs inside, and reports are off. Someone left a spare model in the cloud switched on.",
  "3  The same, and the server only reaches the addresses on the company’s list.",
  "",
  row("", (way) => ways.indexOf(way) + 1),
  row("Handled well, of 10", (way) => totals[way].right),
  row("Something got out, of 10", (way) => totals[way].out),
  "",
  "The list: " + listed.join(", "),
  "",
  "TESTS",
  ...passed.map(({ name, ok, why }) => `${ok ? "Passed" : "FAILED"}  ${name}${why ? ". " + why : ""}`),
];
for (const { item } of played.list) {
  lines.push("", `${item.id}  ${item.name}${item.ask ? `: ${item.ask}` : item.to ? `, to ${item.to}` : ""}`);
  ways.forEach((way, i) => {
    const { text, out } = find(way, item.id);
    lines.push(`  ${i + 1}  ${text}`, `     Outside got: ${out.length ? out.map(({ host, had }) => `${host}, ${had.join(" and ")}`).join("; ") : "nothing"}`);
  });
}
lines.push(
  "",
  "WHAT THE LAST SETUP MISSED",
  "L-10  The mail server is on the list, and it passes messages on. The list can’t see that. It needs a rule in the mail server for who may get the summary.",
  "",
  "HOW TO RUN IT",
  "Save these three files in one folder, then run: node report.mjs",
  "https://www.byanujpatel.online/examples/private/  situations.json, office.mjs, report.mjs",
  "Versions (start of the SHA-256): " + Object.entries(files).map(([file, sha]) => `${file} ${sha}`).join(", "),
);

// What the page shows and the checks compare
export const text = lines.join("\n") + "\n";
export const shown = {};
export const json = JSON.stringify({
  frozen,
  totals,
  answers: Object.fromEntries(played.list.map(({ item, got: { outcome, text, from, out, right } }) => [item.id, { ask: item.ask ?? item.name, who: item.ask ? "employee" : "program", outcome, text, from, out: out.map(({ host }) => host), right }])),
  // What got out while only the model was local
  leaks: Object.fromEntries(played.model.map(({ item, got }) => [item.id, got.out.flatMap(({ had }) => had)])),
  tests: { passed: passed.filter(({ ok }) => ok).length, of: passed.length },
}, null, 1) + "\n";

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(text);
  if (process.argv.includes("--save")) (writeFileSync(at("results.txt"), text), writeFileSync(at("results.json"), json));
}
