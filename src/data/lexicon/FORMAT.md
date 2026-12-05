# KRILLIAD lexicon format

One unified, tagged word list. Prompts never own their full answer list: they pull every
entry whose tags match the prompt's tag query, and the entry's popularity rank decides
its depth tier. Hand-curated prompt banks still win (their tiers and quips are kept);
the lexicon only adds entries the curated list is missing.

## File shape

Each domain file exports one template string:

```ts
export const LEX_FOODS = `
# name|aliases|tags|rank
Banana||food fruit tropical|1
Chicken tikka masala|tikka masala,ctm|food dish curry indian|2
`;
```

- `name`: display form, proper capitalization, real spelling (keep apostrophes and accents).
- `aliases`: comma-separated alternate names people actually type (other names, common short
  forms, British/American variants). No plurals (the matcher handles plurals), no misspellings
  (the fuzzy matcher handles typos). May be empty.
- `tags`: space-separated, lowercase, from the vocabulary below. The first tag is the domain.
  Use every tag that is TRUE; never add a tag you are not confident is true.
- `rank`: 1–6 popularity, how likely a random adult names it:
  1 = everyone says it first (Apple, Dog, Hammer)
  2 = very common (Mango, Raccoon, Wrench)
  3 = well known (Persimmon, Wolverine, Chisel)
  4 = known to interested people (Rambutan, Fossa, Spokeshave)
  5 = obscure (Salak, Bilby, Froe)
  6 = specialist / deep cut (Jabuticaba, Solenodon, Twybil)
- Lines starting with `#` and blank lines are ignored. One entry per line. No duplicate names
  inside a domain (an entity that fits several categories gets several tags, not several lines).

## Tag vocabulary (domain first)

animal: mammal bird reptile amphibian fish insect arachnid crustacean mollusk worm cnidarian
  echinoderm sponge | rodent primate marsupial bat felid bigcat canid bear ungulate
  whale dolphin seal shark ray raptor owl parrot penguin seabird waterbird songbird
  gamebird snake lizard turtle crocodilian frog salamander beetle butterfly moth ant bee
  wasp fly spider scorpion crab shrimp lobster snail cephalopod jellyfish coral | desert
  forest rainforest ocean deepsea reef freshwater wetland arctic antarctic savanna grassland
  mountain cave urban farm | carnivore herbivore omnivore insectivore | africa asia europe
  namerica samerica australia oceania | domestic pet livestock nocturnal venomous endangered
  extinct dinosaur

food: fruit berry citrus tropical vegetable leafy root squash legume bean nut seed grain
  herb spice pepper mushroom cheese bread pastry cake cookie dessert candy chocolate icecream
  snack dish soup stew curry noodle pasta dumpling sandwich salad sauce condiment breakfast
  seafood meat cut street | drink soda juice tea coffee cocktail beer wine spirit
  | italian french japanese chinese korean indian thai vietnamese mexican spanish greek
  middleeast african american british german caribbean latin

plant: tree flower shrub herb cactus succulent fern grass vine weed houseplant crop conifer
  palm fruittree | desert rainforest forest wetland alpine
object: kitchen utensil appliance tool furniture clothing footwear headwear accessory jewelry
  instrument string wind brass percussion keyboard vehicle boat aircraft toy sportsgear
  ball camping office school bathroom bedroom garden weapon container electronic
job: (domain) medical trade creative science legal military service tech sport education
