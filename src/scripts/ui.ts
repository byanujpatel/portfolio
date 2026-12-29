// Menu, demo player, "Ask the site" and copy-email. Every page loads this.
import type { Clip } from "../data/media";
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

// Header
const mast = document.querySelector<HTMLElement>(".mast")!;
const stick = () => mast.toggleAttribute("data-stuck", scrollY > 6);
stick();
addEventListener("scroll", stick, { passive: true });

const menu = document.querySelector<HTMLButtonElement>(".menu")!;
const nav = $("nav");
function openMenu(open: boolean) {
  nav.classList.toggle("on", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.textContent = open ? "Close" : "Menu";
}
menu.onclick = () => openMenu(!nav.classList.contains("on"));
nav.addEventListener("click", (e) => (e.target as Element).closest("a") && openMenu(false));
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("on")) {
    openMenu(false);
    menu.focus();
  }
});

// Demo player
const clips: Clip[] = JSON.parse($("clips").textContent!);
const cinema = $<HTMLDialogElement>("cinema");
const screen = $("screen");
let playing = "";
// X draws a fixed-width post, so keep it 550px wide and scale it to fit.
function fitPost() {
  if (!screen.classList.contains("post") || !screen.clientWidth) return;
  const ratio = Math.min(1, screen.clientWidth / 550);
  screen.style.setProperty("--post-scale", String(ratio));
  screen.style.setProperty("--post-height", Math.ceil(810 * ratio) + "px");
}
new ResizeObserver(fitPost).observe(screen);
function play(id: string, fromStart = false) {
  const clip = clips.find((c) => c.slug === id);
  if (!clip) return false;
  playing = id;
  const url = new URL(clip.embed);
  const isPost = url.hostname === "platform.twitter.com";
  const later = url.searchParams.has("start");
  if (isPost) url.searchParams.set("width", "550");
  else url.searchParams.set("autoplay", "1");
  if (fromStart) url.searchParams.delete("start");
  const frame = document.createElement("iframe");
  frame.src = url.href;
  frame.title = clip.title + " demo";
  frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  frame.allowFullscreen = true;
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  screen.classList.toggle("post", isPost);
  if (isPost) {
    const box = document.createElement("div");
    box.append(frame);
    screen.replaceChildren(box);
  } else screen.replaceChildren(frame);
  $("clip-title").textContent = clip.title;
  $("clip-summary").textContent = clip.summary;
  $("from-start").hidden = !later || fromStart;
  $<HTMLAnchorElement>("clip-source").href = clip.source;
  const page = $<HTMLAnchorElement>("clip-page");
  page.href = clip.page;
  page.hidden = location.pathname === clip.page;
  if (!cinema.open) cinema.showModal();
  fitPost();
  return true;
}
$("from-start").onclick = () => play(playing, true);
cinema.addEventListener("close", () => screen.replaceChildren());

// Ask the site
const askBox = $<HTMLDialogElement>("ask-box");
const form = $<HTMLFormElement>("ask-form");
const question = $<HTMLInputElement>("question");
const answer = $("answer");
function ask() {
  if (!askBox.open) askBox.showModal();
  question.focus();
}
askBox.querySelectorAll<HTMLButtonElement>("[data-try]").forEach((b) => {
  b.onclick = () => {
    question.value = b.dataset.try!;
    form.requestSubmit();
  };
});
form.onsubmit = async (e) => {
  e.preventDefault();
  const text = question.value.trim();
  const send = form.querySelector("button")!;
  if (!text || send.disabled) return;
  send.disabled = true;
  answer.textContent = "Reading the site…";
  try {
    const res = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: text }),
      signal: AbortSignal.timeout(17000),
    });
    if (!res.ok) throw Error();
    show(String((await res.json()).answer));
  } catch {
    answer.textContent = "That didn’t work. Try again, or email me at byanujpatel@gmail.com.";
  } finally {
    send.disabled = false;
  }
};
// Turn links in the answer into real ones. Everything else stays plain text.
function show(text: string) {
  const parts = text.split(/(https?:\/\/[^\s<>()]*[^\s<>().,;:!?])/);
  answer.replaceChildren(
    ...parts.map((part, i) => {
      if (i % 2 === 0) return part.replace(/[<>]/g, "");
      const url = new URL(part);
      const a = document.createElement("a");
      const mine = /(^|\.)byanujpatel\.online$/.test(url.hostname) && !url.hostname.startsWith("2027.");
      a.href = mine ? url.pathname + url.hash : url.href;
      a.textContent = mine ? url.pathname.replace(/^\/|\/$/g, "") || "home page" : part.replace(/^https?:\/\/(www\.)?/, "");
      a.className = "t";
      return a;
    }),
  );
}

// Click outside a dialog to close it
for (const box of [cinema, askBox])
  box.addEventListener("click", (e) => {
    if (e.target !== box) return;
    const r = box.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) box.close();
  });

document.addEventListener("click", (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
  const el = (e.target as Element).closest<HTMLElement>("[data-play],[data-ask],[data-copy]");
  if (!el) return;
  if (el.dataset.play) {
    if (play(el.dataset.play)) e.preventDefault();
  } else if (el.dataset.copy) copy(el, el.dataset.copy);
  else {
    e.preventDefault();
    ask();
  }
});
async function copy(button: HTMLElement, text: string) {
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = "Copied";
  } catch {
    button.textContent = "Couldn’t copy";
  }
  setTimeout(() => (button.textContent = "Copy"), 2200);
}

// Addresses people may have saved from the old site
function fromHash() {
  const key = location.hash.slice(1);
  if (key === "ask") {
    ask();
    history.replaceState(null, "", location.pathname + location.search);
  }
  const moved: Record<string, string> = {
    work: "/projects/",
    stack: "/projects/",
    about: "/my-story/",
    now: "/my-story/",
    faq: "/my-story/#faq",
  };
  if (location.pathname === "/" && Object.hasOwn(moved, key)) location.replace(moved[key]);
}
fromHash();
addEventListener("hashchange", fromHash);
