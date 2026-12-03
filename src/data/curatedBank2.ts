import type { PromptItem } from '../engine/types';
import { makePrompt } from './promptHelpers';

export const CURATED_BANK_2: PromptItem[] = [
  makePrompt('cur-tea', 'Name a tea variety or herbal infusion', 'Food & Drink', {
    plankton: ['Green tea', 'Black tea', 'Chamomile', 'Earl Grey', 'Peppermint', 'Matcha'],
    tooclever: [
      ['Rooibos', [], 'South African red-bush darling floats super shallow!'],
      ['Oolong', [], 'Half-oxidized crowd-pleaser.'],
      ['Pu-erh', ['puerh'], 'Fermented tea cake nerd reflex.'],
      ['Hibiscus', [], 'Bright ruby tart cup everyone grabs.'],
    ],
    schooler: ['Chai', 'English breakfast', 'Jasmine', 'White tea', 'Darjeeling', 'Assam', 'Ginger', 'Lemon balm', 'Sencha'],
    rare: ['Genmaicha', 'Yerba mate', 'Lapsang souchong', 'Tieguanyin', 'Gyokuro', 'Keemun', 'Spearmint', 'Nettle'],
    deepcut: ['Hojicha', 'Kukicha', 'Bancha', 'Silver Needle', 'Da Hong Pao', 'Chrysanthemum', 'Butterfly pea'],
    krillion: [
      ['Sobacha', [], 'Toasted nutty golden buckwheat-kernel infusion!'],
      ['Lapacho', ['pau d arco'], 'Amazonian inner-bark cinnamon-vanilla tisane.'],
      ['Yaupon', [], 'North America’s only native caffeinated holly leaf brew!'],
      ['Mamaki', [], 'Hawaiian volcanic-forest medicinal leaf infusion!'],
    ],
  }),

  makePrompt('cur-berry', 'Name a berry (culinary or botanical)', 'Food & Drink', {
    plankton: ['Strawberry', 'Blueberry', 'Raspberry', 'Blackberry', 'Cranberry'],
    tooclever: [
      ['Banana', [], 'Botanical “um actually it’s a berry!” reflex #1!'],
      ['Watermelon', [], 'Botanical berry surprise — and instant crowd magnet!'],
      ['Avocado', [], 'Single-seed berry nerd curveball!'],
      ['Goji berry', [], 'Smoothie-bowl superfood trend.'],
    ],
    schooler: ['Acai', 'Elderberry', 'Mulberry', 'Boysenberry', 'Huckleberry', 'Gooseberry', 'Currant'],
    rare: ['Lingonberry', 'Cloudberry', 'Bilberry', 'Marionberry', 'Juniper berry', 'Loganberry', 'Dewberry'],
    deepcut: ['Salmonberry', 'Thimbleberry', 'Serviceberry', 'Sea buckthorn', 'Schisandra', 'Chokeberry'],
    krillion: [
      ['Haskap', ['honeyberry'], 'Elongated tart-sweet purple northern honeysuckle berry!'],
      ['Nannyberry', [], 'Sweet autumn wild viburnum fruit with tasting notes of fig!'],
      ['Barberry', [], 'Bright crimson Persian saffron-rice jewel!'],
      ['Ohelo berry', [], 'Volcanic Hawaiian cousin to the cranberry growing beside Kilauea!'],
    ],
  }),

  makePrompt('cur-cake', 'Name a cake variety', 'Food & Drink', {
    plankton: ['Chocolate cake', 'Vanilla cake', 'Cheesecake', 'Red velvet', 'Carrot cake', 'Birthday cake'],
    tooclever: [
      ['Tres leches', [], 'Three-milk soak is every dinner party favorite!'],
      ['Tiramisu', [], 'Coffee-ladyfinger borderliner floats high!'],
      ['Lava cake', ['molten chocolate cake'], 'Menu staple forever.'],
      ['Basque cheesecake', [], 'Burnt-top viral sensation!'],
    ],
    schooler: ['Angel food cake', 'Pound cake', 'Sponge cake', 'Black Forest', 'German chocolate', 'Devil’s food', 'Bundt cake', 'Ice cream cake', 'Coffee cake', 'Pineapple upside-down'],
    rare: ['Opera cake', 'Chiffon cake', 'Victoria sponge', 'Fruitcake', 'Hummingbird cake', 'Pavlova', 'Panettone', 'Battenberg'],
    deepcut: ['Doberge', ['Gâteau Saint-Honoré', ['St. Honore']], 'Sacher torte', 'Baumkuchen', 'Castella', 'Kouign-amann'],
    krillion: [
      ['Kransekake', [], '18-ring towering Norwegian almond-marzipan celebration spire!'],
      ['Šakotis', ['sakotis'], 'Lithuanian spit-roasted spiky tree-branch celebration cake!'],
      ['Spekkoek', ['kue lapis'], 'Dutch-Indonesian 18-layer spiced custard slice!'],
      ['Prinsesstårta', ['princess cake'], 'Dome-shaped Swedish marzipan-wrapped sponge!'],
    ],
  }),

  makePrompt('cur-watch', 'Name a watch or luxury timepiece brand', 'Brands & Tech', {
    plankton: ['Rolex', 'Casio', 'Seiko', 'Omega', 'Apple', 'Timex', 'Swatch'],
    tooclever: [
      ['Patek Philippe', [], 'Hip-hop lyrics keep Patek way shallow!'],
      ['G-Shock', [], 'Indestructible resin square everyone wore!'],
      ['Grand Seiko', [], 'Spring Drive dial-nerds float together!'],
      ['Richard Mille', [], 'F1-paddock skeleton mega-flex.'],
    ],
    schooler: ['Tag Heuer', 'Breitling', 'Tissot', 'Citizen', 'Cartier', 'Fossil', 'Tudor', 'Audemars Piguet'],
    rare: ['IWC', 'Jaeger-LeCoultre', 'Vacheron Constantin', 'Panerai', 'Longines', 'Hamilton', 'Bulova', 'Hublot', 'Orient'],
    deepcut: ['A. Lange & Söhne', 'Zenith', 'Oris', 'Nomos', 'Blancpain', 'Breguet', 'Girard-Perregaux', 'Sinn'],
    krillion: [
      ['F.P. Journe', [], 'Independent Geneva watchmaker crafting solid-gold movements!'],
      ['H. Moser & Cie', ['moser'], 'Minimalist fumé-dial Schaffhausen rebel!'],
      ['Credor', [], 'Ultra-refined hand-engraved sister maison above Grand Seiko!'],
      ['Vostok', [], 'Soviet amphibious scuba diver watch powered at 200m!'],
    ],
  }),

  makePrompt('cur-hotel', 'Name a hotel chain', 'Brands & Tech', {
    plankton: ['Hilton', 'Marriott', 'Hyatt', 'Holiday Inn', 'Sheraton', 'Four Seasons'],
    tooclever: [
      ['Motel 6', [], 'Tom Bodett leaves the light on at 150m!'],
      ['Ritz-Carlton', [], 'Puttin’ on the Ritz reflex.'],
      ['Icehotel', [], 'Arctic Swedish snow-room novelty!'],
      ['CitizenM', [], 'App-controlled neon capsule boutique trend!'],
    ],
    schooler: ['Westin', 'Hampton Inn', 'Best Western', 'Fairfield Inn', 'Courtyard', 'DoubleTree', 'InterContinental', 'Radisson', 'W Hotels', 'St. Regis'],
    rare: ['Waldorf Astoria', 'Fairmont', 'Mandarin Oriental', 'Kimpton', 'Sofitel', 'Crowne Plaza', 'La Quinta', 'Wyndham', 'Loews'],
    deepcut: ['Aman', 'Rosewood', 'Belmond', 'Six Senses', 'Banyan Tree', 'Auberge', 'Ace Hotel', 'Scandic'],
    krillion: [
      ['Hoshinoya', [], 'Centuries-old Japanese hot-spring ryokan craft lineage!'],
      ['Paradores', [], 'Spanish state-run historic castles and monasteries converted into inns!'],
      ['NH Collection', ['nh hotels'], 'Madrid-born European urban design staple!'],
      ['Pousadas de Portugal', [], 'Portuguese palaces & cliffside fortresses turned into stays!'],
    ],
  }),

  makePrompt('cur-streaming', 'Name a video or music streaming service', 'Brands & Tech', {
    plankton: ['Netflix', 'YouTube', 'Spotify', 'Disney+', 'Hulu', 'Apple Music', 'Amazon Prime Video'],
    tooclever: [
      ['Quibi', [], '10-minute vertical-video $1.75B flop lives rent-free in trivia!'],
      ['Criterion Channel', [], 'Film-school cinephile signal flare!'],
      ['MUBI', [], 'Curated arthouse darling floats right up!'],
      ['Tidal', [], 'Lossless-audio Jay-Z memory.'],
    ],
    schooler: ['Max', 'HBO Max', 'Peacock', 'Paramount+', 'Apple TV+', 'Pandora', 'SoundCloud', 'Twitch', 'Crunchyroll'],
    rare: ['Tubi', 'Pluto TV', 'Bandcamp', 'Shudder', 'ESPN+', 'Deezer', 'Qobuz', 'Kanopy', 'BritBox'],
    deepcut: ['Dropout', 'Nebula', 'CuriosityStream', 'Acorn TV', 'Sundance Now', 'AMC+', 'Roku Channel'],
    krillion: [
      ['Means TV', [], 'Worker-owned anti-capitalist indie streaming cooperative!'],
      ['Night Flight Plus', [], '1980s late-night cult music-video & oddball film archive!'],
      ['Klassiki', [], 'Curated Eastern European, Caucasian & Central Asian cinema gem!'],
      ['nts.live', ['nts radio'], 'London underground global mixtape radio treasure!'],
    ],
  }),

  makePrompt('cur-cartoon', 'Name an animated character', 'Pop Culture', {
    plankton: ['Mickey Mouse', 'SpongeBob', 'Bugs Bunny', 'Homer Simpson', 'Pikachu', 'Scooby-Doo', 'Tom and Jerry'],
    tooclever: [
      ['BoJack Horseman', [], 'Sad cartoon horse floats near the top!'],
      ['Bluey', [], 'Australia’s wholesome heeler conquered every household!'],
      ['Pingu', [], 'Noot noot claymation penguin magnet!'],
      ['Speedy Gonzales', [], 'Looney Tunes curveball!'],
    ],
    schooler: ['Bart Simpson', 'Patrick Star', 'Daffy Duck', 'Garfield', 'Snoopy', 'Aang', 'Finn the Human', 'Rick Sanchez', 'Shrek', 'Popeye'],
    rare: ['Samurai Jack', 'Courage the Cowardly Dog', 'Dexter', 'Kim Possible', 'Invader Zim', 'Gumball', 'Wile E. Coyote', 'Totoro'],
    deepcut: ['Freakazoid', 'Space Ghost', 'Duckman', 'Danger Mouse', 'Count Duckula', 'Moomin', 'Inspector Gadget'],
    krillion: [
      ['Oggy', ['oggy and the cockroaches'], 'Dialogue-free slapstick French blue cat!'],
      ['Bananaman', [], '1980s British superhero powered by eating a banana!'],
      ['Babar', [], 'Watercolored green-suited elephant king!'],
      ['Hedgehog in the Fog', ['yozhik v tumane'], 'Yuri Norstein’s poetic Soviet cut-paper silhouette wanderer!'],
    ],
  }),

  makePrompt('cur-movie-franchise', 'Name a major movie franchise', 'Pop Culture', {
    plankton: ['Star Wars', 'Marvel', 'Harry Potter', 'James Bond', 'Fast & Furious', 'Jurassic Park', 'Lord of the Rings'],
    tooclever: [
      ['Shrek', [], 'Swamp ogre meme dynasty floats sky-high!'],
      ['Spy Kids', [], 'Thumb-Thumbs nostalgia explosion!'],
      ['Sharknado', [], 'Syfy camp magnet!'],
      ['Paddington', [], '“Paddington 2 is cinema” floats right on top!'],
    ],
    schooler: ['Mission: Impossible', 'Indiana Jones', 'Toy Story', 'John Wick', 'Matrix', 'Pirates of the Caribbean', 'Transformers', 'Batman', 'Spider-Man', 'Hunger Games'],
    rare: ['Mad Max', 'Alien', 'Terminator', 'Back to the Future', 'Die Hard', 'Rocky', 'Planet of the Apes', 'Scream', 'Godzilla'],
    deepcut: ['Evil Dead', 'Before Trilogy', 'Three Colours', 'Wallace & Gromit', 'Phantasm', 'Gamera', 'Lone Wolf and Cub'],
    krillion: [
      ['Tora-san', ['otoko wa tsurai yo'], '48-film Japanese Guinness-record wandering peddler saga!'],
      ['Zatoichi', [], '26-entry blind masseur samurai classic!'],
      ['The Thin Man', [], '1930s Nick & Nora martini-sipping detective screwball series!'],
      ['The Trip', [], 'Steve Coogan & Rob Brydon culinary road-banter tetralogy!'],
    ],
  }),

  makePrompt('cur-scientist', 'Name a famous scientist or mathematician', 'Science & Mind', {
    plankton: ['Albert Einstein', 'Isaac Newton', 'Marie Curie', 'Charles Darwin', 'Nikola Tesla', 'Galileo', 'Stephen Hawking'],
    tooclever: [
      ['Ada Lovelace', [], 'First computer programmer reflex!'],
      ['Rosalind Franklin', [], 'Photo 51 DNA justice favorite!'],
      ['Alan Turing', [], 'Enigma codebreaker floats very shallow!'],
      ['Carl Sagan', [], 'Pale Blue Dot poetic magnetism!'],
    ],
    schooler: ['Richard Feynman', 'Johannes Kepler', 'Louis Pasteur', 'Alexander Fleming', 'Gregor Mendel', 'Michael Faraday', 'Niels Bohr', 'Archimedes', 'Pythagoras', 'Euclid'],
    rare: ['Katherine Johnson', 'Carl Gauss', 'Leonhard Euler', 'Ada Yonath', 'Dmitri Mendeleev', 'Max Planck', 'Werner Heisenberg', 'Erwin Schrödinger', 'Grace Hopper'],
    deepcut: ['Emmy Noether', 'Srinivasa Ramanujan', 'Évariste Galois', 'Chien-Shiung Wu', 'Lise Meitner', 'Subrahmanyan Chandrasekhar', 'Mary Somerville'],
    krillion: [
      ['Hypatia', [], 'Alexandrian neoplatonist astronomer and astrolabe scholar!'],
      ['Ibn al-Haytham', ['alhazen'], '11th-century father of modern optics and experimental science!'],
      ['Sophie Germain', [], 'Self-taught Parisian elastic-plate & Fermat prime mathematician!'],
      ['Cecilia Payne-Gaposchkin', [], 'Discovered that stars are composed primarily of hydrogen and helium!'],
    ],
  }),

  makePrompt('cur-organ', 'Name an internal human organ', 'Science & Mind', {
    plankton: ['Heart', 'Brain', 'Lungs', 'Liver', 'Stomach', 'Kidney'],
    tooclever: [
      ['Skin', [], '“Largest organ!” — though prompt says internal, Appendix always wins the decoy race!'],
      ['Appendix', [], 'Useless-organ trivia magnet!'],
      ['Gallbladder', [], 'Funny word + stone lore floats shallow.'],
      ['Spleen', [], 'Vague mystery organ everyone picks!'],
    ],
    schooler: ['Pancreas', 'Small intestine', 'Large intestine', 'Colon', 'Bladder', 'Esophagus', 'Trachea', 'Diaphragm', 'Thyroid'],
    rare: ['Pituitary gland', 'Adrenal gland', 'Thymus', 'Prostate', 'Uterus', 'Ovaries', 'Pineal gland', 'Rectum', 'Duodenum'],
    deepcut: ['Ileum', 'Jejunum', 'Cecum', 'Parathyroid', 'Mesentery', 'Spleen', 'Ventricle'],
    krillion: [
      ['Islets of Langerhans', [], 'Insulin-forging cellular islands scattered inside the pancreas!'],
      ['Organ of Corti', [], 'Spiral acoustic receptor ribbon deep inside the cochlea!'],
      ['Epididymis', [], 'Coiled microscopic maturation duct!'],
      ['Brunner’s glands', [], 'Alkaline-mucus duodenal protectors beneath the stomach!'],
    ],
  }),

  makePrompt('cur-mountain', 'Name a mountain or mountain range', 'Geography', {
    plankton: ['Mount Everest', 'K2', 'Kilimanjaro', 'Alps', 'Andes', 'Rockies', 'Himalayas'],
    tooclever: [
      ['Mauna Kea', [], 'Taller than Everest measured from the ocean floor!'],
      ['Matterhorn', [], 'Toblerone peak pops up right away!'],
      ['Mount Fuji', [], 'Symmetrical volcano silhouette everyone knows.'],
      ['Chimborazo', [], 'Farthest from Earth’s center trivia darling!'],
    ],
    schooler: ['Denali', 'Mont Blanc', 'Mount Rainier', 'Appalachians', 'Urals', 'Pyrenees', 'Sierra Nevada', 'Aconcagua', 'Mount Saint Helens'],
    rare: ['Elbrus', 'Kangchenjunga', 'Annapurna', 'Caucasus', 'Dolomites', 'Carpathians', 'Atlas Mountains', 'Drakensberg', 'Cascades'],
    deepcut: ['Karakoram', 'Hindu Kush', 'Pamir', 'Tian Shan', 'Eiger', 'Ama Dablam', 'Altai', 'Zagros'],
    krillion: [
      ['Gangkhar Puensum', [], 'Bhutan’s unclimbed sacred peak — highest unclimbed summit on Earth!'],
      ['Mount Thor', [], 'Baffin Island’s sheer 1,250m vertical granite drop!'],
      ['Roraima', [], 'Flat-topped tepui table mountain above the Venezuelan clouds!'],
      ['Machapuchare', ['fishtail mountain'], 'Twin-peaked sacred Nepalese sanctuary peak off-limits to climbers!'],
    ],
  }),

  makePrompt('cur-desert', 'Name a desert (on Earth)', 'Geography', {
    plankton: ['Sahara', 'Mojave', 'Gobi', 'Antarctica', 'Arabian Desert'],
    tooclever: [
      ['Atacama', [], '“Driest non-polar desert!” floats right up!'],
      ['Arctic', [], 'Polar-desert smart-aleck pick!'],
      ['Death Valley', [], 'Actually part of Mojave — huge crowd reflex!'],
      ['Kalahari', [], 'Meerkat territory!'],
    ],
    schooler: ['Sonoran', 'Chihuahuan', 'Great Victoria', 'Patagonian', 'Namib', 'Syrian', 'Thar'],
    rare: ['Great Basin', 'Karakum', 'Kyzylkum', 'Taklamakan', 'Simpson', 'Negev', 'Gibson', 'Tanami'],
    deepcut: ['Dasht-e Kavir', 'Dasht-e Lut', 'Sechura', 'Ogaden', 'Danakil', 'Rub’ al Khali'],
    krillion: [
      ['Salar de Uyuni', [], 'Bolivian sky-mirror salt flat expanse!'],
      ['Lençóis Maranhenses', ['lencois maranhenses'], 'Rainwater turquoise lagoons nestled between white Brazilian dunes!'],
      ['Ryn Desert', [], 'Caspian Depression sand expanse north of the Caspian Sea!'],
      ['Accona Desert', [], 'Tuscany’s lunar clay badlands outside Siena!'],
    ],
  }),

  makePrompt('cur-sea', 'Name an ocean or named sea', 'Geography', {
    plankton: ['Pacific Ocean', 'Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean', 'Mediterranean Sea', 'Red Sea', 'Black Sea'],
    tooclever: [
      ['Sargasso Sea', [], '“The sea with no coastline!” trivia magnet!'],
      ['Dead Sea', [], 'Actually a salty lake — yet everyone picks it!'],
      ['Southern Ocean', [], 'Newest named fifth ocean!'],
      ['Caspian Sea', [], 'World’s largest inland lake dressed as a sea!'],
    ],
    schooler: ['Caribbean Sea', 'Baltic Sea', 'North Sea', 'Bering Sea', 'South China Sea', 'Adriatic Sea', 'Aegean Sea', 'Coral Sea', 'Arabian Sea'],
    rare: ['Tasman Sea', 'Sea of Japan', 'Java Sea', 'Yellow Sea', 'Andaman Sea', 'Tyrrhenian Sea', 'Ionian Sea', 'Barents Sea', 'Beaufort Sea'],
    deepcut: ['Weddell Sea', 'Ross Sea', 'Chukchi Sea', 'Laptev Sea', 'Kara Sea', 'Arafura Sea', 'Scotia Sea', 'Labrador Sea'],
    krillion: [
      ['Wadden Sea', [], 'UNESCO tidal mudflat sanctuary stretching from Netherlands to Denmark!'],
      ['Sulu Sea', [], 'Coral-triangle basin tucked between Borneo and Mindanao!'],
      ['Amundsen Sea', [], 'Ice-shelf Antarctic bay guarding Pine Island Glacier!'],
      ['Marmara Sea', [], 'Tiny inland sea linking the Bosphorus and Dardanelles!'],
    ],
  }),

  makePrompt('cur-ship', 'Name a type of ship or boat', 'Everyday', {
    plankton: ['Yacht', 'Canoe', 'Kayak', 'Sailboat', 'Cruise ship', 'Submarine', 'Ferry'],
    tooclever: [
      ['Galleon', [], 'Pirate-treasure chest reflex!'],
      ['Catamaran', [], 'Twin-hull summer vacation favorite.'],
      ['Hovercraft', [], 'Air-cushion amphibian crowd pleaser!'],
      ['Gondola', [], 'Venetian singing oar boat!'],
    ],
    schooler: ['Rowboat', 'Speedboat', 'Tugboat', 'Cargo ship', 'Destroyer', 'Aircraft carrier', 'Battleship', 'Frigate', 'Pontoon', 'Dinghy', 'Schooner'],
    rare: ['Brigantine', 'Clipper', 'Caravel', 'Trawler', 'Hydrofoil', 'Houseboat', 'Icebreaker', 'Barge', 'Skiff', 'Junk'],
    deepcut: ['Trireme', ['Dhows', ['dhow']], 'Felucca', 'Coracle', 'Sampan', 'Outrigger', 'Ketch', 'Yawl'],
    krillion: [
      ['Prahu', ['proa'], 'Asymmetric Pacific double-ended flying outrigger canoe!'],
      ['Umiak', [], 'Arctic open driftwood-and-seal-skin family transport boat!'],
      ['Tartane', [], 'Single-masted lateen-rigged Mediterranean coastal trader!'],
      ['Xebec', [], 'Three-masted swift Barbary Corsair lateen cruiser!'],
    ],
  }),

  makePrompt('cur-reptile', 'Name a reptile or amphibian', 'Animals', {
    plankton: ['Frog', 'Turtle', 'Snake', 'Alligator', 'Crocodile', 'Lizard', 'Gecko'],
    tooclever: [
      ['Axolotl', [], 'Smiling pink gills = internet’s #1 amphibian!'],
      ['Chameleon', [], 'Color-changing swivel-eyes float straight up!'],
      ['Komodo dragon', [], 'Biggest lizard celebrity!'],
      ['Tuatara', [], '“Third eye” New Zealand living fossil nerd flex!'],
    ],
    schooler: ['Toad', 'Salamander', 'Newt', 'Iguana', 'Cobra', 'Python', 'Boa constrictor', 'Tortoise', 'Skink', 'Bearded dragon'],
    rare: ['Caiman', 'Gharial', 'Anole', 'Monitor lizard', 'Rattlesnake', 'Viper', 'Poison dart frog', 'Tree frog', 'Hellbender'],
    deepcut: ['Basilisk lizard', 'Caecilian', 'Olm', 'Matamata', 'Glass frog', 'Horned frog', 'Slow worm', 'Mamba'],
    krillion: [
      ['Gastric-brooding frog', ['rheobatrachus'], 'Once swallowed its own fertilized eggs to incubate tadpoles!'],
      ['Surinam toad', ['pipa pipa'], 'Paper-flat pancake toad brooding babies under dorsal skin pockets!'],
      ['Gavial', ['tomistoma'], 'False gharial guarding Borneo’s blackwater peat swamps!'],
      ['Moloch', ['thorny dragon'], 'Ant-eating desert hedgehog-lizard with a decoy false head!'],
    ],
  }),

  makePrompt('cur-fish', 'Name a freshwater or saltwater fish (not a shark)', 'Animals', {
    plankton: ['Salmon', 'Tuna', 'Goldfish', 'Clownfish', 'Trout', 'Cod', 'Bass'],
    tooclever: [
      ['Coelacanth', [], '“Thought extinct for 66 million years!” floats sky-high!'],
      ['Pufferfish', [], 'Spiky balloon meme fish!'],
      ['Piranha', [], 'Cartoon skeleton-stripping legend.'],
      ['Beta fish', ['betta', 'siamese fighting fish'], 'Desk-bowl favorite!'],
    ],
    schooler: ['Catfish', 'Tilapia', 'Halibut', 'Mackerel', 'Sardine', 'Anchovy', 'Swordfish', 'Marlin', 'Carp', 'Koi', 'Snapper', 'Perch'],
    rare: ['Grouper', 'Flounder', 'Sole', 'Sturgeon', 'Pike', 'Walleye', 'Barracuda', 'Guppy', 'Tetra', 'Mahi-mahi'],
    deepcut: ['Gar', 'Bowfin', 'Paddlefish', 'Mudskipper', 'Archerfish', 'Triggerfish', 'Wrasse', 'Parrotfish'],
    krillion: [
      ['Opah', ['moonfish'], 'Only known fully warm-blooded ocean fish circulating heated gills!'],
      ['Arowana', [], 'Leaping freshwater dragon-scaled Amazon & Asian river jewel!'],
      ['Candiru', [], 'Translucent Amazonian toothpick catfish of terrifying lore!'],
      ['Lungfish', [], 'Air-breathing mud-cocoon survivor spanning 400 million years!'],
    ],
  }),

  makePrompt('cur-penguin-seabird', 'Name a penguin species or seabird', 'Animals', {
    plankton: ['Emperor penguin', 'King penguin', 'Seagull', 'Pelican', 'Puffin', 'Albatross'],
    tooclever: [
      ['Fairy penguin', ['little blue penguin'], 'World’s smallest adorable blue tux bird!'],
      ['Macaroni penguin', [], 'Yellow-eyebrow pasta-named favorite!'],
      ['Blue-footed booby', [], 'Vibrant turquoise mating dance feet!'],
      ['Rockhopper', [], 'Spiky eyebrows from Surf’s Up!'],
    ],
    schooler: ['Gentoo', ['Adélie', ['adelie']], 'Chinstrap penguin', 'Cormorant', 'Tern', 'Pelican', 'Oystercatcher'],
    rare: ['Magellanic penguin', 'Humboldt penguin', 'African penguin', 'Galápagos penguin', 'Gannet', 'Frigatebird', 'Petrel', 'Shearwater'],
    deepcut: ['Snares penguin', 'Erect-crested penguin', 'Yellow-eyed penguin', 'Skua', 'Guillemot', 'Fulmar', 'Razorbill'],
    krillion: [
      ['Wandering albatross', [], 'Longest 11-foot wingspan gliding thousands of ocean miles without flapping!'],
      ['Sooty shearwater', [], 'Record-breaking 40,000-mile figure-eight pole-to-pole migrator!'],
      ['Pigeon guillemot', [], 'Bright-red-legged coastal cliff diver!'],
      ['Fairy prion', [], 'Teeny blue-gray Southern Ocean plankton-skimming petrel!'],
    ],
  }),

  makePrompt('cur-subject', 'Name a school or university subject', 'Everyday', {
    plankton: ['Math', 'Science', 'English', 'History', 'Art', 'Music', 'PE'],
    tooclever: [
      ['Home economics', ['home ec'], 'Everyone’s nostalgic baking/sewing pick!'],
      ['Philosophy', [], 'Trolley-problem majors unite!'],
      ['Latin', [], 'Dead-language flex!'],
      ['Astronomy', [], 'Starry daydream class!'],
    ],
    schooler: ['Biology', 'Chemistry', 'Physics', 'Geography', 'Literature', 'Spanish', 'French', 'Economics', 'Psychology', 'Computer science', 'Drama'],
    rare: ['Sociology', 'Anthropology', 'Geology', 'Political science', 'Calculus', 'Geometry', 'Statistics', 'Linguistics', 'Philosophy'],
    deepcut: ['Epistemology', 'Paleontology', 'Entomology', 'Cartography', 'Etymology', 'Semiotics', 'Ethnomusicology'],
    krillion: [
      ['Vexillology', [], 'The scholarly study of flags, banners & national emblems!'],
      ['Mycology', [], 'Fungal networks, spore prints & mushroom taxonomy!'],
      ['Horology', [], 'The intricate art and science of measuring time & clockwork!'],
      ['Dendrochronology', [], 'Reading ancient climate history through concentric tree rings!'],
    ],
  }),

  makePrompt('cur-profession', 'Name a job or profession', 'Everyday', {
    plankton: ['Doctor', 'Teacher', 'Lawyer', 'Engineer', 'Nurse', 'Chef', 'Police officer'],
    tooclever: [
      ['Sommelier', [], 'Wine-sniffing fancy flex!'],
      ['Actuary', [], 'Insurance-math nerd reflex!'],
      ['Zookeeper', [], 'Childhood dream job!'],
      ['Astronaut', [], 'Everyone’s third-grade ambition!'],
    ],
    schooler: ['Firefighter', 'Pilot', 'Architect', 'Dentist', 'Accountant', 'Veterinarian', 'Pharmacist', 'Electrician', 'Plumber', 'Carpenter', 'Journalist'],
    rare: ['Librarian', 'Curator', 'Blacksmith', 'Locksmith', 'Optometrist', 'Surveyor', 'Paramedic', 'Bartender', 'Tailor'],
    deepcut: ['Cartographer', 'Archivist', 'Taxidermist', 'Glassblower', 'Cobbler', 'Apothecary', 'Watchmaker', 'Mortician'],
    krillion: [
      ['Foley artist', [], 'Creating movie footsteps and thunder with cabbage & sheet metal!'],
      ['Luthier', [], 'Master craftsperson carving violins and acoustic guitars!'],
      ['Cooper', [], 'Barrel-stave craftsperson bending white oak casks by fire!'],
      ['Chandler', [], 'Traditional tallow-and-beeswax candlemaker or ship supplier!'],
    ],
  }),

  makePrompt('cur-fairy-tale', 'Name a classic fairy tale or folktale', 'Myth & History', {
    plankton: ['Cinderella', 'Snow White', 'Sleeping Beauty', 'Little Red Riding Hood', 'Hansel and Gretel', 'Goldilocks'],
    tooclever: [
      ['Rumpelstiltskin', [], 'Spinning straw into gold and saying a weird name!'],
      ['Baba Yaga', [], 'Chicken-legged house witch floats high!'],
      ['The Boy Who Cried Wolf', [], 'Fable crossover!'],
      ['The Ugly Duckling', [], 'Swan surprise!'],
    ],
    schooler: ['Jack and the Beanstalk', 'Rapunzel', 'Beauty and the Beast', 'Pinocchio', 'The Three Little Pigs', 'Puss in Boots', 'Thumbelina', 'The Little Mermaid'],
    rare: ['The Frog Prince', 'Pied Piper', 'Twelve Dancing Princesses', 'Bluebeard', 'The Snow Queen', 'The Princess and the Pea', 'Emperor’s New Clothes'],
    deepcut: ['East of the Sun and West of the Moon', 'Vasilisa the Beautiful', 'The Juniper Tree', 'Tam Lin', 'Selkie Bride'],
    krillion: [
      ['The Goose Girl', [], 'Grimm princess forced to tend geese beside talking Falada’s archway!'],
      ['Urashima Tarō', ['urashima taro'], 'Japanese fisherman riding a sea turtle to the Dragon Palace!'],
      ['The Twelve Months', [], 'Slavic winter-wood snowdrop blossom folktale!'],
      ['Momotarō', ['peach boy'], 'Peach-born hero sailing with a dog, monkey & pheasant!'],
    ],
  }),

  makePrompt('cur-citrus-tropical', 'Name a citrus or tropical fruit', 'Food & Drink', {
    plankton: ['Orange', 'Lemon', 'Lime', 'Pineapple', 'Mango', 'Banana', 'Coconut'],
    tooclever: [
      ['Yuzu', [], 'Chef-menu citrus superstar!'],
      ['Bergamot', [], 'Earl Grey flavor answer!'],
      ['Blood orange', [], 'Dramatic crimson juice!'],
      ['Key lime', [], 'Pie fame floats shallow!'],
    ],
    schooler: ['Grapefruit', 'Tangerine', 'Mandarin', 'Clementine', 'Papaya', 'Guava', 'Passion fruit', 'Dragon fruit', 'Kumquat'],
    rare: ['Pomelo', 'Starfruit', 'Lychee', 'Rambutan', 'Jackfruit', 'Durian', 'Tamarind', 'Plantain', 'Breadfruit'],
    deepcut: ['Calamansi', 'Finger lime', 'Buddha’s hand', 'Soursop', 'Cherimoya', 'Mangosteen', 'Ugli fruit'],
    krillion: [
      ['Sudachi', [], 'Tiny tart emerald Japanese citrus zested over matsutake & udon!'],
      ['Feijoa', ['pineapple guava'], 'Fragrant emerald New Zealand backyard fall fruit!'],
      ['Naranjilla', ['lulo'], 'Electric green citrus-pineapple Andean juice gem!'],
      ['Dekopon', ['sumo citrus'], 'Top-knotted seedless ultra-sweet Japanese mandarin hybrid!'],
    ],
  }),

  makePrompt('cur-cake-dessert', 'Name a classic French pastry or bakery treat', 'Food & Drink', {
    plankton: ['Croissant', 'Eclair', 'Macaron', 'Crepe', 'Baguette', 'Brioche'],
    tooclever: [
      ['Kouign-amann', [], '“Pronounced queen-a-mahn!” bakery nerds love saying it!'],
      ['Canelé', ['canele'], 'Beeswax caramelized custard cylinder!'],
      ['Choux pastry', ['profiterole'], 'Cream puff flex!'],
      ['Mille-feuille', ['napoleon'], 'Thousand-layer custard stack!'],
    ],
    schooler: ['Pain au chocolat', 'Madeleine', 'Crème brûlée', 'Soufflé', 'Tart', 'Palmier', 'Financier', 'Beignet'],
    rare: ['Paris-Brest', 'Galette', 'Tarte Tatin', 'Clafoutis', 'Cannelé', 'Opera cake', 'Brioche feuilletée', 'Saint-Honoré'],
    deepcut: ['Pithivier', 'Fraisier', 'Religieuse', 'Croustade', 'Far Breton', 'Gâteau Basque'],
    krillion: [
      ['Gâteau Marcel', [], 'Flourless chocolate mousse baked halfway and topped with whipped raw batter!'],
      ['Bostock', [], 'Twice-baked orange-blossom syrup brioche crowned with almond frangipane!'],
      ['Tropezienne', ['tarte tropezienne'], 'Brigitte Bardot’s Saint-Tropez sugar-pearl orange-cream brioche!'],
      ['Jésuite', ['jesuite'], 'Triangular puff pastry glazed with almond royal icing!'],
    ],
  }),

  makePrompt('cur-myth-hero', 'Name a hero or figure from Greek mythology (not an Olympian deity)', 'Myth & History', {
    plankton: [['Hercules', ['heracles']], 'Achilles', 'Odysseus', 'Perseus', 'Medusa', 'Icarus'],
    tooclever: [
      ['Sisyphus', [], 'Boulders rolling downhill memes float straight up!'],
      ['Cassandra', [], 'Cursed never-believed prophetess!'],
      ['Narcissus', [], 'Mirror-lake selfie origin!'],
      ['Daedalus', [], 'Wax-wing engineer dad!'],
    ],
    schooler: ['Theseus', 'Jason', 'Orpheus', 'Helen of Troy', 'Pandora', 'Midas', 'Hector', 'Paris', 'Patroclus', 'Atalanta'],
    rare: ['Bellerophon', 'Cadmus', 'Ariadne', 'Andromeda', 'Penelope', 'Agamemnon', 'Menelaus', 'Telemachus', 'Priam'],
    deepcut: ['Diomedes', 'Peleus', 'Orestes', 'Electra', 'Iphigenia', 'Pyrrhus', 'Ajax', 'Meleager'],
    krillion: [
      ['Philoctetes', [], 'Abandoned bowman of Heracles rescued from Lemnos to end Troy’s siege!'],
      ['Autolycus', [], 'Master thief grandfather of Odysseus who could turn black cattle white!'],
      ['Cyrene', [], 'Lion-wrestling Thessalian huntress who founded a Libyan kingdom!'],
      ['Phaethon', [], 'Solar chariot crash-driver wept over by amber-teared sisters!'],
    ],
  }),

  makePrompt('cur-noble-family', 'Name a famous fictional family or house', 'Pop Culture', {
    plankton: ['The Simpsons', 'The Incredibles', 'The Addams Family', 'Stark', 'Skywalker', 'Weasley'],
    tooclever: [
      ['Bluth', [], 'There’s always money in the banana stand!'],
      ['Belcher', [], 'Bob’s Burgers pun lovers!'],
      ['Targaryen', [], 'Dragon silver-hair magnet!'],
      ['Roy', [], 'Succession helicopter kids!'],
    ],
    schooler: ['Flintstone', 'Jetson', 'Lannister', 'Griffin', 'Munster', 'Corleone', 'Malfoy', 'Baggins', 'Soprano'],
    rare: ['Atreides', 'Harkonnen', 'Wayne', 'Dunphy', 'Pritchett', 'Rose', 'Schitt', 'Bridgerton', 'Crawley'],
    deepcut: [['Tenebaum', ['tenenbaum']], 'Tully', 'Tyrell', 'Martell', 'March', 'Finch', 'Karamazov'],
    krillion: [
      ['Buendía', ['buendia'], 'Seven-generation magical-realist Macondo clan of One Hundred Years of Solitude!'],
      ['Gormenghast', ['groan'], 'Earls of Groan ruling Mervyn Peake’s endless gothic castle!'],
      ['Forsyte', ['the forsyte saga'], 'John Galsworthy’s Victorian upper-middle-class dynasty!'],
      ['Snopes', [], 'William Faulkner’s scheming Yoknapatawpha County dynasty!'],
    ],
  }),

  makePrompt('cur-arcade', 'Name a classic 1970s or 1980s arcade game', 'Games', {
    plankton: ['Pac-Man', 'Donkey Kong', 'Space Invaders', 'Galaga', 'Tetris', 'Frogger', 'Asteroids'],
    tooclever: [
      ['Polybius', [], 'Urban-legend Men-in-Black cabinet myth floats sky-high!'],
      ['Dragon’s Lair', [], 'Laserdisc quick-time cartoon heartbreaker!'],
      ['Q*bert', ['qbert'], '@!#?@! pyramid hopper!'],
      ['Tapper', [], 'Root-beer mug-sliding reflex!'],
    ],
    schooler: ['Centipede', 'Dig Dug', 'Ms. Pac-Man', 'Defender', 'Missile Command', 'Joust', 'Tempest', 'Galaxian', 'Pole Position', 'Out Run'],
    rare: ['Tron', 'BurgerTime', 'Paperboy', 'Robotron: 2084', 'Gauntlet', 'Bubble Bobble', 'Rampage', 'Marble Madness', 'Arkanoid'],
    deepcut: ['Sinistar', 'Berzerk', 'Gyruss', 'Track & Field', 'Xevious', 'Mappy', 'Zaxxon', 'Kangaroo'],
    krillion: [
      ['Computer Space', [], '1971 fiberglass-cabinet grandfather of all commercial arcade games!'],
      ['Elevator Action', [], 'Taito’s tuxedo spy riding shafts and dodging chandeliers!'],
      ['Tempest 2000', ['i robot'], 'I, Robot — Atari’s 1983 first flat-shaded polygon arcade marvel!'],
      ['Cloak & Dagger', [], 'Secret-agent dual-stick tunnel shooter tied to the 1984 movie!'],
    ],
  }),

  makePrompt('cur-spice-blend', 'Name a famous dish or street food from around the world', 'Food & Drink', {
    plankton: ['Tacos', 'Pizza', 'Hot dog', 'Hamburger', 'Sushi', 'Ramen', 'French fries'],
    tooclever: [
      ['Poutine', [], 'Cheese-curd gravy pride floats right up!'],
      ['Banh mi', [], 'Crispy baguette hero!'],
      ['Falafel', [], 'Chickpea fritter staple.'],
      ['Kebab', ['doner kebab'], 'Late-night classic!'],
    ],
    schooler: ['Pad Thai', 'Churros', 'Empanada', 'Gyro', 'Shawarma', 'Pretzel', 'Crepe', 'Currywurst', 'Fish and chips', 'Samosa'],
    rare: ['Arepa', 'Takoyaki', 'Okonomiyaki', 'Elote', 'Pupusa', 'Ceviche', 'Satay', 'Khachapuri', 'Pierogi'],
    deepcut: [['Börek', ['borek']], 'Bhel puri', 'Gua bao', 'Bunny chow', 'Acarajé', 'Coxinha', 'Tteokbokki'],
    krillion: [
      ['Anticuchos', [], 'Charcoal-seared Peruvian ají-marinated skewers!'],
      ['Jianbing', [], 'Beijing crispy-cracker-folded morning egg crepe!'],
      ['Koshari', [], 'Cairo’s comforting lentil-rice-macaroni-crispy-onion street bowl!'],
      ['Halo-halo', [], 'Shaved-ice Philippine rainbow dessert mountain topped with ube!'],
    ],
  }),

  makePrompt('cur-spacecraft', 'Name a real spacecraft, probe, or space telescope', 'Space', {
    plankton: ['Apollo 11', 'Hubble', ['James Webb', ['jwst']], 'Voyager 1', ['ISS', ['international space station']], 'Sputnik'],
    tooclever: [
      ['Voyager 2', [], 'Golden Record twin sister reflex!'],
      ['Perseverance', [], 'Mars rover selfie star!'],
      ['Laika', [], 'Dog passenger — Sputnik 2 was the capsule!'],
      ['Parker Solar Probe', [], 'Touching-the-Sun speed champion!'],
    ],
    schooler: ['Voyager', 'Curiosity', 'Cassini', 'Apollo 13', 'Challenger', 'Discovery', 'Atlantis', 'New Horizons', 'Opportunity', 'Spirit'],
    rare: ['Galileo', 'Juno', 'Pioneer 10', 'Viking 1', 'Rosetta', 'Philae', 'Kepler', 'Chandra', 'Ingenuity', 'Columbia'],
    deepcut: ['Huygens', 'Hayabusa', 'OSIRIS-REx', 'Magellan', 'Venera 7', 'BepiColombo', 'Lucy', 'Psyche'],
    krillion: [
      ['Chang’e 4', ['change 4'], 'First spacecraft in history to soft-land on the far side of the Moon!'],
      ['Akatsuki', [], 'Japan’s resilient Venus climate orbiter saved after five years drifting around the Sun!'],
      ['ISEE-3', [], 'Repurposed solar-wind explorer redirected to intercept comet Giacobini-Zinner!'],
      ['Euclid', [], 'ESA dark-universe wide-angle sky surveyor at Lagrange point L2!'],
    ],
  }),

  makePrompt('cur-olympic-host', 'Name a city that has hosted the Modern Olympics', 'Geography', {
    plankton: ['Paris', 'London', 'Tokyo', 'Los Angeles', 'Beijing', 'Rio de Janeiro', 'Athens'],
    tooclever: [
      ['St. Louis', [], '1904 marathon chaos trivia magnet!'],
      ['Chamonix', [], 'First ever 1924 Winter Games nerd pick!'],
      ['Sarajevo', [], '1984 wintry nostalgia!'],
      ['Lake Placid', [], 'Miracle on Ice reflex!'],
    ],
    schooler: ['Sydney', 'Barcelona', 'Atlanta', 'Seoul', 'Rome', 'Berlin', 'Montreal', 'Vancouver', 'Sochi', 'Salt Lake City', 'Beijing'],
    rare: ['Munich', 'Moscow', 'Mexico City', 'Melbourne', 'Stockholm', 'Amsterdam', 'Nagano', 'Lillehammer', 'Pyeongchang', 'Calgary'],
    deepcut: ['Antwerp', 'Helsinki', 'Sapporo', 'Innsbruck', 'Albertville', 'Turin', 'Cortina d’Ampezzo', 'Grenoble'],
    krillion: [
      ['Squaw Valley', ['olympic valley'], '1960 California Sierra winter resort site!'],
      ['St. Moritz', [], 'Two-time Swiss alpine winter pioneer hosting 1928 and 1948!'],
      ['Garmisch-Partenkirchen', [], '1936 Bavarian alpine winter venue!'],
      ['Oslo', [], 'Hosted 1952 Winter Games around Holmenkollen ski jump!'],
    ],
  }),

  makePrompt('cur-wood-brass', 'Name a superhero sidekick or animal companion', 'Pop Culture', {
    plankton: ['Robin', 'Scooby-Doo', 'Pikachu', 'Chewbacca', 'Donkey', 'Olaf'],
    tooclever: [
      ['Groot', [], '“I am Groot” keeps him bobbing!'],
      ['Appa', [], 'Flying bison hero everyone adores!'],
      ['Momo', [], 'Flying lemur twin pick!'],
      ['Baby Yoda', ['grogu'], 'Soup-sipping internet ruler!'],
    ],
    schooler: ['Tails', 'Luigi', 'Bucky Barnes', 'Samwise Gamgee', 'Watson', 'Puss in Boots', 'Mushu', 'Pascal', 'Timon'],
    rare: ['Krypto', 'Kid Flash', 'Bumblebee', 'Tinker Bell', 'Hedwig', 'Dobby', 'Daxter', 'Clank'],
    deepcut: ['Hit-Girl', 'Wong', 'Alfred Pennyworth', 'Barnacle Boy', 'Arthur', 'Kazooie'],
    krillion: [
      ['Lockjaw', [], 'Giant bulldog Inhuman teleporter with a forehead tuning fork!'],
      ['Bat-Cow', [], 'Bruce Wayne’s rescued dairy cow wearing a tiny bat-mask!'],
      ['G’nort', [], 'Hapless canine Green Lantern of Sector 68!'],
      ['Kato', [], 'Green Hornet’s martial-arts chauffeur & mechanical genius!'],
    ],
  }),

  makePrompt('cur-fabric', 'Name a fabric or textile material', 'Everyday', {
    plankton: ['Cotton', 'Silk', 'Wool', 'Denim', 'Polyester', 'Linen', 'Leather'],
    tooclever: [
      ['Velour', [], 'Zapp Brannigan & 2000s tracksuits keep it shallow!'],
      ['Cashmere', [], 'Seinfeld red-dot sweater meme!'],
      ['Spandex', ['lycra'], '80s aerobics reflex!'],
      ['Tulle', [], 'Ballerina skirt favorite!'],
    ],
    schooler: ['Velvet', 'Satin', 'Nylon', 'Rayon', 'Fleece', 'Flannel', 'Corduroy', 'Tweed', 'Cashmere', 'Canvas', 'Suede'],
    rare: ['Chiffon', 'Organza', 'Gingham', 'Burlap', 'Jersey', 'Terrycloth', 'Felt', 'Hemp', 'Mohair'],
    deepcut: ['Chambray', 'Seersucker', 'Herringbone', 'Brocade', 'Damask', 'Taffeta', 'Poplin', 'Gabardine'],
    krillion: [
      ['Qiviut', [], 'Ultra-warm downy Arctic muskox underwool eight times warmer than sheep wool!'],
      ['Shantung', [], 'Crisp slubbed wild tussah silk woven in Shandong!'],
      ['Vicuna', ['vicuña'], 'Silky golden Incan royal camelid fleece!'],
      ['Piña', ['pina cloth'], 'Translucent Philippine luxury lace woven from pineapple leaf fibers!'],
    ],
  }),

  makePrompt('cur-weather-storm', 'Name a historical ship (real or legendary)', 'Myth & History', {
    plankton: ['Titanic', 'Mayflower', 'Santa Maria', 'Noah’s Ark', 'Black Pearl'],
    tooclever: [
      ['Boaty McBoatface', [], 'Internet poll legend floats at 150m!'],
      ['Edmund Fitzgerald', [], 'Gordon Lightfoot ballad wreck everyone remembers!'],
      ['Flying Dutchman', [], 'Ghost-ship staple!'],
      ['USS Enterprise', [], 'Starship / aircraft carrier overlap!'],
    ],
    schooler: ['USS Constitution', 'HMS Beagle', 'Lusitania', 'Bismarck', 'Pinta', ['Niña', ['nina']], 'USS Missouri', 'USS Arizona', 'Queen Mary'],
    rare: ['Endurance', 'HMS Victory', 'Vasa', 'USS Monitor', 'CSS Virginia', 'Cutty Sark', 'USS Yorktown', 'Kon-Tiki'],
    deepcut: ['Mary Rose', 'Golden Hind', 'Fram', 'HMS Terror', 'HMS Erebus', 'SS Andrea Doria', 'Yamato'],
    krillion: [
      ['RRS Sir David Attenborough', [], 'Antarctic polar research ship whose crane bears Boaty McBoatface!'],
      ['USS Maine', [], '1898 Havana harbor cruiser that sparked yellow-journalism headlines!'],
      ['Oseberg ship', [], '9th-century oak Viking burial vessel unearthed in Norway!'],
      ['Sovereign of the Seas', [], '1637 gilded triple-decker English warship nicknamed the Golden Devil!'],
    ],
  }),

  makePrompt('cur-dance-2', 'Name a famous museum or art gallery', 'Arts', {
    plankton: ['Louvre', ['Met', ['metropolitan museum of art']], 'MoMA', 'British Museum', 'Smithsonian', 'Guggenheim'],
    tooclever: [
      ['Meow Wolf', [], 'Santa Fe psychedelic fridge-portal attraction!'],
      ['Uffizi', [], 'Florence Renaissance standby!'],
      ['Pompidou', [], 'Inside-out escalator pipes!'],
      ['Rijksmuseum', [], 'Night Watch spelling-bee champion!'],
    ],
    schooler: ['Tate Modern', 'Prado', 'Hermitage', 'Art Institute of Chicago', 'Getty', 'Vatican Museums', ['Orsay', ['musée d orsay']], 'National Gallery'],
    rare: ['Van Gogh Museum', 'Acropolis Museum', 'Tate Britain', 'Whitney', 'LACMA', 'SFMOMA', 'Victoria and Albert', 'Dalí Theatre-Museum'],
    deepcut: ['Mauritshuis', 'Museo Reina Sofía', 'Albertina', 'Pinakothek', 'Kunsthistorisches', 'Chichu Art Museum', 'Fondation Louis Vuitton'],
    krillion: [
      ['Benesse House', [], 'Tadao Ando’s cliffside live-in art sanctuary on Naoshima Island!'],
      ['Museo Subacuático de Arte', ['musa'], 'Underwater sculpture museum off Cancún resting on the seabed!'],
      ['Kröller-Müller', ['kroller-muller'], 'Woodland Dutch sculpture park holding the second-largest Van Gogh hoard!'],
      ['Inhotim', [], 'Sprawling Brazilian rainforest botanical & contemporary art paradise!'],
    ],
  }),

  makePrompt('cur-instrument-perc', 'Name a percussion instrument', 'Music', {
    plankton: ['Drums', 'Snare drum', 'Tambourine', 'Cymbal', 'Xylophone', 'Triangle', 'Bongo'],
    tooclever: [
      ['Cowbell', [], '“More cowbell!” guarantees a massive shallow splash!'],
      ['Vibraslap', [], 'Rattling cartoon jawbone spring sound!'],
      ['Kazoo', [], 'Membrane buzz decoy!'],
      ['Thundersheet', [], 'Stage sound-effect metal plate!'],
    ],
    schooler: ['Marimba', 'Timpani', 'Conga', 'Gong', 'Maracas', 'Castanets', 'Woodblock', 'Bass drum', 'Cowbell', 'Steel drum', 'Vibraphone'],
    rare: [['Cajón', ['cajon']], 'Tabla', 'Djembe', 'Glockenspiel', 'Chimes', 'Tubular bells', 'Cabasa', 'Claves', 'Guiro'],
    deepcut: [['Bodhrán', ['bodhran']], 'Taiko', 'Mridangam', 'Ghatam', 'Cuíca', 'Rainstick', 'Hang drum', 'Kalimba'],
    krillion: [
      ['Flexatone', [], 'Wobbly haunted-house saw-like pitch-bending spring rattle!'],
      ['Txalaparta', [], 'Basque twin-player wooden plank rhythm call-and-response!'],
      ['Mbira', [], 'Sacred Shona Zimbabwean gourd-resonated thumb lamellophone!'],
      ['Sistrum', [], 'Ancient Egyptian Hathor-worshipping U-shaped bronze jingle rattle!'],
    ],
  }),
];
