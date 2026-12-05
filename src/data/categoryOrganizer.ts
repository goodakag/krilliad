import type { PromptItem } from '../engine/types';

export const CANONICAL_CATEGORIES = [
  'Food & Drink',
  'Animals',
  'Nature & Space',
  'Science',
  'Geography',
  'Movies & TV',
  'Music',
  'Games',
  'Sports',
  'History & Myth',
  'Arts & Literature',
  'Everyday & Brands',
] as const;

export type CanonicalCategory = (typeof CANONICAL_CATEGORIES)[number];

export interface CategoryMeta {
  id: CanonicalCategory;
  icon: string;
  blurb: string;
}

export const CATEGORY_META: Record<CanonicalCategory, CategoryMeta> = {
  'Food & Drink': { id: 'Food & Drink', icon: '🍕', blurb: 'Dishes, ingredients, snacks & drinks' },
  Animals: { id: 'Animals', icon: '🦊', blurb: 'Wildlife, pets, sea life, birds & bugs' },
  'Nature & Space': { id: 'Nature & Space', icon: '🌋', blurb: 'Plants, weather, gems, dinos & cosmos' },
  Science: { id: 'Science', icon: '🧪', blurb: 'Elements, anatomy, physics, math & mind' },
  Geography: { id: 'Geography', icon: '🌍', blurb: 'Countries, capitals, states, rivers & peaks' },
  'Movies & TV': { id: 'Movies & TV', icon: '🎬', blurb: 'Films, series, animation, anime & heroes' },
  Music: { id: 'Music', icon: '🎸', blurb: 'Instruments, genres, artists & albums' },
  Games: { id: 'Games', icon: '🎲', blurb: 'Board games, video games, cards & arcade' },
  Sports: { id: 'Sports', icon: '🏆', blurb: 'Olympics, leagues, trophies & athletics' },
  'History & Myth': { id: 'History & Myth', icon: '🏛️', blurb: 'Gods, legends, leaders, battles & ships' },
  'Arts & Literature': { id: 'Arts & Literature', icon: '🎨', blurb: 'Painters, books, theater, dance & museums' },
  'Everyday & Brands': { id: 'Everyday & Brands', icon: '🛒', blurb: 'Chains, cars, tech, clothes, jobs & tools' },
};

/**
 * Classifies every prompt (curated or procedural) into one of the 12 clean,
 * non-overlapping canonical categories based on both its prompt text and legacy label.
 */
export function classifyPromptCategory(prompt: Pick<PromptItem, 'id' | 'text' | 'category'>): CanonicalCategory {
  const id = prompt.id;
  const text = prompt.text.toLowerCase();
  const raw = prompt.category.toLowerCase();

  // Explicit ID overrides for prompts with ambiguous keywords (e.g. "ocean-themed movie", "pasta", "breakfast")
  const ID_OVERRIDES: Record<string, CanonicalCategory> = {
    'cur-pasta': 'Food & Drink',
    'cur-spice': 'Food & Drink',
    'cur-b7-breakfast': 'Food & Drink',
    'cur-flower-2': 'Movies & TV',
    'cur-b7-star-wars': 'Movies & TV',
    'cur-b7-kitchen-herb-cheese-world-festival': 'Movies & TV',
    'cur-b7-zelda': 'Games',
    'cur-music-3': 'Music',
    'cur-tree': 'Nature & Space',
    'cur-olympic-host': 'Geography',
    'cur-b7-sound': 'Arts & Literature',
    'cur-b7-myth-place': 'History & Myth',
    'cur-b7-kitchen-herb-cheese-drink-game': 'History & Myth',
  };
  if (ID_OVERRIDES[id]) return ID_OVERRIDES[id];

  // 1. Food & Drink priority for unmistakable food prompts
  if (/\b(pasta shape|breakfast food|spice or culinary herb|pepper or chili)\b/.test(text)) {
    return 'Food & Drink';
  }

  // 2. Everyday & Brands (keep fast food / supermarket / transport / jobs in Everyday & Brands)
  if (
    /supermarket|grocery|fast food|coffee shop|restaurant chain|hotel|car brand|watch|luxury|programming language|social media|messaging app|streaming service|software tool|operating system|\bos\b|app\b|clothing|appliance|kitchen tool|furniture|fabric|textile|jewelry|accessory|knot|profession|job|school or university subject|type of ship or boat|airline|shoe|hat|tool\b/.test(
      text,
    )
  ) {
    return 'Everyday & Brands';
  }

  // 3. Games (check BEFORE Animals/Nature so Zelda, Minecraft, Pokémon never misroute)
  if (
    raw === 'games' ||
    /\b(board game|video game|console|arcade|pokémon|pokemon|card game|chess|playground|schoolyard|lawn game|tabletop|rpg|esport|dice|puzzle|toy|zelda|minecraft|mario)\b/.test(
      text,
    )
  ) {
    return 'Games';
  }

  // 4. Movies & TV (check BEFORE Geography/Nature so ocean-themed movie & Star Wars route cleanly)
  if (
    raw === 'pop culture' ||
    /\b(movie|film|tv show|television|sitcom|animated|cartoon|anime|studio ghibli|pixar|disney|superhero|villain|sidekick|franchise|star wars|fictional vehicle|fictional family|fictional detective|oscar|cinema|sci-fi|horror)\b/.test(
      text,
    )
  ) {
    return 'Movies & TV';
  }

  // 5. Music
  if (
    raw === 'music' ||
    /\b(music|instrument|percussion|wind, or string|guitar|keyboard brand|album|rock band|pop star|rapper|singer|composer|song|genre or style of music|symphony|opera|record label|band|musician)\b/.test(
      text,
    )
  ) {
    return 'Music';
  }

  // 6. Geography (before Animals/Nature so non-capital cities / Olympic host cities / landmarks stay in Geography)
  if (
    raw === 'geography' ||
    /\b(country|countries|capital|u\.s\. state|us state|hosted the modern olympics|river|mountain|desert|lake|ocean|sea|island|strait|canal|cape|peninsula|waterfall|canyon|volcano|crater|cave|currency|city|cities|bridge|monument|landmark|national park|continent|border|flag)\b/.test(
      text,
    )
  ) {
    return 'Geography';
  }

  // 7. Animals (all living creatures — desert animals, sea creatures, birds, insects, pets, fish, reptiles)
  if (
    raw === 'animals' ||
    /\b(animal|mammal|bird|reptile|amphibian|fish|shark|whale|crustacean|crab|lobster|shrimp|arachnid|spider|insect|bug|dog breed|cat breed|pet|penguin|seabird|sea creature|ocean creature|wildlife|carnivore|herbivore|omnivore|species|primate|marsupial|rodent|bear|horse|snake|frog|butterfly|moth|wild cat)\b/.test(
      text,
    )
  ) {
    if (!/dinosaur|mythical|pokemon|pokémon|cartoon|animated|sidekick/.test(text)) {
      return 'Animals';
    }
  }

  // 8. Nature & Space (plants, trees, flowers, weather, clouds, rocks, gems, dinosaurs, space)
  if (
    raw === 'space' ||
    /\b(dinosaur|tree|flower|plant|weather|cloud|storm|natural disaster|ocean current|wind|tide|gemstone|precious stone|rock or mineral|mineral|constellation|star\b|moon\b|planet|dwarf planet|asteroid|comet|spacecraft|probe|telescope|solar system|galaxy|forest|biome|fungus|mushroom(?!.*pizza))\b/.test(
      text,
    )
  ) {
    return 'Nature & Space';
  }

  // 9. Science (chemistry, physics, biology/anatomy, psychology/phobias, math, scientists)
  if (
    raw === 'science' ||
    raw === 'science & mind' ||
    /\b(chemical element|periodic|atomic|phobia|scientist|mathematician|human organ|bone|joint|muscle|unit of measurement|physics|constant|particle|blood|vitamin|hormone|disease|math|geometry|shape|polyhedron|inventor|invention|nobel|reflex)\b/.test(
      text,
    )
  ) {
    return 'Science';
  }

  // 10. Sports
  if (
    raw === 'sports' ||
    /\b(sport|olympic|trophy|championship|stadium|arena|martial art|combat|hockey|baseball|basketball|soccer|football|tennis|golf|boxing|wrestling|racing|athlete|team|position in)\b/.test(
      text,
    )
  ) {
    return 'Sports';
  }

  // 11. History & Myth
  if (
    raw === 'myth & history' ||
    /\b(greek god|norse|egyptian|myth|mythical|fictional realm|sword, hammer|fairy tale|folktale|legend|president|battle|war|historical|empire|ancient|king|queen|pharaoh|emperor|civilization|revolution|treaty|explorer|artifact|relic|weapon|tarot|zodiac|pirate|ship)\b/.test(
      text,
    )
  ) {
    return 'History & Myth';
  }

  // 12. Arts & Literature
  if (
    raw === 'arts' ||
    /\b(painter|painting|artwork|museum|art gallery|dance|shakespeare|play\b|novel|book|author|poet|poetry|literature|architecture|architectural|sculpture|color or shade|colour|font|typeface|detective|mystery|onomatopoeia)\b/.test(
      text,
    )
  ) {
    return 'Arts & Literature';
  }

  // 13. Food & Drink fallback
  if (
    raw === 'food & drink' ||
    /\b(pasta|pizza|cereal|soda|soft drink|cheese|spice|candy|chocolate|ice cream|cocktail|fruit|vegetable|bread|soup|coffee|tea|berry|cake|pastry|dessert|noodle|sauce|condiment|jam|jelly|spread|sandwich|burger|salad|bean|pea|legume|nut|seed|grain|meat|seafood|dish|street food|cuisine|snack|cookie|pie|drink|beer|wine|spirit|liquor|breakfast|holiday side|thanksgiving|flavor|garnish|dumpling|curry|stew)\b/.test(
      text,
    )
  ) {
    return 'Food & Drink';
  }

  if (raw === 'everyday' || raw === 'brands & tech') {
    return 'Everyday & Brands';
  }
  if (raw === 'nature' || raw === 'science & nature') {
    return 'Nature & Space';
  }

  return 'Everyday & Brands';
}

export function normalizePromptCategories(prompts: PromptItem[]): PromptItem[] {
  return prompts.map((p) => {
    const cleanCat = classifyPromptCategory(p);
    return p.category === cleanCat ? p : { ...p, category: cleanCat };
  });
}
