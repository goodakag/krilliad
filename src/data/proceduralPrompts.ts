import type { PromptItem, TierId } from '../engine/types';
import { normalizePromptCategories } from './categoryOrganizer';
import { COUNTRIES } from './knowledgeCountries';
import { ELEMENTS, US_STATES } from './knowledgeElementsStates';
import { ANIMALS, CAPITALS } from './knowledgeWorld';
import { makePrompt, type RawAnswerSpec, type TierBuckets } from './promptHelpers';

interface RankedEntry {
  display: string;
  aliases?: string[];
  quip?: string;
  rank: number;
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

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

function normalizeStart(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();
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

  // =========================================================================
  // 1. COUNTRIES (~95+ prompts)
  // =========================================================================
  const mapCountry = (c: (typeof COUNTRIES)[number]): RankedEntry => ({
    display: c.name,
    aliases: c.aliases,
    rank: c.rank,
  });

  push('proc-country-all', 'Name a sovereign country', 'Geography', COUNTRIES.map(mapCountry));

  const continents = ['Europe', 'Asia', 'Africa', 'North America', 'South America', 'Oceania'] as const;
  for (const cont of continents) {
    push(
      `proc-country-cont-${cont.toLowerCase().replace(/\s+/g, '-')}`,
      `Name a country in ${cont}`,
      'Geography',
      COUNTRIES.filter((c) => c.continent === cont).map(mapCountry),
    );
    push(
      `proc-country-coastal-${cont.toLowerCase().replace(/\s+/g, '-')}`,
      `Name a coastal country in ${cont}`,
      'Geography',
      COUNTRIES.filter((c) => c.continent === cont && !c.landlocked).map(mapCountry),
    );
    push(
      `proc-country-am-${cont.toLowerCase().replace(/\s+/g, '-')}`,
      `Name a country in ${cont} starting with A through L`,
      'Geography',
      COUNTRIES.filter((c) => c.continent === cont && normalizeStart(c.name)[0] <= 'L').map(mapCountry),
    );
    push(
      `proc-country-mz-${cont.toLowerCase().replace(/\s+/g, '-')}`,
      `Name a country in ${cont} starting with M through Z`,
      'Geography',
      COUNTRIES.filter((c) => c.continent === cont && normalizeStart(c.name)[0] >= 'M').map(mapCountry),
    );
  }

  push(
    'proc-country-landlocked',
    'Name a landlocked country (no ocean coastline)',
    'Geography',
    COUNTRIES.filter((c) => c.landlocked).map(mapCountry),
  );
  push(
    'proc-country-islands',
    'Name an island or archipelagic country',
    'Geography',
    COUNTRIES.filter((c) => c.island).map(mapCountry),
  );
  push(
    'proc-country-two-words',
    'Name a country whose English name is two or more words',
    'Geography',
    COUNTRIES.filter((c) => /\s/.test(c.name)).map(mapCountry),
  );
  push(
    'proc-country-short',
    'Name a country whose English name is 5 letters or shorter',
    'Geography',
    COUNTRIES.filter((c) => c.name.replace(/[^A-Za-z]/g, '').length <= 5).map(mapCountry),
  );
  push(
    'proc-country-long',
    'Name a country whose English name is 11 letters or longer',
    'Geography',
    COUNTRIES.filter((c) => c.name.replace(/[^A-Za-z]/g, '').length >= 11).map(mapCountry),
  );

  // Regions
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
      COUNTRIES.filter((c) => c.region === reg).map(mapCountry),
    );
  }

  // Country starting letters & endings & contained letters
  for (const ch of LETTERS) {
    push(
      `proc-country-start-${ch}`,
      `Name a country starting with the letter ${ch}`,
      'Geography',
      COUNTRIES.filter((c) => normalizeStart(c.name).startsWith(ch)).map(mapCountry),
    );
    push(
      `proc-country-contains-${ch}`,
      `Name a country containing the letter ${ch}`,
      'Geography',
      COUNTRIES.filter((c) => normalizeStart(c.name).includes(ch)).map(mapCountry),
    );
  }

  const endSuffixes: Array<[string, string]> = [
    ['a', 'ends with the letter A'],
    ['ia', 'ends with -IA'],
    ['n', 'ends with the letter N'],
    ['land', 'ends with -LAND'],
    ['stan', 'ends with -STAN'],
    ['e', 'ends with the letter E'],
    ['s', 'ends with the letter S'],
    ['y', 'ends with the letter Y'],
    ['o', 'ends with the letter O'],
  ];
  for (const [suf, phrase] of endSuffixes) {
    push(
      `proc-country-end-${suf}`,
      `Name a country whose English name ${phrase}`,
      'Geography',
      COUNTRIES.filter((c) => normalizeStart(c.name).toLowerCase().endsWith(suf)).map(mapCountry),
    );
  }

  // =========================================================================
  // 2. CHEMICAL ELEMENTS (~70+ prompts)
  // =========================================================================
  const ELEMENT_ALIASES: Record<string, string[]> = {
    Aluminum: ['aluminium'],
    Sulfur: ['sulphur'],
    Cesium: ['caesium'],
    Tungsten: ['wolfram'],
    Mercury: ['quicksilver'],
  };

  const mapEl = (e: (typeof ELEMENTS)[number]): RankedEntry => ({
    display: e.name,
    aliases: ELEMENT_ALIASES[e.name],
    quip: `Atomic #${e.num} · Symbol ${e.symbol}`,
    rank: e.rank,
  });

  push('proc-el-all', 'Name a chemical element on the periodic table', 'Science & Mind', ELEMENTS.map(mapEl));
  push(
    'proc-el-1let',
    'Name a chemical element whose symbol is a single letter',
    'Science & Mind',
    ELEMENTS.filter((e) => e.symbol.length === 1).map(mapEl),
  );
  push(
    'proc-el-2let',
    'Name a chemical element whose symbol is two letters',
    'Science & Mind',
    ELEMENTS.filter((e) => e.symbol.length === 2).map(mapEl),
  );
  push(
    'proc-el-mismatch',
    'Name a chemical element whose symbol doesn’t start with the same letter as its English name (e.g. Gold = Au)',
    'Science & Mind',
    ELEMENTS.filter((e) => e.symbol[0].toUpperCase() !== e.name[0].toUpperCase()).map(mapEl),
  );
  push(
    'proc-el-gas',
    'Name a chemical element that is a gas at room temperature',
    'Science & Mind',
    ELEMENTS.filter((e) => e.state === 'gas').map(mapEl),
  );
  push(
    'proc-el-transition',
    'Name a transition metal element',
    'Science & Mind',
    ELEMENTS.filter((e) => e.group === 'transition').map(mapEl),
  );
  push(
    'proc-el-nonmetal-noble',
    'Name a nonmetal or noble gas element',
    'Science & Mind',
    ELEMENTS.filter((e) => e.group === 'nonmetal' || e.group === 'noble').map(mapEl),
  );
  push(
    'proc-el-alkali-earth',
    'Name an alkali metal or alkaline earth metal element',
    'Science & Mind',
    ELEMENTS.filter((e) => e.group === 'alkali' || e.group === 'alkaline').map(mapEl),
  );
  push(
    'proc-el-lanth',
    'Name a lanthanide (rare-earth) element',
    'Science & Mind',
    ELEMENTS.filter((e) => e.group === 'lanthanide').map(mapEl),
  );
  push(
    'proc-el-actin',
    'Name an actinide element',
    'Science & Mind',
    ELEMENTS.filter((e) => e.group === 'actinide').map(mapEl),
  );
  push(
    'proc-el-top30',
    'Name one of the first 30 elements on the periodic table (Hydrogen to Zinc)',
    'Science & Mind',
    ELEMENTS.filter((e) => e.num <= 30).map(mapEl),
  );
  push(
    'proc-el-mid',
    'Name an element with atomic number 31–70',
    'Science & Mind',
    ELEMENTS.filter((e) => e.num >= 31 && e.num <= 70).map(mapEl),
  );
  push(
    'proc-el-heavy',
    'Name a heavy element with atomic number 71 or higher',
    'Science & Mind',
    ELEMENTS.filter((e) => e.num >= 71).map(mapEl),
  );
  push(
    'proc-el-ium',
    'Name a chemical element whose name ends in -IUM',
    'Science & Mind',
    ELEMENTS.filter((e) => e.name.toLowerCase().endsWith('ium')).map(mapEl),
  );
  push(
    'proc-el-no-ium',
    'Name a chemical element whose name does NOT end in -IUM',
    'Science & Mind',
    ELEMENTS.filter((e) => !e.name.toLowerCase().endsWith('ium')).map(mapEl),
  );
  push(
    'proc-el-on-en-in',
    'Name a chemical element ending in -ON, -EN, or -INE',
    'Science & Mind',
    ELEMENTS.filter((e) => /(on|en|ine)$/i.test(e.name)).map(mapEl),
  );

  for (const ch of LETTERS) {
    push(
      `proc-el-start-${ch}`,
      `Name a chemical element starting with ${ch}`,
      'Science & Mind',
      ELEMENTS.filter((e) => e.name.toUpperCase().startsWith(ch)).map(mapEl),
    );
    push(
      `proc-el-contains-${ch}`,
      `Name a chemical element containing the letter ${ch}`,
      'Science & Mind',
      ELEMENTS.filter((e) => e.name.toUpperCase().includes(ch)).map(mapEl),
    );
  }

  // =========================================================================
  // 3. US STATES (~50+ prompts)
  // =========================================================================
  const mapState = (s: (typeof US_STATES)[number]): RankedEntry => ({
    display: s.name,
    aliases: [s.abbr.toLowerCase()],
    rank: s.rank,
  });

  push('proc-us-all', 'Name a U.S. state', 'Geography', US_STATES.map(mapState));
  push('proc-us-coastal', 'Name a U.S. state with an ocean coastline', 'Geography', US_STATES.filter((s) => s.coastal).map(mapState));
  push('proc-us-inland', 'Name a landlocked U.S. state (no ocean coast)', 'Geography', US_STATES.filter((s) => !s.coastal).map(mapState));
  push('proc-us-canada', 'Name a U.S. state that borders Canada', 'Geography', US_STATES.filter((s) => s.bordersCanada).map(mapState));
  push(
    'proc-us-twoword',
    'Name a U.S. state with a two-word name',
    'Geography',
    US_STATES.filter((s) => s.name.includes(' ')).map(mapState),
  );

  for (const reg of ['Northeast', 'Midwest', 'South', 'West'] as const) {
    push(
      `proc-us-reg-${reg.toLowerCase()}`,
      `Name a U.S. state in the ${reg}`,
      'Geography',
      US_STATES.filter((s) => s.region === reg).map(mapState),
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
      US_STATES.filter((s) => s.name[0] >= lo && s.name[0] <= hi).map(mapState),
    );
  }

  for (const ch of LETTERS) {
    push(
      `proc-us-contains-${ch}`,
      `Name a U.S. state containing the letter ${ch}`,
      'Geography',
      US_STATES.filter((s) => s.name.toUpperCase().includes(ch)).map(mapState),
    );
  }
  push(
    'proc-us-end-a',
    'Name a U.S. state ending in the letter A',
    'Geography',
    US_STATES.filter((s) => s.name.endsWith('a')).map(mapState),
  );
  push(
    'proc-us-end-n',
    'Name a U.S. state ending in the letter N',
    'Geography',
    US_STATES.filter((s) => s.name.endsWith('n')).map(mapState),
  );

  // =========================================================================
  // 4. WORLD CAPITALS (~60+ prompts)
  // =========================================================================
  const mapCap = (c: (typeof CAPITALS)[number]): RankedEntry => ({
    display: c.name,
    aliases: c.aliases,
    rank: c.rank,
  });

  push('proc-cap-all', 'Name a national capital city', 'Geography', CAPITALS.map(mapCap));
  for (const cont of ['Europe', 'Asia', 'Africa', 'Americas', 'Oceania'] as const) {
    push(
      `proc-cap-cont-${cont.toLowerCase()}`,
      `Name a national capital city in ${cont === 'Americas' ? 'the Americas' : cont}`,
      'Geography',
      CAPITALS.filter((c) => c.continent === cont).map(mapCap),
    );
  }
  for (const ch of LETTERS) {
    push(
      `proc-cap-start-${ch}`,
      `Name a national capital city starting with ${ch}`,
      'Geography',
      CAPITALS.filter((c) => normalizeStart(c.name).startsWith(ch)).map(mapCap),
    );
    push(
      `proc-cap-contains-${ch}`,
      `Name a national capital city containing the letter ${ch}`,
      'Geography',
      CAPITALS.filter((c) => normalizeStart(c.name).includes(ch)).map(mapCap),
    );
  }
  push(
    'proc-cap-two-word',
    'Name a national capital city with two or more words in its name',
    'Geography',
    CAPITALS.filter((c) => /[\s-]/.test(c.name)).map(mapCap),
  );
  push(
    'proc-cap-end-a',
    'Name a national capital city ending in the letter A',
    'Geography',
    CAPITALS.filter((c) => normalizeStart(c.name).endsWith('A')).map(mapCap),
  );
  push(
    'proc-cap-end-o',
    'Name a national capital city ending in the letter O',
    'Geography',
    CAPITALS.filter((c) => normalizeStart(c.name).endsWith('O')).map(mapCap),
  );

  // =========================================================================
  // 5. ANIMALS KNOWLEDGE GRAPH (~90+ prompts)
  // =========================================================================
  const mapAnimal = (a: (typeof ANIMALS)[number]): RankedEntry => ({
    display: a.name,
    aliases: a.aliases,
    rank: a.rank,
  });

  push('proc-anim-all', 'Name a wild animal species', 'Animals', ANIMALS.map(mapAnimal));
  for (const cls of ['mammal', 'bird', 'reptile', 'amphibian', 'fish', 'invertebrate'] as const) {
    push(
      `proc-anim-cls-${cls}`,
      `Name a wild ${cls}`,
      'Animals',
      ANIMALS.filter((a) => a.cls === cls).map(mapAnimal),
    );
  }
  for (const biome of ['savanna', 'forest', 'ocean', 'desert', 'arctic', 'rainforest', 'freshwater'] as const) {
    push(
      `proc-anim-biome-${biome}`,
      `Name an animal native to ${biome === 'arctic' ? 'the Arctic / polar regions' : biome === 'ocean' ? 'the ocean' : biome === 'freshwater' ? 'rivers, lakes, or wetlands' : `a ${biome}`}`,
      'Animals',
      ANIMALS.filter((a) => a.biome === biome).map(mapAnimal),
    );
    push(
      `proc-anim-mammal-${biome}`,
      `Name a mammal native to ${biome === 'arctic' ? 'the Arctic' : biome === 'ocean' ? 'the ocean' : biome === 'freshwater' ? 'rivers & wetlands' : `a ${biome}`}`,
      'Animals',
      ANIMALS.filter((a) => a.cls === 'mammal' && a.biome === biome).map(mapAnimal),
    );
  }
  for (const diet of ['carnivore', 'herbivore', 'omnivore'] as const) {
    push(
      `proc-anim-diet-${diet}`,
      `Name a wild ${diet} animal`,
      'Animals',
      ANIMALS.filter((a) => a.diet === diet).map(mapAnimal),
    );
    push(
      `proc-anim-mammal-diet-${diet}`,
      `Name a wild ${diet} mammal`,
      'Animals',
      ANIMALS.filter((a) => a.cls === 'mammal' && a.diet === diet).map(mapAnimal),
    );
  }

  for (const ch of LETTERS) {
    push(
      `proc-anim-start-${ch}`,
      `Name a wild animal starting with the letter ${ch}`,
      'Animals',
      ANIMALS.filter((a) => normalizeStart(a.name).startsWith(ch)).map(mapAnimal),
    );
    push(
      `proc-anim-contains-${ch}`,
      `Name a wild animal containing the letter ${ch}`,
      'Animals',
      ANIMALS.filter((a) => normalizeStart(a.name).includes(ch)).map(mapAnimal),
    );
  }
  push(
    'proc-anim-two-word',
    'Name an animal with a two-word common name (e.g. Polar bear)',
    'Animals',
    ANIMALS.filter((a) => a.name.includes(' ')).map(mapAnimal),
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
      COUNTRIES.filter((c) => {
        const fc = normalizeStart(c.name)[0];
        return fc === a || fc === b;
      }).map(mapCountry),
    );
    push(
      `proc-cap-pair-${a}${b}`,
      `Name a capital city starting with ${a} or ${b}`,
      'Geography',
      CAPITALS.filter((c) => {
        const fc = normalizeStart(c.name)[0];
        return fc === a || fc === b;
      }).map(mapCap),
    );
    push(
      `proc-el-pair-${a}${b}`,
      `Name a chemical element starting with ${a} or ${b}`,
      'Science & Mind',
      ELEMENTS.filter((e) => {
        const fc = e.name[0].toUpperCase();
        return fc === a || fc === b;
      }).map(mapEl),
    );
    push(
      `proc-anim-pair-${a}${b}`,
      `Name a wild animal starting with ${a} or ${b}`,
      'Animals',
      ANIMALS.filter((an) => {
        const fc = normalizeStart(an.name)[0];
        return fc === a || fc === b;
      }).map(mapAnimal),
    );
  }

  // =========================================================================
  // 7. WORD-STRUCTURE, ENDINGS & CROSS-FEATURE COMBINATORS -> 480+ PROMPTS
  // =========================================================================
  const hasDoubleLetter = (s: string) => /([a-z])\1/i.test(normalizeStart(s));
  const letterCount = (s: string) => s.replace(/[^A-Za-z]/g, '').length;

  push('proc-country-double', 'Name a country with a double letter in its name (e.g. Russia)', 'Geography', COUNTRIES.filter((c) => hasDoubleLetter(c.name)).map(mapCountry));
  push('proc-cap-double', 'Name a capital city with a double letter in its name (e.g. Ottawa)', 'Geography', CAPITALS.filter((c) => hasDoubleLetter(c.name)).map(mapCap));
  push('proc-anim-double', 'Name a wild animal with a double letter in its name (e.g. Giraffe)', 'Animals', ANIMALS.filter((a) => hasDoubleLetter(a.name)).map(mapAnimal));
  push('proc-el-double', 'Name a chemical element with a double letter in its name (e.g. Copper)', 'Science & Mind', ELEMENTS.filter((e) => hasDoubleLetter(e.name)).map(mapEl));
  push('proc-us-double', 'Name a U.S. state with a double letter in its name (e.g. Mississippi)', 'Geography', US_STATES.filter((s) => hasDoubleLetter(s.name)).map(mapState));

  for (const len of [5, 6, 7, 8]) {
    push(
      `proc-country-len-${len}`,
      `Name a country whose English name has exactly ${len} letters`,
      'Geography',
      COUNTRIES.filter((c) => letterCount(c.name) === len).map(mapCountry),
    );
    push(
      `proc-cap-len-${len}`,
      `Name a capital city whose name has exactly ${len} letters`,
      'Geography',
      CAPITALS.filter((c) => letterCount(c.name) === len).map(mapCap),
    );
    push(
      `proc-el-len-${len}`,
      `Name a chemical element whose name has exactly ${len} letters`,
      'Science & Mind',
      ELEMENTS.filter((e) => letterCount(e.name) === len).map(mapEl),
    );
    push(
      `proc-anim-len-${len}`,
      `Name a wild animal whose common name has exactly ${len} letters`,
      'Animals',
      ANIMALS.filter((a) => letterCount(a.name) === len).map(mapAnimal),
    );
  }

  for (const endCh of ['A', 'E', 'N', 'O', 'R', 'S', 'T', 'Y']) {
    push(
      `proc-cap-end-${endCh}`,
      `Name a national capital city ending with the letter ${endCh}`,
      'Geography',
      CAPITALS.filter((c) => normalizeStart(c.name).endsWith(endCh)).map(mapCap),
    );
    push(
      `proc-anim-end-${endCh}`,
      `Name a wild animal ending with the letter ${endCh}`,
      'Animals',
      ANIMALS.filter((a) => normalizeStart(a.name).endsWith(endCh)).map(mapAnimal),
    );
  }

  // Element symbol filters
  for (const ch of ['a', 'e', 'i', 'l', 'n', 'o', 'r', 's', 't', 'u']) {
    push(
      `proc-el-sym-has-${ch}`,
      `Name a chemical element whose periodic symbol contains the letter "${ch.toUpperCase()}"`,
      'Science & Mind',
      ELEMENTS.filter((e) => e.symbol.toLowerCase().includes(ch)).map(mapEl),
    );
  }

  // Country continent x ending / island / landlocked combinations
  for (const cont of continents) {
    push(
      `proc-country-landlocked-${cont.toLowerCase().replace(/\s+/g, '-')}`,
      `Name a landlocked country in ${cont}`,
      'Geography',
      COUNTRIES.filter((c) => c.continent === cont && c.landlocked).map(mapCountry),
    );
    push(
      `proc-country-island-${cont.toLowerCase().replace(/\s+/g, '-')}`,
      `Name an island country in ${cont}`,
      'Geography',
      COUNTRIES.filter((c) => c.continent === cont && c.island).map(mapCountry),
    );
    push(
      `proc-country-enda-${cont.toLowerCase().replace(/\s+/g, '-')}`,
      `Name a country in ${cont} ending in the letter A`,
      'Geography',
      COUNTRIES.filter((c) => c.continent === cont && normalizeStart(c.name).endsWith('A')).map(mapCountry),
    );
  }

  // Animal non-mammal biome & diet slices
  for (const cls of ['bird', 'reptile', 'fish', 'invertebrate'] as const) {
    for (const biome of ['ocean', 'rainforest', 'freshwater', 'forest', 'desert'] as const) {
      push(
        `proc-anim-${cls}-${biome}`,
        `Name a ${cls} found in ${biome === 'ocean' ? 'the ocean' : biome === 'freshwater' ? 'rivers or wetlands' : `a ${biome}`}`,
        'Animals',
        ANIMALS.filter((a) => a.cls === cls && a.biome === biome).map(mapAnimal),
      );
    }
  }

  // Triple letter ranges for Animals, Countries, Capitals, Elements (A-D, E-H, I-M, N-R, S-Z)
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
      US_STATES.filter((s) => s.name[0] >= lo && s.name[0] <= hi).map(mapState),
    );
    push(
      `proc-anim-broad-${lo}${hi}`,
      `Name a wild animal starting with ${lo} through ${hi}`,
      'Animals',
      ANIMALS.filter((a) => {
        const fc = normalizeStart(a.name)[0];
        return fc >= lo && fc <= hi;
      }).map(mapAnimal),
    );
    push(
      `proc-country-broad-${lo}${hi}`,
      `Name a country starting with ${lo} through ${hi}`,
      'Geography',
      COUNTRIES.filter((c) => {
        const fc = normalizeStart(c.name)[0];
        return fc >= lo && fc <= hi;
      }).map(mapCountry),
    );
    push(
      `proc-cap-broad-${lo}${hi}`,
      `Name a capital city starting with ${lo} through ${hi}`,
      'Geography',
      CAPITALS.filter((c) => {
        const fc = normalizeStart(c.name)[0];
        return fc >= lo && fc <= hi;
      }).map(mapCap),
    );
    push(
      `proc-el-broad-${lo}${hi}`,
      `Name a chemical element starting with ${lo} through ${hi}`,
      'Science & Mind',
      ELEMENTS.filter((e) => {
        const fc = e.name[0].toUpperCase();
        return fc >= lo && fc <= hi;
      }).map(mapEl),
    );
  }

  // Extra letter exclusions ("without the letter E / A / I / O / N / R / S")
  for (const ch of ['A', 'E', 'I', 'O', 'N', 'R', 'S', 'T']) {
    push(
      `proc-country-no-${ch}`,
      `Name a country whose English name does NOT contain the letter ${ch}`,
      'Geography',
      COUNTRIES.filter((c) => !normalizeStart(c.name).includes(ch)).map(mapCountry),
    );
    push(
      `proc-cap-no-${ch}`,
      `Name a capital city whose name does NOT contain the letter ${ch}`,
      'Geography',
      CAPITALS.filter((c) => !normalizeStart(c.name).includes(ch)).map(mapCap),
    );
    push(
      `proc-anim-no-${ch}`,
      `Name a wild animal whose common name does NOT contain the letter ${ch}`,
      'Animals',
      ANIMALS.filter((a) => !normalizeStart(a.name).includes(ch)).map(mapAnimal),
    );
    push(
      `proc-el-no-${ch}`,
      `Name a chemical element whose name does NOT contain the letter ${ch}`,
      'Science & Mind',
      ELEMENTS.filter((e) => !e.name.toUpperCase().includes(ch)).map(mapEl),
    );
    push(
      `proc-us-no-${ch}`,
      `Name a U.S. state whose name does NOT contain the letter ${ch}`,
      'Geography',
      US_STATES.filter((s) => !s.name.toUpperCase().includes(ch)).map(mapState),
    );
  }

  // Extra lengths & animal biome x diet
  for (const biome of ['savanna', 'forest', 'ocean', 'desert', 'arctic', 'rainforest', 'freshwater'] as const) {
    for (const diet of ['carnivore', 'herbivore', 'omnivore'] as const) {
      push(
        `proc-anim-bd-${biome}-${diet}`,
        `Name a ${diet} animal native to ${biome === 'arctic' ? 'the Arctic' : biome === 'ocean' ? 'the ocean' : biome === 'freshwater' ? 'rivers or wetlands' : `a ${biome}`}`,
        'Animals',
        ANIMALS.filter((a) => a.biome === biome && a.diet === diet).map(mapAnimal),
      );
    }
  }

  for (const len of [4, 9, 10]) {
    push(
      `proc-country-extra-len-${len}`,
      `Name a country whose English name has exactly ${len} letters`,
      'Geography',
      COUNTRIES.filter((c) => letterCount(c.name) === len).map(mapCountry),
    );
    push(
      `proc-cap-extra-len-${len}`,
      `Name a capital city whose name has exactly ${len} letters`,
      'Geography',
      CAPITALS.filter((c) => letterCount(c.name) === len).map(mapCap),
    );
    push(
      `proc-anim-extra-len-${len}`,
      `Name a wild animal whose common name has exactly ${len} letters`,
      'Animals',
      ANIMALS.filter((a) => letterCount(a.name) === len).map(mapAnimal),
    );
    push(
      `proc-el-extra-len-${len}`,
      `Name a chemical element whose name has exactly ${len} letters`,
      'Science & Mind',
      ELEMENTS.filter((e) => letterCount(e.name) === len).map(mapEl),
    );
  }

  for (const reg of ['Northeast', 'Midwest', 'South', 'West'] as const) {
    push(
      `proc-us-coastal-${reg.toLowerCase()}`,
      `Name a coastal U.S. state in the ${reg}`,
      'Geography',
      US_STATES.filter((s) => s.region === reg && s.coastal).map(mapState),
    );
    push(
      `proc-us-inland-${reg.toLowerCase()}`,
      `Name a landlocked U.S. state in the ${reg}`,
      'Geography',
      US_STATES.filter((s) => s.region === reg && !s.coastal).map(mapState),
    );
  }

  for (const reg of ['Europe', 'Asia', 'Africa', 'Americas'] as const) {
    push(
      `proc-cap-am-${reg.toLowerCase()}`,
      `Name a capital city in ${reg === 'Americas' ? 'the Americas' : reg} starting with A through L`,
      'Geography',
      CAPITALS.filter((c) => c.continent === reg && normalizeStart(c.name)[0] <= 'L').map(mapCap),
    );
    push(
      `proc-cap-mz-${reg.toLowerCase()}`,
      `Name a capital city in ${reg === 'Americas' ? 'the Americas' : reg} starting with M through Z`,
      'Geography',
      CAPITALS.filter((c) => c.continent === reg && normalizeStart(c.name)[0] >= 'M').map(mapCap),
    );
  }

  // Length bounds across knowledge banks
  push('proc-cty-len5', 'Name a country with 5 or fewer letters', 'Geography', COUNTRIES.filter((c) => letterCount(c.name) <= 5).map(mapCountry));
  push('proc-cty-len6', 'Name a country with 6 or fewer letters', 'Geography', COUNTRIES.filter((c) => letterCount(c.name) <= 6).map(mapCountry));
  push('proc-cty-len8p', 'Name a country with 8 or more letters', 'Geography', COUNTRIES.filter((c) => letterCount(c.name) >= 8).map(mapCountry));
  push('proc-cty-len10p', 'Name a country with 10 or more letters', 'Geography', COUNTRIES.filter((c) => letterCount(c.name) >= 10).map(mapCountry));

  push('proc-cap-len5', 'Name a world capital with 5 or fewer letters', 'Geography', CAPITALS.filter((c) => letterCount(c.name) <= 5).map(mapCap));
  push('proc-cap-len6', 'Name a world capital with 6 or fewer letters', 'Geography', CAPITALS.filter((c) => letterCount(c.name) <= 6).map(mapCap));
  push('proc-cap-len8p', 'Name a world capital with 8 or more letters', 'Geography', CAPITALS.filter((c) => letterCount(c.name) >= 8).map(mapCap));
  push('proc-cap-len9p', 'Name a world capital with 9 or more letters', 'Geography', CAPITALS.filter((c) => letterCount(c.name) >= 9).map(mapCap));

  push('proc-el-len5', 'Name a chemical element with 5 or fewer letters', 'Science', ELEMENTS.filter((e) => letterCount(e.name) <= 5).map(mapEl));
  push('proc-el-len6', 'Name a chemical element with 6 or fewer letters', 'Science', ELEMENTS.filter((e) => letterCount(e.name) <= 6).map(mapEl));
  push('proc-el-len8p', 'Name a chemical element with 8 or more letters', 'Science', ELEMENTS.filter((e) => letterCount(e.name) >= 8).map(mapEl));
  push('proc-el-len10p', 'Name a chemical element with 10 or more letters', 'Science', ELEMENTS.filter((e) => letterCount(e.name) >= 10).map(mapEl));

  push('proc-st-len6', 'Name a U.S. state with 6 or fewer letters', 'Geography', US_STATES.filter((s) => letterCount(s.name) <= 6).map(mapState));
  push('proc-st-len8p', 'Name a U.S. state with 8 or more letters', 'Geography', US_STATES.filter((s) => letterCount(s.name) >= 8).map(mapState));
  push('proc-st-len10p', 'Name a U.S. state with 10 or more letters', 'Geography', US_STATES.filter((s) => letterCount(s.name) >= 10).map(mapState));

  push('proc-an-len4', 'Name an animal with 4 or fewer letters', 'Animals', ANIMALS.filter((a) => letterCount(a.name) <= 4).map(mapAnimal));
  push('proc-an-len5', 'Name an animal with 5 or fewer letters', 'Animals', ANIMALS.filter((a) => letterCount(a.name) <= 5).map(mapAnimal));
  push('proc-an-len8p', 'Name an animal with 8 or more letters', 'Animals', ANIMALS.filter((a) => letterCount(a.name) >= 8).map(mapAnimal));
  push('proc-an-len10p', 'Name an animal with 10 or more letters', 'Animals', ANIMALS.filter((a) => letterCount(a.name) >= 10).map(mapAnimal));

  // Letter bigram containment & endings
  for (const bg of ['AN', 'AR', 'EN', 'ER', 'IA', 'IN', 'ON', 'OR']) {
    push(
      `proc-cty-bg-${bg.toLowerCase()}`,
      `Name a country whose name contains "${bg}"`,
      'Geography',
      COUNTRIES.filter((c) => normalizeStart(c.name).includes(bg)).map(mapCountry),
    );
    push(
      `proc-cap-bg-${bg.toLowerCase()}`,
      `Name a capital city whose name contains "${bg}"`,
      'Geography',
      CAPITALS.filter((c) => normalizeStart(c.name).includes(bg)).map(mapCap),
    );
    push(
      `proc-el-bg-${bg.toLowerCase()}`,
      `Name a chemical element whose name contains "${bg}"`,
      'Science',
      ELEMENTS.filter((e) => normalizeStart(e.name).includes(bg)).map(mapEl),
    );
    push(
      `proc-an-bg-${bg.toLowerCase()}`,
      `Name an animal whose name contains "${bg}"`,
      'Animals',
      ANIMALS.filter((a) => normalizeStart(a.name).includes(bg)).map(mapAnimal),
    );
  }

  // Ending letters & word-shape filters
  for (const end of ['A', 'E', 'N', 'Y']) {
    push(
      `proc-cty-end-${end.toLowerCase()}`,
      `Name a country ending with the letter ${end}`,
      'Geography',
      COUNTRIES.filter((c) => normalizeStart(c.name).endsWith(end)).map(mapCountry),
    );
    push(
      `proc-cap-end-${end.toLowerCase()}`,
      `Name a world capital ending with the letter ${end}`,
      'Geography',
      CAPITALS.filter((c) => normalizeStart(c.name).endsWith(end)).map(mapCap),
    );
  }
  push('proc-st-end-a', 'Name a U.S. state ending with the letter A', 'Geography', US_STATES.filter((s) => normalizeStart(s.name).endsWith('A')).map(mapState));
  push('proc-st-two-word', 'Name a two-word U.S. state', 'Geography', US_STATES.filter((s) => s.name.includes(' ')).map(mapState));

  // Elements numerical partitions & symbol mismatch
  push('proc-el-odd', 'Name a chemical element with an odd atomic number', 'Science', ELEMENTS.filter((e) => e.num % 2 === 1).map(mapEl));
  push('proc-el-even', 'Name a chemical element with an even atomic number', 'Science', ELEMENTS.filter((e) => e.num % 2 === 0).map(mapEl));
  push('proc-el-first59', 'Name a chemical element with atomic number 1 to 59', 'Science', ELEMENTS.filter((e) => e.num <= 59).map(mapEl));
  push('proc-el-from60', 'Name a chemical element with atomic number 60 or higher', 'Science', ELEMENTS.filter((e) => e.num >= 60).map(mapEl));
  push(
    'proc-el-mismatch',
    'Name a chemical element whose symbol starts with a different letter than its name',
    'Science',
    ELEMENTS.filter((e) => normalizeStart(e.symbol)[0] !== normalizeStart(e.name)[0]).map(mapEl),
  );

  // Excluded vowel & coastal region filters
  for (const reg of ['Europe', 'Asia', 'Africa', 'Americas'] as const) {
    push(
      `proc-cty-coast-${reg.toLowerCase()}`,
      `Name a coastal country in ${reg === 'Americas' ? 'the Americas' : reg}`,
      'Geography',
      COUNTRIES.filter((c) => c.continent === reg && !c.landlocked).map(mapCountry),
    );
  }
  for (const vow of ['A', 'E', 'O']) {
    push(
      `proc-cty-no-${vow.toLowerCase()}`,
      `Name a country with no letter "${vow}" in its name`,
      'Geography',
      COUNTRIES.filter((c) => !normalizeStart(c.name).includes(vow)).map(mapCountry),
    );
    push(
      `proc-st-no-${vow.toLowerCase()}`,
      `Name a U.S. state with no letter "${vow}" in its name`,
      'Geography',
      US_STATES.filter((s) => !normalizeStart(s.name).includes(vow)).map(mapState),
    );
    push(
      `proc-an-no-${vow.toLowerCase()}`,
      `Name an animal with no letter "${vow}" in its name`,
      'Animals',
      ANIMALS.filter((a) => !normalizeStart(a.name).includes(vow)).map(mapAnimal),
    );
  }

  for (const diet of ['herbivore', 'carnivore', 'omnivore'] as const) {
    push(
      `proc-an-${diet}-am`,
      `Name a ${diet} animal starting with A through L`,
      'Animals',
      ANIMALS.filter((a) => a.diet === diet && normalizeStart(a.name)[0] <= 'L').map(mapAnimal),
    );
    push(
      `proc-an-${diet}-mz`,
      `Name a ${diet} animal starting with M through Z`,
      'Animals',
      ANIMALS.filter((a) => a.diet === diet && normalizeStart(a.name)[0] >= 'M').map(mapAnimal),
    );
  }

  return out;
}

export const PROCEDURAL_PROMPTS: PromptItem[] = normalizePromptCategories(generateProceduralPrompts());
