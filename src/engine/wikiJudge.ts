import {
  damerauLevenshtein,
  normalizeAnswer,
  normalizeSingular,
  stripArticle,
  stripGenericQualifiers,
  weightedEditDistance,
} from './matcher';
import type { AnswerEntry, MatchOutcome, PromptItem, TierId } from './types';

export interface WikiRule {
  closedSet?: boolean;
  requireTextMatch?: boolean;
  acceptP31: string[];
  acceptTextRe: RegExp;
  rejectTextRe?: RegExp;
  yearRange?: [number, number];
}

export interface WikiEntityCandidate {
  id?: string;
  title: string;
  aliases?: string[];
  description?: string;
  extract?: string;
  categories?: string[];
  claimQids: string[];
  sitelinksCount: number;
  year?: number;
}

export interface ProceduralConstraints {
  startsWithLetters?: string[];
  doesNotContainLetter?: string;
  containsLetter?: string;
  endsWith?: string;
  doubleLetter?: boolean;
  minWords?: number;
  exactLetters?: number;
  maxLetters?: number;
  minLetters?: number;
}

const CLOSED_CURATED_IDS = new Set<string>([
  'cur-pokemon-type',
  'cur-us-president',
  'cur-elements-common',
  'cur-b7-zodiac-astro',
  'cur-b7-tarot',
  'cur-shakespeare',
  'cur-b7-ghibli',
  'cur-b7-pixar-movie',
  'cur-b7-minecraft',
  'cur-olympic-host',
]);

const CLOSED_PROCEDURAL_PREFIXES = ['proc-us-', 'proc-el-', 'proc-country-', 'proc-cap-', 'proc-cty-', 'proc-st-'];

function toAsciiUpper(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();
}

export function parseProceduralConstraints(promptText: string): ProceduralConstraints {
  const c: ProceduralConstraints = {};
  const text = promptText.trim();

  // "starting with the letter X" / "starting with X or Y" / "starting with A through L" / "starting with a letter from X to Y"
  const pairMatch = text.match(/\bstarting with\s+([A-Z])\s+or\s+([A-Z])\b/);
  const rangeMatch = text.match(/\bstarting with(?:\s+a letter from)?\s+([A-Z])\s+(?:through|to|-)\s+([A-Z])\b/);
  const singleStartMatch = text.match(/\bstarting with(?:\s+the letter)?\s+([A-Z])\b(?![a-z])/);

  if (pairMatch) {
    c.startsWithLetters = [pairMatch[1], pairMatch[2]];
  } else if (rangeMatch) {
    const letters: string[] = [];
    const lo = rangeMatch[1].charCodeAt(0);
    const hi = rangeMatch[2].charCodeAt(0);
    for (let code = lo; code <= hi; code++) {
      letters.push(String.fromCharCode(code));
    }
    c.startsWithLetters = letters;
  } else if (singleStartMatch) {
    c.startsWithLetters = [singleStartMatch[1]];
  }

  const noContainMatch = text.match(/\bdoes NOT contain the letter\s+([A-Z])\b/);
  if (noContainMatch) {
    c.doesNotContainLetter = noContainMatch[1];
  } else {
    const containMatch = text.match(/\bcontaining the letter\s+([A-Z])\b/);
    if (containMatch) {
      c.containsLetter = containMatch[1];
    }
  }

  const endsLetterMatch = text.match(/\bends?(?:ing)?\s+(?:with|in)\s+the letter\s+([A-Z])\b/i);
  const endsSuffixMatch = text.match(/\bends?(?:ing)?\s+(?:with|in)\s+-([A-Z]+)\b/i);
  if (endsLetterMatch) {
    c.endsWith = endsLetterMatch[1].toLowerCase();
  } else if (endsSuffixMatch) {
    c.endsWith = endsSuffixMatch[1].toLowerCase();
  }

  if (/\bwith a double letter\b/i.test(text)) {
    c.doubleLetter = true;
  }
  if (/\b(?:two or more words|two-word)\b/i.test(text)) {
    c.minWords = 2;
  }

  const exactLenMatch = text.match(/\bhas exactly\s+(\d+)\s+letters?\b/i);
  const maxLenMatch = text.match(/\b(\d+)\s+(?:or fewer letters|letters or shorter)\b/i);
  const minLenMatch = text.match(/\b(\d+)\s+(?:or more letters|letters or longer)\b/i);
  if (exactLenMatch) c.exactLetters = Number(exactLenMatch[1]);
  if (maxLenMatch) c.maxLetters = Number(maxLenMatch[1]);
  if (minLenMatch) c.minLetters = Number(minLenMatch[1]);

  return c;
}

function checkConstraints(title: string, constraints: ProceduralConstraints): boolean {
  const upper = toAsciiUpper(title).trim();
  const lettersOnly = upper.replace(/[^A-Z]/g, '');
  if (!lettersOnly) return false;

  if (constraints.startsWithLetters && !constraints.startsWithLetters.includes(lettersOnly[0])) {
    return false;
  }
  if (constraints.doesNotContainLetter && upper.includes(constraints.doesNotContainLetter)) {
    return false;
  }
  if (constraints.containsLetter && !upper.includes(constraints.containsLetter)) {
    return false;
  }
  if (constraints.endsWith && !lettersOnly.toLowerCase().endsWith(constraints.endsWith)) {
    return false;
  }
  if (constraints.doubleLetter && !/([A-Z])\1/.test(lettersOnly)) {
    return false;
  }
  if (constraints.minWords && title.trim().split(/\s+/).length < constraints.minWords) {
    return false;
  }
  if (constraints.exactLetters !== undefined && lettersOnly.length !== constraints.exactLetters) {
    return false;
  }
  if (constraints.maxLetters !== undefined && lettersOnly.length > constraints.maxLetters) {
    return false;
  }
  if (constraints.minLetters !== undefined && lettersOnly.length < constraints.minLetters) {
    return false;
  }
  return true;
}

export function sitelinksToTier(sitelinksCount: number): TierId {
  if (sitelinksCount >= 105) return 'schooler';
  if (sitelinksCount >= 45) return 'rare';
  // Encyclopedia finds top out at Deep Cut: One in a Krilliad stays hand-picked and rare.
  return 'deepcut';
}

function cleanWikiTitle(title: string): string {
  return title.replace(/\s*\([^)]*\)\s*$/g, '').trim();
}

function firstCharCompatible(a: string, b: string): boolean {
  if (!a || !b) return false;
  if (a[0] === b[0]) return true;
  if ((a[0] === 'c' && (b[0] === 'k' || b[0] === 's')) || (b[0] === 'c' && (a[0] === 'k' || a[0] === 's'))) {
    return true;
  }
  if ((a.startsWith('ph') && b[0] === 'f') || (b.startsWith('ph') && a[0] === 'f')) return true;
  if ((a[0] === 'x' && b[0] === 'z') || (b[0] === 'x' && a[0] === 'z')) return true;
  if ((a.startsWith('kn') && b[0] === 'n') || (b.startsWith('kn') && a[0] === 'n')) return true;
  return false;
}

export function isTitleCloseEnough(
  rawInput: string,
  candidateTitle: string,
  candidateAliases: string[] = [],
): boolean {
  const normInput = stripArticle(normalizeAnswer(rawInput));
  if (!normInput || normInput.length < 3) return false;

  const coreInput = stripGenericQualifiers(normInput);
  const singInput = normalizeSingular(normInput);
  const singCore = normalizeSingular(coreInput);

  const inputForms = Array.from(
    new Set([normInput, singInput, coreInput, singCore].filter((f) => f.length >= 3)),
  );
  const inputCompactForms = inputForms.map((f) => f.replace(/\s+/g, ''));

  const baseTitle = cleanWikiTitle(candidateTitle);
  const surfaces = [baseTitle, candidateTitle, ...candidateAliases];

  for (const s of surfaces) {
    const cleanS = cleanWikiTitle(s);
    const normS = stripArticle(normalizeAnswer(cleanS));
    if (!normS) continue;
    const singS = normalizeSingular(normS);
    const coreS = stripGenericQualifiers(normS);
    const sForms = Array.from(new Set([normS, singS, coreS].filter((f) => f.length >= 3)));
    const sCompForms = sForms.map((f) => f.replace(/\s+/g, ''));

    for (const ic of inputCompactForms) {
      for (const sc of sCompForms) {
        if (ic === sc) return true;
      }
    }

    for (const inf of inputForms) {
      for (const sf of sForms) {
        if (inf === sf) return true;
      }
    }

    for (let i = 0; i < inputCompactForms.length; i++) {
      const pComp = inputCompactForms[i];
      for (let j = 0; j < sCompForms.length; j++) {
        const cComp = sCompForms[j];
        const maxL = Math.max(pComp.length, cComp.length);
        const minL = Math.min(pComp.length, cComp.length);
        if (minL < 4 || minL / maxL < 0.72) continue;
        if (!firstCharCompatible(pComp, cComp)) continue;

        const rawD = damerauLevenshtein(pComp, cComp);
        const wD = weightedEditDistance(pComp, cComp);
        const limit = Math.max(1.05, Math.min(2.1, maxL * 0.22));
        if (wD <= limit && rawD <= Math.max(2, Math.floor(maxL * 0.28))) {
          return true;
        }
      }
    }
  }

  return false;
}

const RULE_TABLE: Record<string, WikiRule> = {
  // Food & Drink
  'cur-fruit': {
    acceptP31: ['Q3314483', 'Q1364'],
    acceptTextRe: /\b(fruit|citrus|berry|melon|drupe|edible fruit|tropical fruit)\b/i,
  },
  'cur-citrus-tropical': {
    acceptP31: ['Q3314483', 'Q1364', 'Q81513'],
    acceptTextRe: /\b(citrus|tropical fruit|subtropical fruit)\b/i,
  },
  'cur-berry': {
    acceptP31: ['Q13184', 'Q3314483'],
    acceptTextRe: /\b(berry|berries|drupelet|aggregate fruit)\b/i,
  },
  'cur-vegetable': {
    acceptP31: ['Q11004', 'Q20643955'],
    acceptTextRe: /\b(vegetable|root vegetable|leafy vegetable|edible plant|legume|squash|gourd|brassica)\b/i,
  },
  'cur-b7-kitchen-herb-veg': {
    acceptP31: ['Q11004'],
    acceptTextRe: /\b(leafy green|root vegetable|tuber|squash|gourd|edible leaf)\b/i,
  },
  'cur-pasta': {
    acceptP31: ['Q178', 'Q27968183'],
    acceptTextRe: /\b(pasta|italian pasta|macaroni|noodle|dumpling)\b/i,
  },
  'cur-noodle': {
    acceptP31: ['Q192874', 'Q178'],
    acceptTextRe: /\b(noodle|noodles|ramen|udon|soba|pho|rice noodle|vermicelli)\b/i,
  },
  'cur-cheese': {
    acceptP31: ['Q10943', 'Q2876161'],
    acceptTextRe: /\b(cheese|cheeses|dairy product made from.*milk)\b/i,
  },
  'cur-spice': {
    acceptP31: ['Q42527', 'Q207123'],
    acceptTextRe: /\b(spice|culinary herb|seasoning|herbaceous|condiment)\b/i,
  },
  'cur-pastry-2': {
    acceptP31: ['Q165199', 'Q1380884'],
    acceptTextRe: /\b(chili pepper|chile|capsicum|hot pepper|sweet pepper|pepper cultivar)\b/i,
  },
  'cur-bread': {
    acceptP31: ['Q7802'],
    acceptTextRe: /\b(bread|flatbread|loaf|sourdough|baguette|brioche|rye bread)\b/i,
  },
  'cur-soup': {
    acceptP31: ['Q41415'],
    acceptTextRe: /\b(soup|broth|bisque|chowder|stew|bouillon|ramen|pho)\b/i,
  },
  'cur-cocktail': {
    acceptP31: ['Q134768'],
    acceptTextRe: /\b(cocktail|mixed drink|alcoholic drink|aperitif|highball)\b/i,
  },
  'cur-drink-wine': {
    acceptP31: ['Q10978', 'Q282'],
    acceptTextRe: /\b(grape cultivar|wine grape|wine style|red wine|white wine|sparkling wine|rosé|fortified wine)\b/i,
  },
  'cur-drink-non': {
    acceptP31: ['Q40050', 'Q147538'],
    acceptTextRe: /\b(soft drink|juice|soda|beverage|smoothie|milkshake|lemonade|horchata|kombucha)\b/i,
    rejectTextRe: /\b(alcoholic|beer|wine|whiskey|vodka|cocktail|liquor|coffee drink|espresso)\b/i,
  },
  'cur-soda': {
    acceptP31: ['Q147538'],
    acceptTextRe: /\b(soft drink|carbonated|soda|cola|pop beverage)\b/i,
  },
  'cur-tea': {
    acceptP31: ['Q6097', 'Q379932'],
    acceptTextRe: /\b(tea|tisane|herbal infusion|oolong|matcha|pu-erh|green tea|black tea)\b/i,
  },
  'cur-coffee': {
    acceptP31: ['Q8486', 'Q13421911'],
    acceptTextRe: /\b(coffee beverage|coffee drink|espresso drink)\b/i,
  },
  'cur-cake': {
    acceptP31: ['Q13276'],
    acceptTextRe: /\b(cake|sponge cake|cheesecake|torte|layer cake|fruitcake|gateau)\b/i,
  },
  'cur-cake-dessert': {
    acceptP31: ['Q477248', 'Q13276'],
    acceptTextRe: /\b(french pastry|pastry|viennoiserie|éclair|croissant|macaron|tart|profiterole)\b/i,
  },
  'cur-b7-kitchen-herb-spice-world': {
    acceptP31: ['Q182940'],
    acceptTextRe: /\b(dessert|confection|pudding|custard|pastry|tart|sweet dish)\b/i,
    rejectTextRe: /\b(layer cake|ice cream flavor)\b/i,
  },
  'cur-b7-bean': {
    acceptP31: ['Q145909', 'Q379813'],
    acceptTextRe: /\b(bean|legume|pulse|fabaceae|lentil|chickpea|cowpea|edible seed)\b/i,
  },
  'cur-b7-nut-seed': {
    acceptP31: ['Q11009', 'Q40763'],
    acceptTextRe: /\b(tree nut|edible nut|edible seed|culinary nut)\b/i,
  },
  'cur-b7-mexican-food': {
    acceptP31: ['Q746549'],
    acceptTextRe: /\b(mexican.*dish|mexican.*food|antojito|taco|tamale|enchilada|mole)\b/i,
  },
  'cur-b7-japanese-food': {
    acceptP31: ['Q746549'],
    acceptTextRe: /\b(japanese.*dish|japanese.*cuisine|sushi|sashimi|donburi|tempura|wagashi)\b/i,
  },
  'cur-spice-blend': {
    acceptP31: ['Q746549', 'Q1316209'],
    acceptTextRe: /\b(street food|traditional dish|national dish|cuisine|dumpling|flatbread|stew|curry|noodle dish)\b/i,
  },
  'cur-b7-sandwich': {
    acceptP31: ['Q28803'],
    acceptTextRe: /\b(sandwich|submarine sandwich|panini|hoagie|burger|wrap)\b/i,
  },
  'cur-b7-cookie': {
    acceptP31: ['Q13266'],
    acceptTextRe: /\b(cookie|biscuit|shortbread|macaron|wafers?)\b/i,
  },
  'cur-b7-condiment': {
    acceptP31: ['Q2596997', 'Q178359'],
    acceptTextRe: /\b(condiment|sauce|dipping sauce|relish|chutney|mustard|aioli|salsa)\b/i,
  },

  // Animals
  'cur-bird': {
    acceptP31: ['Q5113'],
    acceptTextRe: /\b(species of bird|bird of prey|passerine|songbird|waterfowl|wading bird|parrot|owl|raptor|finch|warbler|heron)\b/i,
  },
  'cur-penguin-seabird': {
    acceptP31: ['Q5113'],
    acceptTextRe: /\b(penguin|seabird|albatross|petrel|puffin|gull|tern|cormorant|pelican|gannet|booby|skua|auk)\b/i,
  },
  'cur-fish': {
    acceptP31: ['Q152'],
    acceptTextRe: /\b(species of fish|ray-finned fish|freshwater fish|marine fish|saltwater fish|teleost)\b/i,
    rejectTextRe: /\b(shark|elasmobranch|requiem shark|whale|dolphin|cetacean)\b/i,
  },
  'cur-b7-whale-shark': {
    acceptP31: ['Q152', 'Q7377'],
    acceptTextRe: /\b(species of shark|shark|whale|dolphin|porpoise|cetacean|balenopterid)\b/i,
  },
  'cur-reptile': {
    acceptP31: ['Q10811', 'Q10908'],
    acceptTextRe: /\b(reptile|amphibian|snake|lizard|turtle|tortoise|frog|toad|salamander|newt|gecko|iguana|crocodile|alligator|viper|python|cobra)\b/i,
  },
  'cur-b7-insect': {
    acceptP31: ['Q1390'],
    acceptTextRe: /\b(species of insect|beetle|butterfly|moth|wasp|bee\b|ant\b|fly\b|dragonfly|grasshopper|cricket|cicada|mantis)\b/i,
    rejectTextRe: /\b(spider|arachnid|scorpion|tick\b|mite\b|harvestman)\b/i,
  },
  'cur-spiders-bugs': {
    acceptP31: ['Q1358'],
    acceptTextRe: /\b(arachnid|spider|scorpion|tarantula|tick\b|mite\b|harvestman|opilionid)\b/i,
    rejectTextRe: /\b(insect|beetle|butterfly)\b/i,
  },
  'cur-animal-maritime': {
    acceptP31: ['Q25364'],
    acceptTextRe: /\b(crustacean|crab|lobster|shrimp|prawn|crayfish|krill|barnacle|isopod|amphipod)\b/i,
  },
  'cur-sea-creature': {
    acceptP31: ['Q152', 'Q128257', 'Q25364'],
    acceptTextRe: /\b(marine|deep-sea|oceanic|cetacean|cephalopod|squid|octopus|jellyfish|coral|fish|crustacean|whale|shark)\b/i,
  },
  'cur-desert-animal': {
    requireTextMatch: true,
    acceptP31: ['Q16521', 'Q729', 'Q1390', 'Q5113', 'Q10811', 'Q7377', 'Q1358'],
    acceptTextRe: /\b(desert|arid|semi-arid|sand|sandy|dune|xeric|dry|burrow|burrowing|steppe|scrub|savanna|outback|sahara|mojave|sonoran|chihuahuan|kalahari|namib|gobi|atacama|arabian|karoo|great basin|subterranean|antlion|ground squirrel|chipmunk|gopher|prairie dog|jerboa|meerkat)\b/i,
    rejectTextRe: /\b(polar|antarctica|arctic ocean|extinct|fictional|video game|film|movie|album|song|band|company|corporation|supermarket)\b/i,
  },
  'cur-dog-breed': {
    acceptP31: ['Q39367', 'Q38829'],
    acceptTextRe: /\b(dog breed|breed of dog|working dog|terrier|hound|spaniel|retriever)\b/i,
  },
  'cur-b7-dog-cat-breed': {
    acceptP31: ['Q43577'],
    acceptTextRe: /\b(cat breed|breed of cat|feline breed)\b/i,
  },
  'cur-b7-kitchen-herb-cheese-drink-nature': {
    acceptP31: ['Q25265', 'Q16521'],
    acceptTextRe: /\b(felid|wild cat|big cat|pantherine|lynx|cougar|ocelot|serval|caracal|jaguarundi)\b/i,
  },
  'cur-dog-breed-2': {
    acceptP31: ['Q16521'],
    acceptTextRe: /\b(endangered|critically endangered|vulnerable species|threatened species|rare animal)\b/i,
  },

  // Nature & Space
  'cur-tree': {
    acceptP31: ['Q10884', 'Q16521'],
    acceptTextRe: /\b(species of tree|genus of trees|deciduous tree|evergreen tree|conifer|palm tree|oak|pine|maple)\b/i,
  },
  'cur-b7-flower': {
    acceptP31: ['Q506', 'Q16521'],
    acceptTextRe: /\b(flowering plant|flower|ornamental plant|bloom|blossom)\b/i,
  },
  'cur-b7-mushroom': {
    acceptP31: ['Q764', 'Q83093'],
    acceptTextRe: /\b(mushroom|fungus|fungi|agaric|bolete|morel|truffle|toadstool|lichen)\b/i,
  },
  'cur-dinosaur': {
    acceptP31: ['Q430', 'Q23038290'],
    acceptTextRe: /\b(genus of dinosaur|dinosaur|theropod|sauropod|ornithischian|ceratopsian|hadrosaur|ankylosaur)\b/i,
  },
  'cur-gemstone': {
    acceptP31: ['Q83437'],
    acceptTextRe: /\b(gemstone|precious stone|semiprecious|jewellery stone)\b/i,
  },
  'cur-science-3': {
    acceptP31: ['Q7946', 'Q8063'],
    acceptTextRe: /\b(mineral|silicate|rock\b|igneous|sedimentary|metamorphic|ore mineral)\b/i,
  },
  'cur-constellation': {
    acceptP31: ['Q8928', 'Q523'],
    acceptTextRe: /\b(constellation|star in the constellation|brightest star|supergiant star|main-sequence star)\b/i,
  },
  'cur-spacecraft': {
    acceptP31: ['Q40218', 'Q26529', 'Q148578'],
    acceptTextRe: /\b(spacecraft|space probe|space telescope|orbital|rover|lander|mars mission|voyager)\b/i,
  },
  'cur-moon': {
    acceptP31: ['Q2537', 'Q3303'],
    acceptTextRe: /\b(natural satellite|moon of jupiter|moon of saturn|moon of uranus|moon of neptune|moon of mars|moon of pluto)\b/i,
  },
  'cur-b7-space-body': {
    acceptP31: ['Q634', 'Q2199', 'Q3863', 'Q3559'],
    acceptTextRe: /\b(planet|dwarf planet|asteroid|comet|kuiper belt|trans-neptunian)\b/i,
  },
  'cur-weather': {
    acceptP31: ['Q16332653', 'Q11663'],
    acceptTextRe: /\b(weather phenomenon|meteorological|atmospheric|precipitation|storm|cyclone|wind)\b/i,
  },
  'cur-ocean-zone': {
    acceptP31: ['Q8074'],
    acceptTextRe: /\b(cloud type|cloud genus|cumulus|stratus|cirrus|nimbus|atmospheric cloud)\b/i,
  },

  // Science
  'cur-scientist': {
    acceptP31: ['Q901', 'Q170790', 'Q169470', 'Q593644', 'Q864503', 'Q11063'],
    acceptTextRe: /\b(physicist|chemist|mathematician|biologist|astronomer|scientist|computer scientist|biochemist|neuroscientist)\b/i,
  },
  'cur-organ': {
    acceptP31: ['Q712378'],
    acceptTextRe: /\b(human organ|internal organ|anatomical organ|viscus)\b/i,
  },
  'cur-fruit-2': {
    acceptP31: ['Q265868', 'Q7365', 'Q12769755'],
    acceptTextRe: /\b(bone\b|muscle\b|joint\b|ligament|tendon|vertebra|anatomical structure)\b/i,
  },
  'cur-phobia': {
    acceptP31: ['Q175854'],
    acceptTextRe: /\b(phobia|irrational fear|fear of)\b/i,
  },
  'cur-b7-shape-math': {
    acceptP31: ['Q815741', 'Q172937'],
    acceptTextRe: /\b(geometric shape|polygon|polyhedron|geometric solid|plane figure|curve)\b/i,
  },
  'cur-b7-kitchen-herb-cheese-drink-space': {
    acceptP31: ['Q1047113', 'Q17737', 'Q46857'],
    acceptTextRe: /\b(scientific law|physical law|theory|paradox|theorem|effect in physics|principle)\b/i,
  },
  'cur-invention': {
    acceptP31: ['Q14204246'],
    acceptTextRe: /\b(invention|device|machine|instrument|apparatus)\b/i,
    yearRange: [1, 1949],
  },
  'cur-b7-space-mission-event': {
    acceptP31: ['Q14204246', 'Q11024'],
    acceptTextRe: /\b(invention|breakthrough|technology|computing|medical advance|discovery)\b/i,
    yearRange: [1950, 2030],
  },

  // Geography
  'cur-river': {
    acceptP31: ['Q4022'],
    acceptTextRe: /\b(river in|major river|tributary of|waterway)\b/i,
  },
  'cur-weather-4': {
    acceptP31: ['Q4022'],
    acceptTextRe: /\b(river in.*(?:united states|canada|mexico|north america|alaska|texas|california))\b/i,
  },
  'cur-mountain': {
    acceptP31: ['Q8502', 'Q46831'],
    acceptTextRe: /\b(mountain|mountain range|peak|summit|massif)\b/i,
  },
  'cur-desert': {
    acceptP31: ['Q8514'],
    acceptTextRe: /\b(desert|arid region|sand sea|erg)\b/i,
  },
  'cur-sea': {
    acceptP31: ['Q165', 'Q9430'],
    acceptTextRe: /\b(ocean|marginal sea|mediterranean sea|inland sea|sea between|body of salt water)\b/i,
  },
  'cur-body-water': {
    acceptP31: ['Q23397', 'Q131681'],
    acceptTextRe: /\b(lake|reservoir|lagoon|salt lake|glacial lake|freshwater lake)\b/i,
  },
  'cur-b7-island': {
    acceptP31: ['Q23442'],
    acceptTextRe: /\b(island\b|archipelago|isle|atoll)\b/i,
    rejectTextRe: /\b(?:continent of australia|antarctica)\b/i,
  },
  'cur-fruit-3': {
    acceptP31: ['Q35509', 'Q8072', 'Q3240715', 'Q159954'],
    acceptTextRe: /\b(volcano|stratovolcano|shield volcano|caldera|crater|impact crater|cave|cavern|grotto)\b/i,
  },
  'cur-b7-dance-style-classic': {
    acceptP31: ['Q515', 'Q1549591', 'Q1637706'],
    acceptTextRe: /\b(city in|port city|industrial city|coastal city|major city|metropolitan city)\b/i,
    rejectTextRe: /\b(national capital|capital of [A-Z]|capital and largest city of)\b/i,
  },
  'cur-olympic-2': {
    acceptP31: ['Q570116', 'Q4989906', 'Q839954'],
    acceptTextRe: /\b(landmark|national monument|national park|memorial|bridge|skyscraper).*(?:united states|u\.s\.|american|california|new york|arizona|washington)/i,
  },
  'cur-b7-bridge-tower': {
    acceptP31: ['Q12280', 'Q12518', 'Q11303'],
    acceptTextRe: /\b(bridge|suspension bridge|viaduct|tower|skyscraper|observation tower|bell tower)\b/i,
  },

  // Movies & TV
  'cur-b7-scifi-movie': {
    acceptP31: ['Q471839', 'Q11424'],
    acceptTextRe: /\b(science fiction film|sci-fi film|dystopian film|cyberpunk film|space opera film)\b/i,
  },
  'cur-horror-movie': {
    acceptP31: ['Q200092'],
    acceptTextRe: /\b(horror film|slasher film|supernatural horror|psychological horror|zombie film)\b/i,
  },
  'cur-b7-90s-movie': {
    acceptP31: ['Q11424'],
    acceptTextRe: /\b(film|motion picture)\b/i,
    yearRange: [1990, 1999],
  },
  'cur-flower-2': {
    acceptP31: ['Q11424'],
    acceptTextRe: /\b(?:ocean|sea|shark|submarine|whale|pirate|shipwreck|underwater).*(?:film|movie)\b|\b(?:film|movie).*(?:ocean|sea|shark|submarine|whale|pirate|shipwreck|underwater)\b/i,
  },
  'cur-movie-franchise': {
    acceptP31: ['Q24856', 'Q7058673'],
    acceptTextRe: /\b(film series|media franchise|movie franchise|cinematic universe)\b/i,
  },
  'cur-b7-sitcom': {
    acceptP31: ['Q170238'],
    acceptTextRe: /\b(sitcom|television comedy|comedy television series)\b/i,
  },
  'cur-b7-tv-drama': {
    acceptP31: ['Q5398426', 'Q193979'],
    acceptTextRe: /\b(drama television series|crime drama|medical drama|television drama|miniseries|thriller television)\b/i,
  },
  'cur-dog-2': {
    acceptP31: ['Q581714', 'Q1107'],
    acceptTextRe: /\b(adult animated|animated sitcom|animated television series|anime)\b/i,
  },
  'cur-b7-kitchen-herb-cheese-drink-everyday-2': {
    acceptP31: ['Q581714'],
    acceptTextRe: /\b(animated television series|children's animated|cartoon series)\b/i,
  },
  'cur-b7-comic-manga': {
    acceptP31: ['Q1107', 'Q21198342'],
    acceptTextRe: /\b(manga series|anime television series|anime film|shōnen|shōjo|seinen)\b/i,
  },
  'cur-superhero': {
    acceptP31: ['Q188784'],
    acceptTextRe: /\b(superhero|marvel comics|dc comics)\b/i,
  },
  'cur-b7-movie-villain': {
    acceptP31: ['Q15632617', 'Q29017630'],
    acceptTextRe: /\b(fictional villain|antagonist|supervillain|film character)\b/i,
  },
  'cur-cartoon': {
    acceptP31: ['Q15711870', 'Q1114461'],
    acceptTextRe: /\b(animated character|cartoon character|disney character|looney tunes|pixar character|anime character)\b/i,
  },
  'cur-dog-breed-3': {
    acceptP31: ['Q15711870', 'Q22988604'],
    acceptTextRe: /\b(animated|cartoon|fictional|disney|pokemon).*(?:dog|puppy|cat|kitten|feline|canine)\b|\b(?:dog|puppy|cat|kitten).*(?:character|animated|cartoon)\b/i,
  },
  'cur-b7-star-wars': {
    acceptP31: ['Q15632617'],
    acceptTextRe: /\b(star wars character|jedi|sith|mandalorian|rebel alliance)\b/i,
  },
  'cur-b7-dance-film-actor': {
    acceptP31: ['Q2526255'],
    acceptTextRe: /\b(film director|filmmaker|cinema director|animation director)\b/i,
  },

  // Music
  'cur-music-2': {
    acceptP31: ['Q482994', 'Q208569'],
    acceptTextRe: /\b(studio album|debut album|concept album|double album|lp by)\b/i,
  },
  'cur-b7-rock-band': {
    acceptP31: ['Q215380', 'Q5741069'],
    acceptTextRe: /\b(rock band|metal band|punk band|indie band|alternative rock band|hard rock band)\b/i,
  },
  'cur-b7-rapper': {
    acceptP31: ['Q2252262'],
    acceptTextRe: /\b(rapper|hip-hop artist|hip hop musician|mc\b)\b/i,
  },
  'cur-b7-pop-artist': {
    acceptP31: ['Q177220', 'Q639669'],
    acceptTextRe: /\b(singer-songwriter|pop singer|pop musician|r&b singer|vocalist)\b/i,
  },
  'cur-b7-composer': {
    acceptP31: ['Q36834', 'Q21680663'],
    acceptTextRe: /\b(classical composer|baroque composer|romantic composer|symphonic composer|opera composer)\b/i,
  },
  'cur-b7-music-genre': {
    acceptP31: ['Q188451'],
    acceptTextRe: /\b(music genre|musical genre|style of music|subgenre of)\b/i,
  },
  'cur-instrument': {
    acceptP31: ['Q34379'],
    acceptTextRe: /\b(musical instrument|wind instrument|string instrument|brass instrument|percussion instrument|keyboard instrument)\b/i,
  },
  'cur-b7-musical': {
    acceptP31: ['Q2743'],
    acceptTextRe: /\b(stage musical|broadway musical|rock musical|jukebox musical|west end musical)\b/i,
  },
  'cur-b7-dance-song': {
    acceptP31: ['Q7366', 'Q134556'],
    acceptTextRe: /\b(song by|single by|ballad by|rock song|pop song)\b/i,
    yearRange: [1, 1999],
  },

  // Games & Sports
  'cur-board-game': {
    acceptP31: ['Q131436'],
    acceptTextRe: /\b(board game|tabletop game|strategy board game|eurogame)\b/i,
  },
  'cur-weather-5': {
    acceptP31: ['Q131436', 'Q11410'],
    acceptTextRe: /\b(board game|party game|parlor game|tile-laying game|social deduction game)\b/i,
    rejectTextRe: /\b(video game|arcade game)\b/i,
  },
  'cur-card-game': {
    acceptP31: ['Q142714'],
    acceptTextRe: /\b(card game|trick-taking game|collectible card game|shedding-type game|poker variant)\b/i,
  },
  'cur-b7-indie-game': {
    acceptP31: ['Q7889', 'Q2762504'],
    acceptTextRe: /\b(indie video game|indie game|roguelike|metroidvania|developed and published by)\b/i,
  },
  'cur-b7-gaming-console-game': {
    acceptP31: ['Q7889'],
    acceptTextRe: /\b(video game|action-adventure game|role-playing game|first-person shooter|platform game)\b/i,
  },
  'cur-console': {
    acceptP31: ['Q8076', 'Q941818'],
    acceptTextRe: /\b(video game console|handheld game console|home video game console)\b/i,
  },
  'cur-tech-company': {
    acceptP31: ['Q1569167', 'Q15773347'],
    acceptTextRe: /\b(video game character|protagonist of|playable character)\b/i,
  },
  'cur-b7-vg-villain': {
    acceptP31: ['Q1569167', 'Q15773347'],
    acceptTextRe: /\b(video game antagonist|video game villain|final boss)\b/i,
  },
  'cur-sports-trophy': {
    acceptP31: ['Q133442', 'Q618779'],
    acceptTextRe: /\b(trophy|championship trophy|championship cup|award given|annual tournament|major championship)\b/i,
  },
  'cur-sports-league': {
    acceptP31: ['Q483110', 'Q641226'],
    acceptTextRe: /\b(stadium|sports arena|ballpark|football ground|indoor arena|velodrome)\b/i,
  },
  'cur-olympic-sport': {
    acceptP31: ['Q212434', 'Q31629'],
    acceptTextRe: /\b(olympic sport|sport|athletic discipline|winter sport|water sport|combat sport)\b/i,
  },
  'cur-b7-board-sport-olympic': {
    acceptP31: ['Q2066131', 'Q937857', 'Q3665646', 'Q10871364'],
    acceptTextRe: /\b(athlete|olympian|basketball player|footballer|soccer player|tennis player|swimmer|sprinter|boxer|golfer)\b/i,
  },
  'cur-sports-3': {
    acceptP31: ['Q10873124'],
    acceptTextRe: /\b(chess grandmaster|world chess champion|chess player)\b/i,
  },

  // History, Myth, Arts, Everyday
  'cur-mythical': {
    acceptP31: ['Q2239243', 'Q4271324'],
    acceptTextRe: /\b(mythical creature|legendary creature|cryptid|folklore creature|mythological monster)\b/i,
  },
  'cur-toy-3': {
    acceptP31: ['Q2239243', 'Q4271324'],
    acceptTextRe: /\b(mythical creature|legendary creature|monster|folklore|mythology)\b/i,
    rejectTextRe: /\b(?:^|\b)(dragon|vampire|werewolf)(?:\b|$)/i,
  },
  'cur-greek-god': {
    acceptP31: ['Q22989102'],
    acceptTextRe: /\b(greek deity|greek god|greek goddess|olympian god|titan in greek mythology)\b/i,
  },
  'cur-b7-myth-god-other': {
    acceptP31: ['Q16513881', 'Q146083', 'Q11688446'],
    acceptTextRe: /\b(norse god|norse goddess|egyptian deity|hindu deity|god in.*mythology)\b/i,
  },
  'cur-painter': {
    acceptP31: ['Q1028181'],
    acceptTextRe: /\b(painter|artist known for|impressionist|renaissance painter|surrealist)\b/i,
  },
  'cur-b7-famous-painting': {
    acceptP31: ['Q3305213'],
    acceptTextRe: /\b(painting by|oil on canvas|fresco by|artwork by|masterpiece)\b/i,
  },
  'cur-b7-classic-book': {
    acceptP31: ['Q7725634', 'Q47461344'],
    acceptTextRe: /\b(novel by|classic novel|work of literature|epic poem|novella by)\b/i,
  },
  'cur-dance-2': {
    acceptP31: ['Q33506', 'Q207694'],
    acceptTextRe: /\b(art museum|museum in|art gallery|national gallery|natural history museum)\b/i,
  },
  'cur-car-brand': {
    acceptP31: ['Q786820', 'Q43229'],
    acceptTextRe: /\b(automobile manufacturer|car manufacturer|automotive marque|automaker)\b/i,
  },
  'cur-supermarket': {
    acceptP31: ['Q161721', 'Q180846', 'Q331349', 'Q1325069'],
    acceptTextRe: /\b(supermarket|grocery store|grocery chain|hypermarket|grocer|food retailer|grocery retailer|discount supermarket|warehouse club|convenience store chain)\b/i,
  },
  'cur-fast-food': {
    acceptP31: ['Q18534542', 'Q171043'],
    acceptTextRe: /\b(fast food|restaurant chain|quick-service restaurant|burger chain|pizza chain)\b/i,
  },
  'cur-fabric': {
    acceptP31: ['Q28823'],
    acceptTextRe: /\b(textile|woven fabric|knitted fabric|synthetic fiber|natural fiber|cloth made)\b/i,
  },
  'cur-watch': {
    acceptP31: ['Q167270', 'Q4830453'],
    acceptTextRe: /\b(watchmaker|watch manufacturer|luxury watch|horology)\b/i,
  },
  'cur-hotel': {
    acceptP31: ['Q161721', 'Q4830453'],
    acceptTextRe: /\b(hotel chain|hospitality company|resort chain|hotel brand)\b/i,
  },
  'cur-b7-coding-tech': {
    acceptP31: ['Q7397', 'Q9135', 'Q1330336'],
    acceptTextRe: /\b(software framework|web framework|operating system|programming tool|javascript library|database)\b/i,
  },
  'cur-prog-lang': {
    acceptP31: ['Q9143'],
    acceptTextRe: /\b(programming language|scripting language|markup language)\b/i,
  },
  'cur-b7-kitchen-herb-cheese-drink-everyday-5': {
    acceptP31: ['Q46970', 'Q936518'],
    acceptTextRe: /\b(airline|flag carrier|low-cost carrier|aerospace manufacturer|aerospace company)\b/i,
  },
  'cur-b7-kitchen-herb-cheese-drink-everyday-6': {
    acceptP31: ['Q3918', 'Q875538'],
    acceptTextRe: /\b(university in|public university|private university|liberal arts college|institute of technology)\b/i,
  },
  'cur-b7-kitchen-herb-cheese-drink-everyday-11': {
    acceptP31: ['Q214917', 'Q49757', 'Q36180', 'Q6625963'],
    acceptTextRe: /\b(playwright|dramatist|poet|essayist|novelist|author)\b/i,
  },
  'cur-b7-explorer': {
    acceptP31: ['Q11900058', 'Q222344'],
    acceptTextRe: /\b(explorer|navigator|conquistador|expedition|polar explorer)\b/i,
  },
  'cur-b7-kitchen-herb-cheese-drink-everyday': {
    acceptP31: ['Q215380', 'Q2088357'],
    acceptTextRe: /\b(musical duo|musical trio|vocal group|boy band|girl group|pop duo)\b/i,
  },
  'cur-b7-disney-song': {
    acceptP31: ['Q7366', 'Q134556'],
    acceptTextRe: /\b(disney|pixar|walt disney animation).*(?:song|soundtrack|musical)\b|\bsong from.*disney/i,
  },
  'cur-b7-musical-decade-genre': {
    acceptP31: ['Q9734', 'Q1344', 'Q9748'],
    acceptTextRe: /\b(symphony|concerto|opera in|sonata|requiem|oratorio|ballet by)\b/i,
  },
  'cur-subject': {
    acceptP31: ['Q11862829', 'Q4671286'],
    acceptTextRe: /\b(academic discipline|branch of.*(?:science|study)|school subject|field of study)\b/i,
  },
  'cur-profession': {
    acceptP31: ['Q28640', 'Q12737077'],
    acceptTextRe: /\b(occupation|profession|tradesperson|medical specialty|career)\b/i,
  },
  'cur-clothing': {
    acceptP31: ['Q11460'],
    acceptTextRe: /\b(garment|article of clothing|outerwear|undergarment|shirt|trousers|dress)\b/i,
  },
  'cur-b7-shoe': {
    acceptP31: ['Q22676'],
    acceptTextRe: /\b(footwear|type of shoe|boot|sandal|sneaker|slipper)\b/i,
  },
  'cur-clothing-acc': {
    acceptP31: ['Q161439', 'Q1065579'],
    acceptTextRe: /\b(jewel|jewelry|fashion accessory|bracelet|necklace|ring|watch|belt|scarf)\b/i,
  },
  'cur-ship': {
    acceptP31: ['Q11446', 'Q2235308'],
    acceptTextRe: /\b(type of.*(?:ship|boat)|vessel|sailboat|warship|watercraft|catamaran|yacht)\b/i,
  },
  'cur-currency': {
    acceptP31: ['Q8142'],
    acceptTextRe: /\b(currency of|official currency|monetary unit|circulating currency)\b/i,
  },
  'cur-b7-tool': {
    acceptP31: ['Q39546', 'Q12796'],
    acceptTextRe: /\b(hand tool|power tool|woodworking tool|fastener|workshop tool|wrench|pliers|saw\b)\b/i,
  },
  'cur-b7-furniture': {
    acceptP31: ['Q14745'],
    acceptTextRe: /\b(piece of furniture|type of chair|seating|table|cabinet|bed\b|sofa|couch)\b/i,
  },
  'cur-social-app': {
    acceptP31: ['Q3220391', 'Q7397'],
    acceptTextRe: /\b(social networking|social media|messaging app|instant messaging)\b/i,
  },
  'cur-streaming': {
    acceptP31: ['Q723685', 'Q11578774'],
    acceptTextRe: /\b(streaming service|music streaming|video on demand|subscription video)\b/i,
  },
  'cur-b7-kitchen-herb-cheese-drink-everyday-12': {
    acceptP31: ['Q112099', 'Q6256', 'Q244381'],
    acceptTextRe: /\b(island country|island nation|microstate|overseas territory|crown dependency|archipelagic)\b/i,
  },
  'cur-b7-kitchen-herb-cheese-drink-everyday-10': {
    acceptP31: ['Q4022', 'Q8502', 'Q34038'],
    acceptTextRe: /\b(river in|mountain in|peak in|waterfall in).*(?:asia|africa|south america|nepal|china|india|japan|peru|brazil|kenya|tanzania|argentina|chile|venezuela)/i,
  },
  'cur-b7-kitchen-herb-cheese-drink-everyday-15': {
    acceptP31: ['Q2239243', 'Q4271324', 'Q14949571'],
    acceptTextRe: /\b(cryptid|urban legend|mythical creature|monster|folklore|paranormal)\b/i,
  },
  'cur-b7-kitchen-herb-cheese-drink-everyday-3': {
    acceptP31: ['Q15632617', 'Q22988604', 'Q144'],
    acceptTextRe: /\b(fictional dog|fictional cat|fictional bear|fictional mouse|animal actor|animated.*animal)\b/i,
  },
  'cur-b7-kitchen-herb-pet': {
    acceptP31: ['Q16521', 'Q39201'],
    acceptTextRe: /\b(companion animal|domesticated|pet|aquarium fish|cage bird|reptile kept)\b/i,
    rejectTextRe: /\b(?:domestic dog|dog breed|domestic cat|cat breed)\b/i,
  },
  'cur-b7-color': {
    acceptP31: ['Q1075'],
    acceptTextRe: /\b(shade of|color|colour|pigment|hue|tint)\b/i,
  },
  'cur-dance': {
    acceptP31: ['Q11639', 'Q107357104'],
    acceptTextRe: /\b(type of dance|dance style|ballroom dance|folk dance|street dance)\b/i,
  },
  'cur-architecture': {
    acceptP31: ['Q32880', 'Q811979'],
    acceptTextRe: /\b(architectural style|architectural element|architecture|arch\b|column|dome|vault)\b/i,
  },
  'cur-b7-kitchen-herb-cheese-drink': {
    acceptP31: ['Q44', 'Q15042037'],
    acceptTextRe: /\b(beer style|type of beer|ale\b|lager|stout|porter|ipa|cider|fermented.*apple)\b/i,
  },
  'cur-b7-kitchen-herb-spice-tea': {
    acceptP31: ['Q1229760', 'Q746549'],
    acceptTextRe: /\b(dumpling|soup dumpling|filled pasta|pastry pocket|empanada|pierogi|gyoza|baozi)\b/i,
  },
  'cur-b7-kitchen-herb-cheese-drink-everyday-16': {
    acceptP31: ['Q178359', 'Q128309', 'Q2920963'],
    acceptTextRe: /\b(pasta sauce|curry|stew|ragù|ragout|cassoulet|goulash)\b/i,
  },
  'cur-b7-kitchen-herb-cheese-drink-snack': {
    acceptP31: ['Q749316', 'Q173296'],
    acceptTextRe: /\b(snack food|potato chip|corn chip|pretzel|popcorn|crackers|savory snack)\b/i,
  },
  'cur-b7-breakfast': {
    acceptP31: ['Q746549'],
    acceptTextRe: /\b(breakfast dish|breakfast food|morning meal|brunch|pancake|waffle|omelette)\b/i,
  },
  'cur-b7-donut': {
    acceptP31: ['Q192783', 'Q477248'],
    acceptTextRe: /\b(doughnut|donut|fried dough|churro|beignet|fritter)\b/i,
  },
  'cur-cereal': {
    acceptP31: ['Q768267', 'Q431603'],
    acceptTextRe: /\b(breakfast cereal|cereal brand)\b/i,
  },
  'cur-candy-bar': {
    acceptP31: ['Q185583', 'Q195'],
    acceptTextRe: /\b(chocolate bar|candy bar|confectionery)\b/i,
  },
  'cur-candy-nonchoc': {
    acceptP31: ['Q185583'],
    acceptTextRe: /\b(candy|gummy|licorice|taffy|hard candy|lollipop|chewing gum|marshmallow)\b/i,
    rejectTextRe: /\bchocolate\b/i,
  },
  'cur-b7-fighting-char': {
    acceptP31: ['Q1569167'],
    acceptTextRe: /\b(street fighter|mortal kombat|tekken|super smash bros|fighting game character|guilty gear)\b/i,
  },
  'cur-b7-martial-art': {
    acceptP31: ['Q11417'],
    acceptTextRe: /\b(martial art|combat sport|grappling|striking art|kickboxing|wrestling)\b/i,
  },
  'cur-sports-2': {
    acceptP31: ['Q349', 'Q2755547'],
    acceptTextRe: /\b(extreme sport|outdoor sport|board sport|climbing|surfing|kayaking|skiing|skydiving)\b/i,
  },
  // Additional open curated rules
  'cur-ice-cream': {
    acceptP31: ['Q13233', 'Q182940'],
    acceptTextRe: /\b(ice cream|gelato|sorbet|frozen dessert|flavor|flavour)\b/i,
  },
  'cur-pizza-topping': {
    acceptP31: ['Q25403900', 'Q10943', 'Q11004', 'Q3314483'],
    acceptTextRe: /\b(pizza topping|cheese|sausage|pepperoni|salami|vegetable|mushroom|olive|herb|meat|ingredient)\b/i,
  },
  'cur-b7-pizza-style': {
    acceptP31: ['Q177', 'Q746549'],
    acceptTextRe: /\b(pizza|flatbread|focaccia|neapolitan|calzone|stromboli|deep-dish)\b/i,
  },
  'cur-b7-coffee-shop-bakery': {
    acceptP31: ['Q7802', 'Q477248'],
    acceptTextRe: /\b(bread|roll\b|bun\b|bagel|croissant|brioche|baguette|ciabatta|muffin)\b/i,
  },
  'cur-kitchen-sauce': {
    acceptP31: ['Q288446', 'Q178359', 'Q82650'],
    acceptTextRe: /\b(salad|salad dressing|vinaigrette|dressing|slaw|tabbouleh)\b/i,
  },
  'cur-berries-jam': {
    acceptP31: ['Q1269', 'Q182940', 'Q2596997'],
    acceptTextRe: /\b(jam\b|jelly\b|marmalade|preserve|spread|nut butter|curd|confiture|chutney)\b/i,
  },
  'cur-holiday-food': {
    acceptP31: ['Q746549'],
    acceptTextRe: /\b(thanksgiving|holiday dish|side dish|stuffing|casserole|gravy|mashed potatoes|cranberry sauce)\b/i,
  },
  'cur-b7-kitchen-knife-cook': {
    acceptP31: ['Q1039303', 'Q1434625'],
    acceptTextRe: /\b(cooking technique|culinary technique|cooking method|baking|roasting|frying|braising|sauté|poaching|grilling)\b/i,
  },
  'cur-coffee-pastry': {
    acceptP31: ['Q25403900', 'Q40050', 'Q134768'],
    acceptTextRe: /\b(cocktail|garnish|bitters|vermouth|liqueur|citrus|mint|olive|syrup|simple syrup)\b/i,
  },
  'cur-appliance': {
    acceptP31: ['Q212920', 'Q39546', 'Q1183543'],
    acceptTextRe: /\b(kitchen appliance|cookware|kitchen utensil|kitchen tool|home appliance|blender|toaster)\b/i,
  },
  'cur-b7-car-part': {
    acceptP31: ['Q1420', 'Q2119242'],
    acceptTextRe: /\b(automotive|automobile|car component|engine|transmission|brake|suspension|alternator|carburetor|piston)\b/i,
  },
  'cur-b7-camping': {
    acceptP31: ['Q83786', 'Q39546'],
    acceptTextRe: /\b(camping|hiking|outdoor gear|tent\b|sleeping bag|backpack|lantern|compass|stove)\b/i,
  },
  'cur-b7-fabric-pattern': {
    acceptP31: ['Q28823', 'Q193395'],
    acceptTextRe: /\b(pattern|textile|plaid|tartan|paisley|hounds?tooth|polka dot|checkered|herringbone|gingham|floral|chevron)\b/i,
  },
  'cur-dog-breed-4': {
    acceptP31: ['Q80151', 'Q14952'],
    acceptTextRe: /\b(hat\b|headgear|headwear|cap\b|helmet|beret|fedora|turban|bonnet)\b/i,
  },
  'cur-b7-kitchen-herb-cheese-drink-everyday-4': {
    acceptP31: ['Q80151', 'Q173603', 'Q14952'],
    acceptTextRe: /\b(hat\b|helmet|headgear|headwear|crown|tiara|shako|pickelhaube|beret|kevlar)\b/i,
  },
  'cur-board-game-4': {
    acceptP31: ['Q524270'],
    acceptTextRe: /\b(knot\b|hitch\b|bend\b|loop\b|splic|climbing knot|sailing knot|bowline|clove hitch)\b/i,
  },
  'cur-b7-kitchen-herb-cheese-drink-everyday-9': {
    acceptP31: ['Q524270', 'Q490484'],
    acceptTextRe: /\b(knot\b|stitch|embroidery|knitting|crochet|sewing|weaving|macramé)\b/i,
  },
  'cur-b7-kitchen-herb-cheese-drink-everyday-14': {
    acceptP31: ['Q524270', 'Q83357'],
    acceptTextRe: /\b(origami|paper plane|paper airplane|paper folding|knot\b|fold\b)\b/i,
  },
  'cur-arcade': {
    acceptP31: ['Q7889', 'Q17517379'],
    acceptTextRe: /\b(arcade game|arcade video game|coin-operated)\b/i,
    yearRange: [1970, 1991],
  },
  'cur-b7-kitchen-herb-cheese-drink-everyday-13': {
    acceptP31: ['Q7889', 'Q659029', 'Q17517379'],
    acceptTextRe: /\b(arcade game|pinball|carnival game|midway game|coin-operated|skee-ball)\b/i,
  },
  'cur-b7-nintendo-series': {
    acceptP31: ['Q7058673', 'Q7889'],
    acceptTextRe: /\b(nintendo|video game series|franchise created by)\b/i,
  },
  'cur-b7-mario-char': {
    acceptP31: ['Q1569167', 'Q15773347'],
    acceptTextRe: /\b(mario|mushroom kingdom|super mario|luigi|bowser|koopa|donkey kong)\b/i,
  },
  'cur-b7-toy': {
    acceptP31: ['Q11422'],
    acceptTextRe: /\b(toy\b|action figure|doll\b|plaything|board game|building toy|lego|transformers|barbie)\b/i,
  },
  'cur-b7-playground': {
    acceptP31: ['Q11410', 'Q349'],
    acceptTextRe: /\b(children's game|playground game|lawn game|tag\b|dodgeball|hopscotch|tetherball|cornhole)\b/i,
  },
  'cur-b7-kitchen-herb-cheese-drink-everyday-8': {
    acceptP31: ['Q5', 'Q10729326'],
    acceptTextRe: /\b(pirate|outlaw|bandit|buccaneer|privateer|highwayman|gunslinger|train robber)\b/i,
  },
  'cur-fairy-tale': {
    acceptP31: ['Q699', 'Q117467246'],
    acceptTextRe: /\b(fairy tale|folktale|folk tale|grimm|andersen|fable|perrault)\b/i,
  },
  'cur-dog-3': {
    acceptP31: ['Q2239243', 'Q15632617'],
    acceptTextRe: /\b(witch|giant|ogre|troll|goblin|monster|villain|fairy tale|folklore)\b/i,
  },
  'cur-toy-2': {
    acceptP31: ['Q220659', 'Q4989906', 'Q12791'],
    acceptTextRe: /\b(mythical|mythological|legendary|sword|weapon|artifact|relic|grail|trident|hammer|spear|shield)\b/i,
  },
  'cur-b7-kitchen-herb-cheese-pasta-world': {
    acceptP31: ['Q860861', 'Q3305213', 'Q220659'],
    acceptTextRe: /\b(sculpture|statue|artifact|monument|rosetta stone|museum|bust\b|relief|terracotta|mural)\b/i,
  },
  'cur-b7-world-sport-pos': {
    acceptP31: ['Q349', 'Q212434'],
    acceptTextRe: /\b(position|goalkeeper|midfielder|striker|quarterback|wide receiver|pitcher|catcher|shortstop|point guard|center)\b/i,
  },
  'cur-b7-board-sport': {
    acceptP31: ['Q349', 'Q18545'],
    acceptTextRe: /\b(ball\b|puck\b|shuttlecock|discus|javelin|shot put|golf ball|baseball|basketball)\b/i,
  },
  'cur-b7-kitchen-herb-cheese-drink-everyday-7': {
    acceptP31: ['Q8142', 'Q41207'],
    acceptTextRe: /\b(currency symbol|coin\b|money|banknote|currency|denomination|shilling|doubloon)\b/i,
  },
};

export function getWikiRuleForPrompt(prompt: PromptItem): WikiRule | null {
  if (CLOSED_CURATED_IDS.has(prompt.id)) {
    return { closedSet: true, acceptP31: [], acceptTextRe: /$^/ };
  }
  if (CLOSED_PROCEDURAL_PREFIXES.some((pre) => prompt.id.startsWith(pre))) {
    return { closedSet: true, acceptP31: [], acceptTextRe: /$^/ };
  }

  if (RULE_TABLE[prompt.id]) {
    return RULE_TABLE[prompt.id];
  }

  const lower = prompt.text.toLowerCase();

  // Procedural & generic animal rules
  if (prompt.id.startsWith('proc-anim-') || /\b(wild animal|species of animal)\b/.test(lower)) {
    let rejectRe: RegExp | undefined;
    let acceptRe = /\b(species of|genus of|mammal|bird|reptile|amphibian|fish|insect|crustacean|mollusk|animal|carnivore|herbivore|omnivore)\b/i;
    if (/\bmammal\b/.test(lower)) {
      acceptRe = /\b(mammal|species of.*(?:bat|rodent|primate|carnivoran|ungulate|whale|cetacean|marsupial))\b/i;
    } else if (/\bbird\b/.test(lower)) {
      acceptRe = /\b(species of bird|bird|passerine|raptor|waterfowl)\b/i;
    } else if (/\breptile\b/.test(lower)) {
      acceptRe = /\b(reptile|snake|lizard|turtle|tortoise|crocodile)\b/i;
    } else if (/\bfish\b/.test(lower)) {
      acceptRe = /\b(species of fish|fish)\b/i;
    }
    if (/\bpolar\b/.test(lower)) rejectRe = undefined;
    return {
      acceptP31: ['Q16521', 'Q729', 'Q7377', 'Q5113', 'Q10811', 'Q152'],
      acceptTextRe: acceptRe,
      rejectTextRe: rejectRe,
    };
  }

  // Fallback pattern rules for other open curated prompts
  if (/holiday or cultural festival/i.test(lower)) {
    return {
      acceptP31: ['Q132241', 'Q1197685'],
      acceptTextRe: /\b(holiday|festival|celebration|observance|feast day)\b/i,
    };
  }
  if (/historical ship/i.test(lower)) {
    return {
      acceptP31: ['Q11446', 'Q1229765'],
      acceptTextRe: /\b(ship|warship|ocean liner|aircraft carrier|frigate|galleon|schooner)\b/i,
    };
  }
  if (/famous battle/i.test(lower)) {
    return {
      acceptP31: ['Q178561'],
      acceptTextRe: /\b(battle of|siege of|military engagement|naval battle)\b/i,
    };
  }
  if (/historic empire, kingdom, or civilization/i.test(lower)) {
    return {
      acceptP31: ['Q3024240', 'Q48349', 'Q11042'],
      acceptTextRe: /\b(empire|kingdom|dynasty|civilization|caliphate|sultanate|republic)\b/i,
    };
  }
  if (/architectural monument or palace/i.test(lower)) {
    return {
      acceptP31: ['Q4989906', 'Q16560', 'Q23413'],
      acceptTextRe: /\b(palace|castle|monument|cathedral|mosque|temple|mausoleum|basilica|citadel)\b/i,
    };
  }
  if (/board-game or tabletop rpg publisher, mechanic, or genre/i.test(lower)) {
    return {
      acceptP31: ['Q131436', 'Q1643932', 'Q11410'],
      acceptTextRe: /\b(board game|tabletop|role-playing game|rpg|game mechanic|deck-building|worker placement)\b/i,
    };
  }
  if (/cooking technique|preparation method/i.test(lower)) {
    return {
      acceptP31: ['Q1039303'],
      acceptTextRe: /\b(cooking|culinary|roasting|frying|braising|baking|grilling|poaching|simmering)\b/i,
    };
  }
  if (/card game|poker hand|card-game term/i.test(lower)) {
    return {
      acceptP31: ['Q142714'],
      acceptTextRe: /\b(card game|poker|playing card|trick-taking|flush|straight|full house|trump)\b/i,
    };
  }
  if (/hockey, baseball, or basketball term/i.test(lower)) {
    return {
      acceptP31: ['Q41466', 'Q5369', 'Q5372'],
      acceptTextRe: /\b(ice hockey|baseball|basketball|hat trick|home run|slam dunk|offside|power play|double play|triple-double)\b/i,
    };
  }
  if (/onomatopoeia|imitat.*sound/i.test(lower)) {
    return {
      acceptP31: ['Q170239'],
      acceptTextRe: /\b(onomatopoeia|sound imitation|interjection|sound word)\b/i,
    };
  }
  if (/human reflex|involuntary action|vocal sound/i.test(lower)) {
    return {
      acceptP31: ['Q179405'],
      acceptTextRe: /\b(reflex|involuntary|yawn|sneeze|hiccup|cough|shiver|blink|swallow)\b/i,
    };
  }
  if (/video game.*item|power-up/i.test(lower)) {
    return {
      acceptP31: ['Q11410', 'Q7889'],
      acceptTextRe: /\b(power-up|video game|item|super mario|legend of zelda|minecraft|pokemon)\b/i,
    };
  }
  if (/city in the world|city outside|world capital/i.test(lower)) {
    return {
      acceptP31: ['Q515', 'Q1549591'],
      acceptTextRe: /\b(city|metropolis|municipality|capital of)\b/i,
    };
  }

  return null;
}

const ANIMAL_TAXON_QIDS = new Set(['Q16521', 'Q729', 'Q1390', 'Q5113', 'Q10811', 'Q7377', 'Q1358', 'Q152', 'Q25364']);
const ANIMAL_TEXT_RE =
  /\b(species|genus|animal|mammal|bird|reptile|amphibian|fish|insect|arachnid|spider|beetle|ant\b|antlion|worm|rodent|squirrel|chipmunk|gopher|lizard|snake|frog|toad|scorpion|fox|cat|owl|crustacean|invertebrate|carnivore|herbivore|omnivore)\b/i;

function extractCandidateYear(candidate: WikiEntityCandidate): number | undefined {
  if (candidate.year !== undefined) return candidate.year;
  const hay = `${candidate.description ?? ''} ${candidate.extract ?? ''}`;
  const m = hay.match(/\b(1[0-9]{3}|20[0-2][0-9])\b/);
  return m ? Number(m[1]) : undefined;
}

export function evaluateWikiEntity(
  rule: WikiRule,
  candidate: WikiEntityCandidate,
  rawInput: string,
  promptText: string,
): AnswerEntry | null {
  if (rule.closedSet) return null;

  const baseTitle = cleanWikiTitle(candidate.title);
  if (!baseTitle) return null;

  // Never accept disambiguation pages or Wikipedia list/meta pages
  const combinedText = [
    candidate.description ?? '',
    candidate.extract ?? '',
    ...(candidate.categories ?? []),
  ].join(' | ');

  if (/^(?:list of|index of|category:|wikipedia:|portal:)/i.test(candidate.title)) {
    return null;
  }
  if (/\b(?:disambiguation page|wikimedia disambiguation|wikimedia list article)\b/i.test(combinedText)) {
    return null;
  }

  if (!isTitleCloseEnough(rawInput, candidate.title, candidate.aliases)) {
    return null;
  }

  // Enforce procedural constraints if any exist on the prompt
  const constraints = parseProceduralConstraints(promptText);
  if (!checkConstraints(baseTitle, constraints)) {
    return null;
  }

  // Enforce negative exclusion constraints
  if (rule.rejectTextRe && rule.rejectTextRe.test(combinedText)) {
    return null;
  }

  // Enforce era / decade / year range if required
  if (rule.yearRange) {
    const yr = extractCandidateYear(candidate);
    if (yr === undefined || yr < rule.yearRange[0] || yr > rule.yearRange[1]) {
      return null;
    }
  }

  const p31Hit = candidate.claimQids.some((q) => rule.acceptP31.includes(q));
  const textHit = rule.acceptTextRe.test(combinedText);
  if (rule.requireTextMatch) {
    if (!textHit) return null;
    const isAnimalPrompt = /\b(animal|creature|mammal|bird|reptile|insect|fish)\b/i.test(promptText);
    if (isAnimalPrompt) {
      const hasAnimalSignal =
        candidate.claimQids.some((q) => ANIMAL_TAXON_QIDS.has(q)) || ANIMAL_TEXT_RE.test(combinedText);
      if (!hasAnimalSignal) return null;
    }
  } else if (!p31Hit && !textHit) {
    return null;
  }

  const tier = sitelinksToTier(candidate.sitelinksCount);
  return {
    display: baseTitle,
    tier,
    aliases: candidate.aliases,
    quip: 'live reef verified · encyclopedia gem',
  };
}

// =========================================================================
// LIVE ZERO-KEY WIKIDATA + WIKIPEDIA VERIFICATION (client-side CORS)
// =========================================================================

const MAX_WIKI_CACHE = 500;
const cache = new Map<string, MatchOutcome | null>();
const inFlight = new Map<string, Promise<MatchOutcome | null>>();

function cacheSet(key: string, value: MatchOutcome | null): void {
  if (cache.size >= MAX_WIKI_CACHE && !cache.has(key)) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(key, value);
}

interface WbSearchHit {
  id: string;
  label?: string;
  description?: string;
  aliases?: string[];
}

interface WpSearchHit {
  pageid: number;
  title: string;
  snippet?: string;
}

const OBVIOUS_JUNK_RE = /^(?:[a-z]{1,2}|asdf|qwerty|zxcv|test|none|nothing|idk|idk what)$/i;
const QID_PROPS = ['P31', 'P279', 'P106', 'P136', 'P179'] as const;
const TIME_PROPS = ['P577', 'P571', 'P585', 'P569'] as const;

async function fetchJsonWithTimeout<T>(url: string, signal: AbortSignal): Promise<T | null> {
  try {
    const res = await fetch(url, { signal });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function verifyWithEncyclopedia(
  prompt: PromptItem,
  rawInput: string,
  timeoutMs = 2600,
  externalSignal?: AbortSignal,
): Promise<MatchOutcome | null> {
  const trimmed = rawInput.trim();
  if (!trimmed || OBVIOUS_JUNK_RE.test(trimmed)) return null;

  const norm = stripArticle(normalizeAnswer(trimmed));
  if (!norm || norm.length < 3 || /^\d+$/.test(norm)) return null;

  const rule = getWikiRuleForPrompt(prompt);
  if (!rule || rule.closedSet) return null;

  const cacheKey = `${prompt.id}::${norm}`;
  if (cache.has(cacheKey)) {
    return cache.get(cacheKey) ?? null;
  }

  if (typeof fetch === 'undefined') return null;
  if (externalSignal?.aborted) return null;

  const existingFlight = inFlight.get(cacheKey);
  if (existingFlight && !externalSignal) {
    return existingFlight;
  }

  const runPromise = (async (): Promise<MatchOutcome | null> => {
    const controller = new AbortController();
    const onExternalAbort = () => controller.abort();
    externalSignal?.addEventListener('abort', onExternalAbort, { once: true });
    const timer = globalThis.setTimeout(() => controller.abort(), timeoutMs);

    try {
      const coreQuery = stripGenericQualifiers(norm);
      const hasDistinctCore = coreQuery.length >= 3 && coreQuery !== norm;

      const wbUrl =
        `https://www.wikidata.org/w/api.php?action=wbsearchentities` +
        `&search=${encodeURIComponent(trimmed)}&language=en&limit=6&format=json&origin=*`;
      const wpUrl =
        `https://en.wikipedia.org/w/api.php?action=query&list=search` +
        `&srsearch=${encodeURIComponent(trimmed)}&srlimit=4&format=json&origin=*`;
      const wbCoreUrl = hasDistinctCore
        ? `https://www.wikidata.org/w/api.php?action=wbsearchentities` +
          `&search=${encodeURIComponent(coreQuery)}&language=en&limit=5&format=json&origin=*`
        : null;

      const [wbData, wpData, wbCoreData] = await Promise.all([
        fetchJsonWithTimeout<{ search?: WbSearchHit[] }>(wbUrl, controller.signal),
        fetchJsonWithTimeout<{ query?: { search?: WpSearchHit[] } }>(wpUrl, controller.signal),
        wbCoreUrl
          ? fetchJsonWithTimeout<{ search?: WbSearchHit[] }>(wbCoreUrl, controller.signal)
          : Promise.resolve(null),
      ]);

      const mergedWb = new Map<string, WbSearchHit>();
      for (const h of [...(wbData?.search ?? []), ...(wbCoreData?.search ?? [])]) {
        if (!mergedWb.has(h.id)) mergedWb.set(h.id, h);
      }

      const wbHits = Array.from(mergedWb.values()).filter((h) =>
        isTitleCloseEnough(trimmed, h.label ?? '', h.aliases),
      );
      const wpHits = (wpData?.query?.search ?? []).filter((h) =>
        isTitleCloseEnough(trimmed, h.title),
      );

      const qidsToFetch = wbHits.slice(0, 5).map((h) => h.id);
      const wpTitlesToFetch = wpHits.slice(0, 3).map((h) => h.title);

      if (qidsToFetch.length === 0 && wpTitlesToFetch.length === 0) {
        return null;
      }

      const candidates: WikiEntityCandidate[] = [];

      const wbEntitiesUrl =
        qidsToFetch.length > 0
          ? `https://www.wikidata.org/w/api.php?action=wbgetentities` +
            `&ids=${encodeURIComponent(qidsToFetch.join('|'))}` +
            `&props=labels|descriptions|aliases|claims|sitelinks&languages=en&format=json&origin=*`
          : null;

      const wpDetailsUrl =
        wpTitlesToFetch.length > 0
          ? `https://en.wikipedia.org/w/api.php?action=query` +
            `&titles=${encodeURIComponent(wpTitlesToFetch.join('|'))}` +
            `&prop=pageprops|description|categories|extracts&exintro=1&explaintext=1&exsentences=4` +
            `&cllimit=25&ppprop=wikibase_item&redirects=1&format=json&origin=*`
          : null;

      type WbEntitiesResp = {
        entities?: Record<
          string,
          {
            id: string;
            labels?: { en?: { value: string } };
            descriptions?: { en?: { value: string } };
            aliases?: { en?: Array<{ value: string }> };
            claims?: Record<
              string,
              Array<{
                mainsnak?: {
                  datavalue?: {
                    type?: string;
                    value?: { id?: string; time?: string };
                  };
                };
              }>
            >;
            sitelinks?: Record<string, unknown>;
          }
        >;
      };

      type WpDetailsResp = {
        query?: {
          pages?: Record<
            string,
            {
              title: string;
              description?: string;
              extract?: string;
              categories?: Array<{ title: string }>;
              pageprops?: { wikibase_item?: string };
            }
          >;
        };
      };

      const [wbEntData, wpDetData] = await Promise.all([
        wbEntitiesUrl ? fetchJsonWithTimeout<WbEntitiesResp>(wbEntitiesUrl, controller.signal) : null,
        wpDetailsUrl ? fetchJsonWithTimeout<WpDetailsResp>(wpDetailsUrl, controller.signal) : null,
      ]);

      const wpPageByQid = new Map<
        string,
        { description?: string; extract?: string; categories: string[] }
      >();

      if (wpDetData?.query?.pages) {
        for (const page of Object.values(wpDetData.query.pages)) {
          if (!page.title) continue;
          const cats = (page.categories ?? []).map((c) => c.title.replace(/^Category:/i, ''));
          const qid = page.pageprops?.wikibase_item;
          if (qid) {
            wpPageByQid.set(qid, {
              description: page.description,
              extract: page.extract,
              categories: cats,
            });
          }
          candidates.push({
            id: qid,
            title: page.title,
            description: page.description,
            extract: page.extract,
            categories: cats,
            claimQids: [],
            sitelinksCount: 35,
          });
        }
      }

      if (wbEntData?.entities) {
        for (const ent of Object.values(wbEntData.entities)) {
          const title = ent.labels?.en?.value;
          if (!title) continue;

          const claimQids: string[] = [];
          for (const prop of QID_PROPS) {
            for (const stmt of ent.claims?.[prop] ?? []) {
              const q = stmt.mainsnak?.datavalue?.value?.id;
              if (q) claimQids.push(q);
            }
          }

          let year: number | undefined;
          for (const timeProp of TIME_PROPS) {
            const t = ent.claims?.[timeProp]?.[0]?.mainsnak?.datavalue?.value?.time;
            if (t) {
              const ym = t.match(/^[+-]?(\d{4})-/);
              if (ym) {
                year = Number(ym[1]);
                break;
              }
            }
          }

          const wpExtra = wpPageByQid.get(ent.id);
          const aliases = (ent.aliases?.en ?? []).map((a) => a.value);
          candidates.push({
            id: ent.id,
            title,
            aliases,
            description: ent.descriptions?.en?.value ?? wpExtra?.description,
            extract: wpExtra?.extract,
            categories: wpExtra?.categories,
            claimQids,
            sitelinksCount: Object.keys(ent.sitelinks ?? {}).length,
            year,
          });
        }
      }

      const sorted = [...candidates].sort((a, b) => {
        const aRich = a.claimQids.length > 0 ? 1 : 0;
        const bRich = b.claimQids.length > 0 ? 1 : 0;
        if (bRich !== aRich) return bRich - aRich;
        return b.sitelinksCount - a.sitelinksCount;
      });

      for (const cand of sorted) {
        const hit = evaluateWikiEntity(rule, cand, trimmed, prompt.text);
        if (hit) {
          const exactSame =
            normalizeAnswer(trimmed) === normalizeAnswer(hit.display);
          const outcome: MatchOutcome = exactSame
            ? { kind: 'match', entry: hit }
            : { kind: 'match', entry: hit, correctedFrom: trimmed };
          cacheSet(cacheKey, outcome);
          return outcome;
        }
      }

      if (wbHits.length > 0 || wpHits.length > 0) {
        cacheSet(cacheKey, null);
      }
      return null;
    } catch {
      return null;
    } finally {
      externalSignal?.removeEventListener('abort', onExternalAbort);
      globalThis.clearTimeout(timer);
    }
  })();

  if (!externalSignal) {
    inFlight.set(cacheKey, runPromise);
  }
  try {
    return await runPromise;
  } finally {
    if (!externalSignal) {
      inFlight.delete(cacheKey);
    }
  }
}

/**
 * Speculative verification: start (or join) a background encyclopedia lookup while
 * the player is still typing, so pressing Enter rarely has to wait on the network.
 */
export function prefetchEncyclopedia(prompt: PromptItem, rawInput: string): void {
  void verifyWithEncyclopedia(prompt, rawInput, 4500).catch(() => null);
}

export type EncyclopediaPeek =
  | { state: 'done'; outcome: MatchOutcome | null }
  | { state: 'pending'; promise: Promise<MatchOutcome | null> }
  | { state: 'none' };

/** Look at what the speculative lookup already knows without starting anything new. */
export function peekEncyclopedia(prompt: PromptItem, rawInput: string): EncyclopediaPeek {
  const trimmed = rawInput.trim();
  if (!trimmed) return { state: 'none' };
  const norm = stripArticle(normalizeAnswer(trimmed));
  const key = `${prompt.id}::${norm}`;
  if (cache.has(key)) return { state: 'done', outcome: cache.get(key) ?? null };
  const flight = inFlight.get(key);
  if (flight) return { state: 'pending', promise: flight };
  return { state: 'none' };
}

/**
 * Resolve an encyclopedia verdict for a submit, never blocking longer than `maxWaitMs`.
 * Joins any in-flight speculative lookup instead of starting a duplicate.
 */
export async function verifyForSubmit(
  prompt: PromptItem,
  rawInput: string,
  maxWaitMs: number,
): Promise<MatchOutcome | null> {
  const peek = peekEncyclopedia(prompt, rawInput);
  if (peek.state === 'done') return peek.outcome;
  const promise =
    peek.state === 'pending' ? peek.promise : verifyWithEncyclopedia(prompt, rawInput, 4500);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const cap = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), maxWaitMs);
  });
  try {
    return await Promise.race([promise.catch(() => null), cap]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}
