import type { PromptItem, TierId } from '../engine/types';
import { normalizePromptCategories } from './categoryOrganizer';
import { COUNTRIES } from './knowledgeCountries';
import { ELEMENTS, US_STATES } from './knowledgeElementsStates';
import { CAPITALS } from './knowledgeWorld';
import { getAnimalLexicon } from './lexicon/animals';
import { getFoodLexicon, getJobLexicon, getObjectLexicon, getPlantLexicon } from './lexicon/domains';
import type { LexEntry } from './lexicon/lexicon';
import { capKrillionTier, makePrompt, type RawAnswerSpec, type TierBuckets } from './promptHelpers';

interface RankedEntry {
  display: string;
  aliases?: string[];
  quip?: string;
  rank: number;
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const HABITAT_TAGS = ['desert', 'forest', 'rainforest', 'ocean', 'deepsea', 'reef', 'freshwater', 'wetland', 'arctic', 'antarctic', 'savanna', 'grassland', 'mountain', 'cave'];

const BIOME_SYNONYMS: Record<string, string[]> = {
  ocean: ['ocean', 'reef', 'deepsea'],
  freshwater: ['freshwater', 'wetland'],
  forest: ['forest', 'rainforest'],
};

/** Lenient habitat test: a reef fish lives in the ocean, a rainforest is a forest. */
function inBiome(tags: ReadonlySet<string>, biome: string): boolean {
  return (BIOME_SYNONYMS[biome] ?? [biome]).some((b) => tags.has(b));
}

/** Insect-eaters count as carnivores (they eat animals); everything else needs the exact tag. */
function hasDiet(tags: ReadonlySet<string>, diet: string): boolean {
  if (tags.has(diet)) return true;
  return diet === 'carnivore' && tags.has('insectivore');
}

function buildRankedPrompt(
  id: string,
  text: string,
  category: string,
  items: RankedEntry[],
): PromptItem | null {
  const seen = new Set<string>();
  const unique: RankedEntry[] = [];
  for (const it of items) {
    const k = it.display.trim().toLowerCase();
    if (!k || seen.has(k)) continue;
    seen.add(k);
    unique.push(it);
  }
  if (unique.length < 10) return null;

  // Stable sort by popularity rank (preserves curated icon order on ties, so United States / UK stay in Plankton!)
  unique.sort((a, b) => a.rank - b.rank);
  const n = unique.length;

  const rankOneCount = unique.filter((u) => u.rank <= 1).length;
  // Realistic Krillion depth distribution:
  // - Plankton: genuine household top picks (includes all rank-1 icons up to 14 on large lists)
  // - Too Clever: tight decoy band right below plankton (1-5 answers)
  // - Schooler / Rare / Deep Cut: bulk of the reef
  // - One in a Krilliad: ultra-rare trench gems (1-10 answers)
  let nPlankton = Math.min(14, Math.max(2, Math.round(n * 0.14), Math.min(rankOneCount, Math.floor(n * 0.25))));
  let nTooClever = Math.min(5, Math.max(1, Math.round(n * 0.07)));
  let nKrillion = Math.min(10, Math.max(1, Math.round(n * 0.09)));
  let nDeep = Math.max(1, Math.round((n - nPlankton - nTooClever - nKrillion) * 0.24));
  let nRare = Math.max(1, Math.round((n - nPlankton - nTooClever - nKrillion) * 0.36));
  let nSchooler = n - (nPlankton + nTooClever + nRare + nDeep + nKrillion);

  while (nSchooler < 1) {
    if (nRare > 1) {
      nRare -= 1;
    } else if (nDeep > 1) {
      nDeep -= 1;
    } else if (nPlankton > 1) {
      nPlankton -= 1;
    } else if (nKrillion > 1) {
      nKrillion -= 1;
    } else if (nTooClever > 1) {
      nTooClever -= 1;
    }
    nSchooler = n - (nPlankton + nTooClever + nRare + nDeep + nKrillion);
  }

  const buckets: TierBuckets = {
    plankton: [],
    tooclever: [],
    schooler: [],
    rare: [],
    deepcut: [],
    krillion: [],
  };

  const order: Array<[TierId, number]> = [
    ['plankton', nPlankton],
    ['tooclever', nTooClever],
    ['schooler', nSchooler],
    ['rare', nRare],
    ['deepcut', nDeep],
    ['krillion', nKrillion],
  ];

  let cursor = 0;
  for (const [tier, count] of order) {
    for (let i = 0; i < count && cursor < n; i++, cursor++) {
      const it = unique[cursor];
      const spec: RawAnswerSpec =
        it.aliases || it.quip ? [it.display, it.aliases, it.quip] : it.display;
      buckets[tier].push(spec);
    }
  }

  return makePrompt(id, text, category, buckets, 'procedural');
}

const DOUBLE_LETTER_RE = /([a-z])\1/i;
const NON_ALPHA_RE = /[^A-Za-z]/g;

function normalizeStart(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();
}

interface PreppedItem<T extends { name: string; rank: number }> {
  raw: T;
  upper: string;
  first: string;
  last: string;
  letters: number;
  hasDouble: boolean;
  words: string[];
  ranked: RankedEntry;
}

function prepList<T extends { name: string; rank: number }>(
  items: readonly T[],
  toRanked: (item: T) => RankedEntry,
): PreppedItem<T>[] {
  const prepped: PreppedItem<T>[] = new Array(items.length);
  for (let i = 0; i < items.length; i++) {
    const raw = items[i];
    const upper = normalizeStart(raw.name);
    prepped[i] = {
      raw,
      upper,
      first: upper[0] ?? '',
      last: upper[upper.length - 1] ?? '',
      letters: raw.name.replace(NON_ALPHA_RE, '').length,
      hasDouble: DOUBLE_LETTER_RE.test(upper),
      words: upper.trim().split(/\s+/),
      ranked: toRanked(raw),
    };
  }
  return prepped;
}

function selectRanked<U extends { ranked: RankedEntry }>(
  items: readonly U[],
  pred?: (item: U) => unknown,
): RankedEntry[] {
  if (!pred) {
    const out: RankedEntry[] = new Array(items.length);
    for (let i = 0; i < items.length; i++) out[i] = items[i].ranked;
    return out;
  }
  const out: RankedEntry[] = [];
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (pred(item)) out.push(item.ranked);
  }
  return out;
}

function generateProceduralPrompts(): PromptItem[] {
  const out: PromptItem[] = [];
  const usedIds = new Set<string>();

  const push = (
    id: string,
    text: string,
    category: string,
    items: RankedEntry[],
  ) => {
    if (usedIds.has(id)) return;
    const prompt = buildRankedPrompt(id, text, category, items);
    if (prompt) {
      usedIds.add(id);
      out.push(prompt);
    }
  };

  // Pre-normalize all 5 knowledge bases once so every procedural filter reads cached metadata
  // with zero repeated NFD normalization, regex scanning, or object reallocation.
  const preppedCountries = prepList(COUNTRIES, (c) => ({
    display: c.name,
    aliases: c.aliases,
    rank: c.rank,
  }));

  const ELEMENT_ALIASES: Record<string, string[]> = {
    Aluminum: ['aluminium'],
    Sulfur: ['sulphur'],
    Cesium: ['caesium'],
    Tungsten: ['wolfram'],
    Mercury: ['quicksilver'],
  };
  const preppedElements = prepList(ELEMENTS, (e) => ({
    display: e.name,
    aliases: ELEMENT_ALIASES[e.name],
    quip: `Atomic #${e.num} · Symbol ${e.symbol}`,
    rank: e.rank,
  })).map((item) => {
    const symUpper = normalizeStart(item.raw.symbol);
    return {
      ...item,
      symUpper,
      symFirst: symUpper[0] ?? '',
    };
  });

  const preppedStates = prepList(US_STATES, (s) => ({
    display: s.name,
    aliases: [s.abbr.toLowerCase()],
    rank: s.rank,
  }));

  const preppedCapitals = prepList(CAPITALS, (c) => ({
    display: c.name,
    aliases: c.aliases,
    rank: c.rank,
  }));

  // Wild animals come from the unified tagged lexicon (thousands of species, multi-habitat tags).
  const CLASS_TAGS = ['mammal', 'bird', 'reptile', 'amphibian', 'fish'] as const;
  const wildAnimals = getAnimalLexicon()
    .filter((e) => !e.tags.has('extinct'))
    .filter((e) => !(e.tags.has('domestic') && !HABITAT_TAGS.some((h) => e.tags.has(h))))
    .map((e) => ({
      name: e.name,
      aliases: e.aliases.length > 0 ? e.aliases : undefined,
      rank: e.rank,
      tags: e.tags,
      cls: CLASS_TAGS.find((c) => e.tags.has(c)) ?? 'invertebrate',
    }));
  const preppedAnimals = prepList(wildAnimals, (a) => ({
    display: a.name,
    aliases: a.aliases,
    rank: a.rank,
  }));

  // =========================================================================
  // 1. COUNTRIES (~95+ prompts)
  // =========================================================================
  push('proc-country-all', 'Name a sovereign country', 'Geography', selectRanked(preppedCountries));

  const continents = ['Europe', 'Asia', 'Africa', 'North America', 'South America', 'Oceania'] as const;
  for (const cont of continents) {
    const slug = cont.toLowerCase().replace(/\s+/g, '-');
    push(
      `proc-country-cont-${slug}`,
      `Name a country in ${cont}`,
      'Geography',
      selectRanked(preppedCountries, (c) => c.raw.continent === cont),
    );
    push(
      `proc-country-coastal-${slug}`,
      `Name a coastal country in ${cont}`,
      'Geography',
      selectRanked(preppedCountries, (c) => c.raw.continent === cont && !c.raw.landlocked),
    );
    push(
      `proc-country-am-${slug}`,
      `Name a country in ${cont} starting with A through L`,
      'Geography',
      selectRanked(preppedCountries, (c) => c.raw.continent === cont && c.first <= 'L'),
    );
    push(
      `proc-country-mz-${slug}`,
      `Name a country in ${cont} starting with M through Z`,
      'Geography',
      selectRanked(preppedCountries, (c) => c.raw.continent === cont && c.first >= 'M'),
    );
  }

  push(
    'proc-country-landlocked',
    'Name a landlocked country (no ocean coastline)',
    'Geography',
    selectRanked(preppedCountries, (c) => c.raw.landlocked),
  );
  push(
    'proc-country-islands',
    'Name an island or archipelagic country',
    'Geography',
    selectRanked(preppedCountries, (c) => c.raw.island),
  );
  push(
    'proc-country-two-words',
    'Name a country whose English name is two or more words',
    'Geography',
    selectRanked(preppedCountries, (c) => c.words.length >= 2),
  );
  push(
    'proc-country-short',
    'Name a country whose English name is 5 letters or shorter',
    'Geography',
    selectRanked(preppedCountries, (c) => c.letters <= 5),
  );
  push(
    'proc-country-long',
    'Name a country whose English name is 11 letters or longer',
    'Geography',
    selectRanked(preppedCountries, (c) => c.letters >= 11),
  );

  const regions = [
    'Western Europe',
    'Eastern Europe',
    'Southern Europe',
    'Balkans',
    'Middle East',
    'Southeast Asia',
    'South Asia',
    'East Asia',
    'West Africa',
    'East Africa',
    'Southern Africa',
    'North Africa',
    'Caribbean',
    'Central America',
  ];
  for (const reg of regions) {
    push(
      `proc-country-reg-${reg.toLowerCase().replace(/\s+/g, '-')}`,
      `Name a country in ${reg === 'Balkans' || reg === 'Middle East' || reg === 'Caribbean' ? `the ${reg}` : reg}`,
      'Geography',
      selectRanked(preppedCountries, (c) => c.raw.region === reg),
    );
  }

  for (const ch of LETTERS) {
    push(
      `proc-country-start-${ch}`,
      `Name a country starting with the letter ${ch}`,
      'Geography',
      selectRanked(preppedCountries, (c) => c.first === ch),
    );
    push(
      `proc-country-contains-${ch}`,
      `Name a country containing the letter ${ch}`,
      'Geography',
      selectRanked(preppedCountries, (c) => c.upper.includes(ch)),
    );
  }

  const endSuffixes: Array<[string, string, string]> = [
    ['a', 'A', 'ends with the letter A'],
    ['ia', 'IA', 'ends with -IA'],
    ['n', 'N', 'ends with the letter N'],
    ['land', 'LAND', 'ends with -LAND'],
    ['stan', 'STAN', 'ends with -STAN'],
    ['e', 'E', 'ends with the letter E'],
    ['s', 'S', 'ends with the letter S'],
    ['y', 'Y', 'ends with the letter Y'],
    ['o', 'O', 'ends with the letter O'],
  ];
  for (const [suf, sufUpper, phrase] of endSuffixes) {
    push(
      `proc-country-end-${suf}`,
      `Name a country whose English name ${phrase}`,
      'Geography',
      selectRanked(preppedCountries, (c) => c.upper.endsWith(sufUpper)),
    );
  }

  // =========================================================================
  // 2. CHEMICAL ELEMENTS (~70+ prompts)
  // =========================================================================
  push('proc-el-all', 'Name a chemical element on the periodic table', 'Science & Mind', selectRanked(preppedElements));
  push(
    'proc-el-1let',
    'Name a chemical element whose symbol is a single letter',
    'Science & Mind',
    selectRanked(preppedElements, (e) => e.raw.symbol.length === 1),
  );
  push(
    'proc-el-2let',
    'Name a chemical element whose symbol is two letters',
    'Science & Mind',
    selectRanked(preppedElements, (e) => e.raw.symbol.length === 2),
  );
  push(
    'proc-el-mismatch',
    'Name a chemical element whose symbol doesn’t start with the same letter as its English name (e.g. Gold = Au)',
    'Science & Mind',
    selectRanked(preppedElements, (e) => e.symFirst !== e.first),
  );
  push(
    'proc-el-gas',
    'Name a chemical element that is a gas at room temperature',
    'Science & Mind',
    selectRanked(preppedElements, (e) => e.raw.state === 'gas'),
  );
  push(
    'proc-el-transition',
    'Name a transition metal element',
    'Science & Mind',
    selectRanked(preppedElements, (e) => e.raw.group === 'transition'),
  );
  push(
    'proc-el-nonmetal-noble',
    'Name a nonmetal or noble gas element',
    'Science & Mind',
    selectRanked(preppedElements, (e) => e.raw.group === 'nonmetal' || e.raw.group === 'noble'),
  );
  push(
    'proc-el-alkali-earth',
    'Name an alkali metal or alkaline earth metal element',
    'Science & Mind',
    selectRanked(preppedElements, (e) => e.raw.group === 'alkali' || e.raw.group === 'alkaline'),
  );
  push(
    'proc-el-lanth',
    'Name a lanthanide (rare-earth) element',
    'Science & Mind',
    selectRanked(preppedElements, (e) => e.raw.group === 'lanthanide'),
  );
  push(
    'proc-el-actin',
    'Name an actinide element',
    'Science & Mind',
    selectRanked(preppedElements, (e) => e.raw.group === 'actinide'),
  );
  push(
    'proc-el-top30',
    'Name one of the first 30 elements on the periodic table (Hydrogen to Zinc)',
    'Science & Mind',
    selectRanked(preppedElements, (e) => e.raw.num <= 30),
  );
  push(
    'proc-el-mid',
    'Name an element with atomic number 31–70',
    'Science & Mind',
    selectRanked(preppedElements, (e) => e.raw.num >= 31 && e.raw.num <= 70),
  );
  push(
    'proc-el-heavy',
    'Name a heavy element with atomic number 71 or higher',
    'Science & Mind',
    selectRanked(preppedElements, (e) => e.raw.num >= 71),
  );
  push(
    'proc-el-ium',
    'Name a chemical element whose name ends in -IUM',
    'Science & Mind',
    selectRanked(preppedElements, (e) => e.upper.endsWith('IUM')),
  );
  push(
    'proc-el-no-ium',
    'Name a chemical element whose name does NOT end in -IUM',
    'Science & Mind',
    selectRanked(preppedElements, (e) => !e.upper.endsWith('IUM')),
  );
  push(
    'proc-el-on-en-in',
    'Name a chemical element ending in -ON, -EN, or -INE',
    'Science & Mind',
    selectRanked(preppedElements, (e) => /(ON|EN|INE)$/.test(e.upper)),
  );

  for (const ch of LETTERS) {
    push(
      `proc-el-start-${ch}`,
      `Name a chemical element starting with ${ch}`,
      'Science & Mind',
      selectRanked(preppedElements, (e) => e.first === ch),
    );
    push(
      `proc-el-contains-${ch}`,
      `Name a chemical element containing the letter ${ch}`,
      'Science & Mind',
      selectRanked(preppedElements, (e) => e.upper.includes(ch)),
    );
  }

  // =========================================================================
  // 3. US STATES (~50+ prompts)
  // =========================================================================
  push('proc-us-all', 'Name a U.S. state', 'Geography', selectRanked(preppedStates));
  push('proc-us-coastal', 'Name a U.S. state with an ocean coastline', 'Geography', selectRanked(preppedStates, (s) => s.raw.coastal));
  push('proc-us-inland', 'Name a landlocked U.S. state (no ocean coast)', 'Geography', selectRanked(preppedStates, (s) => !s.raw.coastal));
  push('proc-us-canada', 'Name a U.S. state that borders Canada', 'Geography', selectRanked(preppedStates, (s) => s.raw.bordersCanada));
  push(
    'proc-us-twoword',
    'Name a U.S. state with a two-word name',
    'Geography',
    selectRanked(preppedStates, (s) => s.raw.name.includes(' ')),
  );

  for (const reg of ['Northeast', 'Midwest', 'South', 'West'] as const) {
    push(
      `proc-us-reg-${reg.toLowerCase()}`,
      `Name a U.S. state in the ${reg}`,
      'Geography',
      selectRanked(preppedStates, (s) => s.raw.region === reg),
    );
  }

  const stateLetterRanges: Array<[string, string]> = [
    ['A', 'C'],
    ['C', 'G'],
    ['H', 'L'],
    ['M', 'N'],
    ['N', 'P'],
    ['R', 'U'],
    ['V', 'W'],
  ];
  for (const [lo, hi] of stateLetterRanges) {
    push(
      `proc-us-range-${lo}${hi}`,
      `Name a U.S. state starting with a letter from ${lo} to ${hi}`,
      'Geography',
      selectRanked(preppedStates, (s) => s.first >= lo && s.first <= hi),
    );
  }

  for (const ch of LETTERS) {
    push(
      `proc-us-contains-${ch}`,
      `Name a U.S. state containing the letter ${ch}`,
      'Geography',
      selectRanked(preppedStates, (s) => s.upper.includes(ch)),
    );
  }
  push(
    'proc-us-end-a',
    'Name a U.S. state ending in the letter A',
    'Geography',
    selectRanked(preppedStates, (s) => s.raw.name.endsWith('a')),
  );
  push(
    'proc-us-end-n',
    'Name a U.S. state ending in the letter N',
    'Geography',
    selectRanked(preppedStates, (s) => s.raw.name.endsWith('n')),
  );

  // =========================================================================
  // 4. WORLD CAPITALS (~60+ prompts)
  // =========================================================================
  push('proc-cap-all', 'Name a national capital city', 'Geography', selectRanked(preppedCapitals));
  for (const cont of ['Europe', 'Asia', 'Africa', 'Americas', 'Oceania'] as const) {
    push(
      `proc-cap-cont-${cont.toLowerCase()}`,
      `Name a national capital city in ${cont === 'Americas' ? 'the Americas' : cont}`,
      'Geography',
      selectRanked(preppedCapitals, (c) => c.raw.continent === cont),
    );
  }
  for (const ch of LETTERS) {
    push(
      `proc-cap-start-${ch}`,
      `Name a national capital city starting with ${ch}`,
      'Geography',
      selectRanked(preppedCapitals, (c) => c.first === ch),
    );
    push(
      `proc-cap-contains-${ch}`,
      `Name a national capital city containing the letter ${ch}`,
      'Geography',
      selectRanked(preppedCapitals, (c) => c.upper.includes(ch)),
    );
  }
  push(
    'proc-cap-two-word',
    'Name a national capital city with two or more words in its name',
    'Geography',
    selectRanked(preppedCapitals, (c) => /[\s-]/.test(c.raw.name)),
  );
  push(
    'proc-cap-end-a',
    'Name a national capital city ending in the letter A',
    'Geography',
    selectRanked(preppedCapitals, (c) => c.last === 'A'),
  );
  push(
    'proc-cap-end-o',
    'Name a national capital city ending in the letter O',
    'Geography',
    selectRanked(preppedCapitals, (c) => c.last === 'O'),
  );

  // =========================================================================
  // 5. ANIMALS KNOWLEDGE GRAPH (~90+ prompts)
  // =========================================================================
  push('proc-anim-all', 'Name a wild animal species', 'Animals', selectRanked(preppedAnimals));
  for (const cls of ['mammal', 'bird', 'reptile', 'amphibian', 'fish', 'invertebrate'] as const) {
    push(
      `proc-anim-cls-${cls}`,
      `Name a wild ${cls}`,
      'Animals',
      selectRanked(preppedAnimals, (a) => a.raw.cls === cls),
    );
  }
  for (const biome of ['savanna', 'forest', 'ocean', 'desert', 'arctic', 'rainforest', 'freshwater'] as const) {
    push(
      `proc-anim-biome-${biome}`,
      `Name an animal native to ${biome === 'arctic' ? 'the Arctic / polar regions' : biome === 'ocean' ? 'the ocean' : biome === 'freshwater' ? 'rivers, lakes, or wetlands' : `a ${biome}`}`,
      'Animals',
      selectRanked(preppedAnimals, (a) => inBiome(a.raw.tags, biome)),
    );
    push(
      `proc-anim-mammal-${biome}`,
      `Name a mammal native to ${biome === 'arctic' ? 'the Arctic' : biome === 'ocean' ? 'the ocean' : biome === 'freshwater' ? 'rivers & wetlands' : `a ${biome}`}`,
      'Animals',
      selectRanked(preppedAnimals, (a) => a.raw.cls === 'mammal' && inBiome(a.raw.tags, biome)),
    );
  }
  for (const diet of ['carnivore', 'herbivore', 'omnivore'] as const) {
    push(
      `proc-anim-diet-${diet}`,
      `Name a wild ${diet} animal`,
      'Animals',
      selectRanked(preppedAnimals, (a) => hasDiet(a.raw.tags, diet)),
    );
    push(
      `proc-anim-mammal-diet-${diet}`,
      `Name a wild ${diet} mammal`,
      'Animals',
      selectRanked(preppedAnimals, (a) => a.raw.cls === 'mammal' && hasDiet(a.raw.tags, diet)),
    );
  }

  for (const ch of LETTERS) {
    push(
      `proc-anim-start-${ch}`,
      `Name a wild animal starting with the letter ${ch}`,
      'Animals',
      selectRanked(preppedAnimals, (a) => a.first === ch),
    );
    push(
      `proc-anim-contains-${ch}`,
      `Name a wild animal containing the letter ${ch}`,
      'Animals',
      selectRanked(preppedAnimals, (a) => a.upper.includes(ch)),
    );
  }
  // Letter prompts from the other lexicon domains: food, drink, plants, jobs, objects.
  // Only letters with a deep enough pool (25+) get a prompt, so every one has real Deep Cut room.
  const lexRanked = (e: LexEntry): RankedEntry => ({ display: e.name, aliases: e.aliases.length ? e.aliases : undefined, rank: e.rank });
  const domainLetterSets: Array<[string, string, string, LexEntry[]]> = [
    ['food', 'Name a food or dish starting with the letter', 'Food & Drink', getFoodLexicon().filter((e) => !e.tags.has('drink'))],
    ['drink', 'Name a drink starting with the letter', 'Food & Drink', getFoodLexicon().filter((e) => e.tags.has('drink'))],
    ['plant', 'Name a plant, tree or flower starting with the letter', 'Nature & Space', getPlantLexicon()],
    ['job', 'Name a job or profession starting with the letter', 'Everyday & Brands', getJobLexicon()],
    ['object', 'Name a man-made object starting with the letter', 'Everyday & Brands', getObjectLexicon()],
  ];
  for (const [key, text, category, entries] of domainLetterSets) {
    const prepped = prepList(entries, lexRanked);
    for (const ch of LETTERS) {
      const items = selectRanked(prepped, (e) => e.first === ch);
      if (items.length >= 25) push(`proc-${key}-start-${ch}`, `${text} ${ch}`, category, items);
    }
  }

  push(
    'proc-anim-two-word',
    'Name an animal with a two-word common name (e.g. Polar bear)',
    'Animals',
    selectRanked(preppedAnimals, (a) => a.raw.name.includes(' ')),
  );

  // =========================================================================
  // 6. CROSS-LETTER PAIRS TO FILL ANY SMALL LETTERS (Q/U/V/X/Y/Z) -> MORE VARIETY
  // =========================================================================
  const letterPairs: Array<[string, string]> = [
    ['A', 'B'],
    ['C', 'D'],
    ['E', 'F'],
    ['G', 'H'],
    ['I', 'J'],
    ['K', 'L'],
    ['M', 'N'],
    ['O', 'P'],
    ['Q', 'R'],
    ['S', 'T'],
    ['U', 'Z'],
  ];
  for (const [a, b] of letterPairs) {
    push(
      `proc-country-pair-${a}${b}`,
      `Name a country starting with ${a} or ${b}`,
      'Geography',
      selectRanked(preppedCountries, (c) => c.first === a || c.first === b),
    );
    push(
      `proc-cap-pair-${a}${b}`,
      `Name a capital city starting with ${a} or ${b}`,
      'Geography',
      selectRanked(preppedCapitals, (c) => c.first === a || c.first === b),
    );
    push(
      `proc-el-pair-${a}${b}`,
      `Name a chemical element starting with ${a} or ${b}`,
      'Science & Mind',
      selectRanked(preppedElements, (e) => e.first === a || e.first === b),
    );
    push(
      `proc-anim-pair-${a}${b}`,
      `Name a wild animal starting with ${a} or ${b}`,
      'Animals',
      selectRanked(preppedAnimals, (an) => an.first === a || an.first === b),
    );
  }

  // =========================================================================
  // 7. WORD-STRUCTURE, ENDINGS & CROSS-FEATURE COMBINATORS -> 480+ PROMPTS
  // =========================================================================
  push('proc-country-double', 'Name a country with a double letter in its name (e.g. Russia)', 'Geography', selectRanked(preppedCountries, (c) => c.hasDouble));
  push('proc-cap-double', 'Name a capital city with a double letter in its name (e.g. Ottawa)', 'Geography', selectRanked(preppedCapitals, (c) => c.hasDouble));
  push('proc-anim-double', 'Name a wild animal with a double letter in its name (e.g. Giraffe)', 'Animals', selectRanked(preppedAnimals, (a) => a.hasDouble));
  push('proc-el-double', 'Name a chemical element with a double letter in its name (e.g. Copper)', 'Science & Mind', selectRanked(preppedElements, (e) => e.hasDouble));
  push('proc-us-double', 'Name a U.S. state with a double letter in its name (e.g. Mississippi)', 'Geography', selectRanked(preppedStates, (s) => s.hasDouble));

  for (const len of [5, 6, 7, 8]) {
    push(
      `proc-country-len-${len}`,
      `Name a country whose English name has exactly ${len} letters`,
      'Geography',
      selectRanked(preppedCountries, (c) => c.letters === len),
    );
    push(
      `proc-cap-len-${len}`,
      `Name a capital city whose name has exactly ${len} letters`,
      'Geography',
      selectRanked(preppedCapitals, (c) => c.letters === len),
    );
    push(
      `proc-el-len-${len}`,
      `Name a chemical element whose name has exactly ${len} letters`,
      'Science & Mind',
      selectRanked(preppedElements, (e) => e.letters === len),
    );
    push(
      `proc-anim-len-${len}`,
      `Name a wild animal whose common name has exactly ${len} letters`,
      'Animals',
      selectRanked(preppedAnimals, (a) => a.letters === len),
    );
  }

  for (const endCh of ['A', 'E', 'N', 'O', 'R', 'S', 'T', 'Y']) {
    push(
      `proc-cap-end-${endCh}`,
      `Name a national capital city ending with the letter ${endCh}`,
      'Geography',
      selectRanked(preppedCapitals, (c) => c.last === endCh),
    );
    push(
      `proc-anim-end-${endCh}`,
      `Name a wild animal ending with the letter ${endCh}`,
      'Animals',
      selectRanked(preppedAnimals, (a) => a.last === endCh),
    );
  }

  for (const ch of ['a', 'e', 'i', 'l', 'n', 'o', 'r', 's', 't', 'u']) {
    const chUp = ch.toUpperCase();
    push(
      `proc-el-sym-has-${ch}`,
      `Name a chemical element whose periodic symbol contains the letter "${chUp}"`,
      'Science & Mind',
      selectRanked(preppedElements, (e) => e.symUpper.includes(chUp)),
    );
  }

  for (const cont of continents) {
    const slug = cont.toLowerCase().replace(/\s+/g, '-');
    push(
      `proc-country-landlocked-${slug}`,
      `Name a landlocked country in ${cont}`,
      'Geography',
      selectRanked(preppedCountries, (c) => c.raw.continent === cont && c.raw.landlocked),
    );
    push(
      `proc-country-island-${slug}`,
      `Name an island country in ${cont}`,
      'Geography',
      selectRanked(preppedCountries, (c) => c.raw.continent === cont && c.raw.island),
    );
    push(
      `proc-country-enda-${slug}`,
      `Name a country in ${cont} ending in the letter A`,
      'Geography',
      selectRanked(preppedCountries, (c) => c.raw.continent === cont && c.last === 'A'),
    );
  }

  for (const cls of ['bird', 'reptile', 'fish', 'invertebrate'] as const) {
    for (const biome of ['ocean', 'rainforest', 'freshwater', 'forest', 'desert'] as const) {
      push(
        `proc-anim-${cls}-${biome}`,
        `Name a ${cls} found in ${biome === 'ocean' ? 'the ocean' : biome === 'freshwater' ? 'rivers or wetlands' : `a ${biome}`}`,
        'Animals',
        selectRanked(preppedAnimals, (a) => a.raw.cls === cls && inBiome(a.raw.tags, biome)),
      );
    }
  }

  const broadRanges: Array<[string, string]> = [
    ['A', 'D'],
    ['E', 'H'],
    ['I', 'M'],
    ['N', 'R'],
    ['S', 'Z'],
  ];
  for (const [lo, hi] of broadRanges) {
    push(
      `proc-us-broad-${lo}${hi}`,
      `Name a U.S. state starting with ${lo} through ${hi}`,
      'Geography',
      selectRanked(preppedStates, (s) => s.first >= lo && s.first <= hi),
    );
    push(
      `proc-anim-broad-${lo}${hi}`,
      `Name a wild animal starting with ${lo} through ${hi}`,
      'Animals',
      selectRanked(preppedAnimals, (a) => a.first >= lo && a.first <= hi),
    );
    push(
      `proc-country-broad-${lo}${hi}`,
      `Name a country starting with ${lo} through ${hi}`,
      'Geography',
      selectRanked(preppedCountries, (c) => c.first >= lo && c.first <= hi),
    );
    push(
      `proc-cap-broad-${lo}${hi}`,
      `Name a capital city starting with ${lo} through ${hi}`,
      'Geography',
      selectRanked(preppedCapitals, (c) => c.first >= lo && c.first <= hi),
    );
    push(
      `proc-el-broad-${lo}${hi}`,
      `Name a chemical element starting with ${lo} through ${hi}`,
      'Science & Mind',
      selectRanked(preppedElements, (e) => e.first >= lo && e.first <= hi),
    );
  }

  for (const ch of ['A', 'E', 'I', 'O', 'N', 'R', 'S', 'T']) {
    push(
      `proc-country-no-${ch}`,
      `Name a country whose English name does NOT contain the letter ${ch}`,
      'Geography',
      selectRanked(preppedCountries, (c) => !c.upper.includes(ch)),
    );
    push(
      `proc-cap-no-${ch}`,
      `Name a capital city whose name does NOT contain the letter ${ch}`,
      'Geography',
      selectRanked(preppedCapitals, (c) => !c.upper.includes(ch)),
    );
    push(
      `proc-anim-no-${ch}`,
      `Name a wild animal whose common name does NOT contain the letter ${ch}`,
      'Animals',
      selectRanked(preppedAnimals, (a) => !a.upper.includes(ch)),
    );
    push(
      `proc-el-no-${ch}`,
      `Name a chemical element whose name does NOT contain the letter ${ch}`,
      'Science & Mind',
      selectRanked(preppedElements, (e) => !e.upper.includes(ch)),
    );
    push(
      `proc-us-no-${ch}`,
      `Name a U.S. state whose name does NOT contain the letter ${ch}`,
      'Geography',
      selectRanked(preppedStates, (s) => !s.upper.includes(ch)),
    );
  }

  for (const biome of ['savanna', 'forest', 'ocean', 'desert', 'arctic', 'rainforest', 'freshwater'] as const) {
    for (const diet of ['carnivore', 'herbivore', 'omnivore'] as const) {
      push(
        `proc-anim-bd-${biome}-${diet}`,
        `Name a ${diet} animal native to ${biome === 'arctic' ? 'the Arctic' : biome === 'ocean' ? 'the ocean' : biome === 'freshwater' ? 'rivers or wetlands' : `a ${biome}`}`,
        'Animals',
        selectRanked(preppedAnimals, (a) => inBiome(a.raw.tags, biome) && hasDiet(a.raw.tags, diet)),
      );
    }
  }

  for (const len of [4, 9, 10]) {
    push(
      `proc-country-extra-len-${len}`,
      `Name a country whose English name has exactly ${len} letters`,
      'Geography',
      selectRanked(preppedCountries, (c) => c.letters === len),
    );
    push(
      `proc-cap-extra-len-${len}`,
      `Name a capital city whose name has exactly ${len} letters`,
      'Geography',
      selectRanked(preppedCapitals, (c) => c.letters === len),
    );
    push(
      `proc-anim-extra-len-${len}`,
      `Name a wild animal whose common name has exactly ${len} letters`,
      'Animals',
      selectRanked(preppedAnimals, (a) => a.letters === len),
    );
    push(
      `proc-el-extra-len-${len}`,
      `Name a chemical element whose name has exactly ${len} letters`,
      'Science & Mind',
      selectRanked(preppedElements, (e) => e.letters === len),
    );
  }

  for (const reg of ['Northeast', 'Midwest', 'South', 'West'] as const) {
    push(
      `proc-us-coastal-${reg.toLowerCase()}`,
      `Name a coastal U.S. state in the ${reg}`,
      'Geography',
      selectRanked(preppedStates, (s) => s.raw.region === reg && s.raw.coastal),
    );
    push(
      `proc-us-inland-${reg.toLowerCase()}`,
      `Name a landlocked U.S. state in the ${reg}`,
      'Geography',
      selectRanked(preppedStates, (s) => s.raw.region === reg && !s.raw.coastal),
    );
  }

  for (const reg of ['Europe', 'Asia', 'Africa', 'Americas'] as const) {
    push(
      `proc-cap-am-${reg.toLowerCase()}`,
      `Name a capital city in ${reg === 'Americas' ? 'the Americas' : reg} starting with A through L`,
      'Geography',
      selectRanked(preppedCapitals, (c) => c.raw.continent === reg && c.first <= 'L'),
    );
    push(
      `proc-cap-mz-${reg.toLowerCase()}`,
      `Name a capital city in ${reg === 'Americas' ? 'the Americas' : reg} starting with M through Z`,
      'Geography',
      selectRanked(preppedCapitals, (c) => c.raw.continent === reg && c.first >= 'M'),
    );
  }

  push('proc-cty-len5', 'Name a country with 5 or fewer letters', 'Geography', selectRanked(preppedCountries, (c) => c.letters <= 5));
  push('proc-cty-len6', 'Name a country with 6 or fewer letters', 'Geography', selectRanked(preppedCountries, (c) => c.letters <= 6));
  push('proc-cty-len8p', 'Name a country with 8 or more letters', 'Geography', selectRanked(preppedCountries, (c) => c.letters >= 8));
  push('proc-cty-len10p', 'Name a country with 10 or more letters', 'Geography', selectRanked(preppedCountries, (c) => c.letters >= 10));

  push('proc-cap-len5', 'Name a world capital with 5 or fewer letters', 'Geography', selectRanked(preppedCapitals, (c) => c.letters <= 5));
  push('proc-cap-len6', 'Name a world capital with 6 or fewer letters', 'Geography', selectRanked(preppedCapitals, (c) => c.letters <= 6));
  push('proc-cap-len8p', 'Name a world capital with 8 or more letters', 'Geography', selectRanked(preppedCapitals, (c) => c.letters >= 8));
  push('proc-cap-len9p', 'Name a world capital with 9 or more letters', 'Geography', selectRanked(preppedCapitals, (c) => c.letters >= 9));

  push('proc-el-len5', 'Name a chemical element with 5 or fewer letters', 'Science', selectRanked(preppedElements, (e) => e.letters <= 5));
  push('proc-el-len6', 'Name a chemical element with 6 or fewer letters', 'Science', selectRanked(preppedElements, (e) => e.letters <= 6));
  push('proc-el-len8p', 'Name a chemical element with 8 or more letters', 'Science', selectRanked(preppedElements, (e) => e.letters >= 8));
  push('proc-el-len10p', 'Name a chemical element with 10 or more letters', 'Science', selectRanked(preppedElements, (e) => e.letters >= 10));

  push('proc-st-len6', 'Name a U.S. state with 6 or fewer letters', 'Geography', selectRanked(preppedStates, (s) => s.letters <= 6));
  push('proc-st-len8p', 'Name a U.S. state with 8 or more letters', 'Geography', selectRanked(preppedStates, (s) => s.letters >= 8));
  push('proc-st-len10p', 'Name a U.S. state with 10 or more letters', 'Geography', selectRanked(preppedStates, (s) => s.letters >= 10));

  push('proc-an-len4', 'Name an animal with 4 or fewer letters', 'Animals', selectRanked(preppedAnimals, (a) => a.letters <= 4));
  push('proc-an-len5', 'Name an animal with 5 or fewer letters', 'Animals', selectRanked(preppedAnimals, (a) => a.letters <= 5));
  push('proc-an-len8p', 'Name an animal with 8 or more letters', 'Animals', selectRanked(preppedAnimals, (a) => a.letters >= 8));
  push('proc-an-len10p', 'Name an animal with 10 or more letters', 'Animals', selectRanked(preppedAnimals, (a) => a.letters >= 10));

  for (const bg of ['AN', 'AR', 'EN', 'ER', 'IA', 'IN', 'ON', 'OR']) {
    push(
      `proc-cty-bg-${bg.toLowerCase()}`,
      `Name a country whose name contains "${bg}"`,
      'Geography',
      selectRanked(preppedCountries, (c) => c.upper.includes(bg)),
    );
    push(
      `proc-cap-bg-${bg.toLowerCase()}`,
      `Name a capital city whose name contains "${bg}"`,
      'Geography',
      selectRanked(preppedCapitals, (c) => c.upper.includes(bg)),
    );
    push(
      `proc-el-bg-${bg.toLowerCase()}`,
      `Name a chemical element whose name contains "${bg}"`,
      'Science',
      selectRanked(preppedElements, (e) => e.upper.includes(bg)),
    );
    push(
      `proc-an-bg-${bg.toLowerCase()}`,
      `Name an animal whose name contains "${bg}"`,
      'Animals',
      selectRanked(preppedAnimals, (a) => a.upper.includes(bg)),
    );
  }

  for (const end of ['A', 'E', 'N', 'Y']) {
    push(
      `proc-cty-end-${end.toLowerCase()}`,
      `Name a country ending with the letter ${end}`,
      'Geography',
      selectRanked(preppedCountries, (c) => c.last === end),
    );
    push(
      `proc-cap-end-${end.toLowerCase()}`,
      `Name a world capital ending with the letter ${end}`,
      'Geography',
      selectRanked(preppedCapitals, (c) => c.last === end),
    );
  }
  push('proc-st-end-a', 'Name a U.S. state ending with the letter A', 'Geography', selectRanked(preppedStates, (s) => s.last === 'A'));
  push('proc-st-two-word', 'Name a two-word U.S. state', 'Geography', selectRanked(preppedStates, (s) => s.raw.name.includes(' ')));

  push('proc-el-odd', 'Name a chemical element with an odd atomic number', 'Science', selectRanked(preppedElements, (e) => e.raw.num % 2 === 1));
  push('proc-el-even', 'Name a chemical element with an even atomic number', 'Science', selectRanked(preppedElements, (e) => e.raw.num % 2 === 0));
  push('proc-el-first59', 'Name a chemical element with atomic number 1 to 59', 'Science', selectRanked(preppedElements, (e) => e.raw.num <= 59));
  push('proc-el-from60', 'Name a chemical element with atomic number 60 or higher', 'Science', selectRanked(preppedElements, (e) => e.raw.num >= 60));
  push(
    'proc-el-mismatch',
    'Name a chemical element whose symbol starts with a different letter than its name',
    'Science',
    selectRanked(preppedElements, (e) => e.symFirst !== e.first),
  );

  for (const reg of ['Europe', 'Asia', 'Africa', 'Americas'] as const) {
    push(
      `proc-cty-coast-${reg.toLowerCase()}`,
      `Name a coastal country in ${reg === 'Americas' ? 'the Americas' : reg}`,
      'Geography',
      selectRanked(preppedCountries, (c) => c.raw.continent === reg && !c.raw.landlocked),
    );
  }
  for (const vow of ['A', 'E', 'O']) {
    push(
      `proc-cty-no-${vow.toLowerCase()}`,
      `Name a country with no letter "${vow}" in its name`,
      'Geography',
      selectRanked(preppedCountries, (c) => !c.upper.includes(vow)),
    );
    push(
      `proc-st-no-${vow.toLowerCase()}`,
      `Name a U.S. state with no letter "${vow}" in its name`,
      'Geography',
      selectRanked(preppedStates, (s) => !s.upper.includes(vow)),
    );
    push(
      `proc-an-no-${vow.toLowerCase()}`,
      `Name an animal with no letter "${vow}" in its name`,
      'Animals',
      selectRanked(preppedAnimals, (a) => !a.upper.includes(vow)),
    );
  }

  for (const diet of ['herbivore', 'carnivore', 'omnivore'] as const) {
    push(
      `proc-an-${diet}-am`,
      `Name a ${diet} animal starting with A through L`,
      'Animals',
      selectRanked(preppedAnimals, (a) => hasDiet(a.raw.tags, diet) && a.first <= 'L'),
    );
    push(
      `proc-an-${diet}-mz`,
      `Name a ${diet} animal starting with M through Z`,
      'Animals',
      selectRanked(preppedAnimals, (a) => hasDiet(a.raw.tags, diet) && a.first >= 'M'),
    );
  }

  return out;
}

export const PROCEDURAL_PROMPTS: PromptItem[] = capKrillionTier(normalizePromptCategories(generateProceduralPrompts()));
