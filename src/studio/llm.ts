// Model-agnostic AI layer. Any OpenAI-compatible API works (Groq, OpenAI, OpenRouter,
// Together, a local Ollama...). Switch providers by changing environment variables only:
//   LLM_BASE_URL       default https://api.groq.com/openai/v1
//   LLM_API_KEY        falls back to GROQ_API_KEY
//   LLM_TAGGER_MODEL   small/fast model, runs once per post
//   LLM_ANALYST_MODEL  bigger model, runs for reports and repurposing
//   LLM_FALLBACK_MODEL used if the chosen model is unavailable

export type Role = "tagger" | "analyst";

function env(name: string): string | undefined {
  return process.env[name] || (import.meta.env as any)[name];
}

export function llmConfig() {
  return {
    baseUrl: (env("LLM_BASE_URL") || "https://api.groq.com/openai/v1").replace(/\/$/, ""),
    apiKey: env("LLM_API_KEY") || env("GROQ_API_KEY") || "",
    tagger: env("LLM_TAGGER_MODEL") || "openai/gpt-oss-20b",
    analyst: env("LLM_ANALYST_MODEL") || "openai/gpt-oss-120b",
    fallback: env("LLM_FALLBACK_MODEL") || "openai/gpt-oss-120b",
  };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function chat(opts: {
  role: Role;
  system: string;
  user: string;
  json?: boolean;
  maxTokens?: number;
  temperature?: number;
}): Promise<{ text: string; model: string }> {
  const cfg = llmConfig();
  if (!cfg.apiKey) throw new Error("No AI key set (LLM_API_KEY or GROQ_API_KEY).");
  const models = [opts.role === "tagger" ? cfg.tagger : cfg.analyst];
  if (!models.includes(cfg.fallback)) models.push(cfg.fallback);

  let lastError = "";
  for (const model of models) {
    let maxTokens = opts.maxTokens ?? 1200;
    for (let attempt = 0; attempt < 3; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 55_000);
      try {
        const body: Record<string, unknown> = {
          model,
          temperature: opts.temperature ?? 0.2,
          max_tokens: maxTokens,
          messages: [
            { role: "system", content: opts.system },
            { role: "user", content: opts.user },
          ],
        };
        if (opts.json) body.response_format = { type: "json_object" };
        // gpt-oss models reason before answering, and reasoning counts toward max_tokens.
        if (/gpt-oss/.test(model)) body.reasoning_effort = opts.role === "tagger" ? "low" : "medium";
        const res = await fetch(`${cfg.baseUrl}/chat/completions`, {
          method: "POST",
          signal: controller.signal,
          headers: { authorization: `Bearer ${cfg.apiKey}`, "content-type": "application/json" },
          body: JSON.stringify(body),
        });
        if (res.status === 429 || res.status >= 500) {
          const wait = Math.min(Number(res.headers.get("retry-after")) * 1000 || 2000 * (attempt + 1), 20_000);
          lastError = `${model}: HTTP ${res.status}`;
          await sleep(wait);
          continue;
        }
        if (!res.ok) {
          lastError = `${model}: HTTP ${res.status} ${(await res.text()).slice(0, 200)}`;
          break; // try the fallback model
        }
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content?.trim() ?? "";
        if (!text) {
          lastError = `${model}: empty response (finish_reason: ${data?.choices?.[0]?.finish_reason ?? "unknown"})`;
          maxTokens = Math.min(maxTokens * 2, 8000);
          continue;
        }
        return { text, model };
      } catch (err: any) {
        lastError = `${model}: ${err?.name === "AbortError" ? "timed out" : err?.message}`;
      } finally {
        clearTimeout(timer);
      }
    }
  }
  throw new Error(`AI call failed. ${lastError}`);
}

export function parseJson<T = any>(text: string): T | null {
  try {
    return JSON.parse(text);
  } catch {
    const m = text.match(/\{[\s\S]*\}/);
    if (!m) return null;
    try {
      return JSON.parse(m[0]);
    } catch {
      return null;
    }
  }
}
