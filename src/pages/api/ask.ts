import type { APIRoute } from "astro";
import { profile } from "@/data/portfolio";
import { ownerProfile } from "@/data/owner-profile";

export const prerender = false;

const MODEL = "openai/gpt-oss-120b";
const EMAIL = ownerProfile.conversion.email;

const knowledgeBase = `
ABOUT
- Name: ${profile.name}
- Role: ${profile.role}
- Location: ${profile.location}
- Status: ${profile.status}
- Email: ${EMAIL}
- Positioning: ${profile.headline} — ${profile.subhead}

CONFIRMED PROJECTS
- VANI: Voice AI agent. Talk, ask, and get answers by voice. Built on Sarvam AI with LLMs in Python. Solo-built working demo with public demo and GitHub links.
- Smriti: Voice-first health companion for families. Tracks medications, routines, and health updates. Voice, memory, and LLMs in Python. Solo-built working demo, live on Render.
- Content Repurposing Engine: docs, URLs, and PDFs -> platform-ready content drafts. Python, FastAPI, LLMs, Streamlit. Live app and GitHub.
- TrendChain AI: crypto trend engine. YouTube, Hacker News, CoinGecko, and news -> crypto content ideas. Python, LLMs, CoinGecko, Hacker News. Live app and GitHub.

RULES OF FACT
- VANI and Smriti are confirmed working demos Anuj built solo.
- No performance, timing, or usage metrics are confirmed. Never state or invent numbers.
- Stack he works in: Python, FastAPI, LLM apps, voice pipelines, agents, RAG, React, Next.js, TypeScript, Node, Express.

LINKS
- VANI demo: https://x.com/byanujpatel/status/2089730103928598667 | GitHub: https://github.com/byanujpatel/Sarvam-AI/tree/main/VANI-Project
- Smriti live: https://smriti-health-companion.onrender.com/ | GitHub: https://github.com/byanujpatel/Smriti-Health-Companion
- Content Repurposing Engine live: https://repurposemycontent.streamlit.app | GitHub: https://github.com/byanujpatel/content-repurposing-engine
- TrendChain AI live: https://crypto-trend-finder.streamlit.app | GitHub: https://github.com/byanujpatel/TrendChain-AI/tree/main
`.trim();

function fallbackAnswer(question: string) {
  const lower = question.toLowerCase();

  if (
    lower.includes("write code") ||
    lower.includes("sum function") ||
    lower.includes("python function") ||
    lower.includes("leetcode")
  ) {
    return "This agent is for Anuj's portfolio: projects, stack, and availability. Ask why Anuj fits an applied AI or backend role.";
  }

  if (lower.includes("founder") || lower.includes("hire")) {
    return "Anuj fits founder-led teams that need AI MVPs shipped: UX, APIs, LLM calls, and working demos.";
  }

  if (lower.includes("vani") || lower.includes("voice agent")) {
    return "VANI is a solo-built working voice AI agent on Sarvam AI: talk, ask, and get answers by voice.";
  }

  if (
    lower.includes("smriti") ||
    lower.includes("health") ||
    lower.includes("medication") ||
    lower.includes("companion")
  ) {
    return "Smriti is Anuj's solo-built working voice health companion: families track medications, routines, and health updates by voice.";
  }

  if (lower.includes("trend") || lower.includes("crypto") || lower.includes("youtube")) {
    return "TrendChain AI: YouTube, Hacker News, CoinGecko, and news data -> crypto content ideas. Live app and GitHub.";
  }

  if (lower.includes("content") || lower.includes("repurpos")) {
    return "Content Repurposing Engine: docs, URLs, and PDFs -> platform-ready content drafts. Live app and GitHub.";
  }

  if (lower.includes("demo") || lower.includes("live")) {
    return "Confirmed working demos Anuj built solo: VANI and Smriti (both live), plus Content Repurposing Engine and TrendChain AI.";
  }

  if (lower.includes("project") || lower.includes("strongest")) {
    return "Projects: VANI (voice AI agent), Smriti (voice health companion), Content Repurposing Engine, TrendChain AI. VANI and Smriti are solo-built working demos.";
  }

  if (lower.includes("backend") || lower.includes("full")) {
    return "Backend-leaning full-stack: Python, FastAPI, APIs, LLM workflows, and clean product UI.";
  }

  return "Anuj builds applied AI products: LLM apps, FastAPI backends, voice agents, and full-stack MVPs. Ask about VANI, Smriti, Content Repurposing Engine, or TrendChain AI.";
}

export const POST: APIRoute = async ({ request }) => {
  let question: unknown;

  try {
    const body = await request.json();
    question = body?.question;
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }

  if (typeof question !== "string") {
    return Response.json({ error: "Send a question as a string." }, { status: 400 });
  }

  const trimmed = question.trim();

  if (!trimmed) {
    return Response.json({ error: "Ask a question first." }, { status: 400 });
  }

  if (trimmed.length > 600) {
    return Response.json({ error: "Keep the question under 600 characters." }, { status: 413 });
  }

  const apiKey = import.meta.env.GROQ_API_KEY || process.env.GROQ_API_KEY;

  if (!apiKey) {
    return Response.json({ answer: fallbackAnswer(trimmed), mode: "fallback" });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const groqResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      signal: controller.signal,
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.35,
        max_completion_tokens: 220,
        messages: [
          {
            role: "system",
            content: `You are the portfolio agent for ${profile.name}. Answer visitors who are deciding whether to hire or contact him.

Rules:
- Speak in third person about Anuj.
- Be direct, specific, and plain.
- Use only the knowledge base.
- Never state or invent metrics, numbers, or timings. The knowledge base has none.
- VANI and Smriti are confirmed working demos he built solo.
- Keep answers under 30 words.
- If the knowledge base does not answer it, say that and suggest emailing ${EMAIL}.
- Do not answer coding, homework, or general AI questions.
- No corporate fluff.

Knowledge base:
${knowledgeBase}`,
          },
          { role: "user", content: trimmed },
        ],
      }),
    });

    if (!groqResponse.ok) {
      return Response.json({ answer: fallbackAnswer(trimmed), mode: "fallback" });
    }

    const data = await groqResponse.json();
    const answer = data?.choices?.[0]?.message?.content?.trim();

    return Response.json({
      answer: answer || fallbackAnswer(trimmed),
      mode: answer ? "live" : "fallback",
    });
  } catch {
    return Response.json({ answer: fallbackAnswer(trimmed), mode: "fallback" });
  } finally {
    clearTimeout(timeout);
  }
};
