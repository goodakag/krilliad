import { ANIMALS } from '../knowledgeWorld';
import { LEX_BIRDS } from './animalsBirds';
import { LEX_FISH } from './animalsFish';
import { LEX_HERPS } from './animalsHerps';
import { LEX_GENERIC_HABITATS, LEX_INVERTS } from './animalsInverts';
import { LEX_MAMMALS } from './animalsMammals';
import { parseLexicon, type LexEntry } from './lexicon';

/** Legacy knowledge-graph animals (rank 1–10) folded into the 1–6 lexicon scale. */
const LEGACY_RANK: Record<number, number> = { 1: 1, 2: 2, 3: 3, 4: 3, 5: 4, 6: 4, 7: 5, 8: 5, 9: 6, 10: 6 };

function legacyAnimalSource(): string {
  return ANIMALS.map((a) => {
    const cls = a.cls === 'invertebrate' ? '' : a.cls;
    return `${a.name}|${(a.aliases ?? []).join(',')}|animal ${cls} ${a.biome} ${a.diet}|${LEGACY_RANK[a.rank] ?? 5}`;
  }).join('\n');
}

let cache: LexEntry[] | null = null;

/** Every animal the game knows, with habitat / class / diet tags merged across sources. */
export function getAnimalLexicon(): LexEntry[] {
  cache ??= parseLexicon(LEX_MAMMALS, LEX_BIRDS, LEX_HERPS, LEX_FISH, LEX_INVERTS, LEX_GENERIC_HABITATS, legacyAnimalSource());
  return cache;
}
