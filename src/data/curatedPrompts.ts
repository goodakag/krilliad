import type { PromptItem } from '../engine/types';
import { applyBankExpansions } from './bankExpansions';
import { BANK_EXPANSIONS_MEDIA_MUSIC } from './bankExpansionsMediaMusic';
import { BANK_EXPANSIONS_NATURE_SCI_GEO } from './bankExpansionsNatureSciGeo';
import { BANK_EXPANSIONS_HISTORY_MYTH } from './bankExpansionsHistoryMyth';
import { BANK_EXPANSIONS_WORDBANK } from './bankExpansionsWordbank';
import { normalizePromptCategories } from './categoryOrganizer';
import { CURATED_BANK_1 } from './curatedBank1';
import { CURATED_BANK_2 } from './curatedBank2';
import { CURATED_BANK_4 } from './curatedBank4';
import { CURATED_BANK_5 } from './curatedBank5';
import { CURATED_BANK_6 } from './curatedBank6';
import { CURATED_BANK_7 } from './curatedBank7';
import { buildLexiconExpansions } from './lexicon/lexiconExpansions';
import { capKrillionTier } from './promptHelpers';

export const CURATED_PROMPTS: PromptItem[] = capKrillionTier(normalizePromptCategories(
  applyBankExpansions(
    [
      ...CURATED_BANK_1,
      ...CURATED_BANK_2,
      ...CURATED_BANK_4,
      ...CURATED_BANK_5,
      ...CURATED_BANK_6,
      ...CURATED_BANK_7,
    ],
    [
      BANK_EXPANSIONS_MEDIA_MUSIC,
      BANK_EXPANSIONS_NATURE_SCI_GEO, BANK_EXPANSIONS_WORDBANK,
      BANK_EXPANSIONS_HISTORY_MYTH,
      // Unified tagged lexicon last: it only fills in what the hand-curated banks are missing.
      buildLexiconExpansions(),
    ],
  ),
));
