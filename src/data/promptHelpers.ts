import type { AnswerEntry, PromptItem, TierId } from '../engine/types';

export type RawAnswerSpec =
  | string
  | [display: string, aliases?: string[], quip?: string];

export type TierBuckets = Record<TierId, RawAnswerSpec[]>;

const TIER_ORDER: TierId[] = [
  'plankton',
  'tooclever',
  'schooler',
  'rare',
  'deepcut',
  'krillion',
];

export function makePrompt(
  id: string,
  text: string,
  category: string,
  buckets: TierBuckets,
  source: 'curated' | 'procedural' = 'curated',
): PromptItem {
  const answers: AnswerEntry[] = [];
  const seenDisplay = new Set<string>();

  for (const tier of TIER_ORDER) {
    for (const item of buckets[tier]) {
      const [display, aliases, quip] = Array.isArray(item)
        ? item
        : [item, undefined, undefined];
      const key = display.trim().toLowerCase();
      if (!key || seenDisplay.has(key)) continue;
      seenDisplay.add(key);
      answers.push({
        display: display.trim(),
        tier,
        ...(aliases && aliases.length > 0 ? { aliases } : {}),
        ...(quip ? { quip } : {}),
      });
    }
  }

  return { id, text, category, answers, source };
}

/**
 * "One in a Krilliad" must stay rare: at most 1–3 answers per prompt (by prompt size).
 * The first entries the curator placed in the tier keep it; the rest become Deep Cuts.
 */
export function krillionCap(answerCount: number): number {
  return answerCount >= 250 ? 3 : answerCount >= 120 ? 2 : 1;
}

export function capKrillionTier(prompts: PromptItem[]): PromptItem[] {
  return prompts.map((p) => {
    const capped: PromptItem = { id: p.id, text: p.text, category: p.category, source: p.source, answers: [] };
    let memo: AnswerEntry[] | null = null;
    Object.defineProperty(capped, 'answers', {
      enumerable: true,
      configurable: true,
      get() {
        if (memo) return memo;
        const src = p.answers;
        const cap = krillionCap(src.length);
        let kept = 0;
        memo = src.map((a) => {
          if (a.tier !== 'krillion') return a;
          kept += 1;
          return kept <= cap ? a : { ...a, tier: 'deepcut' as const };
        });
        return memo;
      },
    });
    return capped;
  });
}
