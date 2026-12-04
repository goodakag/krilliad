import { getTopCandidates, matchAnswer, matchExactOnly } from './matcher';
import type { AnswerEntry, MatchOutcome, PromptItem, TierId } from './types';

export interface KevConfig {
  enabled: boolean;
  endpoint: string;
  apiKey?: string;
  timeoutMs?: number;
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

function cleanBaseUrl(endpoint: string): string {
  return endpoint.trim().replace(/\/+$/, '');
}

function scoreToTier(score: number): TierId {
  if (score >= 4.4) return 'krillion';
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
 * Verifies connectivity to a user-configured Kev server via GET /v1/models.
 */
export async function testKevConnection(
  config: Pick<KevConfig, 'endpoint' | 'apiKey'>,
): Promise<{ ok: boolean; model?: string; error?: string }> {
  const base = cleanBaseUrl(config.endpoint);
  if (!base || !/^https?:\/\//i.test(base)) {
    return { ok: false, error: 'Enter a valid http:// or https:// endpoint URL.' };
  }

  const controller = new AbortController();
  const timer = globalThis.setTimeout(() => controller.abort(), 4000);

  try {
    const headers: Record<string, string> = {};
    if (config.apiKey?.trim()) {
      headers.Authorization = `Bearer ${config.apiKey.trim()}`;
    }
    const resp = await fetch(`${base}/v1/models`, {
      method: 'GET',
      headers,
      signal: controller.signal,
    });
    if (!resp.ok) {
      return { ok: false, error: `HTTP ${resp.status} from ${base}/v1/models` };
    }
    const data = (await resp.json()) as { data?: Array<{ id?: string }> };
    const model = data.data?.[0]?.id ?? 'kev';
    return { ok: true, model };
  } catch (err) {
    const msg =
      err instanceof Error
        ? err.name === 'AbortError'
          ? 'Timed out after 4s — check server & CORS'
          : err.message
        : 'Connection failed';
    return { ok: false, error: msg };
  } finally {
    globalThis.clearTimeout(timer);
  }
}

/**
 * 100% Optional Advanced Kev (/v1/systemone) judge.
 * - Always runs instant local exact + fuzzy matcher first.
 * - Only queries Kev when explicitly enabled in Settings → Advanced AND local matcher rejected.
 * - Falls back seamlessly to local result on timeout/error.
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

  if (!kev?.enabled || !kev.endpoint?.trim()) {
    return localOutcome;
  }

  const base = cleanBaseUrl(kev.endpoint);
  if (!/^https?:\/\//i.test(base)) {
    return localOutcome;
  }

  const topCandidates = getTopCandidates(prompt, trimmed, 10);
  const candidateLabels = topCandidates.map((c) => c.display);
  const choiceOptions = [...candidateLabels, 'NONE'];

  const controller = new AbortController();
  const timeoutMs = kev.timeoutMs ?? 3500;
  const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (kev.apiKey?.trim()) {
      headers.Authorization = `Bearer ${kev.apiKey.trim()}`;
    }

    const body = {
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
    };

    const resp = await fetch(`${base}/v1/systemone`, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    if (!resp.ok) return localOutcome;
    const data = (await resp.json()) as KevSystemOneResponse;
    const answers = data.answers;
    if (!answers) return localOutcome;

    // 1) Bank match via Kev choice head
    const matchAns = answers.match_bank;
    if (matchAns?.choice && matchAns.choice !== 'NONE') {
      const prob = matchAns.probabilities?.[matchAns.choice] ?? matchAns.confidence ?? 0;
      const matchedEntry = topCandidates.find(
        (c) => c.display.toLowerCase() === matchAns.choice!.toLowerCase(),
      );
      if (matchedEntry && prob >= 0.62) {
        if (!confirmEveryCorrection || pendingConfirmTo === matchedEntry.display) {
          return { kind: 'match', entry: matchedEntry, correctedFrom: trimmed };
        }
        return {
          kind: 'correction',
          from: trimmed,
          to: matchedEntry.display,
          entry: matchedEntry,
        };
      }
    }

    // 2) Valid off-chart answer judged by Kev noul + rarity score
    const validScore = answers.is_valid?.noul ?? answers.is_valid?.yes ?? 0;
    if (validScore >= 0.72) {
      const rarityVal = answers.rarity_tier?.score ?? 3.2;
      const tier = scoreToTier(rarityVal);
      const synthetic: AnswerEntry = {
        display: titleCaseClean(trimmed),
        tier,
        quip: 'Off-chart pull verified by Kev!',
      };
      return { kind: 'match', entry: synthetic };
    }

    return localOutcome;
  } catch {
    return localOutcome;
  } finally {
    globalThis.clearTimeout(timer);
  }
}
