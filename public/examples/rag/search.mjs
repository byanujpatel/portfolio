// Three ways to search the same records, compared on the same questions.
//
// Everything in records.json is invented. There is no language model and no network in here, so a question always gets
// the same answer. It tests the search, the access check and the sources. It says nothing about how well a model writes.
//
// Run it: put search.mjs, report.mjs, records.json, practice.json and cases.json in one folder, then `node report.mjs`.
import { readFileSync } from "node:fs";

export const read = (name) => JSON.parse(readFileSync(new URL(name, import.meta.url), "utf8"));
export const { today, records } = read("records.json");
export const mayOpen = (who, record) => record.readers.includes("everyone") || record.readers.includes(who);

// ---------- Dates ----------
const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const say = (day) => `${+day.slice(8)} ${months[+day.slice(5, 7) - 1]} ${day.slice(0, 4)}`;
const iso = (date) => date.toISOString().slice(0, 10);
const plusDays = (day, n) => iso(new Date(Date.parse(day) + n * 864e5));
const plusMonths = (day, n) => iso(new Date(Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 1 + n, +day.slice(8))));
function plusWorkingDays(day, n) {
  while (n > 0) if (![0, 6].includes(new Date((day = plusDays(day, 1))).getUTCDay())) n--;
  return day;
}
// The day a question is about. Without a year in it, that is today.
function dayMeant(ask) {
  const year = ask.match(/\b20\d\d\b/)?.[0];
  const month = months.findIndex((name) => ask.includes(name));
  return year ? `${year}-${String(month < 0 ? 6 : month + 1).padStart(2, "0")}-15` : today;
}
const inForce = (record, day) => (record.from ?? day) <= day && day <= (record.until ?? day);

// ---------- Word search (BM25) ----------
const small = new Set("a an and any are at be been by can could did do does for from get had has have how i if in is it its long many me much my of on or our should still take takes that the their them they this to under was we were what when where which who why will with would you your".split(" "));
const stem = (word) => (/\d/.test(word) ? word : word.replace(/(?<=\w{3})(ed|ing|s)$/, "").replace(/(?<=\w{3})[ey]$/, ""));
const wordsOf = (text) => (text.toLowerCase().match(/[a-z]+-\d+|[a-z]+|\d+/g) ?? []).filter((word) => !small.has(word)).map(stem);
const textOf = (record) => `${record.id} ${record.title} ${record.text}`;
function search(ask, among, most) {
  const pages = among.map((record) => wordsOf(textOf(record)));
  const average = pages.reduce((sum, page) => sum + page.length, 0) / pages.length;
  const score = (page) =>
    [...new Set(wordsOf(ask))].reduce((sum, word) => {
      const times = page.filter((w) => w === word).length;
      const having = pages.filter((p) => p.includes(word)).length;
      return sum + (Math.log(1 + (pages.length - having + 0.5) / (having + 0.5)) * times * 2.2) / (times + 1.2 * (0.25 + (0.75 * page.length) / average));
    }, 0);
  return among.map((record, i) => ({ record, score: score(pages[i]) })).filter((hit) => hit.score > 0).sort((a, b) => b.score - a.score).slice(0, most).map((hit) => hit.record);
}

// ---------- Reading ----------
// All three ways use this reader, so only the search differs. It keeps the version in force, compares values that should
// agree, and declines when something is missing. The reply is the same for a record that doesn't exist and for one this
// person may not open. Otherwise people could find out what exists.
const declined = { outcome: "declined", text: "I can’t find that in the records you can open.", from: [] };
const answer = (text, ...from) => ({ outcome: "answer", text, from: from.map((r) => r.id) });
const conflict = (one, other, ...from) => ({ outcome: "conflict", text: `The sources disagree. ${one} ${other} A person should decide.`, from: from.map((r) => r.id) });
const named = (ask, kind) => ask.match(new RegExp(`\\b${kind}-\\d+\\b`))?.[0];

const tasks = [
  {
    name: "Can this order go back?",
    fits: (ask) => named(ask, "O") && /\b(return|send|refund)/i.test(ask),
    read(ask, found) {
      const order = found.find((r) => r.id === named(ask, "O"));
      if (!order?.facts.delivered) return declined;
      const { delivered, special } = order.facts;
      const never = special && found.find((r) => r.facts?.no_return === special && inForce(r, delivered));
      if (never) return answer(`No. The item was ${special}, and those can’t be returned.`, order, never);
      const rule = found.find((r) => r.source === "policies" && r.facts?.return_days && inForce(r, delivered));
      if (!rule) return declined;
      const last = plusDays(delivered, rule.facts.return_days);
      const promise = found.find((r) => r.source === "tickets" && r.about.includes(order.id) && r.facts?.return_days);
      const promised = promise && plusDays(delivered, promise.facts.return_days);
      if (promised && promised !== last) return conflict(`The policy allows returns until ${say(last)}.`, `A ticket promises ${say(promised)}.`, order, rule, promise);
      return answer(`${today <= last ? "Yes, until" : "No. The last day was"} ${say(last)}. It was delivered on ${say(delivered)}, and unused items can go back within ${rule.facts.return_days} days.`, order, rule);
    },
  },
  {
    name: "Is it under warranty?",
    fits: (ask) => named(ask, "O") && /\bwarranty|\bguarantee/i.test(ask),
    read(ask, found) {
      const order = found.find((r) => r.id === named(ask, "O"));
      if (!order?.facts.delivered) return declined;
      const { delivered, item } = order.facts;
      const never = found.find((r) => r.facts?.no_warranty === item && inForce(r, delivered));
      if (never) return answer(`No. It’s a ${item}, and the warranty doesn’t cover those.`, order, never);
      const rule = item === "machine" && found.find((r) => r.facts?.warranty_months && inForce(r, delivered));
      if (!rule) return declined;
      const last = plusMonths(delivered, rule.facts.warranty_months);
      return answer(`${today <= last ? "Yes, until" : "No. It ended on"} ${say(last)}. It was delivered on ${say(delivered)}, and the warranty runs for ${rule.facts.warranty_months} months.`, order, rule);
    },
  },
  {
    name: "When does the order arrive?",
    fits: (ask) => named(ask, "O") && /\barrive|\bget here|\bexpect/i.test(ask),
    read(ask, found) {
      const order = found.find((r) => r.id === named(ask, "O"));
      const rule = order?.facts.shipped && found.find((r) => r.facts?.[order.facts.speed] && inForce(r, order.facts.shipped));
      if (!rule) return declined;
      const [first, last] = rule.facts[order.facts.speed].map((days) => say(plusWorkingDays(order.facts.shipped, days)));
      return answer(`Between ${first} and ${last}. It was shipped on ${say(order.facts.shipped)} with ${order.facts.speed} delivery.`, order, rule);
    },
  },
  {
    name: "When does the replacement come?",
    fits: (ask) => named(ask, "T") && /\breplace/i.test(ask),
    read(ask, found) {
      const ticket = found.find((r) => r.id === named(ask, "T"));
      const customer = ticket?.about.find((name) => name.startsWith("K-"));
      const clause = ticket?.facts?.confirmed && found.find((r) => r.source === "contracts" && r.about.includes(customer) && r.facts?.replacement_days);
      if (!clause) return declined;
      return answer(`By ${say(plusWorkingDays(ticket.facts.confirmed, clause.facts.replacement_days))}. The fault was confirmed on ${say(ticket.facts.confirmed)}, and the contract gives ${clause.facts.replacement_days} working days.`, ticket, clause);
    },
  },
  {
    name: "What is the price?",
    fits: (ask) => named(ask, "[MF]") && /\bprice|\bcost/i.test(ask),
    read(ask, found) {
      const product = found.find((r) => r.source === "products" && r.about.includes(named(ask, "[MF]")));
      if (!product) return declined;
      const customer = named(ask, "K");
      const offer = customer && found.find((r) => r.source === "tickets" && r.about.includes(customer) && r.about.includes(product.about[0]) && r.facts?.price);
      if (offer && offer.facts.price !== product.facts.price) return conflict(`The product list says ${product.facts.price} euros.`, `A ticket offers ${customer} ${offer.facts.price} euros.`, product, offer);
      return answer(`${product.facts.price} euros.`, product);
    },
  },
];
// Any other question: quote the best passage, if it was in force and has most of the question’s words in it.
function quote(ask, found) {
  const asked = [...new Set(wordsOf(ask))].filter((word) => !/^20\d\d$/.test(word) && !months.some((m) => stem(m.toLowerCase()) === word));
  const best = found.find((r) => inForce(r, dayMeant(ask)) && asked.filter((word) => wordsOf(textOf(r)).includes(word)).length >= asked.length * 0.6);
  return best ? answer(best.text, best) : declined;
}
const reply = (ask, found) => (tasks.find((task) => task.fits(ask))?.read ?? quote)(ask, found);

// ---------- The three ways ----------
const openTo = (who) => records.filter((record) => mayOpen(who, record));
const ways = {
  // One index over everything. Nobody checks who is asking.
  plain: (ask) => ({ found: search(ask, records, 4), trace: ["all records in one index, best 4"] }),
  // The same index, without the records this person may not open.
  filtered: (ask, who) => ({ found: search(ask, openTo(who), 4), trace: ["records this person can open, best 4"] }),
  // Look up what the question names, then search each source that can add to it, always within this person’s access.
  routed(ask, who) {
    const open = openTo(who), trace = [], found = [];
    const add = (label, hits) => (found.push(...hits.filter((hit) => !found.includes(hit))), trace.push(`${label}: ${hits.map((hit) => hit.id).join(", ") || "nothing"}`), hits);
    const from = (source) => open.filter((record) => record.source === source);
    if (!tasks.some((task) => task.fits(ask))) return add("sources this person can open, best 4", search(ask, open, 4)), { found, trace };
    for (const [kind, source] of [["O", "orders"], ["T", "tickets"], ["[MF]", "products"]]) {
      const name = named(ask, kind);
      if (!name) continue;
      const hits = add(source, from(source).filter((record) => record.id === name || record.about.includes(name)));
      if (!hits.length) return { found: [], trace };
      if (source !== "tickets") add("tickets about it", from("tickets").filter((record) => record.about.includes(name)));
    }
    const customers = [...new Set(found.filter((r) => r.source === "tickets" && named(ask, "T") === r.id).flatMap((r) => r.about.filter((name) => name.startsWith("K-"))))];
    if (customers.length) add("contracts of that customer", from("contracts").filter((r) => customers.some((name) => r.about.includes(name))));
    if (named(ask, "O")) add("policies", search(ask + " " + (found[0].facts?.speed ?? "") + " " + (found[0].facts?.item ?? ""), from("policies"), 6));
    return { found, trace };
  },
};
export const wayNames = { plain: "One index", filtered: "One index, with access rules", routed: "Chosen sources" };
export function run(way, { ask, who }) {
  const { found, trace } = ways[way](ask, who);
  return { ...reply(ask, found), found, trace };
}
