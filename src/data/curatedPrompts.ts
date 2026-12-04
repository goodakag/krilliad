import type { PromptItem } from '../engine/types';
import { applyBankExpansions } from './bankExpansions';
import { normalizePromptCategories } from './categoryOrganizer';
import { CURATED_BANK_1 } from './curatedBank1';
import { CURATED_BANK_2 } from './curatedBank2';
import { CURATED_BANK_4 } from './curatedBank4';
import { CURATED_BANK_5 } from './curatedBank5';
import { CURATED_BANK_6 } from './curatedBank6';
import { CURATED_BANK_7 } from './curatedBank7';

export const CURATED_PROMPTS: PromptItem[] = normalizePromptCategories(
  applyBankExpansions([
    ...CURATED_BANK_1,
    ...CURATED_BANK_2,
    ...CURATED_BANK_4,
    ...CURATED_BANK_5,
    ...CURATED_BANK_6,
    ...CURATED_BANK_7,
  ]),
);
