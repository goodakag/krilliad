import type { TierBuckets } from '../promptHelpers';
import { getAnimalLexicon } from './animals';
import { getFoodLexicon, getJobLexicon, getObjectLexicon, getPlantLexicon } from './domains';
import { lexToBuckets, queryLexicon, type LexEntry, type TagQuery } from './lexicon';

interface PromptQuery extends TagQuery {
  /** which lexicon to search */
  from: () => LexEntry[];
}

const animals = getAnimalLexicon;
const LIVING = ['extinct'];
const food = getFoodLexicon;
const plants = getPlantLexicon;
const objects = getObjectLexicon;
const jobs = getJobLexicon;
/** Raw produce and drinks, not dishes. Condiments and sauces (wasabi, salsa) still count as food from that cuisine. */
const INGREDIENT = ['fruit', 'vegetable', 'grain', 'legume', 'nut', 'seed', 'drink', 'herb', 'spice', 'pepper', 'candy', 'chocolate'];
const SWEET = ['dessert', 'candy', 'chocolate', 'cookie', 'cake', 'pastry', 'icecream', 'fruit'];
const BOOZE = ['beer', 'wine', 'spirit', 'cocktail'];
/** The prompt itself rules these out ("not plain cake or ice cream"). */
const PLAIN_DESSERTS = new Set(['Ice cream', 'Cake', 'Whipped cream', 'Vanilla cake']);
/** Chocolate-dipped treats that lack the chocolate tag. */
const CHOCOLATE_COATED = new Set(['Pocky', 'Rocky Road']);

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

  // ---- Food & drink ----
  'cur-pasta': { from: food, all: ['pasta'] },
  'cur-cheese': { from: food, all: ['cheese'], none: ['dish', 'sandwich', 'snack', 'sauce', 'cake', 'pastry', 'bread', 'dessert'] },
  'cur-soda': { from: food, all: ['soda'] },
  'cur-spice': { from: food, any: ['spice', 'herb'], none: ['drink', 'dish', 'tea'] },
  'cur-candy-bar': { from: food, all: ['candy', 'chocolate'] },
  'cur-candy-nonchoc': { from: food, all: ['candy'], none: ['chocolate'], where: (e) => !CHOCOLATE_COATED.has(e.name) },
  'cur-ice-cream': { from: food, all: ['icecream'] },
  'cur-cocktail': { from: food, all: ['cocktail'] },
  'cur-fruit': { from: food, all: ['fruit'], none: ['drink', 'dish', 'dessert'] },
  'cur-vegetable': { from: food, all: ['vegetable'], none: ['drink', 'dish'] },
  'cur-bread': { from: food, all: ['bread'], none: ['dish', 'sandwich'] },
  'cur-soup': { from: food, all: ['soup'] },
  'cur-coffee': { from: food, all: ['coffee'], none: ['cocktail'] },
  'cur-tea': { from: food, all: ['tea'] },
  'cur-berry': { from: food, all: ['berry'], none: ['drink', 'dessert'] },
  'cur-cake': { from: food, all: ['cake'] },
  'cur-citrus-tropical': { from: food, all: ['fruit'], any: ['citrus', 'tropical'], none: ['drink', 'dessert'] },
  'cur-cake-dessert': { from: food, all: ['pastry'], none: ['dumpling', 'snack', 'dish'] },
  'cur-spice-blend': { from: food, any: ['dish', 'street'], none: ['drink'] },
  'cur-drink-non': { from: food, any: ['soda', 'juice'], none: BOOZE, where: (e) => e.name !== 'Club soda' },
  'cur-kitchen-sauce': { from: food, all: ['salad'] },
  'cur-drink-wine': { from: food, all: ['wine'] },
  'cur-noodle': { from: food, all: ['noodle'] },
  'cur-pastry-2': { from: food, all: ['pepper'] },
  'cur-b7-japanese-food': { from: food, all: ['japanese'], none: INGREDIENT },
  'cur-b7-mexican-food': { from: food, all: ['mexican'], none: INGREDIENT },
  'cur-b7-breakfast': { from: food, all: ['breakfast'], none: ['drink'] },
  'cur-b7-cookie': { from: food, all: ['cookie'] },
  'cur-b7-condiment': { from: food, all: ['condiment'] },
  'cur-b7-nut-seed': { from: food, any: ['nut', 'seed'], none: ['dish', 'drink', ...SWEET.filter((t) => t !== 'fruit')] },
  'cur-b7-sandwich': { from: food, all: ['sandwich'] },
  'cur-b7-bean': { from: food, any: ['legume', 'bean'], none: ['dish', 'soup', 'stew', 'drink', 'snack'] },
  'cur-b7-mushroom': { from: food, all: ['mushroom'], none: ['dish', 'soup', 'drink'] },
  'cur-b7-kitchen-herb-veg': { from: food, any: ['leafy', 'root', 'squash'], none: ['dish', 'drink'] },
  'cur-b7-kitchen-herb-spice-world': { from: food, all: ['dessert'], none: ['icecream', 'drink'], where: (e) => !PLAIN_DESSERTS.has(e.name) },
  'cur-b7-kitchen-herb-spice-tea': { from: food, all: ['dumpling'] },
  'cur-b7-kitchen-herb-cheese-drink': { from: food, all: ['beer'] },
  'cur-b7-kitchen-herb-cheese-drink-snack': { from: food, all: ['snack'], none: SWEET },
  'cur-b7-kitchen-herb-cheese-drink-everyday-16': { from: food, any: ['curry', 'stew'] },
  // ---- Plants ----
  'cur-tree': { from: plants, all: ['tree'] },
  'cur-b7-flower': { from: plants, all: ['flower'] },
  // ---- Objects ----
  'cur-instrument': { from: objects, all: ['instrument'] },
  'cur-instrument-perc': { from: objects, all: ['percussion'] },
  'cur-appliance': { from: objects, all: ['kitchen'], any: ['appliance', 'utensil', 'tool'] },
  'cur-clothing': { from: objects, all: ['clothing'] },
  'cur-clothing-acc': { from: objects, any: ['accessory', 'jewelry'] },
  'cur-ship': { from: objects, all: ['boat'] },
  'cur-dog-breed-4': { from: objects, all: ['headwear'] },
  'cur-b7-kitchen-herb-cheese-drink-everyday-4': { from: objects, all: ['headwear'] },
  'cur-b7-shoe': { from: objects, all: ['footwear'] },
  'cur-b7-tool': { from: objects, all: ['tool'], none: ['kitchen', 'weapon'] },
  'cur-b7-furniture': { from: objects, all: ['furniture'] },
  'cur-b7-toy': { from: objects, all: ['toy'] },
  // ---- Jobs ----
  'cur-profession': { from: jobs, all: ['job'] },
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
