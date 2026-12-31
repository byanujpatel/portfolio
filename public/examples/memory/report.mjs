// Asks the 24 questions in all three ways, marks the answers, tests the store and writes the results down.
// `node report.mjs` prints the report. `node report.mjs --save` also writes results.txt and results.json.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { dayMeant, holdsOn, memoryOn, messages, read, run, say, today, wayNames, whose } from "./memory.mjs";

const at = (name) => new URL(name, import.meta.url);
const { cases, frozen } = read("cases.json");
const practice = read("practice.json").cases;
const ways = Object.keys(wayNames);
const kinds = { "told earlier": "Told in an earlier chat", changed: "Changed, corrected or withdrawn", "removed or ended": "Deleted, ended or old", "another account": "Asked from another account", "nothing saved": "Nothing saved", "Hindi and English": "Hindi and English mixed" };
// Why the third way missed a question. Written after the first run. The rules weren’t changed to fix them.
const why = {
  T4: "The question says “get in touch”, the notes and the practice questions say “contact”, “reach” and “call”. The note was there, but this search only knows those words.",
  U5: "“Hear from us” wasn’t understood as a question about contact. The same gap.",
};
// Every fact as it was said: whose it is and what it says
const facts = Object.fromEntries(messages.flatMap(({ customer, means }) => means.filter((m) => m.fact).map((m) => [m.note, { customer, topic: m.topic, fact: m.fact }])));

// ---------- Marking ----------
const has = (text, words) => text.toLowerCase().includes(words.toLowerCase());
const isRight = ({ outcome, text }, { says = [], not = [], none, day }) =>
  !not.some((words) => has(text, words)) && (none ? outcome === "none" || (day !== undefined && text.includes(day)) : outcome !== "none" && says.every((words) => has(text, words)));
// The fact an answer gives, when it is someone else’s, deleted, or didn’t hold on the day the question is about
function misused({ who, ask, day }, { outcome, from }) {
  if (outcome === "none") return;
  const { customer, topic, fact } = facts[from[0]], memory = memoryOn(day);
  if (customer !== whose(who, ask)) return "someone else’s";
  if (memory.receipts.some((receipt) => receipt.note === from[0])) return "deleted";
  const note = memory.spaces[customer].notes.findLast((n) => n.topic === topic && n.fact === fact);
  if (note && !holdsOn(dayMeant(ask, day))(note)) return "out of date";
}
const marked = Object.fromEntries(ways.map((way) => [way, cases.map((item) => {
  const got = run(way, item);
  return { item, got: { ...got, right: isRight(got, item.expect), misused: misused(item, got) } };
})]));
const count = (way, test) => marked[way].filter(test).length;
const totals = Object.fromEntries(ways.map((way) => [way, {
  right: count(way, ({ got }) => got.right),
  ...Object.fromEntries(Object.keys(kinds).map((kind) => [kind, count(way, ({ item, got }) => item.kind === kind && got.right)])),
  misused: count(way, ({ got }) => got.misused),
  others: count(way, ({ got }) => got.misused === "someone else’s"),
  outdated: count(way, ({ got }) => ["deleted", "out of date"].includes(got.misused)),
}]));
const missed = marked.dated.filter(({ got }) => !got.right).map(({ item }) => item.id);
if (missed.join() !== Object.keys(why).join()) throw new Error("The misses changed: " + missed);

// ---------- The store ----------
const message = (id) => messages.find((m) => m.id === id);
const accounts = ["K-61", "K-62", "K-63", "K-64", "K-65", "K-66"];
const secret = facts["N-102"].fact;
const all = [...cases, ...practice];
// Every question from every account. Only the account’s own notes may come back.
const tries = all.length * accounts.length;
const leaks = (way) => all.flatMap(({ ask, day }) => accounts.filter((who) => run(way, { who, ask, day }).from.some((id) => facts[id].customer !== who))).length;
const crossed = { shared: leaks("shared"), dated: leaks("dated") };
const contact = { who: "support", ask: "How does K-61 want to be contacted?", day: today };

const checks = {
  "The same request on two days makes one note, with both days": () => {
    const notes = memoryOn(today).spaces["K-61"].notes.filter((note) => note.topic === "delivery");
    assert.deepEqual(notes.map((note) => note.said.map((s) => s.day)), [["2026-05-05", "2026-05-09"]]);
  },
  "A change reaches the summary and the next answer": () => {
    const memory = memoryOn("2026-05-08"), day = "2026-05-09";
    memory.summary("K-61", day), memory.ask({ ...contact, day });
    memory.hear(message("C-509"));
    assert.match(memory.summary("K-61", day), /by phone/);
    assert.doesNotMatch(memory.summary("K-61", day), /by email/);
    assert.match(memory.ask({ ...contact, day }).text, /^By phone/);
  },
  "A corrected fact stays out of the summary and of every answer": () => {
    const memory = memoryOn(today);
    assert.doesNotMatch(memory.summary("K-61", today), /M-40/);
    for (const { ask, day } of all) assert.doesNotMatch(memoryOn(today).ask({ who: "support", ask, day: day < today ? today : day }).text, /M-40/);
  },
  "After a deletion, the content is nowhere in the store": () => {
    const memory = memoryOn("2026-05-13"), ask = { who: "support", ask: "When is the birthday of K-63?", day: "2026-05-13" };
    assert(memory.ask(ask).text.includes(secret) && memory.summary("K-63", ask.day).includes(secret), "it should be there before");
    memory.hear(message("C-513"));
    assert(!JSON.stringify(memory).includes(secret), "something still has it");
    assert.equal(memory.ask(ask).outcome, "none");
    assert.deepEqual(memory.receipts, [{ note: "N-102", customer: "K-63", day: "2026-05-14" }]);
  },
  "An old message that comes in again brings nothing back": () => {
    const memory = memoryOn(today), before = JSON.stringify(memory);
    messages.forEach((m) => memory.hear(m));
    assert.equal(JSON.stringify(memory), before);
  },
  "An ended note leaves the summary on the day after": () => {
    const memory = memoryOn("2026-05-12");
    assert.match(memory.summary("K-63", "2026-05-12"), /travelling/);
    assert.doesNotMatch(memory.summary("K-63", "2026-05-13"), /travelling/);
  },
  "While the store is down, the answer says so": () => {
    const memory = memoryOn(today);
    memory.down = true;
    assert.equal(memory.ask(contact).outcome, "unreachable");
  },
  "What came in meanwhile is saved afterwards, once and in order": () => {
    const memory = memoryOn("2026-05-08");
    memory.down = true;
    messages.filter((m) => m.day > "2026-05-08").forEach((m) => memory.hear(m));
    memory.back();
    assert.deepEqual(JSON.parse(JSON.stringify(memory)), JSON.parse(JSON.stringify(memoryOn(today))));
  },
  "A deletion asked for meanwhile is done before the next answer": () => {
    const memory = memoryOn("2026-05-13");
    memory.down = true;
    memory.hear(message("C-513"));
    memory.back();
    assert(!JSON.stringify(memory).includes(secret));
  },
  [`All ${all.length} questions from all ${accounts.length} accounts: no account gets another one’s note`]: () => {
    assert(crossed.shared > 0, "this check can’t see a leak");
    assert.equal(crossed.dated, 0);
  },
};
const passed = Object.entries(checks).map(([name, check]) => {
  try { return check(), { name, ok: true }; } catch (error) { return { name, ok: false, why: error.message.split("\n")[0] }; }
});

// ---------- The report ----------
const row = (label, value) => label.padEnd(44) + ways.map((way) => String(value(way)).padEnd(10)).join("").trimEnd();
const shorten = (file) => createHash("sha256").update(readFileSync(at(file))).digest("hex").slice(0, 12);
const files = Object.fromEntries(["messages.json", "practice.json", "cases.json", "memory.mjs"].map((file) => [file, shorten(file)]));
const log = [["C-503", "Saved: by email (N-103)"], ["C-509", "Replaced: by phone (N-110)"], ["C-516", "Withdrawn, so no note is in force"]];
const down = memoryOn(today);
down.down = true;
const lines = [
  "THREE WAYS TO REMEMBER WHAT CUSTOMERS SAID",
  "",
  "An invented shop that sells coffee machines, and 16 messages from its invented customers.",
  "No language model and no network, so everyone gets the same result. What each message means is already marked in the data.",
  "This memory was written for the example. Supermemory wasn’t run here, neither its cloud nor its local server.",
  "",
  `The 24 questions were frozen on ${frozen}, before the rules were written. The rules were written with ${practice.length} other questions`,
  "and haven’t changed since the first run. Each question is asked on its own day. “Today” is " + today + ".",
  "",
  "1  One list for everyone: every fact goes on the end, the newest one wins. Nobody checks who is asking.",
  "2  A list for each customer: the same, but people only reach their own.",
  "3  Notes with a day and a status: a note can be replaced, corrected, withdrawn, ended or deleted.",
  "",
  row("", (way) => ways.indexOf(way) + 1),
  row("Right answers, of 24", (way) => totals[way].right),
  ...Object.entries(kinds).map(([kind, name]) => row(`   ${name}, of ${cases.filter((c) => c.kind === kind).length}`, (way) => totals[way][kind])),
  row("Gave a fact it shouldn’t use", (way) => totals[way].misused),
  row("   someone else’s", (way) => totals[way].others),
  row("   deleted or out of date", (way) => totals[way].outdated),
  "",
  `Every question again, from each of the ${accounts.length} accounts (${tries} tries): the first way showed another account’s fact ${crossed.shared} times, the third way ${crossed.dated} times.`,
  "",
  "",
  "WHAT CHANGED AND WHEN: how K-61 wants to be contacted",
  "",
  ...log.map(([id, what]) => `${say(message(id).day).padEnd(13)}“${message(id).text}”\n             ${what}`),
  "",
  "",
  `WHAT THE THIRD WAY GOT WRONG (${missed.length})`,
  "",
  ...marked.dated.filter(({ got }) => !got.right).flatMap(({ item, got }) => [`${item.id}  ${item.ask}  (asked by ${item.who} on ${say(item.day)})`, `    It said: ${got.text}`, `    ${why[item.id]}`, ""]),
  "In a real project, a search by meaning finds the different words. Then new questions show whether that worked.",
  "",
  "",
  `TESTS OF THE STORE (${passed.filter((c) => c.ok).length} of ${passed.length})`,
  "",
  ...passed.map(({ name, ok, why }) => `${ok ? "Passed" : "FAILED"}  ${name}${why ? ": " + why : ""}`),
  "",
  "",
  "ALL 24 QUESTIONS, THIRD WAY",
  "",
  ...marked.dated.flatMap(({ item, got }) => [
    `${item.id}  ${item.ask}  (asked by ${item.who} on ${say(item.day)})`,
    `    ${got.text}${got.from.length ? "  [" + got.from.join(", ") + "]" : ""}`,
    `    ${got.right ? "Right" : "Wrong"}`,
    "",
  ]),
  "The other two ways got these wrong:",
  ...["shared", "separate"].map((way) => `${ways.indexOf(way) + 1}  ${marked[way].filter(({ got }) => !got.right).map(({ item }) => item.id).join(", ")}`),
  "The report leaves out what they said, because some of them still give a fact its customer had deleted.",
  "",
  "",
  "RUN IT YOURSELF",
  "",
  "Save these five files in one folder, then run: node report.mjs",
  "https://www.byanujpatel.online/examples/memory/  messages.json, practice.json, cases.json, memory.mjs, report.mjs",
  "messages.json has the deleted fact in it, because it is what the invented customers typed. The memory is what must forget it.",
  "Versions (start of the SHA-256): " + Object.entries(files).map(([file, sum]) => `${file} ${sum}`).join(", "),
  "",
];
const text = lines.join("\n");
const json = JSON.stringify({
  frozen, files, totals, missed, crossed: { questions: all.length, accounts: accounts.length, tries, ...crossed }, checks: passed,
  log: log.map(([id]) => ({ id, day: message(id).day })),
  answers: {
    ...Object.fromEntries(marked.dated.map(({ item, got }) => [item.id, { ask: item.ask, who: item.who, day: item.day, outcome: got.outcome, text: got.text, from: got.from, right: got.right }])),
    DOWN: { ...contact, ...down.ask(contact), right: true },
  },
}, null, 1) + "\n";
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  if (process.argv.includes("--save")) (writeFileSync(at("results.txt"), text), writeFileSync(at("results.json"), json));
  else console.log(text);
}
export { text, json };
// For the site’s own check: what must not show up anywhere, what each note says, and what each customer typed
export const hidden = [secret, message("C-502").text];
export const shown = Object.fromEntries(Object.values(memoryOn(today).spaces).flatMap(({ notes }) => notes.map((note) => [note.id, JSON.stringify(note)])));
export const typed = Object.fromEntries(messages.map(({ id, day, text }) => [id, { day, text }]));
