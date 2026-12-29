// The project lists. Both open a project in place. The home page can show the rest of its list,
// and /projects/ can be filtered by tool.
const list = document.getElementById("list")!;
const panels = [...list.querySelectorAll<HTMLElement>(".panel")];
const switches = [...list.querySelectorAll<HTMLAnchorElement>("[data-panel]")];
const input = document.getElementById("find") as HTMLInputElement | null;
const showAll = document.getElementById("show-all");

function sync() {
  for (const s of switches)
    s.setAttribute("aria-expanded", String(!document.getElementById(s.dataset.panel!)!.hidden));
}
// Something above may open or close, so keep what was clicked under the pointer.
function hold(el: HTMLElement, change: () => void) {
  const before = el.getBoundingClientRect().top;
  change();
  scrollBy({ top: el.getBoundingClientRect().top - before, behavior: "instant" });
}
function toggle(s: HTMLAnchorElement) {
  const mine = document.getElementById(s.dataset.panel!)!;
  const opening = mine.hidden;
  hold(s, () => {
    panels.forEach((p) => {
      p.hidden = !(opening && p === mine);
      p.classList.remove("first");
    });
    sync();
  });
}
for (const s of switches) {
  s.setAttribute("role", "button");
  s.setAttribute("aria-controls", s.dataset.panel!);
  s.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    toggle(s);
  });
  s.addEventListener("keydown", (e) => {
    if (e.key !== " ") return;
    e.preventDefault();
    toggle(s);
  });
}
// One project starts open on wide screens. Smaller ones start with everything folded.
if (matchMedia("(max-width: 960px)").matches) panels.forEach((p) => (p.hidden = true));
sync();

if (showAll) {
  const label = showAll.textContent;
  showAll.onclick = () => {
    const open = !list.classList.contains("open");
    if (open) {
      // The rest appears where the button was, so the page stays put and the keyboard follows.
      list.classList.add("open");
      list.querySelector<HTMLElement>(".later .name a")!.focus({ preventScroll: true });
    } else hold(showAll, () => list.classList.remove("open"));
    showAll.textContent = open ? "Show fewer projects" : label;
  };
}

if (input) filterBy(input);
function filterBy(input: HTMLInputElement) {
  const rows = [...list.querySelectorAll<HTMLElement>(".r")];
  const chips = [...document.querySelectorAll<HTMLAnchorElement>("[data-tool]")];
  const found = document.getElementById("found")!;
  const usual = panels.find((p) => !p.hidden);
  let filtering = false;
  function filter(text: string, tool = "") {
    const words = text.toLowerCase().split(/[\s,]+/).filter(Boolean);
    const on = Boolean(tool || words.length);
    let count = 0;
    for (const row of rows) {
      const tools: string[] = JSON.parse(row.dataset.tools!);
      const also: string[] = JSON.parse(row.dataset.also!);
      const hit = !on || (tool ? tools.includes(tool) : words.every((w) => row.dataset.words!.includes(w)));
      row.hidden = !hit;
      count += Number(hit);
      // Show the matching tool in the row, so it's clear why it's here.
      const matched = on ? tools.filter((t) => (tool ? t === tool : words.some((w) => t.toLowerCase().includes(w)))) : [];
      const shown = [...matched, ...also.filter((t) => !matched.includes(t))].slice(0, Math.max(3, matched.length));
      row.querySelector(".also")!.replaceChildren(
        ...(matched.length ? shown : also).flatMap((t, i) => {
          const mark = document.createElement(matched.includes(t) ? "mark" : "span");
          mark.textContent = t;
          return i ? [", ", mark] : [mark];
        }),
      );
    }
    list.querySelectorAll<HTMLElement>(".g").forEach((g) => (g.hidden = !g.querySelector(".r:not([hidden])")));
    if (on) panels.forEach((p) => (p.hidden = true));
    else if (filtering && usual) usual.hidden = false;
    filtering = on;
    sync();
    chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.tool === tool)));
    found.hidden = !on;
    const status = found.querySelector("p")!;
    const projects = count === 1 ? "1 project" : `${count} projects`;
    if (count) status.textContent = tool ? `${projects} built with ${tool}.` : `${projects} for “${text.trim()}”.`;
    else {
      const link = Object.assign(document.createElement("a"), {
        href: "https://github.com/byanujpatel?tab=repositories",
        textContent: "see all my repositories ↗",
        className: "t",
      });
      status.replaceChildren(`Nothing here for “${text.trim()}” yet. You can also `, link);
    }
  }
  const clearHash = () => location.hash.startsWith("#tool-") && history.replaceState(null, "", location.pathname);
  input.addEventListener("input", () => {
    clearHash();
    filter(input.value);
  });
  input.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    input.value = "";
    clearHash();
    filter("");
  });
  found.querySelector("button")!.onclick = () => {
    input.value = "";
    clearHash();
    filter("");
    input.focus({ preventScroll: true });
  };
  for (const c of chips) {
    c.setAttribute("role", "button");
    c.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      const again = c.getAttribute("aria-pressed") === "true";
      input.value = "";
      history.replaceState(null, "", again ? location.pathname : c.hash);
      filter("", again ? "" : c.dataset.tool);
    });
  }
  addEventListener("keydown", (e) => {
    const busy = (e.target as Element).closest("input,textarea,select,[contenteditable],dialog");
    if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey || busy) return;
    e.preventDefault();
    input.focus();
    input.scrollIntoView({ block: "center" });
  });

  // A link like /projects/#tool-groq opens the list already filtered.
  function fromHash() {
    if (!location.hash.startsWith("#tool-")) return;
    const tool = document.getElementById(location.hash.slice(1))?.dataset.name;
    if (!tool) return;
    input.value = "";
    filter("", tool);
    scrollTo({ top: 0, behavior: "instant" });
  }
  fromHash();
  addEventListener("hashchange", fromHash);
}
