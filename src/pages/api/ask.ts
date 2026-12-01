import type { APIRoute } from "astro";
import { site, socials, projects, production, alsoShipped, roles, stack, faqs, journey, offClock, now } from "@/data/site";

export const prerender = false;

const MODEL = "openai/gpt-oss-120b";

const knowledgeBase = `
ABOUT
- ${site.name}, ${site.role}. ${site.availability}.
- ${site.intro}
- Can do for a team: build a working AI prototype in 2–3 days and take it to production; explain it through demos, tutorials, talks and workshops; work with customers to scope, ship and iterate.
- Background: MSc agriculture (University of Göttingen), a year reviving 50+ Himalayan springs, then frontend, backend and AI.

PRODUCTION WORK (numbers are confirmed and may be quoted)
- ${production.name} (${production.kind}): ${production.text} Code is private.
${alsoShipped.map((a) => `- ${a}`).join("\n")}

PROJECTS (each has a demo and public code)
${projects.map((p) => `- ${p.name} (${p.kind}): ${p.oneLiner} ${p.built} Stack: ${p.stack.join(", ")}. Demo: ${p.demo}. Code: ${p.code}.${p.live ? ` Live: ${p.live}.` : ""}`).join("\n")}

ROLES HE FITS: ${roles.join(", ")}.
STACK: ${stack.join(", ")}.
TEACHING: talks for residency programs; hands-on AI workshops with 10x Impact Labs.

JOURNEY
${journey.map((j) => `- ${j.when} · ${j.place}: ${j.title}. ${j.lesson}`).join("\n")}

OFF THE CLOCK
${offClock.map((o) => `- ${o.title}: ${o.text}`).join("\n")}

NOW (updated ${now.updated})
${now.items.map((i) => `- ${i}`).join("\n")}

SUPPORT: people who like his work can buy him a coffee at ${site.coffeeUrl}

CONTACT
- Book a 15-minute call: ${site.bookingUrl}
- Email: ${site.email} (replies within a day)
${socials.map((s) => `- ${s.label}: ${s.href}`).join("\n")}

FAQ
${faqs.map((f) => `Q: ${f.q}\nA: ${f.a}`).join("\n")}
`.trim();

function fallbackAnswer(question: string) {
  const q = question.toLowerCase();
  const has = (...words: string[]) => words.some((w) => q.includes(w));

  if (has("write code", "leetcode", "homework", "function")) {
    return "I only answer questions about Anuj's work, roles and how to reach him.";
  }
  if (has("hire", "why", "fit", "role", "job")) {
    return `Anuj is an AI engineer and developer advocate open to remote roles: ${roles.join(", ")}. He has shipped AI used by 10+ government departments and builds prototypes in 2–3 days.`;
  }
  if (has("production", "shipped", "government", "scale", "client")) {
    return "At Tech Bharat AI he built an AI translation platform used by 10+ Andhra Pradesh government departments: 200+ daily users, 10K+ documents a week. He owned the LLM pipeline end to end.";
  }
  if (has("vani", "voice")) {
    return "Yes. Vani is his real-time multilingual voice agent (LiveKit + Sarvam AI), and Smriti and Awaaz are voice-first apps. Each has a demo and public code.";
  }
  if (has("smriti", "health", "memory")) {
    return projects.find((p) => p.slug === "smriti")!.built;
  }
  if (has("awaaz", "anonymous", "privacy")) {
    return projects.find((p) => p.slug === "awaaz")!.built;
  }
  if (has("outside", "hobby", "off the clock", "personal", "fun")) {
    return "Before AI he spent a year in the Himalayas reviving 50+ mountain springs. He loves mountains, mentors, strangers' stories and building in public.";
  }
  if (has("coffee", "support", "donate", "tip")) {
    return `Kind of you. You can buy him a coffee at ${site.coffeeUrl}.`;
  }
  if (has("stack", "tech", "tools")) {
    return `Stack: ${stack.join(", ")}.`;
  }
  if (has("contact", "email", "call", "reach", "book")) {
    return `Book a 15-minute call at ${site.bookingUrl} or email ${site.email}. He replies within a day.`;
  }
  if (has("fast", "prototype", "poc", "how long")) {
    return "Usually 2–3 days for a working prototype, a week at most for complex ones.";
  }
  return `Anuj builds voice agents, RAG systems and AI agents, and explains them in public. Ask about Vani, Smriti, Awaaz, his production work, or how to reach him.`;
}

export const POST: APIRoute = async ({ request }) => {
  let question: unknown;
  try {
    question = (await request.json())?.question;
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }
  if (typeof question !== "string") return Response.json({ error: "Send a question as a string." }, { status: 400 });

  const trimmed = question.trim();
  if (!trimmed) return Response.json({ error: "Ask a question first." }, { status: 400 });
  if (trimmed.length > 600) return Response.json({ error: "Keep the question under 600 characters." }, { status: 413 });

  const apiKey = import.meta.env.GROQ_API_KEY || process.env.GROQ_API_KEY;
  if (!apiKey) return Response.json({ answer: fallbackAnswer(trimmed), mode: "fallback" });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      signal: controller.signal,
      headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.35,
        max_completion_tokens: 260,
        messages: [
          {
            role: "system",
            content: `You are the portfolio agent for ${site.name}. Visitors are recruiters, hiring managers, founders and developers deciding whether to talk to him.

Rules:
- Speak about Anuj in the third person. Be warm, direct and specific.
- Use only the knowledge base. You may quote its numbers exactly; never invent or round new ones.
- The government platform was built at Tech Bharat AI and is used by Andhra Pradesh government departments. Never say he worked directly for the government, and never call it open source.
- Keep answers under 45 words. When it fits, end by suggesting a 15-minute call.
- If the knowledge base doesn't answer it, say so and suggest emailing ${site.email}.
- Don't answer coding, homework or general questions unrelated to Anuj.

Knowledge base:
${knowledgeBase}`,
          },
          { role: "user", content: trimmed },
        ],
      }),
    });
    if (!res.ok) return Response.json({ answer: fallbackAnswer(trimmed), mode: "fallback" });
    const data = await res.json();
    const answer = data?.choices?.[0]?.message?.content?.trim();
    return Response.json({ answer: answer || fallbackAnswer(trimmed), mode: answer ? "live" : "fallback" });
  } catch {
    return Response.json({ answer: fallbackAnswer(trimmed), mode: "fallback" });
  } finally {
    clearTimeout(timeout);
  }
};
