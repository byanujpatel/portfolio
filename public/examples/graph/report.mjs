// Asks the 24 questions in all three ways, marks the answers, tests the import and writes the results down.
// `node report.mjs` prints the report. `node report.mjs --save` also writes results.txt, results.json and graph.cypher.
// graph.cypher has the same rows and questions for Neo4j.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { build, documents, graph, holds, mayOpen, read, rows, run, say, sentence, today, walk, wayNames } from "./graph.mjs";

const at = (name) => new URL(name, import.meta.url);
const { cases, frozen } = read("cases.json");
const practice = read("practice.json").cases, harder = read("harder.json").cases;
const ways = Object.keys(wayNames);
const kinds = { "one document": "One document has the answer", "several links": "Several links to follow", "versions that differ": "Versions that differ", "a link is missing": "A link is missing", "closed to this person": "Closed to this person", "out of date": "A link has ended" };
// Why the third way missed a harder question. Written after that run. The rules weren’t changed to fix them.
const why = {
  X1: "It sees S-12 and “products”, and gives the affected ones. It doesn’t understand “safe”.",
  X2: "It only takes the first supplier. With S-14, M-70 can’t be ruled out either.",
  X3: "There is no rule for the parts of one supplier.",
  X4: "It only knows IDs. Vexholm is the name of S-12.",
  X5: "It only knows IDs. The valve is P-31.",
  X6: "It only takes the first contract, so it compares nothing.",
  X7: "“Call” wasn’t understood as telling the customer.",
};

// ---------- Marking ----------
const equal = (a, b) => [...a].sort().join() === [...b].sort().join();
const isRight = (got, { outcome, says = [], not = [], list, open, from = [], path }) =>
  got.outcome === outcome && says.every((words) => got.text.includes(words)) && !not.some((words) => got.text.includes(words)) && (!list || equal(list, got.list)) && (!open || equal(open, got.open)) && from.every((id) => got.from.includes(id)) && (!path || Object.values(got.paths).some((one) => one.join() === path.join()));
// A wrong answer that doesn’t name what it left out. “I can’t tell” and “I can’t find that” don’t count.
function misleads(got, expect) {
  if (isRight(got, expect) || ["declined", "unknown"].includes(got.outcome)) return false;
  if (expect.list) return expect.list.some((id) => ![...got.list, ...got.open].includes(id)) || got.list.some((id) => !expect.list.includes(id));
  return !(got.outcome === "none" && got.open.length);
}
const marked = Object.fromEntries(ways.map((way) => [way, cases.map((item) => {
  const got = run(way, item);
  return { item, got: { ...got, right: isRight(got, item.expect), misleads: misleads(got, item.expect) } };
})]));
const count = (way, test) => marked[way].filter(test).length;
const totals = Object.fromEntries(ways.map((way) => [way, {
  right: count(way, ({ got }) => got.right),
  ...Object.fromEntries(Object.keys(kinds).map((kind) => [kind, count(way, ({ item, got }) => item.kind === kind && got.right)])),
  misleads: count(way, ({ got }) => got.misleads),
}]));
// The harder ones, asked once with the same rules
const tried = Object.fromEntries(ways.map((way) => [way, harder.map((item) => {
  const got = run(way, item);
  return { item, got: { ...got, right: isRight(got, item.expect), misleads: misleads(got, item.expect) } };
})]));
const missed = marked.both.filter(({ got }) => !got.right).map(({ item }) => item.id);
const failed = tried.both.filter(({ got }) => !got.right).map(({ item }) => item.id);
if (missed.length || failed.join() !== Object.keys(why).join()) throw new Error("The misses changed: " + [...missed, ...failed]);

// ---------- Tests ----------
const people = ["support", "purchasing", "management"], all = [...cases, ...practice, ...harder];
const closed = [...rows.links, ...documents].filter((row) => row.readers.join() === "management");
const products = (graph, day = today, who = "purchasing") =>
  [...new Set(walk("S-12", graph.links.filter((link) => link.type !== "SOLD_UNDER" && mayOpen(who, link) && holds(link, day))).map(({ path }) => path.at(-1)).filter((id) => id.startsWith("M-")))].sort();
const ask = (who, question) => run("both", { who, ask: question });
const checks = {
  "The same rows twice give the same graph": () => {
    const twice = build(Object.fromEntries(Object.entries(rows).map(([key, value]) => [key, Array.isArray(value) ? [...value, ...value] : value])));
    assert.deepEqual([[...twice.nodes], twice.links], [[...graph.nodes], graph.links]);
  },
  "S-12 and S-21 have one registration number, so they become one company": () => {
    assert.deepEqual(graph.merged, [["S-12", "S-21"]]);
    assert.deepEqual(products(graph), ["M-20", "M-30", "M-60"]);
  },
  "Left apart, they would hide a product": () => {
    const apart = build({ ...rows, suppliers: rows.suppliers.map((row) => (row.id === "S-21" ? { ...row, registration: null } : row)) });
    assert.deepEqual(products(apart), ["M-20", "M-30"]);
  },
  "S-22 only has a name like S-14, so both stay and the report says so": () => {
    assert(graph.nodes.has("S-14") && graph.nodes.has("S-22"));
    assert.deepEqual(graph.maybe, [["S-14", "S-22"]]);
  },
  "A link to an ID that doesn’t exist is refused": () => {
    assert.throws(() => build({ ...rows, links: [...rows.links, { ...rows.links[0], id: "L-99", to: "P-99" }] }), /P-99, which doesn't exist/);
  },
  "One ID for two different parts is refused": () => {
    assert.throws(() => build({ ...rows, parts: [...rows.parts, { id: "P-31", name: "lid" }] }), /P-31 comes twice/);
  },
  "A circle in the parts list doesn’t trap the search": () => {
    const circle = build({ ...rows, links: [...rows.links, { ...rows.links.find(({ id }) => id === "L-21"), id: "L-98", from: "P-33", to: "P-31" }] });
    assert.deepEqual(products(circle), ["M-20", "M-30", "M-60"]);
  },
  "A link counts until its last day, and not on the day after": () => {
    assert(products(graph, "2026-03-31").includes("M-40"));
    assert(!products(graph, "2026-04-01").includes("M-40"));
  },
  "A closed link and a missing one get the same words": () => {
    const swap = (text) => text.replaceAll("P-39", "P-36").replaceAll("M-80", "M-50");
    for (const [open, shut] of [["Who supplies part P-36?", "Who supplies part P-39?"], ["Does M-50 depend on supplier S-12?", "Does M-80 depend on supplier S-12?"], ["Which suppliers does product M-50 depend on?", "Which suppliers does product M-80 depend on?"]])
      assert.equal(swap(ask("purchasing", shut).text), ask("purchasing", open).text);
  },
  "Someone who may open the link does get it": () => {
    assert(products(graph, today, "management").includes("M-80"));
    assert.equal(ask("management", "Does M-80 depend on supplier S-12?").outcome, "answer");
  },
  [`All ${all.length} questions from all ${people.length} kinds of people, in all three ways: nobody’s answer uses a closed row`]: () => {
    assert(closed.length, "this check can’t see a leak");
    for (const way of ways) for (const { ask } of all) for (const who of people) for (const row of run(way, { who, ask }).found) assert(mayOpen(who, row), `${way}: ${who} got ${row.id}`);
  },
  "Every path in an answer is made of links that exist and hold on that day": () => {
    for (const { item, got } of marked.both) for (const path of Object.values(got.paths)) path.slice(1).forEach((to, i) => assert(got.found.some((link) => link.from === path[i] && link.to === to), `${item.id}: ${path[i]} to ${to}`));
  },
};
const passed = Object.entries(checks).map(([name, check]) => {
  try { return check(), { name, ok: true }; } catch (error) { return { name, ok: false, why: error.message.split("\n")[0] }; }
});

// ---------- The report ----------
const row = (label, value) => label.padEnd(44) + ways.map((way) => String(value(way)).padEnd(10)).join("").trimEnd();
const shorten = (file) => createHash("sha256").update(readFileSync(at(file))).digest("hex").slice(0, 12);
const files = Object.fromEntries(["rows.json", "practice.json", "cases.json", "harder.json", "graph.mjs"].map((file) => [file, shorten(file)]));
const answers = Object.fromEntries(marked.both.map(({ item, got }) => [item.id, got]));
// The links behind the two questions about S-12, as purchasing sees them
const near = ["S-12", "S-13", "P-31", "P-33", "P-34", "P-36", "P-37", "P-39", "M-20", "M-30", "M-40", "M-60"];
const map = graph.links.filter((link) => mayOpen("purchasing", link) && near.includes(link.from) && (holds(link, today) || link.type === "SUPPLIES")).map(({ id, from, type, to, since, until, entered }) => ({ id, from, type, to, since, until, ...(entered !== from && { entered }) }));
const nodeCount = (kind) => [...graph.nodes.values()].filter((node) => node.kind === kind).length;
const cited = (id) => documents.find((row) => row.id === id) ?? graph.links.find((link) => link.id === id);
const sources = (got) => got.from.map((id) => {
  const what = [got.paths[id]?.join(" → "), cited(id) && sentence(cited(id))].filter(Boolean).join(". ");
  return `        ${id.padEnd(8)}${what}`;
});
const lines = [
  "THREE WAYS TO ANSWER A QUESTION ABOUT LINKED RECORDS",
  "",
  "An invented company that builds coffee machines: suppliers, parts, products, contracts and their clauses.",
  "No language model, no database and no network, so everyone gets the same result. What each clause means is already marked in the data.",
  "",
  `The 24 questions were frozen on ${frozen}, before the rules were written. The rules were written with ${practice.length} other questions`,
  `and haven’t changed since the first run. “Today” is ${today}.`,
  "",
  "1  Text search: every link is a sentence. One word search over sentences and clauses, best 8.",
  "2  Graph only: follow the links from the supplier, part or product in the question. No clause is read.",
  "3  Graph, then text: follow the links first, then read only the clauses of the contracts they lead to.",
  "All three use the same reader, the same access rules and the same dates.",
  "",
  row("", (way) => ways.indexOf(way) + 1),
  row("Right answers, of 24", (way) => totals[way].right),
  ...Object.entries(kinds).map(([kind, name]) => row(`   ${name}, of ${cases.filter((c) => c.kind === kind).length}`, (way) => totals[way][kind])),
  row("Wrong, without naming what it left out", (way) => totals[way].misleads),
  row(`Eight harder ones, written afterwards, of ${harder.length}`, (way) => tried[way].filter(({ got }) => got.right).length),
  "",
  "Time and cost weren’t measured. A text search that searches again for each name it finds can follow links too. That wasn’t tested.",
  "",
  "",
  "GETTING THE ROWS IN",
  "",
  `${rows.suppliers.length} supplier rows became ${nodeCount("supplier")} suppliers. ${nodeCount("part")} parts, ${nodeCount("product")} products, ${nodeCount("contract")} contracts, ${rows.links.length} links.`,
  ...graph.merged.map(([kept, other]) => `${kept} and ${other} have the same registration number. They are one company now, and every link of ${other} belongs to ${kept}.`),
  ...graph.maybe.map(([a, b]) => `${a} and ${b} have alike names, and one of them has no registration number. Both stay. A person has to decide.`),
  "",
  "",
  "ONE QUESTION, STEP BY STEP: Which products depend on supplier S-12?  (asked by purchasing)",
  "",
  ...walk("S-12", graph.links.filter((link) => link.type !== "SOLD_UNDER" && mayOpen("purchasing", link) && holds(link, today))).sort((a, b) => (a.path.join() < b.path.join() ? -1 : 1)).map(({ path, links }) => `${"  ".repeat(path.length - 1)}${path.at(-1).padEnd(6)}${links.at(-1).id}  since ${say(links.at(-1).since)}${links.at(-1).entered !== links.at(-1).from ? `, entered as ${links.at(-1).entered}` : ""}`),
  ...rows.links.filter((link) => link.from === "S-12" && link.until < today && mayOpen("purchasing", link)).map((link) => `  ${link.to.padEnd(6)}${link.id}  ended on ${say(link.until)}, so nothing behind it counts`),
  "",
  `Answer: ${answers.H1.text}`,
  "graph.sql asks the same in SQL. SQLite 3.54 gave these three products and paths too.",
  "graph.cypher has the rows and the questions for Neo4j. It’s written from Neo4j’s documentation and hasn’t been run there yet.",
  "",
  "",
  "THE NEXT QUESTION NEEDS THE CLAUSES TOO",
  "",
  cases.find(({ id }) => id === "H2").ask,
  `Answer: ${answers.H2.text}`,
  ...sources(answers.H2),
  "",
  "",
  `EIGHT HARDER QUESTIONS (${tried.both.filter(({ got }) => got.right).length} of ${harder.length} right)`,
  "",
  "The third way got all 24 right. That says little, because the questions and the data come from the same person.",
  "So these eight came after the first run, to find where it breaks. The rules are the same.",
  "",
  ...tried.both.flatMap(({ item, got }) => [`${item.id}  ${item.ask}  (asked by ${item.who})`, `    ${got.text}`, `    ${got.right ? "Right" : "Wrong" + (got.misleads ? ", and nothing in the answer shows it" : "") + ". " + why[item.id]}`, ""]),
  `The other two ways: ${["text", "graph"].map((way) => tried[way].filter(({ got }) => got.right).length).join(" and ")} of ${harder.length}.`,
  "The links and clauses were all there. What’s missing is understanding the question. That is a job for a language model:",
  "it picks the query and finds the ID behind a name. The query itself stays fixed and tested.",
  "",
  "",
  `TESTS (${passed.filter((c) => c.ok).length} of ${passed.length})`,
  "",
  ...passed.map(({ name, ok, why }) => `${ok ? "Passed" : "FAILED"}  ${name}${why ? ": " + why : ""}`),
  "",
  "",
  "ALL 24 QUESTIONS, THIRD WAY",
  "",
  ...marked.both.flatMap(({ item, got }) => [`${item.id}  ${item.ask}  (asked by ${item.who})`, `    ${got.text}`, ...sources(got), `    ${got.right ? "Right" : "Wrong"}`, ""]),
  "The other two ways got these wrong:",
  ...["text", "graph"].flatMap((way) => [`${ways.indexOf(way) + 1}`, ...marked[way].filter(({ got }) => !got.right).map(({ item, got }) => `   ${item.id}  ${got.text}${got.misleads ? "  (doesn’t name what it left out)" : ""}`)]),
  "",
  "",
  "RUN IT YOURSELF",
  "",
  "Save these six files in one folder, then run: node report.mjs",
  "https://www.byanujpatel.online/examples/graph/  rows.json, practice.json, cases.json, harder.json, graph.mjs, report.mjs",
  "rows.json also has the two rows that only management may open. The answers are what must leave them out.",
  "Versions (start of the SHA-256): " + Object.entries(files).map(([file, sum]) => `${file} ${sum}`).join(", "),
  "",
];
const text = lines.join("\n");

// ---------- The same for Neo4j ----------
const literal = (value) => (value === null ? "null" : Array.isArray(value) ? `[${value.map(literal).join(", ")}]` : typeof value === "object" ? `{${Object.entries(value).map(([key, item]) => `${key}: ${literal(item)}`).join(", ")}}` : JSON.stringify(value));
const list = (rows) => "[\n" + rows.map((row) => "  " + literal(row)).join(",\n") + "\n]";
const linksOf = (type) => list(rows.links.filter((link) => link.type === type).map(({ type, ...link }) => link));
const label = { parts: "Part", products: "Product", contracts: "Contract" };
const valid = (name) => `${name}.since <= $day
  AND coalesce(${name}.until, $day) >= $day
  AND any(reader IN ${name}.readers
    WHERE reader IN ["everyone", $who])`;
const inside = (text, spaces) => text.replaceAll("\n", "\n" + " ".repeat(spaces));
const onPath = `all(link IN relationships(path)
    WHERE ${inside(valid("link"), 2)})`;
const query = `MATCH path = (s:Supplier)
  -[:SUPPLIES|PART_OF]->{1,6}(p:Product)
WHERE $supplier IN s.ids
  AND ${onPath}
RETURN p.id AS product,
  [n IN nodes(path) | n.id] AS path
ORDER BY product;`;
const cypher = `// The example for Neo4j 5: the same rows and the same questions. Everything in it is invented.
// Written from the Neo4j documentation. It hasn't been run in Neo4j yet. The answers below come from graph.mjs and graph.sql.
// Paste it into an empty database. The lines with :param set the values for Neo4j Browser and Cypher Shell.

// 1. One node for each ID, and one supplier for each registration number
CREATE CONSTRAINT supplier_registration IF NOT EXISTS FOR (n:Supplier) REQUIRE n.registration IS UNIQUE;
${["Supplier", "Part", "Product", "Contract", "Clause"].map((name) => `CREATE CONSTRAINT ${name.toLowerCase()}_id IF NOT EXISTS FOR (n:${name}) REQUIRE n.id IS UNIQUE;`).join("\n")}

// 2. Suppliers. A row with a registration number that is already there adds its ID to that company.
${["purchasing", "accounts"].map((from) => `UNWIND ${list(rows.suppliers.filter((row) => row.list === from && row.registration).map(({ id, name, registration }) => ({ id, name, registration })))} AS row
MERGE (s:Supplier {registration: row.registration})
ON CREATE SET s.id = row.id, s.name = row.name, s.ids = [row.id]
ON MATCH SET s.ids = CASE WHEN row.id IN s.ids THEN s.ids ELSE s.ids + row.id END;`).join("\n")}
// Without a number there is nothing to compare, so these stay apart until a person decides.
UNWIND ${list(rows.suppliers.filter((row) => !row.registration).map(({ id, name }) => ({ id, name })))} AS row
MERGE (s:Supplier {id: row.id})
ON CREATE SET s.name = row.name, s.ids = [row.id];

// 3. Parts, products and contracts
${Object.entries(label).map(([kind, name]) => `UNWIND ${list(rows[kind])} AS row
MERGE (n:${name} {id: row.id})
SET n.name = row.name;`).join("\n")}

// 4. Links, with the days they hold and who may open them
UNWIND ${linksOf("SUPPLIES")} AS row
MATCH (s:Supplier) WHERE row.from IN s.ids
MATCH (p:Part {id: row.to})
MERGE (s)-[link:SUPPLIES {id: row.id}]->(p)
SET link.since = date(row.since), link.until = date(row.until), link.readers = row.readers, link.entered = row.from;
UNWIND ${linksOf("PART_OF")} AS row
MATCH (a:Part {id: row.from})
MATCH (b:Part|Product {id: row.to})
MERGE (a)-[link:PART_OF {id: row.id}]->(b)
SET link.since = date(row.since), link.until = date(row.until), link.readers = row.readers;
UNWIND ${linksOf("SOLD_UNDER")} AS row
MATCH (m:Product {id: row.from})
MATCH (c:Contract {id: row.to})
MERGE (m)-[link:SOLD_UNDER {id: row.id}]->(c)
SET link.since = date(row.since), link.until = date(row.until), link.readers = row.readers;

// 5. The clauses of the contracts
UNWIND ${list(documents.filter((row) => row.of).map(({ facts, of, ...row }) => ({ contract: of, ...row, ...facts })))} AS row
MATCH (c:Contract {id: row.contract})
MERGE (clause:Clause {id: row.id})
SET clause.title = row.title, clause.text = row.text, clause.since = date(row.since), clause.until = date(row.until),
    clause.readers = row.readers, clause.notice_days = row.notice_days
MERGE (c)-[:HAS_CLAUSE]->(clause);

// The questions only read. A read transaction alone is no access control, says the driver manual. A database user that
// can't write is safer, and its role needs the Enterprise Edition or a larger Aura plan.
:param supplier => "S-12"
:param day => date("${today}")
:param who => "purchasing"

// Which products depend on supplier S-12?
${query}
// Expected: ${answers.H1.list.map((id) => answers.H1.paths[id].join(" → ")).join(", ")}

// Which parts have no supplier this person can see?
MATCH (part:Part)-[use:PART_OF]->()
WHERE ${valid("use")}
  AND NOT EXISTS {
    MATCH ()-[link:SUPPLIES|PART_OF]->(part)
    WHERE ${inside(valid("link"), 4)}
  }
RETURN DISTINCT part.id AS part
ORDER BY part;
// Expected: ${answers.H1.from.filter((id) => id.startsWith("P-")).join(", ")}

// Which contracts are affected, and which clause sets the deadline?
MATCH path = (s:Supplier)
  -[:SUPPLIES|PART_OF]->{1,6}(:Product)
  -[:SOLD_UNDER]->(c:Contract)
WHERE $supplier IN s.ids
  AND ${onPath}
OPTIONAL MATCH (c)-[:HAS_CLAUSE]->(clause:Clause)
WHERE clause.notice_days IS NOT NULL
  AND ${valid("clause")}
RETURN c.id AS contract, clause.id AS clause,
  clause.notice_days AS days,
  [n IN nodes(path) | n.id] AS path
ORDER BY contract;
// Expected: ${answers.H2.list.map((id) => { const row = documents.find((one) => one.of === id && answers.H2.from.includes(one.id)); return row ? `${id} ${row.id} ${row.facts.notice_days}` : `${id} without a clause`; }).join(", ")}
`;
const json = JSON.stringify({
  frozen, files, totals, missed, checks: passed,
  harder: { asked: harder.length, right: Object.fromEntries(ways.map((way) => [way, tried[way].filter(({ got }) => got.right).length])), misleads: tried.both.filter(({ got }) => got.misleads).length },
  rows: { suppliers: rows.suppliers.length, companies: nodeCount("supplier"), merged: graph.merged, maybe: graph.maybe }, today, map, query,
  answers: Object.fromEntries(marked.both.map(({ item, got }) => [item.id, { ask: item.ask, who: item.who, outcome: got.outcome, text: got.text, from: got.from, paths: got.paths, right: got.right }])),
}, null, 1) + "\n";
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  if (process.argv.includes("--save")) (writeFileSync(at("results.txt"), text), writeFileSync(at("results.json"), json), writeFileSync(at("graph.cypher"), cypher));
  else console.log(text);
}
export { text, json };
export const extra = { "graph.cypher": cypher };
// For the site’s own check: what must not show up anywhere, and what each record says
export const hidden = closed.flatMap((row) => [row.id, row.text ?? sentence({ ...row, entered: row.from })]).concat("S-12 → P-39");
export const shown = Object.fromEntries([...documents, ...graph.links].filter((row) => mayOpen("purchasing", row)).map((row) => [row.id, JSON.stringify(row)]));
