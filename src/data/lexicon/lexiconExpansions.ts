import type { TierBuckets } from '../promptHelpers';
import { getAnimalLexicon } from './animals';
import { lexToBuckets, queryLexicon, type LexEntry, type TagQuery } from './lexicon';

interface PromptQuery extends TagQuery {
  /** which lexicon to search */
  from: () => LexEntry[];
}

const animals = getAnimalLexicon;
const LIVING = ['extinct'];

/**
 * Curated prompt → lexicon tag query. The curated bank keeps its hand-placed tiers and quips;
 * every lexicon entity matching the query is added on top (deduped), tiered by popularity rank.
 */
export const PROMPT_TAG_QUERIES: Record<string, PromptQuery> = {
  'cur-desert-animal': { from: animals, any: ['desert'], none: LIVING },
  'cur-sea-creature': { from: animals, any: ['ocean', 'deepsea', 'reef'], none: LIVING },
  'cur-bird': { from: animals, all: ['bird'] },
  'cur-reptile': { from: animals, any: ['reptile', 'amphibian'] },
  'cur-fish': { from: animals, all: ['fish'], none: ['shark'] },
  'cur-penguin-seabird': { from: animals, any: ['penguin', 'seabird'] },
  'cur-spiders-bugs': { from: animals, all: ['arachnid'] },
  'cur-dog-breed-2': { from: animals, all: ['endangered'], none: LIVING },
  'cur-animal-maritime': { from: animals, all: ['crustacean'] },
  'cur-b7-insect': { from: animals, all: ['insect'] },
  'cur-b7-whale-shark': { from: animals, any: ['whale', 'dolphin', 'shark'], none: LIVING },
  'cur-b7-kitchen-herb-pet': { from: animals, any: ['pet'], none: ['canid', 'felid'] },
  'cur-b7-kitchen-herb-cheese-drink-nature': { from: animals, all: ['felid'], none: ['domestic', ...LIVING] },
};

export function buildLexiconExpansions(
  extra: Record<string, PromptQuery> = {},
): Record<string, Partial<TierBuckets>> {
  const out: Record<string, Partial<TierBuckets>> = {};
  for (const [promptId, q] of Object.entries({ ...PROMPT_TAG_QUERIES, ...extra })) {
    out[promptId] = lexToBuckets(queryLexicon(q.from(), q));
  }
  return out;
}

export type { PromptQuery };
