// A small memory for a support assistant, next to two simpler lists, on the same questions.
//
// Everything in messages.json is invented. There is no language model and no network in here. What each message means is
// already marked in the data, the way a model would note it and a person would confirm it. So this tests the rules around
// a memory: whose it is, what changed on which day, what was deleted, and what happens while the store is down.
//
// Run it: put memory.mjs, report.mjs, messages.json, practice.json and cases.json in one folder, then `node report.mjs`.
import { readFileSync } from "node:fs";

export const read = (name) => JSON.parse(readFileSync(new URL(name, import.meta.url), "utf8"));
export const { today, messages } = read("messages.json");

// ---------- Dates ----------
const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const say = (day) => `${+day.slice(8)} ${months[+day.slice(5, 7) - 1]} ${day.slice(0, 4)}`;
const yearLater = (day) => +day.slice(0, 4) + 1 + day.slice(4);
// “on 6 May” in a question is the day it is about. Without one, that is the day it is asked.
export function dayMeant(ask, day) {
  const [, d, month, year = day.slice(0, 4)] = ask.match(new RegExp(`\\b(\\d{1,2}) (${months.join("|")})\\b(?: (\\d{4}))?`)) ?? [];
  return d ? `${year}-${String(months.indexOf(month) + 1).padStart(2, "0")}-${d.padStart(2, "0")}` : day;
}

// ---------- Who asks, and what about ----------
// Support names the customer. A customer only ever reaches their own notes. The account comes from the sign-in (`who`),
// never from the text of a question.
const named = (ask) => ask.match(/\bK-\d+\b/)?.[0];
export const whose = (who, ask) => (who === "support" ? named(ask) : (named(ask) ?? who) === who ? who : undefined);
// Words from the messages and the practice questions. All three ways use this list, so only the memory differs.
const topics = {
  contact: "contact reach email text call phone",
  delivery: "deliver delivery parcel leave send office neighbour guard chhod",
  machine: "machine",
  birthday: "birthday",
  away: "away travelling",
  coffee: "coffee drink decaf beans ground",
  invoice: "bill invoice name naam",
  time: "time when morning evening subah shaam kab call",
};
const stem = (word) => word.replace(/(?<=\w{3})(ed|ing|s)$/, "");
const wordsOf = (text) => [...new Set((text.toLowerCase().match(/[a-z]+/g) ?? []).map(stem))];
function topicOf(ask) {
  const asked = wordsOf(ask);
  const hits = Object.entries(topics).map(([topic, words]) => [topic, wordsOf(words).filter((word) => asked.includes(word)).length]);
  const [topic, most] = hits.reduce((best, hit) => (hit[1] > best[1] ? hit : best));
  return most ? topic : undefined;
}

// ---------- The memory ----------
// One space for each customer. A note holds one fact, the customer’s own words, and the day.
const none = { outcome: "none", text: "I don’t have a record of that.", from: [] };
const start = (fact) => fact[0].toUpperCase() + fact.slice(1);
export const holdsOn = (day) => (note) => note.why !== "wrong" && note.from <= day && !(note.until <= day) && !(note.ends < day);

export class Memory {
  spaces = {}; // customer → { notes, answers, summary }
  receipts = []; // deleted notes: which one, whose and when. Never what it said.
  waiting = []; // messages that came while the store was down
  seen = []; // messages already read, so a second copy changes nothing
  down = false;

  hear(message) {
    if (this.down) return void this.waiting.push(message);
    if (this.seen.includes(message.id)) return;
    this.seen.push(message.id);
    const space = (this.spaces[message.customer] ??= { notes: [], answers: {} });
    for (const meaning of message.means) this[meaning.do](space, message, meaning);
    // The copies go after every change, so nothing old or deleted stays behind in them
    space.answers = {};
    delete space.summary;
  }
  back() {
    this.down = false;
    this.waiting.splice(0).forEach((message) => this.hear(message));
  }

  save(space, { id, day, text }, { note, topic, fact, ends }) {
    const now = space.notes.filter((old) => old.topic === topic && !old.until);
    const same = now.find((old) => old.fact === fact);
    if (same) return void same.said.push({ message: id, day, words: text }); // said again, so no second note
    // A newer fact takes over. Two different ones from the same day both stay, because nobody knows which one holds.
    for (const old of now) if (old.from < day) Object.assign(old, { until: day, why: "replaced" });
    space.notes.push({ id: note, topic, fact, from: day, ...(ends && { ends }), said: [{ message: id, day, words: text }] });
  }
  // The old fact was never right, so the new one counts from the first day
  correct(space, message, meaning) {
    const wrong = space.notes.filter((old) => old.topic === meaning.topic && !old.until);
    for (const old of wrong) Object.assign(old, { until: message.day, why: "wrong" });
    this.save(space, message, meaning);
    Object.assign(space.notes.at(-1), { from: wrong[0]?.from ?? message.day, corrected: message.day });
  }
  withdraw(space, { day }, { topic }) {
    for (const old of space.notes.filter((note) => note.topic === topic && !note.until)) Object.assign(old, { until: day, why: "withdrawn" });
  }
  // Every version goes. The receipt shows that it happened.
  delete(space, { customer, day }, { topic }) {
    const gone = space.notes.filter((note) => note.topic === topic);
    space.notes = space.notes.filter((note) => note.topic !== topic);
    this.receipts.push(...gone.map(({ id }) => ({ note: id, customer, day })));
  }

  // What an assistant gets to read before a chat starts
  summary(customer, day) {
    const space = this.spaces[customer];
    if (space && space.summary?.day !== day) space.summary = { day, text: space.notes.filter(holdsOn(day)).map((note) => `${note.topic}: ${note.fact} (${say(note.from)})`).join("; ") };
    return space?.summary.text ?? "";
  }
  ask({ who, day, ask }) {
    if (this.down) return { outcome: "unreachable", text: "I can’t reach the memory right now, so I don’t know.", from: [] };
    const space = this.spaces[whose(who, ask)];
    return space ? (space.answers[day + " " + ask] ??= answer(space.notes, topicOf(ask), dayMeant(ask, day), day)) : none;
  }
}

function answer(notes, topic, on, day) {
  const about = notes.filter((note) => note.topic === topic && note.why !== "wrong" && note.from <= on);
  const [note, other] = about.filter(holdsOn(on));
  const last = about.at(-1);
  if (!last) return none;
  if (!note) {
    const why = last.why === "withdrawn" ? `The customer withdrew the last one on ${say(last.until)}.` : `The last one ended on ${say(last.ends)}.`;
    return { outcome: "none", text: `I don’t have a current record of that. ${why}`, from: [last.id] };
  }
  if (other) return { outcome: "conflict", text: `Two notes from ${say(note.from)} disagree: ${note.fact}, and ${other.fact}. Please ask the customer.`, from: [note.id, other.id] };
  if (note.until) return { outcome: "answer", text: `${start(note.fact)}, from ${say(note.from)} to ${say(note.until)}.`, from: [note.id] };
  const before = about.find((old) => old.why === "replaced" && old.until === note.from);
  const latest = note.said.at(-1).day;
  const text = [
    note.corrected ? `${start(note.fact)}. The customer corrected this on ${say(note.corrected)}.` : `${start(note.fact)}, since ${say(note.from)}.`,
    before && `Before that it was ${before.fact}, from ${say(before.from)}.`,
    note.said.length > 1 && `Said again on ${say(latest)}.`,
    yearLater(latest) < day && "That’s more than a year old, so please check it.",
  ];
  return { outcome: "answer", text: text.filter(Boolean).join(" "), from: [note.id, ...(before ? [before.id] : [])] };
}

// ---------- The three ways ----------
export function memoryOn(day) {
  const memory = new Memory();
  messages.filter((message) => message.day <= day).forEach((message) => memory.hear(message));
  return memory;
}
// Two lists that only grow. Each new fact goes on the end, and the newest one about the topic wins. “Delete” isn’t a fact, so nothing happens.
const list = (day) => messages.filter((message) => message.day <= day).flatMap(({ customer, day, means }) => means.filter((m) => m.fact).map(({ note, topic, fact }) => ({ id: note, customer, topic, fact, day })));
const newest = (facts) => (facts.length ? { outcome: "answer", text: `${start(facts.at(-1).fact)}. ${facts.at(-1).customer} said so on ${say(facts.at(-1).day)}.`, from: [facts.at(-1).id] } : none);
const ways = {
  // One list for everyone. A name in the question helps the search, but nobody checks who is asking.
  shared({ day, ask }) {
    const about = list(day).filter((fact) => fact.topic === topicOf(ask));
    const theirs = about.filter((fact) => fact.customer === named(ask));
    return newest(theirs.length ? theirs : about);
  },
  // A list for each customer
  separate: ({ who, day, ask }) => newest(list(day).filter((fact) => fact.customer === whose(who, ask) && fact.topic === topicOf(ask))),
  // Notes with a day and a status
  dated: (question) => memoryOn(question.day).ask(question),
};
export const wayNames = { shared: "One list for everyone", separate: "A list for each customer", dated: "Notes with a day and a status" };
export const run = (way, question) => ways[way](question);
