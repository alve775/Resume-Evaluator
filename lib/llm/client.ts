/**
 * Shared, provider-agnostic LLM client.
 *
 * Both the resume *structuring* parser (lib/parse/llm.ts) and the resume
 * *evaluator* (lib/evaluate/llm.ts) go through here, so provider config and the
 * request/timeout plumbing live in exactly one place.
 *
 * Supports two providers via env config:
 *   - "ollama" (default): local, free, no API key -> http://localhost:11434
 *   - "openai": any OpenAI-compatible API (Groq, OpenRouter, ...) via
 *       LLM_BASE_URL + LLM_API_KEY + LLM_MODEL (with GROQ_* fallbacks).
 *
 * Everything degrades gracefully: on an unreachable provider, timeout, or bad
 * response, `chatJSON()` returns `null` (never throws) so callers can fall back.
 */

export const PROVIDER = (process.env.LLM_PROVIDER || "ollama").toLowerCase();
export const TIMEOUT_MS = Number(
  process.env.LLM_TIMEOUT_MS || process.env.OLLAMA_TIMEOUT_MS || 60000,
);

// Ollama config (local default)
export const OLLAMA_BASE_URL =
  process.env.OLLAMA_BASE_URL || "http://localhost:11434";
export const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "qwen3.5:latest";

// OpenAI-compatible config (Groq / OpenRouter / any free provider)
export const OPENAI_BASE_URL =
  process.env.LLM_BASE_URL ||
  process.env.GROQ_BASE_URL ||
  "https://api.groq.com/openai/v1";
export const OPENAI_MODEL =
  process.env.LLM_MODEL || process.env.GROQ_MODEL || "llama-3.3-70b-versatile";
export const OPENAI_API_KEY =
  process.env.LLM_API_KEY || process.env.GROQ_API_KEY || "";

export interface ChatMessage {
  role: string;
  content: string;
}

interface ChatResponse {
  message?: { content?: unknown };
  choices?: { message?: { content?: unknown } }[];
  models?: { name?: string }[];
}

/** Strip any markdown code fences a model may wrap around JSON. */
export function stripJsonFences(raw: string): string {
  return raw
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();
}

/** OpenAI-compatible /chat/completions call. Returns model text or null. */
async function callOpenAICompatible(
  messages: ChatMessage[],
  useJsonFormat: boolean,
  signal: AbortSignal,
): Promise<string | null> {
  const body: Record<string, unknown> = {
    model: OPENAI_MODEL,
    messages,
    temperature: 0.4,
  };
  if (useJsonFormat) body.response_format = { type: "json_object" };
  const res = await fetch(`${OPENAI_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`,
    },
    signal,
    body: JSON.stringify(body),
  });
  if (!res.ok) return null;
  const data = (await res.json()) as ChatResponse;
  const c = data?.choices?.[0]?.message?.content;
  return typeof c === "string" && c.trim() ? c : null;
}

/**
 * Run a JSON-mode chat completion against the configured provider.
 * Returns the raw model text (still a JSON string) or `null` on any failure.
 */
export async function chatJSON(
  messages: ChatMessage[],
  timeoutMs: number = TIMEOUT_MS,
): Promise<string | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    if (PROVIDER === "openai") {
      if (!OPENAI_API_KEY) return null;
      // Try with json_object formatting first; retry without it in case the
      // provider (e.g. some OpenRouter free models) rejects response_format.
      return (
        (await callOpenAICompatible(messages, true, controller.signal)) ??
        (await callOpenAICompatible(messages, false, controller.signal))
      );
    }

    const res = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        stream: false,
        // qwen3.5 is a reasoning model; disabling thinking keeps latency ~3s.
        // Ignored harmlessly by non-reasoning models if OLLAMA_MODEL is swapped.
        think: false,
        format: "json",
        options: { temperature: 0.4 },
        messages,
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as ChatResponse;
    const c = data?.message?.content;
    return typeof c === "string" && c.trim() ? c : null;
  } catch {
    return null; // connection refused / timeout / abort
  } finally {
    clearTimeout(timer);
  }
}

export interface LLMStatus {
  ok: boolean;
  model: string;
  detail?: string;
}

/** Lightweight health check for the active provider (used for the UI status). */
export async function checkLLM(): Promise<LLMStatus> {
  if (PROVIDER === "openai") {
    return {
      ok: Boolean(OPENAI_API_KEY),
      model: OPENAI_MODEL,
      detail: OPENAI_API_KEY
        ? undefined
        : "Provider is 'openai': set LLM_API_KEY (or GROQ_API_KEY) to enable it.",
    };
  }
  try {
    const res = await fetch(`${OLLAMA_BASE_URL}/api/tags`, {
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return { ok: false, model: OLLAMA_MODEL };
    const data = (await res.json()) as ChatResponse;
    const models = (data.models ?? []).map((m) => m.name ?? "");
    const present = models.some(
      (m) => m === OLLAMA_MODEL || m.startsWith(OLLAMA_MODEL + ":"),
    );
    return {
      ok: true,
      model: OLLAMA_MODEL,
      detail: present
        ? undefined
        : `model "${OLLAMA_MODEL}" is not pulled (have: ${models.join(", ")})`,
    };
  } catch {
    return { ok: false, model: OLLAMA_MODEL, detail: "Ollama is not running" };
  }
}
