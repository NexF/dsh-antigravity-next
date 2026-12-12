import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

const DEFAULT_MAX_BODY_BYTES = 32 * 1024 * 1024;
const SIGNATURE_CACHE_LIMIT = 2000;

export const DEFAULT_MODEL_PRICING = Object.freeze({
  "gemini-4-neon": { input: 3.0, cachedInput: 0.15, output: 15.0, reasoning: 15.0 },
  "gemini-4-carbon": { input: 4.0, cachedInput: 0.2, output: 20.0, reasoning: 20.0 },
  "gemini-4-hydrogen": { input: 1.5, cachedInput: 0.075, output: 7.5, reasoning: 7.5 },
  "gemini-4-hydrogen-sonar": { input: 1.5, cachedInput: 0.075, output: 7.5, reasoning: 7.5 },
  "gemini-3.8-flash-tiered": { input: 0.75, cachedInput: 0.075, output: 3.75, reasoning: 3.75 },
  "gemini-3.5-flash-lite": { input: 0.3, cachedInput: 0.03, output: 2.5, reasoning: 2.5 },
  "gemini-3.1-flash-lite": { input: 0.25, cachedInput: 0.025, output: 1.5, reasoning: 1.5 },
  "gemini-3.1-flash-image": { input: 0.5, cachedInput: 0.05, output: 30.0, reasoning: 30.0 },
  "gemini-3-flash": { input: 0.5, cachedInput: 0.05, output: 3.0, reasoning: 3.0 },
  "gemini-nano-banana-3": { input: 1.5, cachedInput: 0.15, output: 30.0, reasoning: 7.5 },
  "claude-opus-5-5": { input: 4.0, cachedInput: 0.2, output: 20.0, reasoning: 20.0 },
  "claude-sonnet-5-5": { input: 2.0, cachedInput: 0.1, output: 10.0, reasoning: 10.0 },
  "claude-opus-4-6": { input: 5.0, cachedInput: 0.5, output: 25.0, reasoning: 25.0 },
  "claude-sonnet-4-6": { input: 3.0, cachedInput: 0.3, output: 15.0, reasoning: 15.0 },
  "gpt-oss-120b": { input: 0.5, cachedInput: 0.125, output: 2.0, reasoning: 2.0 },
});

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function asNonEmptyString(value) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function nonNegativeNumber(value, fallback = 0) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : fallback;
}

function roundCost(value) {
  return Math.round((Number(value) || 0) * 1e8) / 1e8;
}

function generateApiKey() {
  return `sk-agy-${randomBytes(24).toString("base64url")}`;
}

function maskApiKey(key) {
  const raw = String(key || "");
  if (raw.length <= 12) return "••••••••";
  return `${raw.slice(0, 10)}••••${raw.slice(-4)}`;
}

function hashKey(key) {
  return createHash("sha256").update(String(key || ""), "utf8").digest();
}

function keysEqual(a, b) {
  if (!a || !b) return false;
  return timingSafeEqual(hashKey(a), hashKey(b));
}

function defaultPricingForModel(modelId) {
  if (DEFAULT_MODEL_PRICING[modelId]) {
    return { ...DEFAULT_MODEL_PRICING[modelId] };
  }
  const lower = String(modelId || "").toLowerCase();
  if (lower.includes("claude") && lower.includes("opus")) {
    return { input: 4.0, cachedInput: 0.2, output: 20.0, reasoning: 20.0 };
  }
  if (lower.includes("claude")) {
    return { input: 2.0, cachedInput: 0.1, output: 10.0, reasoning: 10.0 };
  }
  if (lower.includes("carbon")) {
    return { input: 4.0, cachedInput: 0.2, output: 20.0, reasoning: 20.0 };
  }
  if (lower.includes("neon")) {
    return { input: 3.0, cachedInput: 0.15, output: 15.0, reasoning: 15.0 };
  }
  if (lower.includes("hydrogen")) {
    return { input: 1.5, cachedInput: 0.075, output: 7.5, reasoning: 7.5 };
  }
  if (lower.includes("flash")) {
    return { input: 0.5, cachedInput: 0.05, output: 3.0, reasoning: 3.0 };
  }
  return { input: 1.5, cachedInput: 0.15, output: 7.5, reasoning: 7.5 };
}

function normalizeRateEntry(raw, fallback) {
  const src = isRecord(raw) ? raw : {};
  return {
    input: nonNegativeNumber(src.input, fallback.input),
    cachedInput: nonNegativeNumber(src.cachedInput, fallback.cachedInput),
    output: nonNegativeNumber(src.output, fallback.output),
    reasoning: nonNegativeNumber(src.reasoning, fallback.reasoning),
  };
}

function normalizePricingTable(raw) {
  const out = {};
  for (const [modelId, rate] of Object.entries(DEFAULT_MODEL_PRICING)) {
    out[modelId] = normalizeRateEntry(isRecord(raw) ? raw[modelId] : undefined, rate);
  }
  if (isRecord(raw)) {
    for (const [modelId, rate] of Object.entries(raw)) {
      if (!modelId || out[modelId]) continue;
      out[modelId] = normalizeRateEntry(rate, defaultPricingForModel(modelId));
    }
  }
  return out;
}

function emptyModelUsage() {
  return {
    requests: 0,
    successes: 0,
    errors: 0,
    inputTokens: 0,
    cacheReadTokens: 0,
    outputTokens: 0,
    reasoningTokens: 0,
    costUsd: 0,
    lastUsedAt: null,
  };
}

function normalizeModelUsage(raw) {
  const src = isRecord(raw) ? raw : {};
  return {
    requests: Math.trunc(nonNegativeNumber(src.requests, 0)),
    successes: Math.trunc(nonNegativeNumber(src.successes, 0)),
    errors: Math.trunc(nonNegativeNumber(src.errors, 0)),
    inputTokens: Math.trunc(nonNegativeNumber(src.inputTokens, 0)),
    cacheReadTokens: Math.trunc(nonNegativeNumber(src.cacheReadTokens, 0)),
    outputTokens: Math.trunc(nonNegativeNumber(src.outputTokens, 0)),
    reasoningTokens: Math.trunc(nonNegativeNumber(src.reasoningTokens, 0)),
    costUsd: roundCost(nonNegativeNumber(src.costUsd, 0)),
    lastUsedAt: typeof src.lastUsedAt === "number" && Number.isFinite(src.lastUsedAt) ? src.lastUsedAt : null,
  };
}

function normalizeUsage(raw) {
  const src = isRecord(raw) ? raw : {};
  const byModel = {};
  if (isRecord(src.byModel)) {
    for (const [modelId, entry] of Object.entries(src.byModel)) {
      if (modelId) byModel[modelId] = normalizeModelUsage(entry);
    }
  }
  return {
    ...normalizeModelUsage(src),
    byModel,
  };
}

function normalizeAccount(raw) {
  if (!isRecord(raw)) return undefined;
  const key = asNonEmptyString(raw.key);
  if (!key) return undefined;
  const id = asNonEmptyString(raw.id) || randomBytes(8).toString("hex");
  const budgetRaw = raw.budgetUsd;
  const budgetUsd =
    typeof budgetRaw === "number" && Number.isFinite(budgetRaw) && budgetRaw >= 0
      ? roundCost(budgetRaw)
      : null;
  return {
    id,
    name: asNonEmptyString(raw.name) || "Default Key",
    key,
    enabled: raw.enabled !== false,
    budgetUsd,
    note: typeof raw.note === "string" ? raw.note.trim().slice(0, 200) : "",
    createdAt: typeof raw.createdAt === "number" && Number.isFinite(raw.createdAt) ? raw.createdAt : Date.now(),
    lastUsedAt: typeof raw.lastUsedAt === "number" && Number.isFinite(raw.lastUsedAt) ? raw.lastUsedAt : null,
    usage: normalizeUsage(raw.usage),
  };
}

function normalizeOpenAiSettings(raw) {
  const src = isRecord(raw) ? raw : {};
  const accounts = [];
  const seenIds = new Set();
  for (const item of Array.isArray(src.accounts) ? src.accounts : []) {
    const normalized = normalizeAccount(item);
    if (!normalized || seenIds.has(normalized.id)) continue;
    seenIds.add(normalized.id);
    accounts.push(normalized);
  }
  return {
    enabled: src.enabled === true,
    pricing: normalizePricingTable(src.pricing),
    accounts,
    updatedAt: typeof src.updatedAt === "number" && Number.isFinite(src.updatedAt) ? src.updatedAt : 0,
  };
}

export function computeUsageCostUsd(pricingTable, modelId, usage) {
  const rate =
    (isRecord(pricingTable) && isRecord(pricingTable[modelId])
      ? pricingTable[modelId]
      : undefined) || defaultPricingForModel(modelId);
  const inputTokens = nonNegativeNumber(usage?.inputTokens, 0);
  const cacheReadTokens = nonNegativeNumber(usage?.cacheReadTokens, 0);
  const outputTokens = nonNegativeNumber(usage?.outputTokens, 0);
  const reasoningTokens = nonNegativeNumber(usage?.reasoningTokens, 0);
  const cost =
    (inputTokens * nonNegativeNumber(rate.input, 0) +
      cacheReadTokens * nonNegativeNumber(rate.cachedInput, 0) +
      outputTokens * nonNegativeNumber(rate.output, 0) +
      reasoningTokens * nonNegativeNumber(rate.reasoning, 0)) /
    1_000_000;
  return roundCost(cost);
}

export class FileOpenAiStore {
  #file;
  #chain = Promise.resolve();

  constructor(file) {
    this.#file = file;
  }

  path() {
    return this.#file;
  }

  async read() {
    try {
      const parsed = JSON.parse(await readFile(this.#file, "utf8"));
      return normalizeOpenAiSettings(parsed);
    } catch (error) {
      if (error && error.code === "ENOENT") return normalizeOpenAiSettings(undefined);
      throw error;
    }
  }

  async write(settings) {
    const normalized = normalizeOpenAiSettings(settings);
    await mkdir(dirname(this.#file), { recursive: true });
    const tempFile = `${this.#file}.tmp`;
    await writeFile(
      tempFile,
      JSON.stringify({ ...normalized, updatedAt: Date.now() }, null, 2),
      { mode: 0o600 },
    );
    await rename(tempFile, this.#file);
    return this.read();
  }

  modify(fn) {
    const next = (async () => {
      await this.#chain.catch(() => {});
      const current = await this.read();
      const updated = await fn(current);
      if (updated !== undefined) return this.write(updated);
      return current;
    })();
    this.#chain = next.catch(() => {});
    return next;
  }

  async authenticateKey(token) {
    const state = await this.read();
    let matched;
    for (const account of state.accounts) {
      if (keysEqual(token, account.key)) {
        matched = account;
        break;
      }
    }
    return { state, account: matched };
  }

  async recordUsage(accountId, modelId, { ok, usage }) {
    return this.modify((current) => {
      const account = current.accounts.find((a) => a.id === accountId);
      if (!account) return current;
      const now = Date.now();
      const inputTokens = Math.trunc(nonNegativeNumber(usage?.inputTokens, 0));
      const cacheReadTokens = Math.trunc(nonNegativeNumber(usage?.cacheReadTokens, 0));
      const outputTokens = Math.trunc(nonNegativeNumber(usage?.outputTokens, 0));
      const reasoningTokens = Math.trunc(nonNegativeNumber(usage?.reasoningTokens, 0));
      const costUsd = computeUsageCostUsd(current.pricing, modelId, {
        inputTokens,
        cacheReadTokens,
        outputTokens,
        reasoningTokens,
      });

      const applyTo = (bucket) => {
        bucket.requests += 1;
        if (ok) bucket.successes += 1;
        else bucket.errors += 1;
        bucket.inputTokens += inputTokens;
        bucket.cacheReadTokens += cacheReadTokens;
        bucket.outputTokens += outputTokens;
        bucket.reasoningTokens += reasoningTokens;
        bucket.costUsd = roundCost(bucket.costUsd + costUsd);
        bucket.lastUsedAt = now;
      };

      account.lastUsedAt = now;
      applyTo(account.usage);
      if (!account.usage.byModel[modelId]) {
        account.usage.byModel[modelId] = emptyModelUsage();
      }
      applyTo(account.usage.byModel[modelId]);
      return current;
    });
  }
}

export function openAiStatePayload(state, enabledModels = []) {
  const pricing = { ...state.pricing };
  for (const model of enabledModels) {
    if (model?.id && !pricing[model.id]) {
      pricing[model.id] = defaultPricingForModel(model.id);
    }
  }

  const totals = {
    accounts: state.accounts.length,
    activeAccounts: state.accounts.filter((a) => a.enabled).length,
    requests: 0,
    successes: 0,
    errors: 0,
    inputTokens: 0,
    cacheReadTokens: 0,
    outputTokens: 0,
    reasoningTokens: 0,
    costUsd: 0,
  };

  const accounts = state.accounts.map((account) => {
    totals.requests += account.usage.requests;
    totals.successes += account.usage.successes;
    totals.errors += account.usage.errors;
    totals.inputTokens += account.usage.inputTokens;
    totals.cacheReadTokens += account.usage.cacheReadTokens;
    totals.outputTokens += account.usage.outputTokens;
    totals.reasoningTokens += account.usage.reasoningTokens;
    totals.costUsd = roundCost(totals.costUsd + account.usage.costUsd);
    return {
      ...account,
      keyMasked: maskApiKey(account.key),
    };
  });

  return {
    enabled: state.enabled,
    basePath: "/antigravity/v1",
    pricing,
    totals,
    accounts,
    enabledModelIds: enabledModels.map((m) => m.id),
    updatedAt: state.updatedAt,
  };
}

function sendJson(response, status, body, extraHeaders = {}) {
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
    "x-content-type-options": "nosniff",
    ...extraHeaders,
  });
  response.end(JSON.stringify(body));
}

function sendOpenAiError(response, status, message, type = "invalid_request_error", code = null) {
  sendJson(
    response,
    status,
    {
      error: {
        message: String(message || "Unknown error"),
        type,
        param: null,
        code,
      },
    },
    corsHeaders(),
  );
}

function corsHeaders() {
  return {
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET, POST, OPTIONS",
    "access-control-allow-headers": "authorization, content-type, x-api-key",
  };
}

async function readJsonBody(request, maxBytes = DEFAULT_MAX_BODY_BYTES) {
  const chunks = [];
  let total = 0;
  for await (const chunk of request) {
    const buf = Buffer.from(chunk);
    total += buf.length;
    if (total > maxBytes) {
      throw new Error(`Request body exceeds ${maxBytes} bytes`);
    }
    chunks.push(buf);
  }
  if (!chunks.length) return {};
  const text = Buffer.concat(chunks).toString("utf8");
  const parsed = JSON.parse(text);
  if (!isRecord(parsed)) throw new Error("Request body must be a JSON object");
  return parsed;
}

function extractBearerToken(request) {
  const auth = request.headers?.authorization;
  if (typeof auth === "string") {
    const match = auth.match(/^\s*Bearer\s+(.+?)\s*$/i);
    if (match && match[1]) return match[1].trim();
  }
  const apiKey = request.headers?.["x-api-key"];
  if (typeof apiKey === "string" && apiKey.trim()) return apiKey.trim();
  return undefined;
}

function resolveEnabledModelAndEffort(configuredModels, requestedModel, requestedEffort) {
  const raw = asNonEmptyString(requestedModel);
  if (!raw) return undefined;

  const normalizeEffort = (effort) => {
    const e = asNonEmptyString(effort)?.toLowerCase();
    if (!e) return undefined;
    if (e === "none") return "off";
    return e;
  };

  const exact = configuredModels.find((m) => m.id === raw);
  if (exact) {
    return { model: exact, effort: normalizeEffort(requestedEffort) };
  }

  // Also allow <enabled-model-id>-(low|medium|high|xhigh) when the base model is checked.
  const suffixMatch = raw.match(/^(.*)-(minimal|low|medium|high|xhigh)$/i);
  if (suffixMatch) {
    const base = configuredModels.find((m) => m.id === suffixMatch[1]);
    if (base) {
      return {
        model: base,
        effort: normalizeEffort(requestedEffort) || suffixMatch[2].toLowerCase(),
      };
    }
  }

  return undefined;
}

function extractTextContent(content) {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return "";
  return content
    .map((part) => {
      if (typeof part === "string") return part;
      if (isRecord(part) && part.type === "text" && typeof part.text === "string") return part.text;
      return "";
    })
    .filter(Boolean)
    .join("\n");
}

function convertOpenAiMessages(rawMessages, signatureCache) {
  if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
    throw new Error("messages must be a non-empty array");
  }

  const systemParts = [];
  const messages = [];

  for (const msg of rawMessages) {
    if (!isRecord(msg) || typeof msg.role !== "string") {
      throw new Error("Each message must be an object with a string role");
    }
    const role = msg.role.toLowerCase();

    if (role === "system" || role === "developer") {
      const text = extractTextContent(msg.content);
      if (text.trim()) systemParts.push(text);
      continue;
    }

    if (role === "user") {
      const blocks = [];
      if (typeof msg.content === "string") {
        blocks.push({ type: "text", text: msg.content });
      } else if (Array.isArray(msg.content)) {
        for (const part of msg.content) {
          if (typeof part === "string") {
            blocks.push({ type: "text", text: part });
          } else if (isRecord(part) && part.type === "text") {
            blocks.push({ type: "text", text: String(part.text ?? "") });
          } else if (isRecord(part) && part.type === "image_url") {
            const url = isRecord(part.image_url) ? part.image_url.url : part.image_url;
            if (typeof url !== "string" || !url.startsWith("data:")) {
              throw new Error("Only base64 data: image_url values are supported");
            }
            blocks.push({ type: "image", data: url });
          }
        }
      }
      if (blocks.length === 0) blocks.push({ type: "text", text: "" });
      messages.push({ role: "user", content: blocks });
      continue;
    }

    if (role === "assistant") {
      const blocks = [];
      const replayBlocks = [];
      let cachedReplayModel;

      const text = extractTextContent(msg.content);
      if (text) {
        blocks.push({ type: "text", text });
        replayBlocks.push({ type: "text" });
      }

      if (Array.isArray(msg.tool_calls)) {
        for (const tc of msg.tool_calls) {
          if (!isRecord(tc) || !isRecord(tc.function)) continue;
          const id = asNonEmptyString(tc.id) || `call_${randomBytes(6).toString("hex")}`;
          const name = asNonEmptyString(tc.function.name) || "unknown";
          const rawArgs = tc.function.arguments;
          const argsText =
            typeof rawArgs === "string"
              ? rawArgs
              : isRecord(rawArgs)
                ? JSON.stringify(rawArgs)
                : "{}";
          blocks.push({
            type: "tool-call",
            id,
            name,
            arguments: argsText,
          });
          const cached = signatureCache.get(id);
          if (cached) {
            cachedReplayModel = cached.model;
            replayBlocks.push({
              type: "tool-call",
              ...(cached.thoughtSignature ? { thoughtSignature: cached.thoughtSignature } : {}),
            });
          } else {
            replayBlocks.push({ type: "tool-call" });
          }
        }
      }

      if (blocks.length > 0) {
        const assistantMsg = { role: "assistant", content: blocks };
        if (cachedReplayModel) {
          assistantMsg.source = {
            kind: "model",
            model: cachedReplayModel,
            replayState: {
              kind: "antigravity",
              version: 1,
              provider: "agy",
              model: cachedReplayModel,
              blocks: replayBlocks,
            },
          };
        }
        messages.push(assistantMsg);
      }
      continue;
    }

    if (role === "tool") {
      const toolCallId = asNonEmptyString(msg.tool_call_id) || "";
      const text = extractTextContent(msg.content);
      messages.push({
        role: "tool",
        toolCallId,
        content: [{ type: "text", text }],
      });
      continue;
    }

    throw new Error(`Unsupported message role: ${msg.role}`);
  }

  return {
    system: systemParts.length ? systemParts.join("\n\n") : undefined,
    messages,
  };
}

function convertOpenAiTools(rawTools) {
  if (!Array.isArray(rawTools) || rawTools.length === 0) return undefined;
  const out = [];
  for (const tool of rawTools) {
    if (!isRecord(tool)) continue;
    const fn = tool.type === "function" && isRecord(tool.function) ? tool.function : tool;
    const name = asNonEmptyString(fn.name);
    if (!name) continue;
    out.push({
      name,
      description: typeof fn.description === "string" ? fn.description : "",
      parameters: isRecord(fn.parameters) ? fn.parameters : { type: "object", properties: {} },
    });
  }
  return out.length ? out : undefined;
}

function convertOpenAiToolChoice(rawChoice) {
  if (rawChoice === undefined || rawChoice === null) return undefined;
  if (typeof rawChoice === "string") {
    if (rawChoice === "none") return "none";
    if (rawChoice === "required") return "required";
    return "auto";
  }
  if (isRecord(rawChoice) && rawChoice.type === "function") {
    return "required";
  }
  return undefined;
}

function mapFinishReason(finish) {
  if (!finish) return "stop";
  if (finish.kind === "tool-calls") return "tool_calls";
  if (finish.kind === "max-tokens") return "length";
  return "stop";
}

function toOpenAiUsage(usage) {
  const promptUncached = nonNegativeNumber(usage?.inputTokens, 0);
  const cachedTokens = nonNegativeNumber(usage?.cacheReadTokens, 0);
  const promptTokens = promptUncached + cachedTokens;
  const outputTokens = nonNegativeNumber(usage?.outputTokens, 0);
  const reasoningTokens = nonNegativeNumber(usage?.reasoningTokens, 0);
  const completionTokens = outputTokens + reasoningTokens;
  return {
    prompt_tokens: promptTokens,
    completion_tokens: completionTokens,
    total_tokens: promptTokens + completionTokens,
    ...(cachedTokens > 0 ? { prompt_tokens_details: { cached_tokens: cachedTokens } } : {}),
    ...(reasoningTokens > 0 ? { completion_tokens_details: { reasoning_tokens: reasoningTokens } } : {}),
  };
}

function cacheSignaturesFromReplay(signatureCache, blocks, replayState) {
  if (!Array.isArray(blocks) || !Array.isArray(replayState?.blocks)) return;
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    const replay = replayState.blocks[i];
    if (block?.type === "tool-call" && block.id && replay?.type === "tool-call" && replay.thoughtSignature) {
      signatureCache.set(block.id, {
        model: replayState.model,
        thoughtSignature: replay.thoughtSignature,
      });
      if (signatureCache.size > SIGNATURE_CACHE_LIMIT) {
        const oldest = signatureCache.keys().next().value;
        if (oldest !== undefined) signatureCache.delete(oldest);
      }
    }
  }
}

export function registerOpenAiApi(ctx, { adapter, modelSettings, getConfiguredModels, openAiStore }) {
  const signatureCache = new Map();

  ctx.inject(["webServer"], (webCtx) => {
    webCtx.effect(
      () =>
        webCtx.webServer.register({
          kind: "prefix",
          path: "/antigravity/api/openai",
          handler: async (request, response) => {
            const url = new URL(request.url || "/", "http://dsh.local");
            const subPath = url.pathname.replace(/^\/antigravity\/api\/openai\/?/, "");
            try {
              const settings = await modelSettings.read();
              const enabledModels = getConfiguredModels(settings);

              if (subPath === "" && request.method === "GET") {
                const state = await openAiStore.read();
                return sendJson(response, 200, { ok: true, value: openAiStatePayload(state, enabledModels) });
              }

              if (subPath === "settings" && request.method === "POST") {
                const body = await readJsonBody(request);
                const updated = await openAiStore.modify((current) => {
                  const next = { ...current };
                  if (typeof body.enabled === "boolean") next.enabled = body.enabled;
                  if (isRecord(body.pricing)) {
                    next.pricing = normalizePricingTable({ ...current.pricing, ...body.pricing });
                  }
                  return next;
                });
                return sendJson(response, 200, { ok: true, value: openAiStatePayload(updated, enabledModels) });
              }

              if (subPath === "pricing/reset" && request.method === "POST") {
                const updated = await openAiStore.modify((current) => ({
                  ...current,
                  pricing: normalizePricingTable(undefined),
                }));
                return sendJson(response, 200, { ok: true, value: openAiStatePayload(updated, enabledModels) });
              }

              if (subPath === "accounts" && request.method === "POST") {
                const body = await readJsonBody(request);
                const name = asNonEmptyString(body.name) || `Account ${Date.now() % 10000}`;
                const budgetRaw = body.budgetUsd;
                const budgetUsd =
                  budgetRaw === null || budgetRaw === "" || budgetRaw === undefined
                    ? null
                    : Number(budgetRaw);
                if (budgetUsd !== null && (!Number.isFinite(budgetUsd) || budgetUsd < 0)) {
                  return sendJson(response, 400, { ok: false, error: "budgetUsd must be >= 0 or null" });
                }
                const account = {
                  id: randomBytes(8).toString("hex"),
                  name: name.slice(0, 80),
                  key: generateApiKey(),
                  enabled: body.enabled !== false,
                  budgetUsd: budgetUsd === null ? null : roundCost(budgetUsd),
                  note: typeof body.note === "string" ? body.note.trim().slice(0, 200) : "",
                  createdAt: Date.now(),
                  lastUsedAt: null,
                  usage: normalizeUsage(undefined),
                };
                const updated = await openAiStore.modify((current) => ({
                  ...current,
                  accounts: [account, ...current.accounts],
                }));
                return sendJson(response, 200, { ok: true, value: openAiStatePayload(updated, enabledModels) });
              }

              if (subPath === "accounts/update" && request.method === "POST") {
                const body = await readJsonBody(request);
                const id = asNonEmptyString(body.id);
                if (!id) return sendJson(response, 400, { ok: false, error: "id is required" });
                let found = false;
                const updated = await openAiStore.modify((current) => {
                  const account = current.accounts.find((a) => a.id === id);
                  if (!account) return current;
                  found = true;
                  if (typeof body.name === "string" && body.name.trim()) {
                    account.name = body.name.trim().slice(0, 80);
                  }
                  if (typeof body.note === "string") {
                    account.note = body.note.trim().slice(0, 200);
                  }
                  if (typeof body.enabled === "boolean") {
                    account.enabled = body.enabled;
                  }
                  if (body.budgetUsd !== undefined) {
                    if (body.budgetUsd === null || body.budgetUsd === "") {
                      account.budgetUsd = null;
                    } else {
                      const val = Number(body.budgetUsd);
                      if (!Number.isFinite(val) || val < 0) {
                        throw new Error("budgetUsd must be >= 0 or null");
                      }
                      account.budgetUsd = roundCost(val);
                    }
                  }
                  if (body.rotateKey === true) {
                    account.key = generateApiKey();
                  }
                  return current;
                });
                if (!found) return sendJson(response, 404, { ok: false, error: "account not found" });
                return sendJson(response, 200, { ok: true, value: openAiStatePayload(updated, enabledModels) });
              }

              if (subPath === "accounts/reset-usage" && request.method === "POST") {
                const body = await readJsonBody(request);
                const id = asNonEmptyString(body.id);
                const updated = await openAiStore.modify((current) => {
                  for (const account of current.accounts) {
                    if (!id || account.id === id) {
                      account.usage = normalizeUsage(undefined);
                      account.lastUsedAt = null;
                    }
                  }
                  return current;
                });
                return sendJson(response, 200, { ok: true, value: openAiStatePayload(updated, enabledModels) });
              }

              if (subPath === "accounts/delete" && request.method === "POST") {
                const body = await readJsonBody(request);
                const id = asNonEmptyString(body.id);
                if (!id) return sendJson(response, 400, { ok: false, error: "id is required" });
                const updated = await openAiStore.modify((current) => ({
                  ...current,
                  accounts: current.accounts.filter((a) => a.id !== id),
                }));
                return sendJson(response, 200, { ok: true, value: openAiStatePayload(updated, enabledModels) });
              }

              return sendJson(response, 404, { ok: false, error: "not-found" });
            } catch (error) {
              return sendJson(response, 500, {
                ok: false,
                error: error instanceof Error ? error.message : String(error),
              });
            }
          },
        }),
      "dsh-antigravity: openai admin api",
    );

    webCtx.effect(
      () =>
        webCtx.webServer.register({
          kind: "prefix",
          path: "/antigravity/v1",
          handler: async (request, response) => {
            if (request.method === "OPTIONS") {
              response.writeHead(204, corsHeaders());
              response.end();
              return;
            }

            const url = new URL(request.url || "/", "http://dsh.local");
            const subPath = url.pathname.replace(/^\/antigravity\/v1\/?/, "");

            const token = extractBearerToken(request);
            const { state, account } = await openAiStore.authenticateKey(token);
            if (!state.enabled) {
              return sendOpenAiError(
                response,
                503,
                "Antigravity OpenAI API gateway is disabled. Enable it in DSH Settings > Antigravity.",
                "service_unavailable",
                "gateway_disabled",
              );
            }
            if (!token || !account) {
              return sendOpenAiError(
                response,
                401,
                "Invalid API key.",
                "authentication_error",
                "invalid_api_key",
              );
            }
            if (!account.enabled) {
              return sendOpenAiError(
                response,
                403,
                `API key account "${account.name}" is disabled.`,
                "permission_error",
                "account_disabled",
              );
            }

            if (subPath === "models" && request.method === "GET") {
              const settings = await modelSettings.read();
              const models = getConfiguredModels(settings);
              return sendJson(
                response,
                200,
                {
                  object: "list",
                  data: models.map((m) => ({
                    id: m.id,
                    object: "model",
                    created: Math.floor((state.updatedAt || Date.now()) / 1000),
                    owned_by: "antigravity",
                    name: m.name,
                    context_window: m.contextWindow,
                    max_output_tokens: m.maxTokens,
                  })),
                },
                corsHeaders(),
              );
            }

            if (subPath === "chat/completions" && request.method === "POST") {
              if (account.budgetUsd !== null && account.usage.costUsd >= account.budgetUsd) {
                return sendOpenAiError(
                  response,
                  429,
                  `Account "${account.name}" reached its budget limit ($${account.budgetUsd.toFixed(4)}).`,
                  "insufficient_quota",
                  "budget_exceeded",
                );
              }

              let body;
              try {
                body = await readJsonBody(request);
              } catch (error) {
                return sendOpenAiError(
                  response,
                  400,
                  error instanceof Error ? error.message : "Invalid JSON request body",
                );
              }

              const settings = await modelSettings.read();
              const enabledModels = getConfiguredModels(settings);
              const resolved = resolveEnabledModelAndEffort(
                enabledModels,
                body.model,
                body.reasoning_effort ?? body.reasoningEffort,
              );
              if (!resolved) {
                return sendOpenAiError(
                  response,
                  404,
                  `Model "${String(body.model || "")}" is not enabled in DSH Antigravity settings.`,
                  "invalid_request_error",
                  "model_not_found",
                );
              }

              let convertedMessages;
              try {
                convertedMessages = convertOpenAiMessages(body.messages, signatureCache);
              } catch (error) {
                return sendOpenAiError(
                  response,
                  400,
                  error instanceof Error ? error.message : "Invalid messages payload",
                );
              }

              const tools = convertOpenAiTools(body.tools);
              const toolChoice = convertOpenAiToolChoice(body.tool_choice);
              const maxTokensRaw = body.max_completion_tokens ?? body.max_tokens;
              const maxTokens =
                typeof maxTokensRaw === "number" && Number.isFinite(maxTokensRaw) && maxTokensRaw > 0
                  ? Math.trunc(maxTokensRaw)
                  : undefined;
              const temperature =
                typeof body.temperature === "number" && Number.isFinite(body.temperature)
                  ? body.temperature
                  : undefined;
              const stream = body.stream === true;
              const includeUsage = isRecord(body.stream_options) && body.stream_options.include_usage === true;

              const abortController = new AbortController();
              request.on("close", () => {
                if (!response.writableEnded) abortController.abort("client disconnected");
              });

              const chatId = `chatcmpl-${randomBytes(12).toString("hex")}`;
              const created = Math.floor(Date.now() / 1000);
              const modelId = resolved.model.id;

              let ok = false;
              let recordedUsage;
              let headersSent = false;
              let usageCommitted = false;
              const commitUsage = async () => {
                if (usageCommitted) return;
                usageCommitted = true;
                await openAiStore
                  .recordUsage(account.id, modelId, {
                    ok,
                    usage: recordedUsage,
                  })
                  .catch(() => {});
              };

              try {
                const chunks = adapter.stream({
                  model: modelId,
                  messages: convertedMessages.messages,
                  system: convertedMessages.system,
                  tools,
                  toolChoice,
                  maxTokens,
                  temperature,
                  reasoningEffort: resolved.effort,
                  signal: abortController.signal,
                });

                if (stream) {
                  let text = "";
                  let reasoningText = "";
                  let toolIndex = 0;
                  let finishReason = "stop";
                  const emittedBlocks = [];

                  const writeSse = (payload) => {
                    if (!headersSent) {
                      response.writeHead(200, {
                        "content-type": "text/event-stream; charset=utf-8",
                        "cache-control": "no-cache, no-transform",
                        connection: "keep-alive",
                        "x-accel-buffering": "no",
                        ...corsHeaders(),
                      });
                      headersSent = true;
                      response.write(
                        `data: ${JSON.stringify({
                          id: chatId,
                          object: "chat.completion.chunk",
                          created,
                          model: modelId,
                          choices: [{ index: 0, delta: { role: "assistant", content: "" }, finish_reason: null }],
                        })}\n\n`,
                      );
                    }
                    response.write(`data: ${JSON.stringify(payload)}\n\n`);
                  };

                  for await (const chunk of chunks) {
                    if (chunk.type === "text-delta") {
                      text += chunk.text;
                      writeSse({
                        id: chatId,
                        object: "chat.completion.chunk",
                        created,
                        model: modelId,
                        choices: [{ index: 0, delta: { content: chunk.text }, finish_reason: null }],
                      });
                    } else if (chunk.type === "reasoning-delta") {
                      reasoningText += chunk.text;
                      writeSse({
                        id: chatId,
                        object: "chat.completion.chunk",
                        created,
                        model: modelId,
                        choices: [{ index: 0, delta: { reasoning_content: chunk.text }, finish_reason: null }],
                      });
                    } else if (chunk.type === "block-end") {
                      emittedBlocks.push(chunk.block);
                      if (chunk.block?.type === "tool-call") {
                        const idx = toolIndex++;
                        writeSse({
                          id: chatId,
                          object: "chat.completion.chunk",
                          created,
                          model: modelId,
                          choices: [
                            {
                              index: 0,
                              delta: {
                                tool_calls: [
                                  {
                                    index: idx,
                                    id: chunk.block.id,
                                    type: "function",
                                    function: {
                                      name: chunk.block.name,
                                      arguments: chunk.block.arguments || "{}",
                                    },
                                  },
                                ],
                              },
                              finish_reason: null,
                            },
                          ],
                        });
                      }
                    } else if (chunk.type === "usage") {
                      recordedUsage = chunk.usage;
                    } else if (chunk.type === "finish") {
                      finishReason = mapFinishReason(chunk.reason);
                      cacheSignaturesFromReplay(signatureCache, emittedBlocks, chunk.replayState);
                    }
                  }

                  writeSse({
                    id: chatId,
                    object: "chat.completion.chunk",
                    created,
                    model: modelId,
                    choices: [{ index: 0, delta: {}, finish_reason: finishReason }],
                  });

                  if (includeUsage) {
                    writeSse({
                      id: chatId,
                      object: "chat.completion.chunk",
                      created,
                      model: modelId,
                      choices: [],
                      usage: toOpenAiUsage(recordedUsage),
                    });
                  }

                  ok = true;
                  await commitUsage();
                  response.write("data: [DONE]\n\n");
                  response.end();
                  return;
                }

                // Non-streaming aggregation
                let text = "";
                let reasoningText = "";
                const toolCalls = [];
                const emittedBlocks = [];
                let finishReason = "stop";

                for await (const chunk of chunks) {
                  if (chunk.type === "text-delta") {
                    text += chunk.text;
                  } else if (chunk.type === "reasoning-delta") {
                    reasoningText += chunk.text;
                  } else if (chunk.type === "block-end") {
                    emittedBlocks.push(chunk.block);
                    if (chunk.block?.type === "tool-call") {
                      toolCalls.push({
                        id: chunk.block.id,
                        type: "function",
                        function: {
                          name: chunk.block.name,
                          arguments: chunk.block.arguments || "{}",
                        },
                      });
                    }
                  } else if (chunk.type === "usage") {
                    recordedUsage = chunk.usage;
                  } else if (chunk.type === "finish") {
                    finishReason = mapFinishReason(chunk.reason);
                    cacheSignaturesFromReplay(signatureCache, emittedBlocks, chunk.replayState);
                  }
                }

                ok = true;
                await commitUsage();
                return sendJson(
                  response,
                  200,
                  {
                    id: chatId,
                    object: "chat.completion",
                    created,
                    model: modelId,
                    choices: [
                      {
                        index: 0,
                        message: {
                          role: "assistant",
                          content: text || (toolCalls.length ? null : ""),
                          ...(reasoningText ? { reasoning_content: reasoningText } : {}),
                          ...(toolCalls.length ? { tool_calls: toolCalls } : {}),
                        },
                        finish_reason: finishReason,
                      },
                    ],
                    usage: toOpenAiUsage(recordedUsage),
                  },
                  corsHeaders(),
                );
              } catch (error) {
                const message = error instanceof Error ? error.message : String(error);
                const code = isRecord(error) && typeof error.code === "string" ? error.code : undefined;
                const status =
                  code === "AUTH"
                    ? 401
                    : code === "QUOTA" || code === "RATE_LIMIT"
                      ? 429
                      : code === "INVALID_REQUEST" || code === "UNSUPPORTED_CONTENT"
                        ? 400
                        : 500;
                if (!headersSent) {
                  return sendOpenAiError(response, status, message, "api_error", code || null);
                }
                try {
                  response.write(
                    `data: ${JSON.stringify({ error: { message, type: "api_error", code: code || null } })}\n\n`,
                  );
                  response.end("data: [DONE]\n\n");
                } catch {
                  // Ignore socket errors after headers sent.
                }
              } finally {
                await commitUsage();
              }
              return;
            }

            return sendOpenAiError(
              response,
              404,
              `Unsupported OpenAI endpoint: ${request.method} /antigravity/v1/${subPath}`,
              "invalid_request_error",
              "not_found",
            );
          },
        }),
      "dsh-antigravity: openai v1 api",
    );
  });
}
