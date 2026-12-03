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
