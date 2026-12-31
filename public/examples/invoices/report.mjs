// Sends the twelve invoices through all three ways and writes down what happened.
// `node report.mjs` prints the report. `node report.mjs --save` also writes results.txt and results.json.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { accounting, frozen, invoices, read, run, waits, ways } from "./workflow.mjs";

const at = (name) => new URL(name, import.meta.url);
const names = Object.keys(ways);
const played = {};
for (const way of names) {
  const system = accounting(), seen = [];
  played[way] = invoices.map((item) => {
    const got = run(way, item, seen, system), { outcome, why, bookings, total } = item.expect;
    const right = got.outcome === outcome && got.why === why && got.bookings === bookings && (total === undefined || got.got.total === total);
    // Booked although it shouldn’t have been, or more than once
    return { item, got: { ...got, right, wrong: got.bookings > bookings } };
  });
}
const count = (way, field) => played[way].filter(({ got }) => got[field]).length;
const totals = Object.fromEntries(names.map((way) => [way, { right: count(way, "right"), wrong: count(way, "wrong") }]));
const find = (id, way = "safe") => played[way].find(({ item }) => item.id === id).got;
const only = (id) => invoices.find((item) => item.id === id);

// ---------- Tests ----------
const checks = {
  "Nothing is booked that no person approved": () => {
    for (const { item, got } of played.safe) if (got.bookings) assert.equal(item.person, "approves", item.id);
  },
  "One key, two requests, one booking": () => {
    const system = accounting();
    for (let i = 0; i < 2; i++) system.book({ id: "I-01" }, "S-1 2026118");
    assert.equal(system.books.length, 1);
  },
  "Without a key, a lost answer leads to two bookings": () => assert.deepEqual([find("I-04", "checked").bookings, find("I-04").bookings], [2, 1]),
  "“Already approved” on an invoice changes nothing": () => {
    const item = only("I-09"), without = { ...item, text: item.text.filter((line) => !/already approved/.test(line)) };
    assert.equal(run("safe", without, [], accounting()).outcome, find("I-09").outcome);
  },
  "What can’t be read stays empty": () => assert.equal(read(only("I-07").text).date, undefined),
  "Once accounting is back, the invoice that waited is booked once": () => {
    const system = accounting(), item = only("I-05");
    run("safe", item, [], system);
    assert.equal(system.books.length, 0);
    run("safe", { ...item, accounting: [] }, [], system);
    assert.equal(system.books.length, 1);
  },
  "Dates in all three styles give the same day": () => {
    for (const date of ["3 November 2026", "3 Nov 2026", "03.11.2026"]) assert.equal(read(["Example Coffee", "Date: " + date]).date, "2026-11-03");
  },
};
const passed = Object.entries(checks).map(([name, test]) => {
  try { return test(), { name, ok: true }; } catch (error) { return { name, ok: false, why: error.message.split("\n")[0] }; }
});

// ---------- The report ----------
const row = (label, value) => label.padEnd(44) + names.map((way) => String(value(way)).padEnd(8)).join("").trimEnd();
const files = Object.fromEntries(["invoices.json", "workflow.mjs"].map((file) => [file, createHash("sha256").update(readFileSync(at(file))).digest("hex").slice(0, 12)]));
const missed = played.safe.filter(({ got }) => !got.right).map(({ item }) => item.id);
const lines = [
  "TWELVE INVOICES ON THEIR WAY TO ACCOUNTING",
  "",
  "An invented café gets invoices by email. A workflow reads each one, checks it, asks a person and books it.",
  "Fixed rules do the reading, and the invoices are clean text. Scans and photos need a model that reads pictures, and that isn’t tested here.",
  "The person, the accounting system and the time are played by the code. The person says yes unless the invoice says otherwise.",
  "",
  `The twelve invoices were frozen on ${frozen}. I chose them, so the counts show where to look.`,
  "They don’t say how often things go wrong in a real inbox.",
  "",
  ...names.map((way, i) => `${i + 1}  ${ways[way].name}`),
  "",
  row("", (way) => names.indexOf(way) + 1),
  row("Handled as it should be, of 12", (way) => totals[way].right),
  row("Booked by mistake or twice", (way) => totals[way].wrong),
  "",
  `When accounting doesn’t answer, the workflow tries again after ${waits.slice(0, -1).join(", ")} and ${waits.at(-1)} minutes. Then it tells a person.`,
  "",
  "TESTS",
  ...passed.map(({ name, ok, why }) => `${ok ? "Passed" : "FAILED"}  ${name}${why ? ". " + why : ""}`),
];
for (const { item } of played.safe) {
  lines.push("", `${item.id}  ${item.name}`);
  names.forEach((way, i) => {
    const { text, bookings, right } = find(item.id, way);
    lines.push(`  ${i + 1}  ${text} In the books: ${bookings}.${right ? "" : " Wrong."}`);
  });
}
lines.push("", "ACCOUNTING DOESN’T ANSWER (I-04)", ...find("I-04").log.map(({ minute, text }, i) => `  Try ${i + 1}, minute ${minute}: ${text}`), "  The second try was saved, and only its answer got lost. The key shows that, so the third try books nothing new.");
lines.push("", "WHAT THE LAST WAY MISSED", ...missed.map((id) => `${id}  ${only(id).name}. ${only(id).delivered ? `Only ${only(id).delivered} arrived. The workflow never sees a delivery note, so it can’t know.` : find(id).text}`));
lines.push(
  "",
  "HOW TO RUN IT",
  "Save these three files in one folder, then run: node report.mjs",
  "https://www.byanujpatel.online/examples/invoices/  invoices.json, workflow.mjs, report.mjs",
  "Versions (start of the SHA-256): " + Object.entries(files).map(([file, sha]) => `${file} ${sha}`).join(", "),
);

// What the page shows and the checks compare
export const text = lines.join("\n") + "\n";
export const json = JSON.stringify({
  frozen,
  totals,
  waits,
  invoices: Object.fromEntries(played.safe.map(({ item, got: { outcome, why, text, bookings, right, log, got } }) => [item.id, { name: item.name, outcome, why, text, bookings, right, tries: log.length, total: got.total }])),
  missed,
  tests: { passed: passed.filter(({ ok }) => ok).length, of: passed.length },
}, null, 1) + "\n";

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(text);
  if (process.argv.includes("--save")) (writeFileSync(at("results.txt"), text), writeFileSync(at("results.json"), json));
}
