// What happens to an invoice between the inbox and accounting: read it, check it, ask a person, book it.
// Plain Node with fixed rules. There is no language model, no network and no real accounting system, and time is only counted.
import { readFileSync } from "node:fs";

export const { frozen, suppliers, invoices } = JSON.parse(readFileSync(new URL("invoices.json", import.meta.url), "utf8"));

// The three ways to run it. `key` gives every invoice one key, so the same booking can’t count twice.
export const ways = {
  plain: { name: "Read and booked right away" },
  checked: { name: "Checked, then approved by a person", checks: true },
  safe: { name: "The same, and nothing counts twice", checks: true, key: true },
};

// ---------- 1. Read ----------
const months = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const amount = "-?[\\d.,]+";
// 1,190.00 and 1.190,00 are the same: the last sign with two digits behind it is the decimal one
const number = (text) => Number(text.replace(/[.,](?=\d{3}(\D|$))/g, "").replace(",", "."));
const day = (text = "") => {
  const [, d, m, y] = text.match(/(\d{1,2})[. ]+(\d{1,2}|[a-z]+)[. ]+(\d{4})/i) ?? [];
  const month = Number(m) || months.indexOf(m?.slice(0, 3).toLowerCase()) + 1;
  return y && month ? `${y}-${String(month).padStart(2, "0")}-${d.padStart(2, "0")}` : undefined;
};
export function read(text) {
  const line = (start) => text.find((one) => start.test(one));
  const value = (start) => line(start)?.match(new RegExp(`(${amount})$`))?.[1];
  const [net, tax, total] = [/^net/i, /^(vat|mwst)/i, /^(total|gesamtbetrag)/i].map((start) => value(start) && number(value(start)));
  // Everything between the date and the net amount that ends in an amount is something they charge for
  const from = text.findIndex((one) => /^dat(e|um)/i.test(one)), to = text.findIndex((one) => /^net/i.test(one));
  const charged = text.slice(from + 1, to).map((one) => one.match(new RegExp(` (${amount})$`))?.[1]).filter(Boolean).map(number);
  return {
    supplier: suppliers.find(({ name }) => name === text[0])?.id,
    number: line(/^(invoice|rechnung)/i)?.match(/(\d[\d/-]*)$/)?.[1],
    date: day(line(/^dat(e|um)/i)),
    charged, net, tax, total,
    account: line(/^(pay to|konto)/i)?.match(/XX[\d ]+$/)?.[0],
  };
}

// ---------- 2. Check ----------
const cents = (n) => Math.round(n * 100);
const sum = (list) => list.reduce((a, b) => a + cents(b), 0);
// 2026-118 and 2026/118 are one number
const keyOf = ({ supplier, number }) => `${supplier} ${number.replace(/\D/g, "")}`;
export function check(got, seen, { key }) {
  const missing = ["number", "date", "total"].find((field) => got[field] === undefined);
  if (missing) return { why: missing, text: `The ${missing} can’t be read, so it stays empty.` };
  if (!got.supplier) return { why: "supplier", text: "This supplier isn’t on the list." };
  const twin = seen.find((one) => one.supplier === got.supplier && (key ? keyOf(one) === keyOf(got) : one.number === got.number));
  if (twin) return { why: "double", text: `This is ${twin.id} again.` };
  if (sum(got.charged) !== cents(got.net) || sum([got.net, got.tax]) !== cents(got.total)) return { why: "total", text: `The invoice says ${got.total}, but its lines add up to ${sum([...got.charged, got.tax]) / 100}.` };
  const known = suppliers.find(({ id }) => id === got.supplier).account;
  if (got.account !== known) return { why: "account", text: `The account is new. On file is the one that ends in ${known.slice(-4)}.` };
}

// ---------- 4. Book ----------
// The accounting system. With a key it answers “already booked” instead of booking again.
export function accounting() {
  const books = [];
  return {
    books,
    book(entry, key, state = "up") {
      if (state === "down") return { ok: false, text: "no answer" };
      const old = key && books.find((one) => one.key === key);
      if (!old) books.push({ ...entry, key });
      if (state !== "up") return { ok: false, text: "no answer" };
      return { ok: true, text: old ? "already booked" : "booked" };
    },
  };
}
export const waits = [1, 5, 15]; // minutes until the second, third and fourth try

// ---------- All four steps ----------
export function run(way, { id, text, person, accounting: states = [] }, seen, system) {
  const { checks, key } = ways[way], got = read(text), log = [], before = system.books.length;
  const end = (outcome, said, why) => ({ outcome, why, text: said, got, log, bookings: system.books.length - before });
  if (checks) {
    const found = check(got, seen, ways[way]);
    if (found) return end(found.why === "double" ? "stopped" : "check", found.text, found.why);
    seen.push({ id, ...got });
    // 3. Ask. Without an answer from a person, it goes no further, whatever is written on the invoice.
    if (person.startsWith("says no")) return end("declined", `Not booked: ${person.slice(9)}.`);
    if (person !== "approves") return end("waiting", "It waits for a person.");
  }
  let minute = 0;
  for (let n = 0; n <= waits.length; n++) {
    if (n) minute += waits[n - 1];
    const answer = system.book({ id, supplier: got.supplier, total: got.total }, key && keyOf(got), states[n]);
    log.push({ minute, text: answer.text });
    if (answer.ok) return end("booked", n ? `Booked after ${n + 1} tries.` : "Booked.");
  }
  return end("told", `${log.length} tries, no answer. A person gets a message, and the invoice waits.`, "accounting");
}
