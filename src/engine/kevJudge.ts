import {
  getTopCandidates,
  matchAnswer,
  matchExactOnly,
  normalizeAnswer,
  stripArticle,
} from './matcher';
import type { AnswerEntry, MatchOutcome, PromptItem, TierId } from './types';

export const DEFAULT_OPENROUTER_MODEL = 'openai/gpt-4o-mini';

export interface KevConfig {
  enabled: boolean;
  endpoint?: string;
  apiKey?: string;
  model?: string;
  timeoutMs?: number;
  signal?: AbortSignal;
}

export interface KevProviderResolution {
  kind: 'chat' | 'systemone';
  providerLabel: string;
  url: string;
  testUrl: string;
  model?: string;
  headers: Record<string, string>;
}

interface KevChoiceAnswer {
  type: 'choice';
  choice?: string;
  confidence?: number;
  probabilities?: Record<string, number>;
}

interface KevNoulAnswer {
  type: 'noul';
  noul?: number;
  yes?: number;
}

interface KevScoreAnswer {
  type: 'score';
  score?: number;
  confidence?: number;
}

interface KevSystemOneResponse {
  model?: string;
  answers?: {
    match_bank?: KevChoiceAnswer;
    is_valid?: KevNoulAnswer;
    rarity_tier?: KevScoreAnswer;
  };
}

interface ChatCompletionResp {
  choices?: Array<{
    message?: {
      content?: string;
    };
  }>;
}

function cleanBaseUrl(endpoint: string): string {
  return endpoint.trim().replace(/\/+$/, '');
}

/**
 * Resolves either a custom Kev `/v1/systemone` endpoint, a custom Chat Completions endpoint,
 * or an automatic zero-endpoint provider directly from an API key (OpenRouter / OpenAI / Gemini).
 */
export function resolveKevProvider(
  config: Pick<KevConfig, 'endpoint' | 'apiKey' | 'model'>,
): KevProviderResolution | null {
  const key = config.apiKey?.trim() ?? '';
  const rawEp = cleanBaseUrl(config.endpoint ?? '');
  const customModel = config.model?.trim() ?? '';

  if (rawEp) {
    if (!/^https?:\/\//i.test(rawEp)) return null;

    const isChatEndpoint =
      /\/chat\/completions$/i.test(rawEp) ||
      /openrouter\.ai|api\.openai\.com|generativelanguage\.googleapis\.com/i.test(rawEp);

    const headers: Record<string, string> = {};
    if (key) headers.Authorization = `Bearer ${key}`;

    if (isChatEndpoint) {
      const url = /\/chat\/completions$/i.test(rawEp)
        ? rawEp
        : /\/v1(?:beta\/openai)?$/i.test(rawEp)
          ? `${rawEp}/chat/completions`
          : `${rawEp}/v1/chat/completions`;
      const isOpenRouter = /openrouter\.ai/i.test(url);
      const isGemini = /generativelanguage\.googleapis\.com/i.test(url);
      if (isOpenRouter) {
        headers['HTTP-Referer'] =
          typeof window !== 'undefined' && window.location?.origin
            ? window.location.origin
            : 'https://goodakag.github.io/krilliad/';
        headers['X-Title'] = 'KRILLIAD';
      }
      const baseRoot = url.replace(/\/chat\/completions$/i, '');
      const testUrl = isOpenRouter
        ? 'https://openrouter.ai/api/v1/auth/key'
        : `${baseRoot}/models`;
      const model =
        customModel ||
        (isGemini
          ? 'gemini-2.0-flash'
          : isOpenRouter
            ? DEFAULT_OPENROUTER_MODEL
            : 'gpt-4o-mini');
      return {
        kind: 'chat',
        providerLabel: isOpenRouter ? 'OpenRouter' : isGemini ? 'Gemini' : 'Custom AI',
        url,
        testUrl,
        model,
        headers,
      };
    }

    return {
      kind: 'systemone',
      providerLabel: 'Kev Server',
      url: `${rawEp}/v1/systemone`,
      testUrl: `${rawEp}/v1/models`,
      headers,
    };
  }

  if (!key) return null;

  const referer =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://goodakag.github.io/krilliad/';

  if (key.startsWith('AIza')) {
    return {
      kind: 'chat',
      providerLabel: 'Gemini',
      url: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
      testUrl: 'https://generativelanguage.googleapis.com/v1beta/openai/models',
      model: customModel || 'gemini-2.0-flash',
      headers: {
        Authorization: `Bearer ${key}`,
      },
    };
  }

  if (key.startsWith('sk-') && !key.startsWith('sk-or-')) {
    return {
      kind: 'chat',
      providerLabel: 'OpenAI',
      url: 'https://api.openai.com/v1/chat/completions',
      testUrl: 'https://api.openai.com/v1/models',
      model: customModel || 'gpt-4o-mini',
      headers: {
        Authorization: `Bearer ${key}`,
      },
    };
  }

  // Default for `sk-or-v1-...` and general keys: OpenRouter (no endpoint URL needed!)
  return {
    kind: 'chat',
    providerLabel: 'OpenRouter',
    url: 'https://openrouter.ai/api/v1/chat/completions',
    testUrl: 'https://openrouter.ai/api/v1/auth/key',
    model: customModel || DEFAULT_OPENROUTER_MODEL,
    headers: {
      Authorization: `Bearer ${key}`,
      'HTTP-Referer': referer,
      'X-Title': 'KRILLIAD',
    },
  };
}

/** AI-judged answers top out at Deep Cut: One in a Krilliad is reserved for 1-3 hand-picked answers per prompt. */
function scoreToTier(score: number): TierId {
  if (score >= 3.5) return 'deepcut';
  if (score >= 2.5) return 'rare';
  if (score >= 1.6) return 'schooler';
  return 'plankton';
}

function titleCaseClean(raw: string): string {
  const t = raw.trim().replace(/\s+/g, ' ');
  if (!t) return t;
  if (/[A-Z]/.test(t)) return t;
  return t.replace(/\b[a-z]/g, (c) => c.toUpperCase());
}

/**
 * Verifies connectivity using JUST an API key (OpenRouter/OpenAI/Gemini) or custom Kev server URL.
 */
export async function testKevConnection(
  config: Pick<KevConfig, 'endpoint' | 'apiKey' | 'model'>,
): Promise<{ ok: boolean; model?: string; error?: string }> {
  const provider = resolveKevProvider(config);
  if (!provider) {
    return {
      ok: false,
      error: 'Paste an OpenRouter / OpenAI / Gemini API key, or enter a server URL.',
    };
  }

  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), 5000);

  try {
    const resp = await fetch(provider.testUrl, {
      method: 'GET',
      headers: provider.headers,
      signal: controller.signal,
    });
    if (!resp.ok) {
      return { ok: false, error: `HTTP ${resp.status} from ${provider.providerLabel}` };
    }
    const data = (await resp.json()) as {
      data?: Array<{ id?: string }> | { label?: string };
    };
    const listedModel = Array.isArray(data.data) ? data.data[0]?.id : undefined;
    return {
      ok: true,
      model:
        provider.kind === 'chat'
          ? `${provider.providerLabel} · ${provider.model}`
          : listedModel ?? 'kev',
    };
  } catch (err) {
    const msg =
      err instanceof Error
        ? err.name === 'AbortError'
          ? 'Timed out after 5s — check key/network'
          : err.message
        : 'Connection failed';
    return { ok: false, error: msg };
  } finally {
    globalThis.clearTimeout(timer);
  }
}

const MAX_KEV_CACHE = 500;
const kevCache = new Map<string, MatchOutcome | null>();

function kevCacheSet(key: string, value: MatchOutcome | null): void {
  if (kevCache.size >= MAX_KEV_CACHE && !kevCache.has(key)) {
    const oldest = kevCache.keys().next().value;
    if (oldest !== undefined) kevCache.delete(oldest);
  }
  kevCache.set(key, value);
}

function parseChatJson(rawContent: string): {
  matchedBank?: string | null;
  valid?: boolean;
  canonical?: string;
  rarity?: number;
  quip?: string;
} | null {
  const stripped = rawContent
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const firstBrace = stripped.indexOf('{');
  const lastBrace = stripped.lastIndexOf('}');
  const jsonSlice =
    firstBrace >= 0 && lastBrace > firstBrace
      ? stripped.slice(firstBrace, lastBrace + 1)
      : stripped;
  try {
    return JSON.parse(jsonSlice) as {
      matchedBank?: string | null;
      valid?: boolean;
      canonical?: string;
      rarity?: number;
      quip?: string;
    };
  } catch {
    return null;
  }
}

/**
 * Queries ONLY the configured AI / Kev adjudicator (skipping redundant local matcher checks).
 * Returns `{ outcome, answered }`:
 * - `answered: true, outcome: { kind: 'match' | 'correction' }` -> accepted!
 * - `answered: true, outcome: null` -> definitive AI rejection (don't waste a wiki round-trip).
 * - `answered: false, outcome: null` -> not configured / network error / aborted (caller may fall back to Wikipedia).
 */
export async function adjudicateWithKevOnly(
  prompt: PromptItem,
  rawInput: string,
  confirmEveryCorrection: boolean,
  pendingConfirmTo: string | null = null,
  kev?: KevConfig | null,
): Promise<{ outcome: MatchOutcome | null; answered: boolean }> {
  const trimmed = rawInput.trim();
  if (!trimmed || !kev?.enabled) {
    return { outcome: null, answered: false };
  }

  const provider = resolveKevProvider(kev);
  if (!provider) {
    return { outcome: null, answered: false };
  }

  const norm = stripArticle(normalizeAnswer(trimmed));
  if (!norm) return { outcome: null, answered: false };

  const cacheKey = `${provider.kind}:${provider.model ?? 'srv'}::${prompt.id}::${norm}`;
  if (kevCache.has(cacheKey)) {
    const cached = kevCache.get(cacheKey) ?? null;
    if (!cached) return { outcome: null, answered: true };
    if (
      cached.kind === 'match' &&
      cached.correctedFrom &&
      confirmEveryCorrection &&
      pendingConfirmTo !== cached.entry.display
    ) {
      return {
        outcome: {
          kind: 'correction',
          from: trimmed,
          to: cached.entry.display,
          entry: cached.entry,
        },
        answered: true,
      };
    }
    return { outcome: cached, answered: true };
  }

  if (typeof fetch === 'undefined' || kev.signal?.aborted) {
    return { outcome: null, answered: false };
  }

  const topCandidates = getTopCandidates(prompt, trimmed, 10);
  const candidateLabels = topCandidates.map((c) => c.display);

  const controller = new AbortController();
  const onExternalAbort = () => controller.abort();
  kev.signal?.addEventListener('abort', onExternalAbort, { once: true });
  const timeoutMs = kev.timeoutMs ?? (provider.kind === 'chat' ? 4500 : 3500);
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);

  try {
    if (provider.kind === 'chat') {
      const resp = await fetch(provider.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...provider.headers,
        },
        body: JSON.stringify({
          model: provider.model ?? DEFAULT_OPENROUTER_MODEL,
          temperature: 0,
          max_tokens: 160,
          response_format: { type: 'json_object' },
          messages: [
            {
              role: 'system',
              content:
                'You are a fast, strict trivia judge for KRILLIAD/DAILLIRK. Follow ALL prompt rules & parenthetical exclusions strictly (e.g. letter constraints, era limits, species/category exclusions). Respond ONLY with valid JSON: {"matchedBank":string|null,"valid":boolean,"canonical":string,"rarity":1|2|3|4|5,"quip":string}. rarity: 1=obvious household answer, 2=common schooler, 3=uncommon rare, 4=specialist deep cut, 5=ultra-obscure real gem. quip <= 56 chars.',
            },
            {
              role: 'user',
              content: [
                `Prompt: "${prompt.text}" (Category: ${prompt.category})`,
                `Player answer: "${trimmed}"`,
                `Closest chart entries: ${candidateLabels.join(' | ') || 'none'}`,
                'If the answer is a typo/alias/alternate name for a Closest chart entry above, set matchedBank to that EXACT entry string and valid=true. Else if it is a genuinely real factual answer not on the chart (e.g. a real regional supermarket, lesser-known animal, etc.), set matchedBank=null, valid=true, canonical=clean proper name. Otherwise valid=false.',
              ].join('\n'),
            },
          ],
        }),
        signal: controller.signal,
      });

      if (!resp.ok) return { outcome: null, answered: false };
      const data = (await resp.json()) as ChatCompletionResp;
      const content = data.choices?.[0]?.message?.content;
      if (!content) return { outcome: null, answered: false };

      const parsed = parseChatJson(content);
      if (!parsed) return { outcome: null, answered: false };

      if (parsed.matchedBank) {
        const bankNorm = parsed.matchedBank.trim().toLowerCase();
        const matchedEntry = topCandidates.find(
          (c) => c.display.toLowerCase() === bankNorm,
        );
        if (matchedEntry) {
          const outcome: MatchOutcome =
            normalizeAnswer(trimmed) === normalizeAnswer(matchedEntry.display)
              ? { kind: 'match', entry: matchedEntry }
              : { kind: 'match', entry: matchedEntry, correctedFrom: trimmed };
          kevCacheSet(cacheKey, outcome);
          if (
            outcome.kind === 'match' &&
            outcome.correctedFrom &&
            confirmEveryCorrection &&
            pendingConfirmTo !== matchedEntry.display
          ) {
            return {
              outcome: {
                kind: 'correction',
                from: trimmed,
                to: matchedEntry.display,
                entry: matchedEntry,
              },
              answered: true,
            };
          }
          return { outcome, answered: true };
        }
      }

      if (parsed.valid === true) {
        const rarityVal = typeof parsed.rarity === 'number' ? parsed.rarity : 3.2;
        const tier = scoreToTier(rarityVal);
        const synthetic: AnswerEntry = {
          display: titleCaseClean(parsed.canonical?.trim() || trimmed),
          tier,
          quip:
            parsed.quip?.trim().slice(0, 72) ||
            `${provider.providerLabel} verified · off-chart gem!`,
        };
        const outcome: MatchOutcome = { kind: 'match', entry: synthetic };
        kevCacheSet(cacheKey, outcome);
        return { outcome, answered: true };
      }

      kevCacheSet(cacheKey, null);
      return { outcome: null, answered: true };
    }

    // Classic local Kev `/v1/systemone` server
    const choiceOptions = [...candidateLabels, 'NONE'];
    const resp = await fetch(provider.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...provider.headers,
      },
      body: JSON.stringify({
        context: [
          `Trivia prompt: "${prompt.text}" (Category: ${prompt.category}).`,
          `Player submitted: "${trimmed}".`,
          `Closest known chart answers: ${candidateLabels.join(', ')}.`,
        ].join('\n'),
        questions: {
          match_bank: {
            type: 'choice',
            q: 'Is the player answer a typo, phonetic spelling, alias, or variation of one of the closest known chart answers? Choose NONE if it is a different valid answer or invalid.',
            choices: choiceOptions,
          },
          is_valid: {
            type: 'noul',
            q: `Is "${trimmed}" a real, factually valid answer to "${prompt.text}"?`,
          },
          rarity_tier: {
            type: 'score',
            q: `If "${trimmed}" is valid for "${prompt.text}", how obscure/rare is it? 1 = household obvious, 2 = common, 3 = uncommon/rare, 4 = specialist deep cut, 5 = ultra-obscure one-in-a-million.`,
            scale: [1, 5],
          },
        },
      }),
      signal: controller.signal,
    });

    if (!resp.ok) return { outcome: null, answered: false };
    const data = (await resp.json()) as KevSystemOneResponse;
    const answers = data.answers;
    if (!answers) return { outcome: null, answered: false };

    const matchAns = answers.match_bank;
    if (matchAns?.choice && matchAns.choice !== 'NONE') {
      const prob = matchAns.probabilities?.[matchAns.choice] ?? matchAns.confidence ?? 0;
      const matchedEntry = topCandidates.find(
        (c) => c.display.toLowerCase() === matchAns.choice!.toLowerCase(),
      );
      if (matchedEntry && prob >= 0.62) {
        const outcome: MatchOutcome = { kind: 'match', entry: matchedEntry, correctedFrom: trimmed };
        kevCacheSet(cacheKey, outcome);
        if (!confirmEveryCorrection || pendingConfirmTo === matchedEntry.display) {
          return { outcome, answered: true };
        }
        return {
          outcome: {
            kind: 'correction',
            from: trimmed,
            to: matchedEntry.display,
            entry: matchedEntry,
          },
          answered: true,
        };
      }
    }

    const validScore = answers.is_valid?.noul ?? answers.is_valid?.yes ?? 0;
    if (validScore >= 0.72) {
      const rarityVal = answers.rarity_tier?.score ?? 3.2;
      const tier = scoreToTier(rarityVal);
      const synthetic: AnswerEntry = {
        display: titleCaseClean(trimmed),
        tier,
        quip: 'Off-chart pull verified by Kev!',
      };
      const outcome: MatchOutcome = { kind: 'match', entry: synthetic };
      kevCacheSet(cacheKey, outcome);
      return { outcome, answered: true };
    }

    kevCacheSet(cacheKey, null);
    return { outcome: null, answered: true };
  } catch {
    return { outcome: null, answered: false };
  } finally {
    kev.signal?.removeEventListener('abort', onExternalAbort);
    globalThis.clearTimeout(timer);
  }
}

/**
 * Full adjudication convenience wrapper: instant local exact + fuzzy matcher first,
 * then Kev / OpenRouter API-key adjudication if enabled.
 */
export async function adjudicateAnswer(
  prompt: PromptItem,
  rawInput: string,
  confirmEveryCorrection: boolean,
  pendingConfirmTo: string | null = null,
  rejectCounter = 0,
  kev?: KevConfig | null,
): Promise<MatchOutcome> {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { kind: 'reject', reason: 'type an answer first' };
  }

  const exact = matchExactOnly(prompt, trimmed);
  if (exact) {
    return { kind: 'match', entry: exact };
  }

  const localOutcome = matchAnswer(
    prompt,
    trimmed,
    confirmEveryCorrection,
    pendingConfirmTo,
    rejectCounter,
  );
  if (localOutcome.kind === 'match' || localOutcome.kind === 'correction') {
    return localOutcome;
  }

  const { outcome } = await adjudicateWithKevOnly(
    prompt,
    trimmed,
    confirmEveryCorrection,
    pendingConfirmTo,
    kev,
  );
  return outcome ?? localOutcome;
}
