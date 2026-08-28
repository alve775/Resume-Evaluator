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
 * Callers can choose a safe fallback when a provider fails, but they also get a
 * non-sensitive reason so that a hosted deployment never hides an LLM outage as
 * a normal parsing result.
 */

const requestedProvider = process.env.LLM_PROVIDER?.toLowerCase();

// An Ollama default is useful on a developer's laptop. On Vercel it can never
// work, so report a configuration problem instead of silently parsing with the
// brittle heuristic parser.
export const PROVIDER = requestedProvider ?? (process.env.VERCEL ? "unconfigured" : "ollama");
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
  process.env.LLM_MODEL || process.env.GROQ_MODEL || "";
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

export interface ChatJSONResult {
  content: string | null;
  /** Safe to return to the browser: never includes prompts, resume text, or secrets. */
  detail?: string;
}

/** Strip any markdown code fences a model may wrap around JSON. */
export function stripJsonFences(raw: string): string {
  return raw
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();
}

/** OpenAI-compatible /chat/completions call. */
async function callOpenAICompatible(
  messages: ChatMessage[],
  useJsonFormat: boolean,
  signal: AbortSignal,
  temperature: number = 0.1,
): Promise<ChatJSONResult> {
  const body: Record<string, unknown> = {
    model: OPENAI_MODEL,
    messages,
    temperature,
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
  if (!res.ok) {
    return { content: null, detail: `The LLM provider returned HTTP ${res.status}.` };
  }
  const data = (await res.json()) as ChatResponse;
  const c = data?.choices?.[0]?.message?.content;
  return typeof c === "string" && c.trim()
    ? { content: c }
    : { content: null, detail: "The LLM provider returned an empty response." };
}

/**
 * Run a JSON-mode chat completion against the configured provider.
 * Returns the raw model text (still a JSON string) and a safe failure reason.
 */
export async function chatJSONWithStatus(
  messages: ChatMessage[],
  timeoutMs: number = TIMEOUT_MS,
  temperature: number = 0.1,
): Promise<ChatJSONResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    if (PROVIDER === "openai") {
      if (!OPENAI_API_KEY) {
        return { content: null, detail: "The LLM API key is not configured." };
      }
      if (!OPENAI_MODEL) {
        return { content: null, detail: "The LLM model name is not configured." };
      }
      // Try with json_object formatting first; retry without it in case the
      // provider (e.g. some OpenRouter free models) rejects response_format.
      const jsonMode = await callOpenAICompatible(messages, true, controller.signal, temperature);
      if (jsonMode.content) return jsonMode;
      return await callOpenAICompatible(messages, false, controller.signal, temperature);
    }

    if (PROVIDER !== "ollama") {
      return {
        content: null,
        detail: "No LLM provider is configured. Set LLM_PROVIDER and its credentials in Vercel.",
      };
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
        options: { temperature },
        messages,
      }),
    });
    if (!res.ok) {
      return { content: null, detail: `The local LLM returned HTTP ${res.status}.` };
    }
    const data = (await res.json()) as ChatResponse;
    const c = data?.message?.content;
    return typeof c === "string" && c.trim()
      ? { content: c }
      : { content: null, detail: "The local LLM returned an empty response." };
  } catch (error) {
    return {
      content: null,
      detail:
        error instanceof DOMException && error.name === "AbortError"
          ? "The LLM request timed out."
          : "The LLM provider could not be reached.",
    };
  } finally {
    clearTimeout(timer);
  }
}

/** Backwards-compatible content-only helper for the evaluator. */
export async function chatJSON(
  messages: ChatMessage[],
  timeoutMs: number = TIMEOUT_MS,
  temperature: number = 0.1,
): Promise<string | null> {
  return (await chatJSONWithStatus(messages, timeoutMs, temperature)).content;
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
      model: OPENAI_MODEL || "not configured",
      detail: OPENAI_API_KEY
        ? OPENAI_MODEL
          ? undefined
          : "Set LLM_MODEL (or GROQ_MODEL) to enable this provider."
        : "Provider is 'openai': set LLM_API_KEY (or GROQ_API_KEY) to enable it.",
    };
  }
  if (PROVIDER !== "ollama") {
    return {
      ok: false,
      model: "not configured",
      detail: "Set LLM_PROVIDER and its credentials in Vercel.",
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
