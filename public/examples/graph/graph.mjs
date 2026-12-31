// Three ways to answer the same questions: search the text, follow the links, or follow the links and then read the text.
//
// Everything in rows.json is invented. There is no language model, no database and no network in here, so a question always
// gets the same answer. The links live in memory and are followed the way the query in graph.cypher describes.
// What each clause means (facts) is already marked in the data, so this doesn't test how well a model reads or writes.
//
// Run it: put graph.mjs, report.mjs, rows.json, practice.json and cases.json in one folder, then `node report.mjs`.
import { readFileSync } from "node:fs";

export const read = (name) => JSON.parse(readFileSync(new URL(name, import.meta.url), "utf8"));
export const rows = read("rows.json");
export const { today, documents } = rows;
export const mayOpen = (who, row) => row.readers.includes("everyone") || row.readers.includes(who);

// ---------- Dates ----------
const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const say = (day) => `${+day.slice(8)} ${months[+day.slice(5, 7) - 1]} ${day.slice(0, 4)}`;
// The day a question is about. Without a year in it, that is today.
export function dayMeant(ask) {
  const year = ask.match(/\b20\d\d\b/)?.[0];
  const month = months.findIndex((name) => ask.includes(name));
  return year ? `${year}-${String(month < 0 ? 6 : month + 1).padStart(2, "0")}-15` : today;
}
export const holds = (row, day) => row.since <= day && day <= (row.until ?? day);

// ---------- Getting the rows in ----------
// One node for each ID, however often a row comes in. Two suppliers with the same registration number are one company with
// two IDs. When a number is missing, an alike name is only a hint: both stay, and a person decides.
export function build({ suppliers, parts, products, contracts, links }) {
  const nodes = new Map(), merged = [], maybe = [];
  for (const [kind, list] of Object.entries({ supplier: suppliers, part: parts, product: products, contract: contracts }))
    for (const row of list) {
      const known = nodes.get(row.id);
      if (known && known.name !== row.name) throw new Error(`${row.id} comes twice with different names`);
      const twin = row.registration && [...nodes.values()].find((node) => node.registration === row.registration);
      if (known || twin?.also.includes(row.id)) continue;
      if (twin) twin.also.push(row.id), merged.push([twin.id, row.id]);
      else nodes.set(row.id, { ...row, kind, also: [] });
    }
  const start = (node) => node.name.toLowerCase().split(" ")[0];
  const companies = [...nodes.values()].filter((node) => node.kind === "supplier");
  for (const a of companies) for (const b of companies) if (a.id < b.id && start(a) === start(b) && !(a.registration && b.registration)) maybe.push([a.id, b.id]);
  const idOf = (id) => (nodes.has(id) ? id : [...nodes.values()].find((node) => node.also.includes(id))?.id);
  const joined = new Map();
  for (const link of links) {
    const from = idOf(link.from), to = idOf(link.to);
    if (!from || !to) throw new Error(`${link.id} leads to ${from ? link.to : link.from}, which doesn't exist`);
    joined.set(link.id, { ...link, from, to, entered: link.from });
  }
  return { nodes, links: [...joined.values()], merged, maybe, idOf };
}
export const graph = build(rows);

// ---------- Following links ----------
// Every way from one node along these links, forwards or backwards. It never passes the same node twice.
export function walk(start, links, back = false) {
  const [here, there] = back ? ["to", "from"] : ["from", "to"], ways = [{ path: [start], links: [] }];
  for (const way of ways)
    for (const link of links)
      if (link[here] === way.path.at(-1) && !way.path.includes(link[there])) ways.push({ path: [...way.path, link[there]], links: [...way.links, link] });
  return ways.slice(1);
}
const kindOf = (id) => graph.nodes.get(id)?.kind;
const ofType = (links, ...types) => links.filter((link) => types.includes(link.type));

// ---------- Word search (BM25) ----------
const small = new Set("a an and any are at be been by can could did do does for from get had has have how i if in is it its long many me much my of on or our should still take takes that the their them they this to under was we were what when where which who why will with would you your".split(" "));
const stem = (word) => (/\d/.test(word) ? word : word.replace(/(?<=\w{3})(ed|ing|s)$/, "").replace(/(?<=\w{3})[ey]$/, ""));
const wordsOf = (text) => (text.toLowerCase().match(/[a-z]+-\d+(?:\.\d+)?|[a-z]+|\d+/g) ?? []).filter((word) => !small.has(word)).map(stem);
const verbs = { SUPPLIES: ["Supplier", "supplies part"], PART_OF: ["Part", "is a part of"], SOLD_UNDER: ["Product", "is sold under contract"] };
// For the text search, every link is a sentence with the same facts in it
export const sentence = (row) =>
  row.text ? `${row.title}. ${row.text}` : `${verbs[row.type][0]} ${row.entered} ${verbs[row.type][1]} ${kindOf(row.to) === "product" ? "product " : ""}${row.to} since ${say(row.since)}${row.until ? ` until ${say(row.until)}` : ""}.`;
function search(ask, among, most) {
  const pages = among.map((row) => wordsOf(row.id + " " + sentence(row)));
  const average = pages.reduce((sum, page) => sum + page.length, 0) / pages.length;
  const score = (page) =>
    [...new Set(wordsOf(ask))].reduce((sum, word) => {
      const times = page.filter((w) => w === word).length, having = pages.filter((p) => p.includes(word)).length;
      return sum + (Math.log(1 + (pages.length - having + 0.5) / (having + 0.5)) * times * 2.2) / (times + 1.2 * (0.25 + (0.75 * page.length) / average));
    }, 0);
  return among.map((row, i) => ({ row, score: score(pages[i]) })).filter((hit) => hit.score > 0).sort((a, b) => b.score - a.score).slice(0, most).map((hit) => hit.row);
}

// ---------- Reading ----------
// All three ways use this reader, so only the search differs. It checks the dates, says what is missing, and declines when
// it has nothing. A closed link and a missing one get the same words. Otherwise people could find out what exists.
const view = "in the records you can open";
const and = (list) => list.join(", ").replace(/, ([^,]*)$/, " and $1");
const sorted = (list) => [...new Set(list)].sort();
const declined = { outcome: "declined", text: `I can’t find that ${view}.`, from: [] };
const named = (ask, letter) => graph.idOf(ask.match(new RegExp(`\\b${letter}-\\d+\\b`))?.[0]);
const twinsOf = (id) => graph.maybe.filter((pair) => pair.includes(id)).flat().filter((other) => other !== id);

// The products behind a supplier, and what can't be ruled out: parts nobody is known to supply, and a supplier with an alike name
function reach(supplier, links, day) {
  const now = links.filter((link) => holds(link, day)), making = ofType(now, "SUPPLIES", "PART_OF");
  const products = (start) => walk(start, making).filter(({ path }) => kindOf(path.at(-1)) === "product");
  const hits = products(supplier), list = sorted(hits.map(({ path }) => path.at(-1)));
  const loose = sorted(walk(supplier, making).map(({ path }) => path.at(-1)).filter((id) => kindOf(id) === "part" && !making.some((link) => link.from === id)));
  const gaps = sorted(ofType(now, "PART_OF").map((link) => link.from)).filter((part) => !making.some((link) => link.to === part));
  const twins = twinsOf(supplier).map((id) => ({ id, hits: products(id).filter(({ path }) => !list.includes(path.at(-1))) })).filter(({ hits }) => hits.length);
  const unsure = gaps.map((part) => ({ part, hits: products(part).filter(({ path }) => !list.includes(path.at(-1))) })).filter(({ hits }) => hits.length);
  return { hits, list, loose, twins, unsure, starts: now.some((link) => link.from === supplier) };
}
// What stays open. `to` turns the products into what the question is about, such as their contracts.
function doubt({ twins, unsure }, to = (products) => products) {
  const add = ({ hits }) => to(sorted(hits.map(({ path }) => path.at(-1))));
  const same = twins.filter((twin) => add(twin).length), gaps = unsure.filter((gap) => add(gap).length);
  return {
    open: sorted([...same, ...gaps].flatMap(add)),
    lines: [
      ...same.map((twin) => `${twin.id} may be the same company, which would add ${and(add(twin))}.`),
      ...(gaps.length ? [`I can’t rule out ${and(sorted(gaps.flatMap(add)))}, because I find no supplier for ${and(gaps.map(({ part }) => part))} ${view}.`] : []),
    ],
    paths: Object.fromEntries([...same.map(({ id, hits }) => [id, hits[0].path]), ...gaps.map(({ part, hits }) => [part, hits[0].path])]),
  };
}
const pathsOf = (hits) => Object.fromEntries(hits.map(({ path }) => [path.at(-1), path]));
// What the clauses of one contract say about telling the customer
function notice(contract, found, day) {
  const clauses = found.filter((row) => row.of === contract && row.facts?.notice_days && holds(row, day));
  return { clauses, agree: new Set(clauses.map((clause) => clause.facts.notice_days)).size === 1 };
}
const disagree = (clauses) => `${and(clauses.map((clause) => `${clause.id} says ${clause.facts.notice_days} days`))}. A person should decide.`;
const tell = /\b(tell|told|inform|notif|notice|warn|deadline)/i;

const tasks = [
  {
    name: "Which contracts have to be told?",
    fits: (ask) => named(ask, "S") && /\b(contract|customer)/i.test(ask) && (tell.test(ask) || /\baffect/i.test(ask)),
    read(ask, found, day) {
      const got = reach(named(ask, "S"), found, day), sold = ofType(found, "SOLD_UNDER").filter((link) => holds(link, day));
      const hits = got.hits.flatMap((hit) => sold.filter((link) => link.from === hit.path.at(-1)).map((link) => ({ path: [...hit.path, link.to] })));
      if (!hits.length) return declined;
      const list = sorted(hits.map(({ path }) => path.at(-1))), lines = [], from = [], open = [];
      const more = doubt(got, (products) => sorted(sold.filter((link) => products.includes(link.from) && !list.includes(link.to)).map((link) => link.to)));
      let outcome = "answer";
      for (const contract of list) {
        const { clauses, agree } = notice(contract, found, day);
        if (!clauses.length) open.push(contract), from.push(contract), lines.push(`${contract} is affected too, but I find no clause about it.`);
        else if (agree) from.push(clauses[0].id), lines.push(`${contract} within ${clauses[0].facts.notice_days} days.`);
        else (outcome = "conflict"), from.push(...clauses.map(({ id }) => id)), lines.push(`For ${contract}, the sources disagree. ${disagree(clauses)}`);
      }
      const contractOf = (id) => found.find((row) => row.id === id)?.of ?? id;
      const paths = Object.fromEntries(from.map((id) => [id, hits.find(({ path }) => path.at(-1) === contractOf(id)).path]));
      return { outcome, text: [...lines, ...more.lines].join(" "), list, open: sorted([...open, ...more.open]), from: [...from, ...Object.keys(more.paths)], paths: { ...paths, ...more.paths } };
    },
  },
  {
    name: "Does this product depend on this supplier?",
    fits: (ask) => named(ask, "S") && named(ask, "M"),
    read(ask, found, day) {
      const supplier = named(ask, "S"), product = named(ask, "M"), making = ofType(found, "SUPPLIES", "PART_OF");
      const back = walk(product, making.filter((link) => holds(link, day)), true), hits = back.filter(({ path }) => path.at(-1) === supplier);
      if (!back.length) return declined;
      const paths = hits.map(({ path }) => path.toReversed());
      if (hits.length) return { outcome: "answer", text: `${/^how\b/i.test(ask) ? "" : "Yes: "}${paths.map((path) => path.join(" → ")).join(", and ")}.`, from: hits.flatMap(({ links }) => links.map(({ id }) => id)).reverse(), paths: { [product]: paths[0] } };
      const parts = sorted(back.map(({ path }) => path.at(-1)).filter((id) => kindOf(id) === "part"));
      const gaps = parts.filter((part) => !making.some((link) => link.to === part && holds(link, day)));
      if (gaps.length) return { outcome: "unknown", text: `I can’t tell. I find no supplier for ${and(gaps)} ${view}.`, from: [] };
      const past = ofType(making, "SUPPLIES").find((link) => link.from === supplier && parts.includes(link.to) && link.until < day);
      const next = past && ofType(making, "SUPPLIES").find((link) => link.to === past.to && holds(link, day));
      return { outcome: "answer", text: `No.${past ? ` ${supplier} supplied ${past.to} until ${say(past.until)}. ${next.from} has supplied it since ${say(next.since)}.` : ""}`, from: past ? [past.id, next.id] : [] };
    },
  },
  {
    name: "Which products depend on this supplier?",
    fits: (ask) => named(ask, "S") && /\b(product|machine)/i.test(ask),
    read(ask, found, day) {
      const got = reach(named(ask, "S"), found, day), more = doubt(got);
      if (!ofType(found, "SUPPLIES").length && !got.unsure.length) return declined;
      const outcome = got.list.length ? "answer" : got.loose.length ? "unknown" : "none";
      const first = { answer: `${and(got.list)}.`, unknown: "I can’t tell.", none: "None that I can see." }[outcome];
      const loose = got.loose.length ? [`I find no product with ${and(got.loose)}.`] : [];
      return { outcome, text: [first, ...more.lines, ...loose].join(" "), list: got.list, open: more.open, from: [...got.list, ...Object.keys(more.paths)], paths: { ...pathsOf(got.hits), ...more.paths } };
    },
  },
  {
    name: "Which suppliers does this product need?",
    fits: (ask) => named(ask, "M") && /\bsupplier/i.test(ask),
    read(ask, found, day) {
      const making = ofType(found, "SUPPLIES", "PART_OF").filter((link) => holds(link, day)), back = walk(named(ask, "M"), making, true);
      const hits = back.filter(({ path }) => kindOf(path.at(-1)) === "supplier"), list = sorted(hits.map(({ path }) => path.at(-1)));
      const gaps = sorted(back.map(({ path }) => path.at(-1)).filter((id) => kindOf(id) === "part" && !making.some((link) => link.to === id)));
      if (!hits.length) return declined;
      return { outcome: "answer", text: `${and(list)}.${gaps.length ? ` I find no supplier for ${and(gaps)} ${view}.` : ""}`, list, open: gaps, from: list, paths: Object.fromEntries(hits.map(({ path }) => [path.at(-1), path.toReversed()])) };
    },
  },
  {
    name: "Who supplies this part?",
    fits: (ask) => named(ask, "P") && /\b(suppl|buy|bought|sell|deliver|come from|comes from)/i.test(ask),
    read(ask, found, day) {
      const hits = ofType(found, "SUPPLIES").filter((link) => link.to === named(ask, "P") && holds(link, day));
      if (!hits.length) return declined;
      return { outcome: "answer", text: `${hits.map((link) => `${link.from}, since ${say(link.since)}`).join(", and ")}.`, list: sorted(hits.map(({ from }) => from)), open: [], from: hits.map(({ id }) => id) };
    },
  },
  {
    name: "Which contracts cover this product?",
    fits: (ask) => named(ask, "M") && /\bcontract/i.test(ask),
    read(ask, found, day) {
      const hits = ofType(found, "SOLD_UNDER").filter((link) => link.from === named(ask, "M") && holds(link, day));
      if (!hits.length) return declined;
      return { outcome: "answer", text: `${and(hits.map(({ to }) => to))}.`, list: sorted(hits.map(({ to }) => to)), open: [], from: hits.map(({ id }) => id) };
    },
  },
  {
    name: "How soon must the customer be told?",
    fits: (ask) => named(ask, "C") && tell.test(ask),
    read(ask, found, day) {
      const { clauses, agree } = notice(named(ask, "C"), found, day);
      if (!clauses.length) return declined;
      return agree ? { outcome: "answer", text: `Within ${clauses[0].facts.notice_days} days.`, from: [clauses[0].id] } : { outcome: "conflict", text: `The sources disagree. ${disagree(clauses)}`, from: clauses.map(({ id }) => id) };
    },
  },
];
// Any other question: quote the best passage, if it was in force and has most of the question’s words in it.
function quote(ask, found, day) {
  const asked = [...new Set(wordsOf(ask))].filter((word) => !/^20\d\d$/.test(word) && !months.some((month) => stem(month.toLowerCase()) === word));
  const best = found.find((row) => row.text && holds(row, day) && asked.filter((word) => wordsOf(row.id + " " + sentence(row)).includes(word)).length >= asked.length * 0.6);
  return best ? { outcome: "answer", text: best.text, from: [best.id] } : declined;
}

// ---------- The three ways ----------
// The links a question needs: from the thing it names to everything that hangs on it, on the day it is about
function follow(ask, open, day) {
  const now = open.filter((link) => holds(link, day)), making = ofType(now, "SUPPLIES", "PART_OF"), used = new Set();
  const use = (ways) => ways.forEach(({ links }) => links.forEach((link) => used.add(link)));
  const supplier = named(ask, "S"), product = named(ask, "M"), part = named(ask, "P");
  if (product) {
    use(walk(product, making, true));
    ofType(now, "SOLD_UNDER").filter((link) => link.from === product).forEach((link) => used.add(link));
    // and who supplied those parts before
    for (const link of ofType(open, "SUPPLIES")) if ([...used].some((other) => other.from === link.to || other.to === link.to)) used.add(link);
  } else if (supplier) {
    const gaps = ofType(now, "PART_OF").map((link) => link.from).filter((id) => !making.some((link) => link.to === id));
    // Without a single supply link in view, nobody can say what is missing
    if (ofType(open, "SUPPLIES").length) for (const start of [supplier, ...twinsOf(supplier), ...gaps]) use(walk(start, making));
    for (const link of ofType(now, "SOLD_UNDER")) if ([...used].some((other) => other.to === link.from)) used.add(link);
  } else if (part) ofType(open, "SUPPLIES").filter((link) => link.to === part).forEach((link) => used.add(link));
  return [...used];
}
const ways = {
  // Every link as a sentence, and every clause, in one text search
  text: (ask, links, texts) => search(ask, [...links, ...texts], 8),
  // The links alone. They know which contract, and nothing about what is written in it.
  graph: (ask, links, texts, day) => follow(ask, links, day),
  // The links first. Then only the clauses of the contracts they led to, or of the contract the question names.
  both(ask, links, texts, day) {
    const used = follow(ask, links, day), contracts = [named(ask, "C"), ...used.map((link) => link.to)].filter((id) => kindOf(id) === "contract");
    return [...used, ...(contracts.length ? texts.filter((row) => contracts.includes(row.of)) : search(ask, texts, 8))];
  },
};
export const wayNames = { text: "Text search", graph: "Links only", both: "Links, then text" };
export function run(way, { ask, who, day = dayMeant(ask) }) {
  const mine = (list) => list.filter((row) => mayOpen(who, row));
  const found = ways[way](ask, mine(graph.links), mine(documents), day);
  const task = tasks.find((one) => one.fits(ask));
  return { list: [], open: [], paths: {}, ...(task?.read ?? quote)(ask, found, day), found, task: task?.name ?? "Quote the best passage" };
}
