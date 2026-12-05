import { LEX_FOODS } from './foods';
import { LEX_JOBS } from './jobs';
import { LEX_OBJECTS } from './objects';
import { LEX_PLANTS } from './plants';
import { parseLexicon, type LexEntry } from './lexicon';

/** Each domain is parsed separately (Salmon the food and Salmon the fish must not merge tags). */
const memo = (src: string) => {
  let cache: LexEntry[] | null = null;
  return () => (cache ??= parseLexicon(src));
};

export const getFoodLexicon = memo(LEX_FOODS);
export const getPlantLexicon = memo(LEX_PLANTS);
export const getObjectLexicon = memo(LEX_OBJECTS);
export const getJobLexicon = memo(LEX_JOBS);
