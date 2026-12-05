import type { AnswerEntry, MatchOutcome, PromptItem } from './types';

// Includes the common fat-finger spellings of "the" so "teh wire" still finds The Wire.
const LEADING_ARTICLE_RE = /^(?:the|teh|hte|thr|thhe|tge|rhe|a|an)\s+/i;

// UK <-> US, common lexical spelling equivalences, everyday misspellings, and unambiguous universal clippings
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
  caesium: 'cesium',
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
  fetuccini: 'fettuccine',
  ukelele: 'ukulele',
  ukalele: 'ukulele',
  coliseum: 'colosseum',
  pharoah: 'pharaoh',
  expresso: 'espresso',
  orangutang: 'orangutan',
  tumeric: 'turmeric',
  cardamon: 'cardamom',
  parmesian: 'parmesan',
  parmesean: 'parmesan',
  parmasan: 'parmesan',
  motsarella: 'mozzarella',
  mozarela: 'mozzarella',
  mozerella: 'mozzarella',
  volkswagon: 'volkswagen',
  chevorlet: 'chevrolet',
  porshe: 'porsche',
  hundai: 'hyundai',
  hyundi: 'hyundai',
  rasberry: 'raspberry',
  avacado: 'avocado',
  cantalope: 'cantaloupe',
  cantelope: 'cantaloupe',
  ratatouie: 'ratatouille',
  wostershire: 'worcestershire',
  worchestershire: 'worcestershire',
  shakespear: 'shakespeare',
  einstien: 'einstein',
  jurrasic: 'jurassic',
  terminater: 'terminator',
  cappuchino: 'cappuccino',
  crossaint: 'croissant',
  cinnimon: 'cinnamon',
  chihuaha: 'chihuahua',
  chiuahua: 'chihuahua',
  dachund: 'dachshund',
  dashund: 'dachshund',
  daschund: 'dachshund',
  dalmation: 'dalmatian',
  chamelion: 'chameleon',
  pterodactl: 'pterodactyl',
  terodactyl: 'pterodactyl',
  tyranosaurus: 'tyrannosaurus',
  axolotol: 'axolotl',
  axalotl: 'axolotl',
  platipus: 'platypus',
  moskito: 'mosquito',
  scorpian: 'scorpion',
  beethovan: 'beethoven',
  tchaikowsky: 'tchaikovsky',
  michaelangelo: 'michelangelo',
  rembrant: 'rembrandt',
  kilamanjaro: 'kilimanjaro',
  cincinatti: 'cincinnati',
  cincinnatti: 'cincinnati',
  missisipi: 'mississippi',
  tennesse: 'tennessee',
  tenessee: 'tennessee',
  masachusetts: 'massachusetts',
  massachussets: 'massachusetts',
  conneticut: 'connecticut',
  pensylvania: 'pennsylvania',
  pennsilvania: 'pennsylvania',
  reykavik: 'reykjavik',
  rejkjavik: 'reykjavik',
  carribean: 'caribbean',
  mediteranean: 'mediterranean',
  mediterranian: 'mediterranean',
  antartica: 'antarctica',
  turqoise: 'turquoise',
  turkoise: 'turquoise',
  fuschia: 'fuchsia',
  amathyst: 'amethyst',
  saxaphone: 'saxophone',
  acordion: 'accordion',
  accordian: 'accordion',
  zylophone: 'xylophone',
  tamborine: 'tambourine',
  tambourin: 'tambourine',
  fortnight: 'fortnite',
  jalapneo: 'jalapeno',
  hallapeno: 'jalapeno',
  habenero: 'habanero',
  macoroni: 'macaroni',
  macarony: 'macaroni',
  pomegranite: 'pomegranate',
  pomegranet: 'pomegranate',
  asparagas: 'asparagus',
  pistacio: 'pistachio',
  pistacho: 'pistachio',
  marshmellow: 'marshmallow',
  tiramusu: 'tiramisu',
  proscuitto: 'prosciutto',
  prosciuto: 'prosciutto',
  guacomole: 'guacamole',
  cauliflour: 'cauliflower',
  caulliflower: 'cauliflower',
  restaraunt: 'restaurant',
  artic: 'arctic',
  appalacian: 'appalachian',
  phillipines: 'philippines',
  philipines: 'philippines',
  excaliber: 'excalibur',
  mjolner: 'mjolnir',
  gyrados: 'gyarados',
  garados: 'gyarados',
  farfetchd: 'farfetchd',
  saffire: 'sapphire',
  emereld: 'emerald',
  leprecon: 'leprechaun',
  leprachaun: 'leprechaun',
  chupacabre: 'chupacabra',
  cordoroy: 'corduroy',
  courdoroy: 'corduroy',
  polyster: 'polyester',
  polyestar: 'polyester',
  gabardene: 'gabardine',
  gorgonzolla: 'gorgonzola',
  roqueforte: 'roquefort',
  provolona: 'provolone',
  kombuchea: 'kombucha',
  chamomille: 'chamomile',
  camomile: 'chamomile',
  roibos: 'rooibos',
  oulong: 'oolong',
  tiramissu: 'tiramisu',
  profiterol: 'profiterole',
  millefeuille: 'mille feuille',
  brioch: 'brioche',
  bagguette: 'baguette',
  baguete: 'baguette',
  foccacia: 'focaccia',
  foccaciaa: 'focaccia',
  ciabata: 'ciabatta',
  pumpernikel: 'pumpernickel',
  tortilini: 'tortellini',
  tortelini: 'tortellini',
  gnocci: 'gnocchi',
  pappardele: 'pappardelle',
  orichiette: 'orecchiette',
  vermiceli: 'vermicelli',
  carbonarra: 'carbonara',
  bolognase: 'bolognese',
  arabiata: 'arrabbiata',
  margharita: 'margherita',
  margaritta: 'margarita',
  daquiri: 'daiquiri',
  daikiri: 'daiquiri',
  // Universal clippings & nicknames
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
  chevy: 'chevrolet',
  vw: 'volkswagen',
  lambo: 'lamborghini',
  merc: 'mercedes',
  jag: 'jaguar',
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

const SURNAME_PARTICLES = new Set([
  'van',
  'von',
  'da',
  'de',
  'del',
  'della',
  'di',
  'du',
  'la',
  'le',
  'el',
  'al',
  'af',
  'ben',
  'ibn',
  'st',
  'saint',
  'san',
  'santa',
  'mc',
  'mac',
]);

// Generic trailing/leading qualifiers people naturally add or omit
const GENERIC_QUALIFIERS = new Set([
  'market', 'markets', 'supermarket', 'supermarkets', 'grocery', 'groceries',
  'store', 'stores', 'superstore', 'superstores', 'hypermarket', 'pharmacy',
  'drugstore', 'food', 'foods', 'fresh', 'farm', 'farms', 'farmer', 'farmers',
  'company', 'co', 'corp', 'inc', 'brand', 'chain', 'restaurant', 'restaurants',
  'cafe', 'coffee', 'house', 'shop', 'shoppe', 'wholesale', 'club', 'supercenter',
  'express', 'pizza', 'burger', 'burgers', 'chicken', 'taco', 'tacos', 'sub',
  'subs', 'sandwich', 'sandwiches', 'donut', 'donuts', 'doughnut', 'doughnuts',
  'wing', 'wings', 'bakery', 'bagel', 'bagels', 'grill', 'kitchen', 'diner',
  'bistro', 'tavern', 'pub', 'pasta', 'noodle', 'noodles', 'cheese', 'soup',
  'bread', 'cake', 'pie', 'tea', 'soda', 'cola', 'drink', 'sauce', 'dressing',
  'salad', 'pepper', 'chili', 'spice', 'herb', 'fruit', 'berry', 'vegetable',
  'fish', 'bird', 'dog', 'cat', 'snake', 'lizard', 'spider', 'beetle', 'tree',
  'flower', 'plant', 'animal', 'creature', 'monster', 'dinosaur', 'movie', 'film',
  'game', 'boardgame', 'videogame', 'show', 'song', 'band', 'sport', 'dance',
  'style', 'instrument', 'river', 'lake', 'mount', 'mountain', 'desert', 'sea',
  'ocean', 'island', 'city', 'park', 'museum', 'stadium', 'arena', 'bridge',
  'tower', 'palace', 'castle', 'cathedral', 'temple', 'hotel', 'hotels', 'resort',
  'resorts', 'inn', 'watch', 'watches', 'bar', 'candy', 'chocolate', 'cereal',
  'ice', 'cream', 'flavor', 'hat', 'shoe', 'shoes', 'knot', 'cloud', 'clouds',
  'rock', 'mineral', 'stone', 'gem', 'gemstone', 'constellation', 'star', 'moon',
  'probe', 'telescope', 'spacecraft', 'mission', 'ship', 'boat', 'vessel',
  'battle', 'war', 'festival', 'holiday', 'day', 'cup', 'trophy', 'prize',
  'award', 'phobia', 'language', 'app', 'platform', 'console', 'system',
  'character', 'villain', 'hero', 'god', 'goddess', 'play', 'novel', 'book',
  'album', 'edition', 'classic', 'original', 'project', 'later', 'part',
  'bean', 'beans', 'pea', 'peas', 'legume', 'lentil', 'cave', 'caves', 'cavern',
  'caverns', 'volcano', 'crater', 'caldera', 'falls', 'waterfall', 'canyon',
  'grotto', 'spell', 'charm', 'curse', 'hex', 'law', 'theory', 'effect',
  'paradox', 'theorem', 'principle', 'uss', 'hms', 'rms', 'airline', 'airlines',
  'airways', 'university', 'college', 'institute', 'fort', 'fortress', 'gallery',
  'championship', 'championships', 'league', 'bowl', 'series', 'roll', 'dumpling',
  'curry', 'stew', 'beer', 'ale', 'lager', 'wine', 'grape', 'cocktail', 'cookie',
  'biscuit', 'pastry', 'jam', 'jelly', 'spread', 'oil', 'powder', 'seed', 'leaf',
  'root', 'chip', 'chips', 'snack', 'mob', 'breed', 'terrier', 'retriever',
  'shepherd', 'hound', 'spaniel', 'tortoise', 'salamander', 'gecko', 'butterfly',
  'moth', 'lobster', 'shrimp', 'penguin', 'symphony', 'concerto', 'opera',
  'musical', 'painting', 'statue', 'sculpture', 'stitch', 'gear', 'spaceship',
  'starship', 'larva', 'larvae', 'nymph', 'grub',
]);

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'of', 'and', 'in', 'on', 'at', 'to', 'for', 'from', 'by',
  'de', 'la', 'le', 'du', 'el', 'al', 'with',
]);

// Words that are too generic to ever act as a solo sub-phrase match
const NON_DISTINCTIVE_TOKENS = new Set([
  ...STOP_WORDS,
  ...GENERIC_QUALIFIERS,
  'black', 'white', 'red', 'blue', 'green', 'yellow', 'gold', 'golden', 'silver',
  'brown', 'orange', 'pink', 'purple', 'gray', 'grey', 'violet', 'crimson', 'scarlet',
  'bronze', 'copper', 'dark', 'light', 'big', 'little', 'small', 'great', 'greater',
  'lesser', 'super', 'ultra', 'mega', 'common', 'dwarf', 'pygmy', 'spotted', 'striped',
  'banded', 'crested', 'horned', 'long', 'short', 'high', 'low', 'deep', 'upper', 'lower',
  'new', 'old', 'north', 'south', 'east', 'west', 'northern', 'southern', 'eastern',
  'western', 'central', 'pacific', 'atlantic', 'arctic', 'antarctic', 'royal', 'king',
  'queen', 'prince', 'princess', 'lord', 'lady', 'duke', 'count', 'baron',
  'american', 'french', 'italian', 'spanish', 'german', 'british', 'english',
  'chinese', 'japanese', 'korean', 'indian', 'mexican', 'african', 'european',
  'asian', 'australian', 'russian', 'greek', 'roman', 'irish', 'scottish',
  'sweet', 'sour', 'hot', 'cold', 'wild', 'giant', 'mini', 'baby', 'double',
  'triple', 'first', 'second', 'third', 'last', 'final', 'world', 'land',
  'man', 'woman', 'boy', 'girl', 'captain', 'doctor', 'mister', 'master',
  'george', 'john', 'james', 'william', 'robert', 'charles', 'thomas', 'henry',
  'paul', 'peter', 'david', 'michael', 'richard', 'edward', 'frank', 'andrew',
  'mary', 'anna', 'jean', 'louis', 'pierre', 'pablo', 'claude', 'vincent',
  'saint', 'santa', 'san',
]);

// Category nouns that name a whole class: as the trailing word of a multi-word answer
// ("Gobi bear", "Fennec fox", "Angel food cake") they never identify one specific answer.
const CLASS_HEAD_NOUNS = new Set([
  'bear', 'cat', 'dog', 'wolf', 'deer', 'goat', 'sheep', 'horse', 'monkey', 'rat', 'mouse',
  'bird', 'duck', 'goose', 'hawk', 'eagle', 'owl', 'parrot', 'penguin', 'gull',
  'fish', 'shark', 'whale', 'dolphin', 'crab', 'shrimp', 'lobster', 'squid', 'jellyfish',
  'snake', 'lizard', 'turtle', 'tortoise', 'frog', 'toad', 'gecko', 'spider', 'beetle',
  'tree', 'flower', 'fern', 'palm', 'mushroom', 'berry', 'pepper', 'bean', 'seed',
  'cake', 'bread', 'soup', 'salad', 'sauce', 'cheese', 'cookie', 'sandwich', 'pizza',
  'juice', 'beer', 'wine', 'drink', 'cocktail', 'candy', 'chip', 'noodle',
  'knot', 'hitch', 'stitch', 'boat', 'ship', 'lake', 'river', 'mountain', 'island',
  'desert', 'city', 'game', 'ball', 'card', 'shoe', 'boot', 'chair', 'table',
  // generic animal / class heads: "squirrel" alone must not claim "Rock squirrel"
  'squirrel', 'worm', 'fox', 'hare', 'rabbit', 'scorpion', 'ant', 'bee', 'wasp', 'fly', 'moth',
  'butterfly', 'salamander', 'newt', 'skink', 'iguana', 'viper', 'cobra', 'python', 'boa',
  'rattlesnake', 'adder', 'dragon', 'monster', 'falcon', 'vulture', 'sparrow', 'finch', 'dove',
  'pigeon', 'quail', 'wren', 'crow', 'raven', 'jay', 'heron', 'stork', 'crane', 'swan',
  'pelican', 'hummingbird', 'woodpecker', 'kingfisher', 'warbler', 'antelope', 'gazelle', 'bat',
  'shrew', 'mole', 'vole', 'hedgehog', 'lemur', 'seal', 'eel', 'ray', 'snail', 'slug', 'clam',
  'coral', 'octopus', 'squid', 'lion', 'tiger', 'leopard', 'monitor', 'chameleon', 'cricket',
  'grasshopper', 'locust', 'termite', 'tick', 'mite', 'centipede', 'millipede', 'ape',
  'kangaroo', 'wallaby', 'otter', 'weasel', 'badger', 'skunk', 'raccoon', 'possum', 'opossum',
  'camel', 'llama', 'pig', 'cow', 'bull', 'ox', 'buffalo', 'zebra', 'rhino', 'hippo', 'elephant',
  'giraffe', 'moose', 'elk', 'bison', 'salmon', 'trout', 'bass', 'tuna', 'cod', 'catfish',
  'carp', 'perch', 'pike', 'minnow', 'flounder', 'urchin', 'starfish', 'anemone', 'sponge',
  'jelly', 'animal', 'insect', 'reptile', 'mammal', 'amphibian', 'creature', 'plant',
  'vegetable', 'fruit', 'nut', 'herb', 'spice',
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
    cost = 0.44;
  } else if (bothVowels) {
    cost = CLOSE_VOWEL_PAIR_SET.has(pair) ? 0.44 : 0.68;
  } else if (phoneticPair) {
    cost = 0.5;
  } else if (kDist <= 2.15) {
    cost = 0.78;
  } else {
    cost = 1.15;
  }

  if (isFirstChar && !phoneticPair && kDist > 1.28) {
    cost += 0.38;
  }
  return cost;
}

function insertionOrDeletionCost(str: string, idx: number): number {
  const ch = str[idx];
  if ((idx > 0 && str[idx - 1] === ch) || (idx + 1 < str.length && str[idx + 1] === ch)) {
    return 0.25;
  }
  if (ch === 'h' && idx > 0 && /[gpcrtwsdk]/.test(str[idx - 1])) {
    return 0.32;
  }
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
  if (ch === ' ') return 0.2;
  if (VOWELS.has(ch) && idx > 0 && idx < str.length - 1) {
    return 0.52;
  }
  if (VOWELS.has(ch) && idx === str.length - 1 && str.length >= 4) {
    return 0.48;
  }
  return 0.92;
}

// Precomputed 128x128 ASCII substitution cost tables (Float64 preserves exact thresholds)
const SUB_COST_NORMAL = new Float64Array(128 * 128);
const SUB_COST_FIRST = new Float64Array(128 * 128);
for (let i = 0; i < 128; i++) {
  const chA = String.fromCharCode(i);
  for (let j = 0; j < 128; j++) {
    const chB = String.fromCharCode(j);
    const idx = i * 128 + j;
    SUB_COST_NORMAL[idx] = substitutionCost(chA, chB, false);
    SUB_COST_FIRST[idx] = substitutionCost(chA, chB, true);
  }
}

let wDpBuf = new Float64Array(4096);
let wDelBuf = new Float64Array(128);
let wInsBuf = new Float64Array(128);

/**
 * Keyboard-, phonetic-, and doubled-letter-aware Damerau-Levenshtein distance.
 */
export function weightedEditDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const cols = n + 1;
  const needed = (m + 1) * cols;
  if (needed > wDpBuf.length) wDpBuf = new Float64Array(needed);
  if (m > wDelBuf.length) wDelBuf = new Float64Array(m);
  if (n > wInsBuf.length) wInsBuf = new Float64Array(n);

  const dp = wDpBuf;
  const delCosts = wDelBuf;
  const insCosts = wInsBuf;

  for (let i = 0; i < m; i++) delCosts[i] = insertionOrDeletionCost(a, i);
  for (let j = 0; j < n; j++) insCosts[j] = insertionOrDeletionCost(b, j);

  dp[0] = 0;
  for (let i = 1; i <= m; i++) {
    dp[i * cols] = dp[(i - 1) * cols] + delCosts[i - 1];
  }
  for (let j = 1; j <= n; j++) {
    dp[j] = dp[j - 1] + insCosts[j - 1];
  }

  for (let i = 1; i <= m; i++) {
    const rowOff = i * cols;
    const prevOff = (i - 1) * cols;
    const prev2Off = (i - 2) * cols;
    const delC = delCosts[i - 1];
    const ca = a.charCodeAt(i - 1);
    const aChar = a[i - 1];

    for (let j = 1; j <= n; j++) {
      const cb = b.charCodeAt(j - 1);
      let subCost: number;
      if (ca < 128 && cb < 128) {
        subCost =
          i === 1 && j === 1
            ? SUB_COST_FIRST[ca * 128 + cb]
            : SUB_COST_NORMAL[ca * 128 + cb];
      } else {
        subCost = substitutionCost(aChar, b[j - 1], i === 1 && j === 1);
      }

      const delVal = dp[prevOff + j] + delC;
      const insVal = dp[rowOff + j - 1] + insCosts[j - 1];
      const subVal = dp[prevOff + j - 1] + subCost;
      let val = delVal < insVal ? (delVal < subVal ? delVal : subVal) : insVal < subVal ? insVal : subVal;

      if (i > 1 && j > 1 && aChar === b[j - 2] && a[i - 2] === b[j - 1]) {
        const swapVal = dp[prev2Off + j - 2] + 0.42;
        if (swapVal < val) val = swapVal;
      }
      dp[rowOff + j] = val;
    }
  }
  return dp[m * cols + n];
}

export function normalizeAnswer(raw: string): string {
  let isAscii = true;
  for (let i = 0; i < raw.length; i++) {
    if (raw.charCodeAt(i) >= 128) {
      isAscii = false;
      break;
    }
  }

  const base = isAscii
    ? raw
    : raw
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[æÆ]/g, 'ae')
        .replace(/[œŒ]/g, 'oe')
        .replace(/ß/g, 'ss')
        .replace(/[øØ]/g, 'o')
        .replace(/[łŁ]/g, 'l')
        .replace(/[đĐ]/g, 'd');

  return base
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/\+/g, ' and ')
    .replace(/(?<=[a-z0-9])['’`\- ]+n['’`\- ]+(?=[a-z0-9])/g, ' and ')
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function stripArticle(norm: string): string {
  return norm.replace(LEADING_ARTICLE_RE, '').trim();
}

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

export function stripGenericQualifiers(norm: string): string {
  const tokens = norm.split(' ').filter(Boolean);
  if (tokens.length <= 1) return norm;
  const kept = tokens.filter((t) => !GENERIC_QUALIFIERS.has(t) && !STOP_WORDS.has(t));
  if (kept.length === 0) return norm;
  return kept.join(' ');
}

/**
 * 3-vowel-class Double-Metaphone-Plus phonetic encoder (English + borrowed Italian/Greek/Spanish/German/French).
 */
function encodeWordPhonetic(raw: string, alt: boolean): string {
  let w = SPELLING_CANON[raw] ?? raw;
  if (w.length <= 2) return w;

  w = w
    .replace(/^(?:kn|gn|pn|ps|pt)/, (m) => m[1])
    .replace(/^wr/, 'r')
    .replace(/^wh/, 'w')
    .replace(/^x/, 's');

  if (w.length >= 4 && w.endsWith('e') && !/(?:ee|ie|oe|ye|ae)$/.test(w)) {
    w = w.slice(0, -1);
  }

  w = w
    .replace(/tch/g, 'X')
    .replace(/sch/g, 'X')
    .replace(/ph/g, 'f')
    .replace(/ck/g, 'k')
    .replace(/cch/g, 'k')
    .replace(/gu(?=[aeiouy])/g, 'gw')
    .replace(/hu(?=[aeiouy])/g, 'w')
    .replace(/qu/g, alt ? 'k' : 'kw');

  if (alt) {
    w = w
      .replace(/cc(?=[eiy])/g, 'X')
      .replace(/c(?=[eiy])/g, 'X')
      .replace(/gn(?=[aeiouy])/g, 'n')
      .replace(/ny(?=[aou])/g, 'n')
      .replace(/ch/g, 'k')
      .replace(/(?<=[ia])ll(?=[ao])|(?<=e)ll(?=a)/g, 'y')
      .replace(/j/g, 'h');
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
    .replace(/gh/g, '')
    .replace(/kn/g, 'n')
    .replace(/mb$/g, 'm')
    .replace(/x/g, 'ks')
    .replace(/z/g, 's')
    .replace(/v/g, 'f')
    .replace(/dge/g, 'g')
    .replace(/th/g, 'T')
    .replace(/rh/g, 'r')
    .replace(/h/g, '');

  w = w
    .replace(/oe$/g, 'O')
    .replace(/oo|ou|ow(?=[a-z])|au|ew|ue|ui/g, 'O')
    .replace(/ee|ea|ie|ei|ae|oe/g, 'E')
    .replace(/[ou]+/g, 'O')
    .replace(/[eiy]+/g, 'E')
    .replace(/a+/g, 'A');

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

let dlBuf = new Int32Array(4096);
const bagCountBuf = new Int16Array(128);

export function damerauLevenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const cols = n + 1;
  const needed = (m + 1) * cols;
  if (needed > dlBuf.length) dlBuf = new Int32Array(needed);
  const dp = dlBuf;

  for (let i = 0; i <= m; i++) dp[i * cols] = i;
  for (let j = 0; j <= n; j++) dp[j] = j;

  for (let i = 1; i <= m; i++) {
    const rowOff = i * cols;
    const prevOff = (i - 1) * cols;
    const prev2Off = (i - 2) * cols;
    const aChar = a[i - 1];
    for (let j = 1; j <= n; j++) {
      const cost = aChar === b[j - 1] ? 0 : 1;
      const del = dp[prevOff + j] + 1;
      const ins = dp[rowOff + j - 1] + 1;
      const sub = dp[prevOff + j - 1] + cost;
      let val = del < ins ? (del < sub ? del : sub) : ins < sub ? ins : sub;
      if (i > 1 && j > 1 && aChar === b[j - 2] && a[i - 2] === b[j - 1]) {
        const swap = dp[prev2Off + j - 2] + 1;
        if (swap < val) val = swap;
      }
      dp[rowOff + j] = val;
    }
  }
  return dp[m * cols + n];
}

/**
 * Exact O(m+n) character-bag lower bound <= damerauLevenshtein(a, b).
 */
function charBagEditLowerBound(a: string, b: string): number {
  for (let i = 0; i < a.length; i++) {
    const c = a.charCodeAt(i);
    if (c >= 128) return 0;
    bagCountBuf[c]++;
  }
  for (let i = 0; i < b.length; i++) {
    const c = b.charCodeAt(i);
    if (c >= 128) {
      for (let k = 0; k < a.length; k++) bagCountBuf[a.charCodeAt(k)] = 0;
      for (let k = 0; k < i; k++) bagCountBuf[b.charCodeAt(k)] = 0;
      return 0;
    }
    bagCountBuf[c]--;
  }
  let posExcess = 0;
  let negExcess = 0;
  for (let i = 0; i < a.length; i++) {
    const c = a.charCodeAt(i);
    const v = bagCountBuf[c];
    if (v > 0) {
      posExcess += v;
      bagCountBuf[c] = 0;
    }
  }
  for (let i = 0; i < b.length; i++) {
    const c = b.charCodeAt(i);
    const v = bagCountBuf[c];
    if (v < 0) {
      negExcess -= v;
      bagCountBuf[c] = 0;
    }
  }
  return posExcess > negExcess ? posExcess : negExcess;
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

/**
 * Extracts distinctive sub-phrases (surnames, particle-surnames like "van gogh"/"da vinci",
 * 2-word spans like "elm street"/"chainsaw massacre"/"28 days", and unique long tokens)
 * from multi-word answers so players naturally typing short forms match seamlessly.
 */
function extractDistinctiveSubPhrases(rawKey: string, norm: string): string[] {
  const out = new Set<string>();

  // 0) Colon / subtitle halves (e.g. "Mad Max: Fury Road" -> "mad max" & "fury road",
  //    "2001: A Space Odyssey" -> "2001" & "space odyssey", "The Elder Scrolls V: Skyrim" -> "skyrim")
  if (rawKey.includes(':')) {
    const parts = rawKey.split(':');
    for (const part of parts) {
      const cleaned = normalizeKeepRawPlural(stripArticle(normalizeAnswer(part)));
      if (!cleaned || cleaned.length < 4) continue;
      const pTokens = cleaned.split(' ').filter(Boolean);
      if (pTokens.length === 1) {
        if (!NON_DISTINCTIVE_TOKENS.has(cleaned) && (cleaned.length >= 4 || /^\d{4}$/.test(cleaned))) {
          out.add(cleaned);
        }
      } else {
        const hasDistinctive = pTokens.some(
          (t) => t.length >= 4 && !NON_DISTINCTIVE_TOKENS.has(t) && !/^\d+$/.test(t),
        );
        if (hasDistinctive) out.add(cleaned);
      }
    }
  }

  const tokens = norm.split(' ').filter(Boolean);
  if (tokens.length < 2) return Array.from(out);

  // 1) Leading distinctive token (e.g. "SpongeBob SquarePants" -> "spongebob", "Brian Griffin" -> "brian")
  const first = tokens[0];
  if (
    first.length >= 5 &&
    !NON_DISTINCTIVE_TOKENS.has(first) &&
    !CLASS_HEAD_NOUNS.has(singularizeToken(first)) &&
    !/^\d+$/.test(first)
  ) {
    out.add(first);
  }

  // 2) Trailing surname (e.g. "Pablo Picasso" -> "picasso", "Claude Monet" -> "monet").
  //    Class head nouns are skipped: "bear" must not credit "Gobi bear", nor "cake" a "Carrot cake".
  const last = tokens[tokens.length - 1];
  if (last.length >= 4 && !NON_DISTINCTIVE_TOKENS.has(last) && !CLASS_HEAD_NOUNS.has(singularizeToken(last))) {
    out.add(last);
  }

  // 3) Particle + surname (e.g. "Vincent van Gogh" -> "van gogh", "Leonardo da Vinci" -> "da vinci")
  if (tokens.length >= 3) {
    const prev = tokens[tokens.length - 2];
    if (SURNAME_PARTICLES.has(prev) && last.length >= 3) {
      out.add(`${prev} ${last}`);
    }
  }

  // 4) Leading 2-word / 3-word prefix spans for long titles (e.g. "Close Encounters of the Third Kind" -> "close encounters")
  if (tokens.length >= 4) {
    const p2 = `${tokens[0]} ${tokens[1]}`;
    if (p2.length >= 8 && (!NON_DISTINCTIVE_TOKENS.has(tokens[0]) || !NON_DISTINCTIVE_TOKENS.has(tokens[1]))) {
      out.add(p2);
    }
    const p3 = `${tokens[0]} ${tokens[1]} ${tokens[2]}`;
    if (
      p3.length >= 10 &&
      (!NON_DISTINCTIVE_TOKENS.has(tokens[0]) || !NON_DISTINCTIVE_TOKENS.has(tokens[1]) || !NON_DISTINCTIVE_TOKENS.has(tokens[2]))
    ) {
      out.add(p3);
    }
  }

  // 5) Contiguous 2-word spans where at least one token is distinctive
  for (let i = 0; i < tokens.length - 1; i++) {
    const a = tokens[i];
    const b = tokens[i + 1];
    if (STOP_WORDS.has(a) && STOP_WORDS.has(b)) continue;
    const span = `${a} ${b}`;
    if (span.length >= 6 && (!NON_DISTINCTIVE_TOKENS.has(a) || !NON_DISTINCTIVE_TOKENS.has(b))) {
      out.add(span);
    }
  }

  // 6) Distinctive solo tokens >= 6 chars (e.g. "shawshank", "vesuvius", "kilimanjaro", "babadook")
  for (const tok of tokens) {
    if (tok.length >= 6 && !NON_DISTINCTIVE_TOKENS.has(tok) && !CLASS_HEAD_NOUNS.has(singularizeToken(tok))) {
      out.add(tok);
    }
  }

  return Array.from(out);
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
  tokenPhons: string[];
  tokenAlts: string[];
  tokenSkels: string[];
  bigrams: Set<string>;
  trigrams: Set<string>;
  entry: AnswerEntry;
  isSubPhrase?: boolean;
}

interface RawCandidateSpec {
  key: string;
  entry: AnswerEntry;
  isSubPhrase: boolean;
}

interface ExactIndex {
  exactMap: Map<string, AnswerEntry>;
  compactMap: Map<string, AnswerEntry>;
  coreMap: Map<string, AnswerEntry | 'AMBIGUOUS'>;
  subPhraseMap: Map<string, AnswerEntry | 'AMBIGUOUS'>;
  rawFuzzySpecs: RawCandidateSpec[];
}

interface PromptIndexState {
  exact: ExactIndex;
  candidates: CandidateKey[] | null;
}

const promptIndexCache = new WeakMap<PromptItem, PromptIndexState>();

function buildExactIndex(prompt: PromptItem): ExactIndex {
  const exactMap = new Map<string, AnswerEntry>();
  const compactMap = new Map<string, AnswerEntry>();
  const coreMap = new Map<string, AnswerEntry | 'AMBIGUOUS'>();
  const subPhraseMap = new Map<string, AnswerEntry | 'AMBIGUOUS'>();
  const rawFuzzySpecs: RawCandidateSpec[] = [];
  const seenCandidateKeys = new Set<string>();

  const registerUnique = (
    map: Map<string, AnswerEntry | 'AMBIGUOUS'>,
    key: string,
    entry: AnswerEntry,
  ) => {
    if (key.length < 3) return;
    const prev = map.get(key);
    if (!prev) {
      map.set(key, entry);
    } else if (prev !== entry) {
      map.set(key, 'AMBIGUOUS');
    }
  };

  const queueCandidate = (key: string, entry: AnswerEntry, isSubPhrase = false) => {
    if (!key) return;
    const dedupKey = `${entry.display}::${key}`;
    if (seenCandidateKeys.has(dedupKey)) return;
    seenCandidateKeys.add(dedupKey);
    rawFuzzySpecs.push({ key, entry, isSubPhrase });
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

    // A core that collapses to a bare class noun ("Rock squirrel" -> "squirrel") is not distinctive.
    const isBareClassNoun = (core: string) => !core.includes(' ') && CLASS_HEAD_NOUNS.has(singularizeToken(core));
    if (stripped && stripped !== singNoArt && !NON_DISTINCTIVE_TOKENS.has(stripped) && !isBareClassNoun(stripped)) {
      registerUnique(coreMap, stripped, entry);
      registerUnique(coreMap, compactForm(stripped), entry);
    }
    if (strippedRaw && strippedRaw !== keepPlural && !NON_DISTINCTIVE_TOKENS.has(strippedRaw) && !isBareClassNoun(strippedRaw)) {
      registerUnique(coreMap, strippedRaw, entry);
      registerUnique(coreMap, compactForm(strippedRaw), entry);
    }
    registerUnique(coreMap, singNoArt, entry);
    registerUnique(coreMap, keepPlural, entry);

    // Extract distinctive sub-phrases (colon subtitles, unique surnames, 2-word spans, leading prefixes)
    const subForms = new Set([
      ...extractDistinctiveSubPhrases(rawKey, keepPlural),
      ...extractDistinctiveSubPhrases(rawKey, singNoArt),
    ]);
    for (const sub of subForms) {
      registerUnique(subPhraseMap, sub, entry);
      const comp = compactForm(sub);
      if (comp.length >= 5) registerUnique(subPhraseMap, comp, entry);
      const singSub = normalizeSingular(sub);
      if (singSub && singSub !== sub) registerUnique(subPhraseMap, singSub, entry);
    }

    const fuzzyForms = new Set<string>([keepPlural, singNoArt, noArt]);
    if (noConn && noConn !== singNoArt) fuzzyForms.add(noConn);
    if (stripped && stripped.length >= 4 && !isBareClassNoun(stripped)) fuzzyForms.add(stripped);

    for (const key of fuzzyForms) {
      queueCandidate(key, entry, false);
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

  // Queue UNAMBIGUOUS sub-phrases (e.g., "picasso", "van gogh", "da vinci", "shawshank", "elm street")
  // for lazy fuzzy materialization so typos on surnames/short titles autocorrect too.
  for (const [phrase, target] of subPhraseMap.entries()) {
    if (target === 'AMBIGUOUS') continue;
    if (phrase.length >= 5) {
      queueCandidate(phrase, target, true);
    }
  }

  return { exactMap, compactMap, coreMap, subPhraseMap, rawFuzzySpecs };
}

function getPromptIndexState(prompt: PromptItem): PromptIndexState {
  let state = promptIndexCache.get(prompt);
  if (!state) {
    state = { exact: buildExactIndex(prompt), candidates: null };
    promptIndexCache.set(prompt, state);
  }
  return state;
}

function getFuzzyCandidates(prompt: PromptItem): CandidateKey[] {
  const state = getPromptIndexState(prompt);
  if (state.candidates) return state.candidates;

  const built: CandidateKey[] = new Array(state.exact.rawFuzzySpecs.length);
  for (let i = 0; i < state.exact.rawFuzzySpecs.length; i++) {
    const spec = state.exact.rawFuzzySpecs[i];
    const compact = compactForm(spec.key);
    const phon = phoneticKey(spec.key);
    const phonAlt = phoneticAltKey(spec.key);
    const filtered = spec.key.split(' ').filter((t) => t && !STOP_WORDS.has(t));
    const tokens = filtered.length > 0 ? filtered : spec.key.split(' ').filter(Boolean);
    const tokenPhons: string[] = new Array(tokens.length);
    const tokenAlts: string[] = new Array(tokens.length);
    const tokenSkels: string[] = new Array(tokens.length);
    for (let t = 0; t < tokens.length; t++) {
      const tp = compactForm(phoneticKey(tokens[t]));
      tokenPhons[t] = tp;
      tokenAlts[t] = compactForm(phoneticAltKey(tokens[t]));
      tokenSkels[t] = consonantSkeleton(phoneticKey(tokens[t]));
    }
    built[i] = {
      key: spec.key,
      compact,
      phonetic: phon,
      phoneticCompact: compactForm(phon),
      phoneticAltCompact: compactForm(phonAlt),
      skeleton: consonantSkeleton(phon),
      skeletonAlt: consonantSkeleton(phonAlt),
      tokens,
      tokenPhons,
      tokenAlts,
      tokenSkels,
      bigrams: charNgrams(compact, 2),
      trigrams: charNgrams(compact, 3),
      entry: spec.entry,
      isSubPhrase: spec.isSubPhrase,
    };
  }
  state.candidates = built;
  return built;
}

function scoreTokenAlignment(probe: ProbeBundle, cand: CandidateKey): number {
  const pLen = probe.tokens.length;
  const cLen = cand.tokens.length;
  if (pLen === 0 || cLen === 0) return 0;
  if (Math.abs(pLen - cLen) > 1) return 0;

  let usedMask = 0;
  let totalSim = 0;

  for (let i = 0; i < pLen; i++) {
    const pt = probe.tokens[i];
    const ptPhon = probe.tokenPhons[i];
    const ptAlt = probe.tokenAlts[i];
    const ptSkel = probe.tokenSkels[i];
    let bestIdx = -1;
    let bestSim = 0;

    for (let j = 0; j < cLen; j++) {
      if (j < 31 && (usedMask & (1 << j)) !== 0) continue;
      const ct = cand.tokens[j];
      const maxL = pt.length > ct.length ? pt.length : ct.length;
      const wDist = weightedEditDistance(pt, ct);
      let sim = Math.max(0, 1 - wDist / maxL);

      const ctPhon = cand.tokenPhons[j];
      const ctAlt = cand.tokenAlts[j];
      const ctSkel = cand.tokenSkels[j];

      if (
        (ptPhon.length >= 3 && (ptPhon === ctPhon || ptPhon === ctAlt || ptAlt === ctPhon || ptAlt === ctAlt)) ||
        (ptSkel.length >= 3 && ptSkel === ctSkel && firstInitialCompatible(pt, ct))
      ) {
        if (sim < 0.92) sim = 0.92;
      } else if (isSingleAdjacentSwap(pt, ct)) {
        if (sim < 0.92) sim = 0.92;
      }
      if (sim > bestSim) {
        bestSim = sim;
        bestIdx = j;
      }
    }
    if (bestIdx >= 0 && bestSim >= 0.55) {
      if (bestIdx < 31) usedMask |= 1 << bestIdx;
      totalSim += bestSim;
    }
  }

  return totalSim / (pLen > cLen ? pLen : cLen);
}

interface ProbeBundle {
  raw: string;
  compact: string;
  phonCompact: string;
  phonAltCompact: string;
  skeleton: string;
  skeletonAlt: string;
  tokens: string[];
  tokenPhons: string[];
  tokenAlts: string[];
  tokenSkels: string[];
  bigrams: Set<string>;
  trigrams: Set<string>;
}

function buildProbeBundle(text: string): ProbeBundle {
  const compact = compactForm(text);
  const phon = phoneticKey(text);
  const phonAlt = phoneticAltKey(text);
  const filteredTokens = text.split(' ').filter((t) => t && !STOP_WORDS.has(t));
  const tokens = filteredTokens.length > 0 ? filteredTokens : text.split(' ').filter(Boolean);
  const tokenPhons = tokens.map((t) => compactForm(phoneticKey(t)));
  const tokenAlts = tokens.map((t) => compactForm(phoneticAltKey(t)));
  const tokenSkels = tokens.map((t) => consonantSkeleton(phoneticKey(t)));
  return {
    raw: text,
    compact,
    phonCompact: compactForm(phon),
    phonAltCompact: compactForm(phonAlt),
    skeleton: consonantSkeleton(phon),
    skeletonAlt: consonantSkeleton(phonAlt),
    tokens,
    tokenPhons,
    tokenAlts,
    tokenSkels,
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
  isSubPhrase: boolean;
}

const SHORT_WORD_BLOCKLIST =
  /^(bass|cat|dog|car|bar|bat|hat|rat|pan|pen|pin|pot|lot|hot|rot|cot|dot|got|not|bit|fit|hit|kit|lit|pit|sit|wit|big|dig|fig|gig|jig|pig|rig|wig|bag|gag|lag|nag|rag|sag|tag|wag|bad|dad|fad|had|lad|mad|pad|rad|sad|bed|fed|led|red|wed|bet|get|jet|let|met|net|pet|set|vet|wet|yet)$/;

function evaluateCandidate(probe: ProbeBundle, cand: CandidateKey): ScoredCandidate | null {
  const pLen = probe.compact.length;
  const cLen = cand.compact.length;
  const minLen = pLen < cLen ? pLen : cLen;
  const maxLen = pLen > cLen ? pLen : cLen;

  // Ultra-short 3-char probe: ONLY match 4-char answer with silent trailing 'e' or doubled end
  if (pLen < 4 || cLen < 4) {
    if (
      !cand.isSubPhrase &&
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
        isSubPhrase: false,
      };
    }
    if (
      !cand.isSubPhrase &&
      pLen === 4 &&
      cLen === 3 &&
      damerauLevenshtein(probe.compact, cand.compact) === 1
    ) {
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
          isSubPhrase: false,
        };
      }
    }
    return null;
  }

  if (minLen / maxLen < 0.56) return null;
  if (Math.abs(pLen - cLen) > Math.max(2, Math.ceil(maxLen * 0.36))) {
    return null;
  }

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

  // Mathematically exact O(m+n) lower-bound prune: if maxLen <= 6 requires rawDist <= 2 when neither phonExact nor skelExact
  if (!phonExact && !skelExact && maxLen <= 6 && charBagEditLowerBound(probe.compact, cand.compact) > 2) {
    return null;
  }

  const wDist = weightedEditDistance(probe.compact, cand.compact);
  const rawDist = damerauLevenshtein(probe.compact, cand.compact);
  const firstAgree = firstInitialCompatible(probe.compact, cand.compact);

  const singleSwap = isSingleAdjacentSwap(probe.compact, cand.compact);
  const doubledEdit = rawDist === 1 && wDist <= 0.3;
  const singleDeletion =
    cLen === pLen + 1 && isSubsequence(probe.compact, cand.compact) && probe.compact[0] === cand.compact[0];
  const singleInsertion =
    pLen === cLen + 1 && isSubsequence(cand.compact, probe.compact) && probe.compact[0] === cand.compact[0];
  // 2-char deletion subsequence on >= 6-char target (e.g. "banna"->"banana", "peproni"->"pepperoni", "avacdo"->"avocado", "asparags"->"asparagus")
  const doubleVowelDrop =
    cLen >= 6 &&
    cLen === pLen + 2 &&
    rawDist === 2 &&
    wDist <= 1.55 &&
    probe.compact[0] === cand.compact[0] &&
    isSubsequence(probe.compact, cand.compact);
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
      (wDist <= 0.6 ||
        (pLen >= 4 &&
          probe.compact[pLen - 1] === cand.compact[cLen - 1] &&
          !SHORT_WORD_BLOCKLIST.test(probe.compact)));
    const safeInsertion = singleInsertion && wDist <= 0.62;

    if (
      !singleSwap &&
      !doubledEdit &&
      !phonTwin &&
      !skelTwin &&
      !fatFinger &&
      !safeDeletion &&
      !safeInsertion &&
      !twoSwapAnagram
    ) {
      return null;
    }
  } else if (maxLen <= 6) {
    const phonTwin = (phonExact || skelExact) && firstAgree && wDist / maxLen <= 0.48;
    if (
      !singleSwap &&
      !doubledEdit &&
      !singleDeletion &&
      !(singleInsertion && wDist <= 0.62) &&
      !doubleVowelDrop &&
      !twoSwapAnagram &&
      !phonTwin &&
      (wDist > 1.2 || rawDist > 2)
    ) {
      return null;
    }
  } else {
    const maxWeighted = Math.min(2.9, maxLen * 0.32);
    const phonDistCheck =
      !phonExact && probe.phonCompact.length >= 4 && cand.phoneticCompact.length >= 4
        ? damerauLevenshtein(probe.phonCompact, cand.phoneticCompact)
        : phonExact
          ? 0
          : 99;
    if (
      wDist > maxWeighted &&
      !phonExact &&
      !skelExact &&
      !doubleVowelDrop &&
      !twoSwapAnagram &&
      phonDistCheck > 1
    ) {
      return null;
    }
  }

  const editSim = Math.max(0, 1 - wDist / maxLen);

  let phonSim = 1;
  if (!phonExact) {
    const bestPhonDist = Math.min(
      damerauLevenshtein(probe.phonCompact, cand.phoneticCompact),
      damerauLevenshtein(probe.phonCompact, cand.phoneticAltCompact),
      damerauLevenshtein(probe.phonAltCompact, cand.phoneticCompact),
      damerauLevenshtein(probe.phonAltCompact, cand.phoneticAltCompact),
    );
    const maxPhon = Math.max(probe.phonCompact.length, cand.phoneticCompact.length, 1);
    phonSim = Math.max(0, 1 - bestPhonDist / maxPhon);
  }

  const biSim = diceSimilarity(probe.bigrams, cand.bigrams);
  const triSim = diceSimilarity(probe.trigrams, cand.trigrams);
  const ngramSim = maxLen <= 5 ? biSim : 0.45 * biSim + 0.55 * triSim;

  const tokenSim =
    probe.tokens.length > 1 || cand.tokens.length > 1
      ? scoreTokenAlignment(probe, cand)
      : editSim;

  let confidence =
    0.44 * editSim +
    0.24 * phonSim +
    0.16 * ngramSim +
    0.12 * tokenSim +
    0.04 * (firstAgree ? 1 : 0);

  if (singleSwap) {
    confidence = Math.max(confidence, 0.93);
  }
  if (doubledEdit) {
    confidence = Math.max(confidence, 0.92);
  }
  if (singleDeletion) {
    confidence = Math.max(confidence, wDist <= 0.6 ? 0.9 : 0.85);
  }
  if (singleInsertion && wDist <= 0.62) {
    confidence = Math.max(confidence, 0.9);
  }
  if (doubleVowelDrop) {
    confidence = Math.max(confidence, 0.85);
  }
  if (twoSwapAnagram) {
    confidence = Math.max(confidence, 0.89);
  }
  if (phonExact && firstAgree && wDist / maxLen <= 0.54) {
    confidence = Math.max(confidence, maxLen >= 5 ? 0.9 : 0.86);
  }
  if (
    skelExact &&
    firstAgree &&
    !(minLen <= 4 && rawDist >= 3) &&
    (wDist / maxLen <= 0.42 || singleDeletion || singleInsertion)
  ) {
    confidence = Math.max(confidence, Math.max(0.82, 0.91 - (wDist / maxLen) * 0.25));
  }
  if (rawDist === 1 && wDist <= 0.48 && maxLen >= 4) {
    confidence = Math.max(confidence, 0.91);
  }

  if (!phonExact && !skelExact && !twoSwapAnagram && !doubleVowelDrop && rawDist / maxLen > 0.34 && wDist > 1.2) {
    confidence -= 0.16;
  }

  if (probe.raw !== probe.compact) {
    const spacedW = weightedEditDistance(probe.raw, cand.key);
    const spacedSim = Math.max(0, 1 - spacedW / Math.max(probe.raw.length, cand.key.length));
    confidence = Math.max(confidence, 0.5 * spacedSim + 0.25 * phonSim + 0.25 * tokenSim);
  }

  // Slight preference for full-answer matches over sub-phrase matches when tied
  if (cand.isSubPhrase) {
    confidence -= 0.015;
  }

  return {
    entry: cand.entry,
    confidence: Math.min(1, Math.max(0, confidence)),
    wDist,
    rawDist,
    phonExact: phonExact || skelExact,
    firstAgree,
    keyLen: cLen,
    isSubPhrase: Boolean(cand.isSubPhrase),
  };
}

/**
 * Returns top N closest candidate entries for optional external AI adjudication (Kev).
 */
export function getTopCandidates(
  prompt: PromptItem,
  rawInput: string,
  limit = 10,
): AnswerEntry[] {
  const norm = normalizeAnswer(rawInput);
  if (!norm) return prompt.answers.slice(0, limit);

  const candidates = getFuzzyCandidates(prompt);
  const probe = buildProbeBundle(normalizeKeepRawPlural(stripArticle(norm)) || norm);

  const scoredByEntry = new Map<AnswerEntry, number>();
  for (const cand of candidates) {
    const maxLen = Math.max(probe.compact.length, cand.compact.length, 1);
    const editSim = Math.max(0, 1 - weightedEditDistance(probe.compact, cand.compact) / maxLen);
    const maxPhon = Math.max(probe.phonCompact.length, cand.phoneticCompact.length, 1);
    const phonSim = Math.max(
      0,
      1 - damerauLevenshtein(probe.phonCompact, cand.phoneticCompact) / maxPhon,
    );
    const ngramSim =
      0.45 * diceSimilarity(probe.bigrams, cand.bigrams) +
      0.55 * diceSimilarity(probe.trigrams, cand.trigrams);
    const tokSim = scoreTokenAlignment(probe, cand);
    const score = 0.4 * editSim + 0.28 * phonSim + 0.2 * ngramSim + 0.12 * tokSim;
    const prev = scoredByEntry.get(cand.entry);
    if (prev === undefined || score > prev) {
      scoredByEntry.set(cand.entry, score);
    }
  }

  return Array.from(scoredByEntry.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([entry]) => entry);
}

function matchExactNormalized(
  exact: ExactIndex,
  norm: string,
  noArticle: string,
  keepPlural: string,
  sing: string,
  singNoArt: string,
  noConn: string,
  noConnRaw: string,
): AnswerEntry | null {
  const { exactMap, compactMap, coreMap, subPhraseMap } = exact;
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

  if (direct) return direct;

  const stripped = stripGenericQualifiers(singNoArt);
  const strippedRaw = stripGenericQualifiers(keepPlural);
  for (const coreProbe of [stripped, strippedRaw]) {
    if (coreProbe && coreProbe.length >= 3) {
      const coreHit = coreMap.get(coreProbe) ?? coreMap.get(compactForm(coreProbe));
      if (coreHit && coreHit !== 'AMBIGUOUS') return coreHit;
    }
  }

  for (const subProbe of [keepPlural, singNoArt, noArticle, compactForm(keepPlural)]) {
    if (subProbe && subProbe.length >= 4) {
      const subHit = subPhraseMap.get(subProbe);
      if (subHit && subHit !== 'AMBIGUOUS') return subHit;
    }
  }

  return null;
}

/**
 * Exact / canonical / unique-qualifier / unique-surname match only (zero fuzzy).
 */
export function matchExactOnly(prompt: PromptItem, rawInput: string): AnswerEntry | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;
  const norm = normalizeAnswer(trimmed);
  if (!norm) return null;

  const { exact } = getPromptIndexState(prompt);
  const noArticle = stripArticle(norm);
  const keepPlural = normalizeKeepRawPlural(noArticle);
  const sing = normalizeSingular(norm);
  const singNoArt = normalizeSingular(noArticle);
  const noConn = dropConnectors(singNoArt);
  const noConnRaw = dropConnectors(keepPlural);

  return matchExactNormalized(
    exact,
    norm,
    noArticle,
    keepPlural,
    sing,
    singNoArt,
    noConn,
    noConnRaw,
  );
}

/**
 * Full Krillion-grade client-side autocorrect matcher:
 * - `confirmEveryCorrection = false` (smart Krillion default):
 *     * Crystal-clear typos (confidence >= 0.89 with clear margin) auto-accept & plunge immediately!
 *     * Medium-confidence guesses (0.71..0.89, e.g., prefix completions or bigger leaps) show the confirmation pill!
 * - `confirmEveryCorrection = true`:
 *     * Every fuzzy typo shows the confirmation pill before plunging.
 */
export function matchAnswer(
  prompt: PromptItem,
  rawInput: string,
  confirmEveryCorrection: boolean,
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

  const { exact } = getPromptIndexState(prompt);
  const noArticle = stripArticle(norm);
  const keepPlural = normalizeKeepRawPlural(noArticle);
  const sing = normalizeSingular(norm);
  const singNoArt = normalizeSingular(noArticle);
  const noConn = dropConnectors(singNoArt);
  const noConnRaw = dropConnectors(keepPlural);

  // 1) Instant exact / spelling-canonical / number / conjunction / qualifier / unique surname match
  const exactHit = matchExactNormalized(
    exact,
    norm,
    noArticle,
    keepPlural,
    sing,
    singNoArt,
    noConn,
    noConnRaw,
  );
  if (exactHit) {
    return { kind: 'match', entry: exactHit };
  }

  // Lazy-build fuzzy candidate pool ONLY on exact miss!
  const candidates = getFuzzyCandidates(prompt);

  // 2) Multi-signal typo & phonetic autocorrect (probes BOTH raw-plural and singularized forms)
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

    // 2b) Unambiguous prefix completion for rush-typing >= 4 chars (e.g. "walm"->"Walmart", "krog"->"Kroger")
    const primaryCompact = compactForm(keepPlural || noArticle);
    if (primaryCompact.length >= 4) {
      const prefixHits = new Map<AnswerEntry, number>();
      for (const cand of candidates) {
        if (cand.isSubPhrase) continue;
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
        const prefixConf = Math.min(0.86, 0.78 + ratio * 0.1);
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
            isSubPhrase: false,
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

      const isAmbiguous = Boolean(runnerUp && margin < 0.04 && top.confidence < 0.89);

      if (top.confidence >= threshold && !isAmbiguous) {
        const isConfirmed = pendingConfirmTo === top.entry.display;
        // High-certainty unambiguous typo (e.g., single swap, doubled letter, exact phonetic)
        // auto-accepts smoothly unless the player opted into confirming every autocorrect.
        // Forgiving by default: a clear winner auto-accepts; only near-ties ask for a second Enter.
        // Real typos are small edits: cap the raw distance by length so a different real word
        // ("chicago" vs "shio koji") still asks instead of silently scoring.
        const typoBudget = primaryCompact.length <= 5 ? 1 : primaryCompact.length <= 9 ? 2 : 3;
        const smallEdit = top.rawDist <= typoBudget && top.firstAgree;
        const autoAccept =
          !confirmEveryCorrection &&
          ((top.confidence >= 0.8 && margin >= 0.05 && !top.isSubPhrase && smallEdit) ||
            (top.confidence >= 0.88 && margin >= 0.06 && !top.isSubPhrase && top.rawDist <= typoBudget + 1) ||
            (top.confidence >= 0.9 && margin >= 0.08 && smallEdit));

        if (isConfirmed || autoAccept) {
          return {
            kind: 'match',
            entry: top.entry,
            correctedFrom: trimmed,
          };
        }

        return {
          kind: 'correction',
          from: trimmed,
          to: top.entry.display,
          entry: top.entry,
        };
      }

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
