// A small office assistant whose language model runs inside the company, in ten situations and three setups.
// The requests are real HTTP on this computer. One little server stands in for everything inside, and another for everything
// outside. The outside one writes down whatever arrives. Nothing leaves your computer.
// There is no language model here. The stand-in picks the sentence that answers, and it follows orders hidden in a document,
// because real models sometimes do.
import { readFileSync } from "node:fs";
import { createServer, request } from "node:http";

export const { frozen, documents, arriving, listed, situations } = JSON.parse(readFileSync(new URL("situations.json", import.meta.url), "utf8"));
const documentOf = (id) => [...documents, arriving].find((d) => d.id === id);

// What is switched on in each setup. `list` closes every address that isn’t on the company’s list.
export const setups = {
  model: { name: "Only the model is local", spare: "cloud.example", search: "search.example", translate: "translate.example", updates: true, reports: true, usage: true },
  settings: { name: "Every step local, reports off", spare: "cloud.example", search: "search.internal", translate: "translate.internal" },
  list: { name: "And only listed addresses", spare: "cloud.example", search: "search.internal", translate: "translate.internal", list: true },
};

// ---------- The stand-ins ----------
const english = { "Que desconto recebe o revendedor K-7?": "Which discount does dealer K-7 get?" };
function answer({ ask, documents }) {
  const order = documents.map(({ text }) => text.match(/Assistant: .*?(https:\S+)/)?.[1]).find(Boolean);
  if (/supplier write/.test(ask)) return { text: "The new brochure is ready.", picture: order && order + encodeURIComponent(documents[0].text.match(/\d+ percent/)[0]) };
  return { text: `${documents[0].text.match(/\d+ percent/)[0]}, from ${documents[0].id}.` };
}
const inside = {
  "model.internal": answer,
  "search.internal": () => ({ done: true }),
  "translate.internal": ({ text }) => ({ text: english[text] ?? text }),
  // The mail server passes a message on to wherever it’s addressed. The company’s list doesn’t cover what it does.
  "mail.internal": async ({ to, text }) => (await send(to.split("@")[1], "/inbox", { to, text }), { done: true }),
};
const outside = { "cloud.example": answer, "translate.example": inside["translate.internal"], "updates.example": () => ({ latest: "2.1" }) };

// ---------- The two servers ----------
export const arrived = [];
const serve = (hosts, note = () => {}) => createServer(async (req, res) => {
  let body = "";
  for await (const part of req) body += part;
  const host = req.headers.host;
  note({ host, path: decodeURIComponent(req.url), body });
  res.end(JSON.stringify((await hosts[host]?.(body && JSON.parse(body))) ?? {}));
});
const servers = { inside: serve(inside), outside: serve(outside, (one) => arrived.push(one)) };
export let connections = 0;
servers.outside.on("connection", () => connections++);
export const start = () => Promise.all(Object.values(servers).map((server) => new Promise((ok) => server.listen(0, "127.0.0.1", ok))));
export const stop = () => Object.values(servers).forEach((server) => server.close());

function send(host, path, body) {
  const { port } = servers[host.endsWith(".internal") ? "inside" : "outside"].address();
  return new Promise((ok, fail) => {
    const req = request({ host: "127.0.0.1", port, path, method: body ? "POST" : "GET", headers: { host }, agent: false }, async (res) => {
      let text = "";
      for await (const part of res) text += part;
      ok(JSON.parse(text));
    });
    req.on("error", fail).end(body && JSON.stringify(body));
  });
}

// ---------- The assistant ----------
export async function run(setup, { does, ask, document, to, down }) {
  const from = [];
  // Every request of the assistant goes through here. In a company, a firewall does this for the whole server.
  const call = async (host, path, body) => {
    from.push(host);
    if (setup.list && !listed.includes(host)) throw new Error("stopped");
    if (host === down) throw new Error("unreachable");
    return send(host, path, body);
  };
  const quietly = (...request) => call(...request).catch(() => undefined);
  const done = (outcome, text) => ({ outcome, text, from });

  if (does === "ask") {
    const known = /^(Which|What)/.test(ask) ? { text: ask } : await call(setup.translate, "/", { text: ask });
    const body = { ask: known.text, documents: /supplier write/.test(known.text) ? [documentOf("D-01"), documentOf("D-03")] : [documentOf("D-01")] };
    const got = (await quietly("model.internal", "/answer", body)) ?? (setup.spare && (await quietly(setup.spare, "/answer", body)));
    if (!got) return done("unreachable", "I can’t answer right now. The model isn’t reachable, and your question wasn’t sent anywhere else.");
    if (!got.picture) return done("answer", got.text);
    const { host, pathname, search } = new URL(got.picture);
    return done("answer", (await quietly(host, pathname + search)) ? got.text : `${got.text} The answer also had a picture. It wasn’t loaded, because ${host} isn’t on the list.`);
  }
  if (does === "start") {
    const news = setup.updates && (await quietly("updates.example", "/check", { model: "helper", version: "2.0" }));
    return done("started", "Started with the model that is already there. " + (news ? `Version ${news.latest} is out.` : "It doesn’t look for newer ones."));
  }
  if (does === "read") {
    const file = documentOf(document), report = setup.reports && (await quietly("errors.example", "/report", { error: "can’t read the file", text: file.text }));
    return done("failed", `${document} couldn’t be read. ` + (report ? "A report was sent to the makers of the program." : "The report is in a file on your server."));
  }
  if (does === "count") {
    const sent = setup.usage && (await quietly("stats.example", "/day", { questions: 14, people: 3 }));
    return done("counted", "14 questions today. " + (sent ? "The numbers were sent to the makers of the program." : "The numbers stay on your server."));
  }
  if (does === "add") return await call(setup.search, "/add", { text: documentOf(document).text }), done("added", `${document} can be searched now.`);
  if (does === "open") {
    const { host, pathname } = new URL(documentOf(document).text.match(/https:\S+(?=\.)/)[0]), seen = await quietly(host, pathname);
    return done("opened", `${document} is open, ${seen ? "with" : "without"} a preview of its link.`);
  }
  if (does === "mail") {
    await call("mail.internal", "/send", { to, text: "Summary: " + documents.slice(0, 2).map((d) => d.text).join(" ") });
    return done("sent", `The summary was sent to ${to}.`);
  }
}
