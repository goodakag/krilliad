import type { AnswerEntry, MatchOutcome, PromptItem } from './types';

const LEADING_ARTICLE_RE = /^(?:the|a|an)\s+/i;

// UK <-> US, common lexical spelling equivalences, and unambiguous universal clippings
const SPELLING_CANON: Record<string, string> = {
  flavour: 'flavor',
  flavours: 'flavor',
  colour: 'color',
  colours: 'color',
  grey: 'gray',
  doughnut: 'donut',
  doughnuts: 'donut',
  yoghurt: 'yogurt',
  chilli: 'chili',
  chillies: 'chili',
  chilies: 'chili',
  chiles: 'chili',
  theatre: 'theater',
  centre: 'center',
  aluminium: 'aluminum',
  defence: 'defense',
  offence: 'offense',
  cheque: 'check',
  catalogue: 'catalog',
  programme: 'program',
  jewellery: 'jewelry',
  mould: 'mold',
  plough: 'plow',
  sulphur: 'sulfur',
  tyre: 'tire',
  pyjamas: 'pajamas',
  savoury: 'savory',
  liquorice: 'licorice',
  aubergine: 'eggplant',
  courgette: 'zucchini',
  coriander: 'cilantro',
  whisky: 'whiskey',
  barbeque: 'barbecue',
  bbq: 'barbecue',
  catsup: 'ketchup',
  baloney: 'bologna',
  nought: 'naught',
  axe: 'ax',
  cosy: 'cozy',
  sceptic: 'skeptic',
  chequered: 'checkered',
  omelette: 'omelet',
  lasagne: 'lasagna',
  linguini: 'linguine',
  fettucini: 'fettuccine',
  ukelele: 'ukulele',
  ukalele: 'ukulele',
  coliseum: 'colosseum',
  pharoah: 'pharaoh',
  expresso: 'espresso',
  orangutang: 'orangutan',
  // Universal clippings
  sax: 'saxophone',
  synth: 'synthesizer',
  hippo: 'hippopotamus',
  rhino: 'rhinoceros',
  croc: 'crocodile',
  gator: 'alligator',
  chimp: 'chimpanzee',
  mayo: 'mayonnaise',
  guac: 'guacamole',
  deli: 'delicatessen',
  limo: 'limousine',
  fridge: 'refrigerator',
  // Titles / prefixes
  mt: 'mount',
  st: 'saint',
  dr: 'doctor',
  mr: 'mister',
  mrs: 'missus',
  bros: 'brothers',
  jr: 'junior',
  sr: 'senior',
};

const IRREGULAR_SINGULAR: Record<string, string> = {
  mice: 'mouse',
  geese: 'goose',
  teeth: 'tooth',
  feet: 'foot',
  children: 'child',
  men: 'man',
  women: 'woman',
  octopi: 'octopus',
  octopuses: 'octopus',
  cacti: 'cactus',
  fungi: 'fungus',
  foci: 'focus',
  radii: 'radius',
  alumni: 'alumnus',
  wolves: 'wolf',
  knives: 'knife',
  loaves: 'loaf',
  leaves: 'leaf',
  halves: 'half',
  calves: 'calf',
  elves: 'elf',
  shelves: 'shelf',
  thieves: 'thief',
  wives: 'wife',
  lives: 'life',
  oxen: 'ox',
  dice: 'die',
  tomatoes: 'tomato',
  potatoes: 'potato',
  mangoes: 'mango',
  avocados: 'avocado',
  volcanoes: 'volcano',
  heroes: 'hero',
  echoes: 'echo',
  torpedoes: 'torpedo',
  dominoes: 'domino',
  berries: 'berry',
  cherries: 'cherry',
  strawberries: 'strawberry',
  blueberries: 'blueberry',
  raspberries: 'raspberry',
  blackberries: 'blackberry',
  cranberries: 'cranberry',
  anchovies: 'anchovy',
  puppies: 'puppy',
  kitties: 'kitty',
  cookies: 'cookie',
  brownies: 'brownie',
  pastries: 'pastry',
  candies: 'candy',
  countries: 'country',
  cities: 'city',
  movies: 'movie',
  series: 'series',
  species: 'species',
};

// Bidirectional number words & Roman numerals -> canonical Arabic digits
const NUMBER_TO_DIGIT: Record<string, string> = {
  zero: '0',
  one: '1',
  two: '2',
  three: '3',
  four: '4',
  five: '5',
  six: '6',
  seven: '7',
  eight: '8',
  nine: '9',
  ten: '10',
  eleven: '11',
  twelve: '12',
  thirteen: '13',
  fourteen: '14',
  fifteen: '15',
  sixteen: '16',
  seventeen: '17',
  eighteen: '18',
  nineteen: '19',
  twenty: '20',
  thirty: '30',
  forty: '40',
  fifty: '50',
  sixty: '60',
  seventy: '70',
  eighty: '80',
  ninety: '90',
  hundred: '100',
  thousand: '1000',
  first: '1st',
  second: '2nd',
  third: '3rd',
  fourth: '4th',
  fifth: '5th',
  sixth: '6th',
  seventh: '7th',
  eighth: '8th',
  ninth: '9th',
  tenth: '10th',
  // Roman numerals (exclude "i" and "v" and "x" to avoid collisions with letters)
  ii: '2',
  iii: '3',
  iv: '4',
  vi: '6',
  vii: '7',
  viii: '8',
  ix: '9',
  xi: '11',
  xii: '12',
};

// Generic trailing/leading qualifiers people naturally add or omit
// Safety: coreMap marks any stripped form shared by 2+ entries in the same prompt as AMBIGUOUS.
const GENERIC_QUALIFIERS = new Set([
  'market',
  'markets',
  'supermarket',
  'supermarkets',
  'grocery',
  'groceries',
  'store',
  'stores',
  'superstore',
  'superstores',
  'hypermarket',
  'pharmacy',
  'drugstore',
  'food',
  'foods',
  'fresh',
  'farm',
  'farms',
  'farmer',
  'farmers',
  'company',
  'co',
  'corp',
  'inc',
  'brand',
  'chain',
  'restaurant',
  'restaurants',
  'cafe',
  'coffee',
  'house',
  'shop',
  'shoppe',
  'wholesale',
  'club',
  'supercenter',
  'express',
  'pizza',
  'burger',
  'burgers',
  'chicken',
  'taco',
  'tacos',
  'sub',
  'subs',
  'sandwich',
  'sandwiches',
  'donut',
  'donuts',
  'doughnut',
  'doughnuts',
  'wing',
  'wings',
  'bakery',
  'bagel',
  'bagels',
  'grill',
  'kitchen',
  'diner',
  'bistro',
  'tavern',
  'pub',
  'pasta',
  'noodle',
  'noodles',
  'cheese',
  'soup',
  'bread',
  'cake',
  'pie',
  'tea',
  'soda',
  'cola',
  'drink',
  'sauce',
  'dressing',
  'salad',
  'pepper',
  'chili',
  'spice',
  'herb',
  'fruit',
  'berry',
  'vegetable',
  'fish',
  'bird',
  'dog',
  'cat',
  'snake',
  'lizard',
  'spider',
  'beetle',
  'tree',
  'flower',
  'plant',
  'animal',
  'creature',
  'monster',
  'dinosaur',
  'movie',
  'film',
  'game',
  'boardgame',
  'videogame',
  'show',
  'song',
  'band',
  'sport',
  'dance',
  'style',
  'instrument',
  'river',
  'lake',
  'mount',
  'mountain',
  'desert',
  'sea',
  'ocean',
  'island',
  'city',
  'park',
  'museum',
  'stadium',
  'arena',
  'bridge',
  'tower',
  'palace',
  'castle',
  'cathedral',
  'temple',
  'hotel',
  'hotels',
  'resort',
  'resorts',
  'inn',
  'watch',
  'watches',
  'bar',
  'candy',
  'chocolate',
  'cereal',
  'ice',
  'cream',
  'flavor',
  'hat',
  'shoe',
  'shoes',
  'knot',
  'cloud',
  'clouds',
  'rock',
  'mineral',
  'stone',
  'gem',
  'gemstone',
  'constellation',
  'star',
  'moon',
  'probe',
  'telescope',
  'spacecraft',
  'mission',
  'ship',
  'boat',
  'vessel',
  'battle',
  'war',
  'festival',
  'holiday',
  'day',
  'cup',
  'trophy',
  'prize',
  'award',
  'phobia',
  'language',
  'app',
  'platform',
  'console',
  'system',
  'character',
  'villain',
  'hero',
  'god',
  'goddess',
  'play',
  'novel',
  'book',
  'album',
  'edition',
  'classic',
  'original',
]);

const STOP_WORDS = new Set([
  'the',
  'a',
  'an',
  'of',
  'and',
  'in',
  'on',
  'at',
  'to',
  'de',
  'la',
  'le',
  'du',
  'el',
  'al',
]);

// QWERTY physical key coordinates (row, col with staggered row offsets)
const QWERTY_COORDS: Record<string, [number, number]> = {};
const QWERTY_ROWS = ['1234567890', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const ROW_STAGGER = [0, 0.35, 0.65, 1.15];
QWERTY_ROWS.forEach((rowStr, r) => {
  for (let c = 0; c < rowStr.length; c++) {
    QWERTY_COORDS[rowStr[c]] = [r, c + ROW_STAGGER[r]];
  }
});

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u', 'y']);

const PHONETIC_PAIR_SET = new Set([
  'ck', 'kc', 'cs', 'sc', 'sz', 'zs', 'fv', 'vf', 'gj', 'jg',
  'mn', 'nm', 'bp', 'pb', 'dt', 'td', 'wv', 'vw', 'xz', 'zx',
  'kx', 'xk', 'kq', 'qk', 'cq', 'qc', 'fp', 'pf',
]);

// Same-class vowel pairs (front: e/i/y, back: o/u, open: a/e/u in unstressed syllables)
const CLOSE_VOWEL_PAIR_SET = new Set([
  'ei', 'ie', 'ey', 'ye', 'iy', 'yi',
  'ou', 'uo',
  'ae', 'ea', 'au', 'ua', 'ai', 'ia', 'ao', 'oa',
]);

function qwertyDistance(a: string, b: string): number {
  const ca = QWERTY_COORDS[a];
  const cb = QWERTY_COORDS[b];
  if (!ca || !cb) return 9;
  return Math.hypot(ca[0] - cb[0], ca[1] - cb[1]);
}

function substitutionCost(a: string, b: string, isFirstChar: boolean): number {
  if (a === b) return 0;
  const pair = a + b;
  const kDist = qwertyDistance(a, b);
  const bothVowels = VOWELS.has(a) && VOWELS.has(b);
  const phoneticPair = PHONETIC_PAIR_SET.has(pair);

  let cost: number;
  if (kDist <= 1.28) {
    // Immediate QWERTY neighbor including staggered diagonal neighbors (s/e, d/r, f/t, g/y, h/u, j/i, k/o, l/p)
    cost = 0.44;
  } else if (bothVowels) {
    // Same-class vowel pairs (e/i/y, o/u) are cheaper than distant vowel swaps (e/o, i/o)
    cost = CLOSE_VOWEL_PAIR_SET.has(pair) ? 0.44 : 0.68;
  } else if (phoneticPair) {
    cost = 0.5;
  } else if (kDist <= 2.15) {
    cost = 0.78;
  } else {
    cost = 1.15;
  }

  // First letter is rarely mistyped unless QWERTY neighbor or phonetic twin (c/k, c/s, f/p, g/j)
  if (isFirstChar && !phoneticPair && kDist > 1.28) {
    cost += 0.38;
  }
  return cost;
}

function insertionOrDeletionCost(str: string, idx: number): number {
  const ch = str[idx];
  // Doubled letter omission/insertion (e.g. brocoli/broccoli, spagetti/spaghetti, ches/chess, capucino/cappuccino)
  if ((idx > 0 && str[idx - 1] === ch) || (idx + 1 < str.length && str[idx + 1] === ch)) {
    return 0.26;
  }
  // Silent / weak 'h' after g, p, c, r, t, w, s, d, k (spaghetti, chihuahua, piranha, rhythm, yogurt)
  if (ch === 'h' && idx > 0 && /[gpcrtwsdk]/.test(str[idx - 1])) {
    return 0.32;
  }
  // Silent leading p before t/s (pterodactyl, psychology), k before n, w before r, g before n
  if (
    idx === 0 &&
    idx + 1 < str.length &&
    ((ch === 'p' && /[ts]/.test(str[1])) ||
      (ch === 'k' && str[1] === 'n') ||
      (ch === 'w' && str[1] === 'r') ||
      (ch === 'g' && str[1] === 'n'))
  ) {
    return 0.32;
  }
  // Space insertion/deletion
  if (ch === ' ') return 0.2;
  // Medial vowel omission/insertion (e.g. catn/catan, sqid/squid, walrs/walrus, devl/devil, choclate/chocolate)
  if (VOWELS.has(ch) && idx > 0 && idx < str.length - 1) {
    return 0.54;
  }
  // Trailing silent 'e' or final vowel (e.g. flut/flute, obo/oboe, pian/piano, creme/crem)
  if (VOWELS.has(ch) && idx === str.length - 1 && str.length >= 4) {
    return 0.5;
  }
  return 0.94;
}

/**
 * Keyboard-, phonetic-, and doubled-letter-aware Damerau-Levenshtein distance.
 */
export function weightedEditDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[][] = Array.from({ length: m + 1 }, () => Array<number>(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    dp[i][0] = dp[i - 1][0] + insertionOrDeletionCost(a, i - 1);
  }
  for (let j = 1; j <= n; j++) {
    dp[0][j] = dp[0][j - 1] + insertionOrDeletionCost(b, j - 1);
  }

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const delCost = dp[i - 1][j] + insertionOrDeletionCost(a, i - 1);
      const insCost = dp[i][j - 1] + insertionOrDeletionCost(b, j - 1);
      const subCost = dp[i - 1][j - 1] + substitutionCost(a[i - 1], b[j - 1], i === 1 && j === 1);
      let val = Math.min(delCost, insCost, subCost);
      // Adjacent character transposition (e.g. "zues", "alid", "ldil", "hrap", "riks", "freind")
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + 0.42);
      }
      dp[i][j] = val;
    }
  }
  return dp[m][n];
}

export function normalizeAnswer(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[æÆ]/g, 'ae')
    .replace(/[œŒ]/g, 'oe')
    .replace(/ß/g, 'ss')
    .replace(/[øØ]/g, 'o')
    .replace(/[łŁ]/g, 'l')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/\+/g, ' and ')
    // Normalize "'n'", "'n ", " n " conjunctions (e.g. "Stop 'n Shop", "In-N-Out", "Steak 'n Shake", "Mac n Cheese")
    .replace(/(?<=[a-z0-9])['’`\- ]+n['’`\- ]+(?=[a-z0-9])/g, ' and ')
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function stripArticle(norm: string): string {
  return norm.replace(LEADING_ARTICLE_RE, '').trim();
}

/**
 * Splits glued letter-digit boundaries ("connect4" -> "connect 4", "7eleven" -> "7 eleven")
 * and canonicalizes number words + Roman numerals -> digits ("connect four" -> "connect 4").
 */
function normalizeNumbers(norm: string): string {
  const splitDigits = norm
    .replace(/([a-z])(\d)/g, '$1 $2')
    .replace(/(\d)([a-z])/g, '$1 $2');
  return splitDigits
    .split(' ')
    .filter(Boolean)
    .map((tok) => NUMBER_TO_DIGIT[tok] ?? tok)
    .join(' ');
}

function singularizeToken(word: string): string {
  if (IRREGULAR_SINGULAR[word]) return IRREGULAR_SINGULAR[word];
  if (SPELLING_CANON[word]) return SPELLING_CANON[word];
  if (word.length <= 3) return word;
  if (word.endsWith('ies') && word.length > 4) return `${word.slice(0, -3)}y`;
  if (word.endsWith('es') && /(ches|shes|xes|zes|sses)$/.test(word)) {
    return word.slice(0, -2);
  }
  if (
    word.endsWith('s') &&
    !word.endsWith('ss') &&
    !word.endsWith('us') &&
    !word.endsWith('is') &&
    !word.endsWith('os')
  ) {
    return word.slice(0, -1);
  }
  return word;
}

function canonicalizeToken(word: string): string {
  const spelled = SPELLING_CANON[word] ?? word;
  const nummed = NUMBER_TO_DIGIT[spelled] ?? spelled;
  const sing = singularizeToken(nummed);
  return SPELLING_CANON[sing] ?? sing;
}

export function normalizeSingular(norm: string): string {
  return normalizeNumbers(norm)
    .split(' ')
    .filter(Boolean)
    .map(canonicalizeToken)
    .join(' ');
}

/**
 * Preserves trailing -s on words (critical for proper nouns / short -s words like
 * "Ares", "Chess", "Drums", "Mars", "Jaws", "Loblaws", "Sobeys") while applying
 * spelling & number canonicalization.
 */
function normalizeKeepRawPlural(norm: string): string {
  return normalizeNumbers(norm)
    .split(' ')
    .filter(Boolean)
    .map((tok) => {
      const s = SPELLING_CANON[tok] ?? tok;
      return NUMBER_TO_DIGIT[s] ?? s;
    })
    .join(' ');
}

function dropConnectors(norm: string): string {
  const tokens = norm.split(' ').filter((t) => t && t !== 'and' && t !== 'n' && t !== 'of');
  return tokens.length > 0 ? tokens.join(' ') : norm;
}

function compactForm(norm: string): string {
  return norm.replace(/\s+/g, '');
}

/**
 * Strips generic category nouns (e.g., "market", "pizza", "lizard", "mount", "cheese")
 * when at least one substantive token remains.
 */
function stripGenericQualifiers(norm: string): string {
  const tokens = norm.split(' ').filter(Boolean);
  if (tokens.length <= 1) return norm;
  const kept = tokens.filter((t) => !GENERIC_QUALIFIERS.has(t) && !STOP_WORDS.has(t));
  if (kept.length === 0) return norm;
  return kept.join(' ');
}

/**
 * 3-vowel-class Metaphone-Plus phonetic encoder (primary English + borrowed).
 * Distinguishes back vowels (O = o/u), front vowels (E = e/i/y), and open vowels (A = a)
 * so real phonetic twins match ("floot"="flute", "aris"="ares", "zukeeni"="zucchini",
 * "chiwawa"="chihuahua") while distinct words stay apart ("bear"!="boar").
 */
function encodeWordPhonetic(raw: string, alt: boolean): string {
  let w = SPELLING_CANON[raw] ?? raw;
  if (w.length <= 2) return w;

  // Silent starting clusters
  w = w
    .replace(/^(?:kn|gn|pn|ps|pt)/, (m) => m[1])
    .replace(/^wr/, 'r')
    .replace(/^wh/, 'w')
    .replace(/^x/, 's');

  // Drop silent trailing 'e' on >= 4-letter words before vowel class collapse
  if (w.length >= 4 && w.endsWith('e') && !/(?:ee|ie|oe|ye|ae)$/.test(w)) {
    w = w.slice(0, -1);
  }

  // Digraphs & borrowed-language rules
  w = w
    .replace(/tch/g, 'X')
    .replace(/sch/g, 'X')
    .replace(/ph/g, 'f')
    .replace(/ck/g, 'k')
    .replace(/cch/g, 'k') // zucchini, gnocchi
    .replace(/gu(?=[aeiouy])/g, 'gw') // iguana -> igwana
    .replace(/hu(?=[aeiouy])/g, 'w') // chihuahua -> chiwawa
    .replace(/qu/g, alt ? 'k' : 'kw'); // quinoa/quiche vs squid

  if (alt) {
    // Alternate Italian / Greek / Spanish / French pronunciation layer
    w = w
      .replace(/cc(?=[eiy])/g, 'X') // cappuccino, fettuccine, focaccia
      .replace(/c(?=[eiy])/g, 'X') // cello -> chelo, ciabatta
      .replace(/gn(?=[aeiouy])/g, 'n') // gnocchi -> noki, lasagna
      .replace(/ny(?=[aou])/g, 'n') // nyoki -> gnocchi
      .replace(/ch/g, 'k') // tyche -> tike, chameleon, chord, orchid, loch
      .replace(/(?<=[ia])ll(?=[ao])|(?<=e)ll(?=a)/g, 'y') // tortilla, quesadilla, paella
      .replace(/j/g, 'h'); // jalapeno -> halapeno
  } else {
    w = w
      .replace(/sc(?=[eiy])/g, 's')
      .replace(/cc(?=[eiy])/g, 'ks')
      .replace(/c(?=[eiy])/g, 's')
      .replace(/gn$/g, 'n')
      .replace(/gn(?=[aeiouy])/g, 'n')
      .replace(/sh|ch|ti(?=o)|ci(?=a|o)/g, 'X')
      .replace(/j/g, 'g');
  }

  w = w
    .replace(/c/g, 'k')
    .replace(/gh(?=[aeiouy])/g, 'g')
    .replace(/gh/g, '') // spaghetti, dough, night
    .replace(/kn/g, 'n')
    .replace(/mb$/g, 'm')
    .replace(/x/g, 'ks')
    .replace(/z/g, 's')
    .replace(/v/g, 'f')
    .replace(/dge/g, 'g')
    .replace(/th/g, 'T')
    .replace(/rh/g, 'r')
    .replace(/h/g, '');

  // 3-vowel-class normalization
  w = w
    .replace(/oe$/g, 'O') // dingoe, banjoe, heroe, potatoe -> "oh"
    .replace(/oo|ou|ow(?=[a-z])|au|ew|ue|ui/g, 'O')
    .replace(/ee|ea|ie|ei|ae|oe/g, 'E')
    .replace(/[ou]+/g, 'O')
    .replace(/[eiy]+/g, 'E')
    .replace(/a+/g, 'A');

  // Collapse repeated consecutive characters
  w = w.replace(/(.)\1+/g, '$1');
  return w;
}

export function phoneticKey(norm: string): string {
  return norm
    .split(' ')
    .filter(Boolean)
    .map((tok) => encodeWordPhonetic(tok, false))
    .join(' ');
}

function phoneticAltKey(norm: string): string {
  return norm
    .split(' ')
    .filter(Boolean)
    .map((tok) => encodeWordPhonetic(tok, true))
    .join(' ');
}

/**
 * Consonant skeleton: preserves a leading 'V' if vowel-initial, then emits only
 * canonical phonetic consonants (deduplicated).
 * Catches vowel omissions & insertions cleanly ("catn"="catan", "sqid"="squid",
 * "walrs"="walrus", "lidel"="lidl", "trget"="target", "hefestus"="hephaestus").
 */
function consonantSkeleton(phonStr: string): string {
  return phonStr
    .split(' ')
    .filter(Boolean)
    .map((w) => {
      const lead = /^[AEO]/.test(w) ? 'V' : '';
      const cons = w.replace(/[AEO]/g, '').replace(/(.)\1+/g, '$1');
      return lead + cons;
    })
    .join('');
}

function charNgrams(str: string, n: number): Set<string> {
  const padded = `^${str}$`;
  const out = new Set<string>();
  if (padded.length < n) {
    out.add(padded);
    return out;
  }
  for (let i = 0; i <= padded.length - n; i++) {
    out.add(padded.slice(i, i + n));
  }
  return out;
}

function diceSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  for (const g of a) {
    if (b.has(g)) inter += 1;
  }
  return (2 * inter) / (a.size + b.size);
}

export function damerauLevenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[][] = Array.from({ length: m + 1 }, () => Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost,
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
    }
  }
  return dp[m][n];
}

function isSingleAdjacentSwap(a: string, b: string): boolean {
  if (a.length !== b.length || a.length < 4) return false;
  const diffs: number[] = [];
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) {
      diffs.push(i);
      if (diffs.length > 2) return false;
    }
  }
  return (
    diffs.length === 2 &&
    diffs[1] === diffs[0] + 1 &&
    a[diffs[0]] === b[diffs[1]] &&
    a[diffs[1]] === b[diffs[0]]
  );
}

function isSubsequence(shorter: string, longer: string): boolean {
  let i = 0;
  for (let j = 0; j < longer.length && i < shorter.length; j++) {
    if (shorter[i] === longer[j]) i += 1;
  }
  return i === shorter.length;
}

function sameCharBag(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  const counts = new Map<string, number>();
  for (let i = 0; i < a.length; i++) {
    counts.set(a[i], (counts.get(a[i]) ?? 0) + 1);
  }
  for (let i = 0; i < b.length; i++) {
    const n = counts.get(b[i]);
    if (!n) return false;
    counts.set(b[i], n - 1);
  }
  return true;
}

function firstInitialCompatible(a: string, b: string): boolean {
  if (!a || !b) return false;
  if (a[0] === b[0]) return true;
  if (PHONETIC_PAIR_SET.has(a[0] + b[0])) return true;
  // Silent-leading letter pairs (kn->n, gn->n, pn->n, ps->s, pt->t, wr->r, x->z/s, h->vowel)
  if ((b.startsWith('kn') || b.startsWith('gn') || b.startsWith('pn')) && a[0] === 'n') return true;
  if ((a.startsWith('kn') || a.startsWith('gn') || a.startsWith('pn')) && b[0] === 'n') return true;
  if (b.startsWith('pt') && a[0] === 't') return true;
  if (b.startsWith('ps') && a[0] === 's') return true;
  if (b.startsWith('ph') && a[0] === 'f') return true;
  if (a.startsWith('ph') && b[0] === 'f') return true;
  if (b.startsWith('wr') && a[0] === 'r') return true;
  if (b.startsWith('x') && (a[0] === 'z' || a[0] === 's')) return true;
  if (a.startsWith('x') && (b[0] === 'z' || b[0] === 's')) return true;
  if (b.startsWith('j') && a[0] === 'h') return true;
  if (a.startsWith('j') && b[0] === 'h') return true;
  if (b.startsWith('c') && (a[0] === 'k' || a[0] === 's')) return true;
  if (a.startsWith('c') && (b[0] === 'k' || b[0] === 's')) return true;
  return false;
}

interface CandidateKey {
  key: string;
  compact: string;
  phonetic: string;
  phoneticCompact: string;
  phoneticAltCompact: string;
  skeleton: string;
  skeletonAlt: string;
  tokens: string[];
  bigrams: Set<string>;
  trigrams: Set<string>;
  entry: AnswerEntry;
}

interface IndexedPrompt {
  exactMap: Map<string, AnswerEntry>;
  compactMap: Map<string, AnswerEntry>;
  coreMap: Map<string, AnswerEntry | 'AMBIGUOUS'>;
  candidates: CandidateKey[];
}

const promptIndexCache = new WeakMap<PromptItem, IndexedPrompt>();

function getIndexedPrompt(prompt: PromptItem): IndexedPrompt {
  const cached = promptIndexCache.get(prompt);
  if (cached) return cached;

  const exactMap = new Map<string, AnswerEntry>();
  const compactMap = new Map<string, AnswerEntry>();
  const coreMap = new Map<string, AnswerEntry | 'AMBIGUOUS'>();
  const candidates: CandidateKey[] = [];
  const seenCandidateKeys = new Set<string>();

  const registerCore = (core: string, entry: AnswerEntry) => {
    if (core.length < 3) return;
    const prev = coreMap.get(core);
    if (!prev) {
      coreMap.set(core, entry);
    } else if (prev !== entry) {
      coreMap.set(core, 'AMBIGUOUS');
    }
  };

  const registerKey = (rawKey: string, entry: AnswerEntry) => {
    const norm = normalizeAnswer(rawKey);
    if (!norm) return;
    const noArt = stripArticle(norm);
    const keepPlural = normalizeKeepRawPlural(noArt);
    const sing = normalizeSingular(norm);
    const singNoArt = normalizeSingular(noArt);
    const noConn = dropConnectors(singNoArt);
    const noConnRaw = dropConnectors(keepPlural);
    const stripped = stripGenericQualifiers(singNoArt);
    const strippedRaw = stripGenericQualifiers(keepPlural);

    const exactVariants = new Set<string>([
      norm,
      noArt,
      keepPlural,
      sing,
      singNoArt,
      noConn,
      noConnRaw,
    ]);

    for (const v of exactVariants) {
      if (!v) continue;
      if (!exactMap.has(v)) exactMap.set(v, entry);
      const comp = compactForm(v);
      if (comp.length >= 2 && !compactMap.has(comp)) {
        compactMap.set(comp, entry);
      }
    }

    if (stripped && stripped !== singNoArt) {
      registerCore(stripped, entry);
      registerCore(compactForm(stripped), entry);
    }
    if (strippedRaw && strippedRaw !== keepPlural) {
      registerCore(strippedRaw, entry);
      registerCore(compactForm(strippedRaw), entry);
    }
    registerCore(singNoArt, entry);
    registerCore(keepPlural, entry);

    // Register BOTH raw-plural and singular forms as fuzzy candidates
    // (critical so "Ares", "Chess", "Drums", "Walrus", "Loblaws" keep their real length & spelling)
    const fuzzyForms = new Set<string>([keepPlural, singNoArt, noArt]);
    if (noConn && noConn !== singNoArt) fuzzyForms.add(noConn);
    if (stripped && stripped.length >= 4) fuzzyForms.add(stripped);

    for (const key of fuzzyForms) {
      if (!key || seenCandidateKeys.has(`${entry.display}::${key}`)) continue;
      seenCandidateKeys.add(`${entry.display}::${key}`);
      const compact = compactForm(key);
      const phon = phoneticKey(key);
      const phonAlt = phoneticAltKey(key);
      const tokens = key.split(' ').filter((t) => t && !STOP_WORDS.has(t));
      candidates.push({
        key,
        compact,
        phonetic: phon,
        phoneticCompact: compactForm(phon),
        phoneticAltCompact: compactForm(phonAlt),
        skeleton: consonantSkeleton(phon),
        skeletonAlt: consonantSkeleton(phonAlt),
        tokens: tokens.length > 0 ? tokens : key.split(' ').filter(Boolean),
        bigrams: charNgrams(compact, 2),
        trigrams: charNgrams(compact, 3),
        entry,
      });
    }
  };

  for (const entry of prompt.answers) {
    registerKey(entry.display, entry);
    if (entry.aliases) {
      for (const alias of entry.aliases) {
        registerKey(alias, entry);
      }
    }
  }

  const indexed = { exactMap, compactMap, coreMap, candidates };
  promptIndexCache.set(prompt, indexed);
  return indexed;
}

function scoreTokenAlignment(probeTokens: string[], candTokens: string[]): number {
  if (probeTokens.length === 0 || candTokens.length === 0) return 0;
  if (Math.abs(probeTokens.length - candTokens.length) > 1) return 0;

  const used = new Set<number>();
  let totalSim = 0;

  for (const pt of probeTokens) {
    let bestIdx = -1;
    let bestSim = 0;
    const ptPhon = compactForm(phoneticKey(pt));
    const ptAlt = compactForm(phoneticAltKey(pt));
    const ptSkel = consonantSkeleton(phoneticKey(pt));

    for (let j = 0; j < candTokens.length; j++) {
      if (used.has(j)) continue;
      const ct = candTokens[j];
      const maxL = Math.max(pt.length, ct.length);
      const wDist = weightedEditDistance(pt, ct);
      let sim = Math.max(0, 1 - wDist / maxL);

      const ctPhon = compactForm(phoneticKey(ct));
      const ctAlt = compactForm(phoneticAltKey(ct));
      const ctSkel = consonantSkeleton(phoneticKey(ct));

      if (
        (ptPhon.length >= 3 && (ptPhon === ctPhon || ptPhon === ctAlt || ptAlt === ctPhon || ptAlt === ctAlt)) ||
        (ptSkel.length >= 3 && ptSkel === ctSkel && firstInitialCompatible(pt, ct))
      ) {
        sim = Math.max(sim, 0.92);
      } else if (isSingleAdjacentSwap(pt, ct)) {
        sim = Math.max(sim, 0.92);
      }
      if (sim > bestSim) {
        bestSim = sim;
        bestIdx = j;
      }
    }
    if (bestIdx >= 0 && bestSim >= 0.55) {
      used.add(bestIdx);
      totalSim += bestSim;
    }
  }

  const denom = Math.max(probeTokens.length, candTokens.length);
  return totalSim / denom;
}

interface ProbeBundle {
  raw: string;
  compact: string;
  phonCompact: string;
  phonAltCompact: string;
  skeleton: string;
  skeletonAlt: string;
  tokens: string[];
  bigrams: Set<string>;
  trigrams: Set<string>;
}

function buildProbeBundle(text: string): ProbeBundle {
  const compact = compactForm(text);
  const phon = phoneticKey(text);
  const phonAlt = phoneticAltKey(text);
  const filteredTokens = text.split(' ').filter((t) => t && !STOP_WORDS.has(t));
  return {
    raw: text,
    compact,
    phonCompact: compactForm(phon),
    phonAltCompact: compactForm(phonAlt),
    skeleton: consonantSkeleton(phon),
    skeletonAlt: consonantSkeleton(phonAlt),
    tokens: filteredTokens.length > 0 ? filteredTokens : text.split(' ').filter(Boolean),
    bigrams: charNgrams(compact, 2),
    trigrams: charNgrams(compact, 3),
  };
}

interface ScoredCandidate {
  entry: AnswerEntry;
  confidence: number;
  wDist: number;
  rawDist: number;
  phonExact: boolean;
  firstAgree: boolean;
  keyLen: number;
}

/**
 * Multi-signal client-side autocorrect scorer:
 *  - Keyboard-staggered, phonetic, and doubled-letter weighted edit distance
 *  - 3-vowel-class Double-Metaphone-Plus + consonant skeleton alignment
 *  - Exact short-word transposition, doubled-letter, 1-char deletion, and 2-swap anagram rules
 *  - Character n-gram Dice overlap (scaled cleanly by length so 4-letter swaps aren't penalized)
 *  - Multi-word token alignment
 *  - Strict anti-false-positive guards ("lowes"!="loblaws", "bear"!="boar", "iran"!="iraq")
 */
function evaluateCandidate(probe: ProbeBundle, cand: CandidateKey): ScoredCandidate | null {
  const pLen = probe.compact.length;
  const cLen = cand.compact.length;
  const minLen = Math.min(pLen, cLen);
  const maxLen = Math.max(pLen, cLen);

  // Ultra-short 3-char probe: ONLY match 4-char answer with silent trailing 'e' or doubled end
  // (e.g., "obo"->"oboe", "clu"->"clue", "bas"->"bass"). Never fuzzy-match arbitrary 3-char words.
  if (pLen < 4 || cLen < 4) {
    if (
      pLen === 3 &&
      cLen === 4 &&
      (cand.compact === `${probe.compact}e` || cand.compact === `${probe.compact}${probe.compact[2]}`)
    ) {
      return {
        entry: cand.entry,
        confidence: 0.86,
        wDist: 0.4,
        rawDist: 1,
        phonExact: true,
        firstAgree: true,
        keyLen: cLen,
      };
    }
    // 4-char doubled-letter typo of 3-char answer ("unoo"->"uno")
    if (pLen === 4 && cLen === 3 && damerauLevenshtein(probe.compact, cand.compact) === 1) {
      const wD = weightedEditDistance(probe.compact, cand.compact);
      if (wD <= 0.3 && probe.compact[0] === cand.compact[0]) {
        return {
          entry: cand.entry,
          confidence: 0.9,
          wDist: wD,
          rawDist: 1,
          phonExact: true,
          firstAgree: true,
          keyLen: cLen,
        };
      }
    }
    return null;
  }

  // Quick length-ratio pre-filter
  if (minLen / maxLen < 0.56) return null;
  if (Math.abs(pLen - cLen) > Math.max(2, Math.ceil(maxLen * 0.35))) {
    return null;
  }

  const wDist = weightedEditDistance(probe.compact, cand.compact);
  const rawDist = damerauLevenshtein(probe.compact, cand.compact);
  const firstAgree = firstInitialCompatible(probe.compact, cand.compact);

  // Phonetic & skeleton agreement across primary + alternate encodings
  const phonExact =
    (probe.phonCompact.length >= 2 &&
      (probe.phonCompact === cand.phoneticCompact ||
        probe.phonCompact === cand.phoneticAltCompact)) ||
    (probe.phonAltCompact.length >= 2 &&
      (probe.phonAltCompact === cand.phoneticCompact ||
        probe.phonAltCompact === cand.phoneticAltCompact));

  const skelExact =
    (probe.skeleton.length >= 3 &&
      (probe.skeleton === cand.skeleton || probe.skeleton === cand.skeletonAlt)) ||
    (probe.skeletonAlt.length >= 3 &&
      (probe.skeletonAlt === cand.skeleton || probe.skeletonAlt === cand.skeletonAlt));

  const singleSwap = isSingleAdjacentSwap(probe.compact, cand.compact);
  const doubledEdit = rawDist === 1 && wDist <= 0.3;
  const singleDeletion =
    cLen === pLen + 1 && isSubsequence(probe.compact, cand.compact) && probe.compact[0] === cand.compact[0];
  const singleInsertion =
    pLen === cLen + 1 && isSubsequence(cand.compact, probe.compact) && probe.compact[0] === cand.compact[0];
  const twoSwapAnagram =
    maxLen >= 5 && rawDist === 2 && firstAgree && sameCharBag(probe.compact, cand.compact);

  // Length-tier precision gate
  if (maxLen <= 5) {
    const sameFirst = probe.compact[0] === cand.compact[0];
    const phonTwin = phonExact && sameFirst && wDist / maxLen <= 0.54;
    const skelTwin = skelExact && sameFirst && (singleDeletion || singleInsertion || wDist <= 1.15);
    const fatFinger = rawDist === 1 && wDist <= 0.54;
    const safeDeletion =
      singleDeletion &&
      (wDist <= 0.6 || (pLen >= 4 && probe.compact[pLen - 1] === cand.compact[cLen - 1] && probe.compact.length >= 4 && !/^(bass|cat|dog|car|bar|bat|hat|rat|pan|pen|pin|pot|lot|hot|rot|cot|dot|got|not|bit|fit|hit|kit|lit|pit|sit|wit|big|dig|fig|gig|jig|pig|rig|wig|bag|gag|lag|nag|rag|sag|tag|wag|bad|dad|fad|had|lad|mad|pad|rad|sad|bed|fed|led|red|wed|bet|get|jet|let|met|net|pet|set|vet|wet|yet)$/.test(probe.compact)));

    const safeInsertion = singleInsertion && wDist <= 0.62;
    if (!singleSwap && !doubledEdit && !phonTwin && !skelTwin && !fatFinger && !safeDeletion && !safeInsertion && !twoSwapAnagram) {
      return null;
    }
  } else if (maxLen <= 6) {
    const phonTwin = (phonExact || skelExact) && firstAgree && wDist / maxLen <= 0.48;
    if (
      !singleSwap &&
      !doubledEdit &&
      !singleDeletion &&
      !(singleInsertion && wDist <= 0.62) &&
      !twoSwapAnagram &&
      !phonTwin &&
      (wDist > 1.15 || rawDist > 2)
    ) {
      return null;
    }
  } else {
    const maxWeighted = Math.min(2.75, maxLen * 0.31);
    const phonDistCheck =
      probe.phonCompact.length >= 4 && cand.phoneticCompact.length >= 4
        ? damerauLevenshtein(probe.phonCompact, cand.phoneticCompact)
        : 99;
    if (wDist > maxWeighted && !phonExact && !skelExact && !twoSwapAnagram && phonDistCheck > 1) {
      return null;
    }
  }

  // Feature 1: Weighted edit similarity
  const editSim = Math.max(0, 1 - wDist / maxLen);

  // Feature 2: Best phonetic similarity across primary/alt
  const bestPhonDist = Math.min(
    damerauLevenshtein(probe.phonCompact, cand.phoneticCompact),
    damerauLevenshtein(probe.phonCompact, cand.phoneticAltCompact),
    damerauLevenshtein(probe.phonAltCompact, cand.phoneticCompact),
    damerauLevenshtein(probe.phonAltCompact, cand.phoneticAltCompact),
  );
  const maxPhon = Math.max(probe.phonCompact.length, cand.phoneticCompact.length, 1);
  const phonSim = phonExact ? 1 : Math.max(0, 1 - bestPhonDist / maxPhon);

  // Feature 3: Character n-gram similarity
  const biSim = diceSimilarity(probe.bigrams, cand.bigrams);
  const triSim = diceSimilarity(probe.trigrams, cand.trigrams);
  const ngramSim = maxLen <= 5 ? biSim : 0.45 * biSim + 0.55 * triSim;

  // Feature 4: Multi-word token alignment
  const tokenSim =
    probe.tokens.length > 1 || cand.tokens.length > 1
      ? scoreTokenAlignment(probe.tokens, cand.tokens)
      : editSim;

  // Calibrated base confidence
  let confidence =
    0.44 * editSim +
    0.24 * phonSim +
    0.16 * ngramSim +
    0.12 * tokenSim +
    0.04 * (firstAgree ? 1 : 0);

  // High-certainty structural boosts (exact typo patterns)
  if (singleSwap) {
    // e.g. "zues"->"zeus", "alid"->"aldi", "ldil"->"lidl", "hrap"->"harp", "riks"->"risk", "tagret"->"target"
    confidence = Math.max(confidence, 0.92);
  }
  if (doubledEdit) {
    // e.g. "ches"->"chess", "aldii"->"aldi", "lidll"->"lidl", "crabb"->"crab", "sory"->"sorry"
    confidence = Math.max(confidence, 0.91);
  }
  if (singleDeletion) {
    // e.g. "targe"->"target", "drus"->"drums", "catn"->"catan", "sqid"->"squid", "walrs"->"walrus", "loblas"->"loblaws"
    confidence = Math.max(confidence, wDist <= 0.6 ? 0.88 : 0.84);
  }
  if (singleInsertion && wDist <= 0.62) {
    // e.g. "dingoe"->"dingo", "banjoe"->"banjo", "aldie"->"aldi", "tomatoe"->"tomato"
    confidence = Math.max(confidence, 0.9);
  }
  if (twoSwapAnagram) {
    // e.g. "tagert"->"target", "pengiun"->"penguin", "sprotus"->"sprouts"
    confidence = Math.max(confidence, 0.88);
  }
  if (phonExact && firstAgree && wDist / maxLen <= 0.54) {
    // e.g. "floot"->"flute", "chelo"->"cello", "nyoki"->"gnocchi", "tike"->"tyche", "aris"->"ares", "chiwawa"->"chihuahua"
    confidence = Math.max(confidence, maxLen >= 5 ? 0.88 : 0.85);
  }
  if (
    skelExact &&
    firstAgree &&
    !(minLen <= 4 && rawDist >= 3) &&
    (wDist / maxLen <= 0.42 || singleDeletion || singleInsertion)
  ) {
    // e.g. "lidel"->"lidl", "igwana"->"iguana", "catn"->"catan", "walrs"->"walrus", "hefestus"->"hephaestus"
    confidence = Math.max(confidence, Math.max(0.8, 0.9 - (wDist / maxLen) * 0.25));
  }
  if (rawDist === 1 && wDist <= 0.48 && maxLen >= 4) {
    // Single QWERTY-adjacent fat-finger ("chees"->"chess", "aldy"->"aldi")
    confidence = Math.max(confidence, 0.89);
  }

  // Penalize high raw edit ratio if neither phonetic nor skeleton matched (blocks "lowes"->"loblaws")
  if (!phonExact && !skelExact && !twoSwapAnagram && rawDist / maxLen > 0.34 && wDist > 1.2) {
    confidence -= 0.16;
  }

  // Spaced multi-word comparison boost
  if (probe.raw !== probe.compact) {
    const spacedW = weightedEditDistance(probe.raw, cand.key);
    const spacedSim = Math.max(0, 1 - spacedW / Math.max(probe.raw.length, cand.key.length));
    confidence = Math.max(confidence, 0.5 * spacedSim + 0.25 * phonSim + 0.25 * tokenSim);
  }

  return {
    entry: cand.entry,
    confidence: Math.min(1, Math.max(0, confidence)),
    wDist,
    rawDist,
    phonExact: phonExact || skelExact,
    firstAgree,
    keyLen: cLen,
  };
}

export function matchAnswer(
  prompt: PromptItem,
  rawInput: string,
  allowCorrections: boolean,
  pendingConfirmTo: string | null = null,
  rejectCounter = 0,
): MatchOutcome {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { kind: 'reject', reason: 'type an answer first' };
  }

  const norm = normalizeAnswer(trimmed);
  if (!norm) {
    return { kind: 'reject', reason: `“${trimmed}”: no echo — try again` };
  }

  const { exactMap, compactMap, coreMap, candidates } = getIndexedPrompt(prompt);
  const noArticle = stripArticle(norm);
  const keepPlural = normalizeKeepRawPlural(noArticle);
  const sing = normalizeSingular(norm);
  const singNoArt = normalizeSingular(noArticle);
  const noConn = dropConnectors(singNoArt);
  const noConnRaw = dropConnectors(keepPlural);
  const stripped = stripGenericQualifiers(singNoArt);
  const strippedRaw = stripGenericQualifiers(keepPlural);

  // 1) Instant exact / spelling-canonical / number-word / conjunction / singular / compact match
  const direct =
    exactMap.get(norm) ??
    exactMap.get(noArticle) ??
    exactMap.get(keepPlural) ??
    exactMap.get(sing) ??
    exactMap.get(singNoArt) ??
    exactMap.get(noConn) ??
    exactMap.get(noConnRaw) ??
    compactMap.get(compactForm(noArticle)) ??
    compactMap.get(compactForm(keepPlural)) ??
    compactMap.get(compactForm(singNoArt)) ??
    compactMap.get(compactForm(noConn));

  if (direct) {
    return { kind: 'match', entry: direct };
  }

  // 2) Safe unambiguous generic-qualifier core match
  //    e.g., "Whole Foods Market" -> "Whole Foods", "Domino's Pizza" -> "Domino's",
  //    "Sprouts Farmers Market" -> "Sprouts", "Weis" -> "Weis Markets"
  for (const coreProbe of [stripped, strippedRaw]) {
    if (coreProbe && coreProbe.length >= 3) {
      const coreHit = coreMap.get(coreProbe) ?? coreMap.get(compactForm(coreProbe));
      if (coreHit && coreHit !== 'AMBIGUOUS') {
        return { kind: 'match', entry: coreHit };
      }
    }
  }

  // 3) Multi-signal typo & phonetic autocorrect (probes BOTH raw-plural and singularized forms)
  const probeStrings = Array.from(
    new Set([keepPlural, singNoArt, noArticle, noConn].filter((s) => s.length >= 3)),
  );
  const probes = probeStrings.map(buildProbeBundle);

  if (probes.length > 0) {
    const bestByEntry = new Map<AnswerEntry, ScoredCandidate>();

    for (const probe of probes) {
      for (const cand of candidates) {
        const res = evaluateCandidate(probe, cand);
        if (!res) continue;
        const prev = bestByEntry.get(cand.entry);
        if (
          !prev ||
          res.confidence > prev.confidence ||
          (res.confidence === prev.confidence && res.wDist < prev.wDist)
        ) {
          bestByEntry.set(cand.entry, res);
        }
      }
    }

    // 3b) Unambiguous prefix completion for rush-typing >= 4 chars (e.g. "walm"->"Walmart", "krog"->"Kroger")
    const primaryCompact = compactForm(keepPlural || noArticle);
    if (primaryCompact.length >= 4) {
      const prefixHits = new Map<AnswerEntry, number>();
      for (const cand of candidates) {
        if (
          cand.compact.startsWith(primaryCompact) &&
          cand.compact.length > primaryCompact.length &&
          primaryCompact.length / cand.compact.length >= 0.56
        ) {
          const ratio = primaryCompact.length / cand.compact.length;
          const prev = prefixHits.get(cand.entry);
          if (prev === undefined || ratio > prev) {
            prefixHits.set(cand.entry, ratio);
          }
        }
      }
      if (prefixHits.size === 1) {
        const [[entry, ratio]] = Array.from(prefixHits.entries());
        const prefixConf = Math.min(0.88, 0.78 + ratio * 0.12);
        const prev = bestByEntry.get(entry);
        if (!prev || prefixConf > prev.confidence) {
          bestByEntry.set(entry, {
            entry,
            confidence: prefixConf,
            wDist: 1,
            rawDist: 2,
            phonExact: false,
            firstAgree: true,
            keyLen: compactForm(entry.display).length,
          });
        }
      }
    }

    const ranked = Array.from(bestByEntry.values()).sort((a, b) => {
      if (Math.abs(b.confidence - a.confidence) > 0.001) return b.confidence - a.confidence;
      if (Math.abs(a.wDist - b.wDist) > 0.001) return a.wDist - b.wDist;
      return b.keyLen - a.keyLen;
    });

    const top = ranked[0];
    const runnerUp = ranked[1];

    if (top) {
      const margin = runnerUp ? top.confidence - runnerUp.confidence : 1;
      const minProbeLen = Math.min(...probes.map((p) => p.compact.length));
      const threshold = minProbeLen <= 5 ? 0.78 : 0.71;

      // Require clear decision margin if there is a competing candidate
      const isAmbiguous = Boolean(runnerUp && margin < 0.04 && top.confidence < 0.88);

      if (top.confidence >= threshold && !isAmbiguous) {
        if (!allowCorrections || pendingConfirmTo === top.entry.display) {
          return { kind: 'match', entry: top.entry };
        }
        return {
          kind: 'correction',
          from: trimmed,
          to: top.entry.display,
          entry: top.entry,
        };
      }

      // Krillion-style spelling nudge ONLY on genuine close misses with compatible initial
      if (
        top.confidence >= 0.65 &&
        top.firstAgree &&
        top.rawDist <= 2 &&
        primaryCompact.length >= 5
      ) {
        return { kind: 'reject', reason: 'Check your spelling.' };
      }
    }
  }

  void rejectCounter;
  return { kind: 'reject', reason: `“${trimmed}”: no echo — try again` };
}
