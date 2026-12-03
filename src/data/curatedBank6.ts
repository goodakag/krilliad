import type { PromptItem } from '../engine/types';
import { makePrompt } from './promptHelpers';

export const CURATED_BANK_6: PromptItem[] = [
  makePrompt('cur-berries-jam', 'Name a jam, jelly, or spread', 'Food & Drink', {
    plankton: ['Strawberry jam', 'Grape jelly', 'Peanut butter', 'Nutella', 'Butter', 'Honey'],
    tooclever: [
      ['Vegemite', [], 'Down-under yeast toast debate!'],
      ['Marmite', [], 'Love-it-or-hate-it twin!'],
      ['Cookie butter', ['biscoff spread'], 'Trader Joe’s jar spooners!'],
      ['Apple butter', [], 'No dairy, pure autumn spice!'],
    ],
    schooler: ['Raspberry jam', 'Orange marmalade', 'Cream cheese', 'Almond butter', 'Marshmallow fluff', 'Maple syrup', 'Apricot jam', 'Blackberry jam'],
    rare: ['Lemon curd', 'Guava paste', 'Fig jam', 'Cashew butter', 'Tahini', 'Sunflower butter', 'Plum jam', 'Peach preserves'],
    deepcut: ['Lingonberry jam', ['Kaya', ['coconut jam']], 'Dulce de leche', 'Clotted cream', ['Quince paste', ['membrillo']], 'Speculoos'],
    krillion: [
      ['Tupelo honey', [], 'Flowery pale-amber Florida swamp honey that never crystallizes!'],
      ['Sirop de Liège', ['liege syrup'], 'Glossy dark Belgian reduced-apple-and-pear cheese pairing!'],
      ['Cloudberry jam', [], 'Golden Arctic Scandinavian berry treasure!'],
      ['Chutney', ['major grey chutney'], 'Spiced tangy mango preserve brightening British curries!'],
    ],
  }),

  makePrompt('cur-dog-breed-3', 'Name a cartoon dog or cat', 'Pop Culture', {
    plankton: ['Scooby-Doo', 'Snoopy', 'Garfield', 'Tom', 'Pluto', 'Goofy', 'Clifford'],
    tooclever: [
      ['Courage', ['courage the cowardly dog'], 'Purple desert farm panic!'],
      ['CatDog', [], 'Two-headed Nickelodeon dilemma!'],
      ['Brian Griffin', [], 'Martini-sipping talking beagle!'],
      ['Gromit', [], 'Silent clay genius knitting in slippers!'],
    ],
    schooler: ['Bluey', 'Odie', 'Hello Kitty', 'Felix the Cat', 'Sylvester', 'Santa’s Little Helper', 'Snowball', 'Jake the Dog', 'Cheshire Cat'],
    rare: ['Puss in Boots', 'Lady', 'Tramp', 'Balto', 'Bolt', 'Krypto', 'Meowth', 'Pochita', 'Ein'],
    deepcut: ['Underdog', 'Huckleberry Hound', 'Top Cat', 'Heathcliff', 'Snagglepuss', 'Hong Kong Phooey', 'Droopy'],
    krillion: [
      ['Muttley', [], 'Snickering medal-loving cartoon hound sidekick!'],
      ['Dynomutt', [], 'Clumsy mechanical robo-dog sidekick of the Blue Falcon!'],
      ['Bagpuss', [], 'Sleepy saggy pink-and-white striped British cloth shop cat!'],
      ['Rantanplan', [], 'Lucky Luke’s famously dim-witted prison guard hound!'],
    ],
  }),

  makePrompt('cur-invention', 'Name a major human invention from before 1950', 'Myth & History', {
    plankton: ['Wheel', 'Printing press', 'Telephone', 'Light bulb', 'Airplane', 'Car', 'Radio'],
    tooclever: [
      ['Sliced bread', [], '“Greatest thing since…” literal meme!'],
      ['Guillotine', [], 'French Enlightenment efficiency!'],
      ['Antikythera mechanism', [], 'Ancient Greek analog astronomical gear computer!'],
      ['Astrolabe', [], 'Star-navigation disc favorite!'],
    ],
    schooler: ['Steam engine', 'Compass', 'Gunpowder', 'Telegraph', 'Television', ['Photography', ['camera']], 'Penicillin', 'Paper', 'Telescope', 'Microscope'],
    rare: ['Cotton gin', 'Spinning jenny', 'Phonograph', 'Typewriter', 'Bicycle', 'Refrigerator', 'Submarine', 'Morse code', 'X-ray'],
    deepcut: ['Jacquard loom', 'Bessemer process', 'Dynamo', 'Barometer', 'Sextant', 'Daguerreotype', 'Leyden jar'],
    krillion: [
      ['Aeolipile', [], 'Hero of Alexandria’s 1st-century spinning steam sphere!'],
      ['Pascaline', [], 'Blaise Pascal’s 1642 brass-wheel mechanical adding machine!'],
      ['Ctesibius clepsydra', ['water clock'], 'Ancient precision regulated-flow water clock!'],
      ['Voltaic pile', [], 'Alessandro Volta’s 1800 stacked zinc-copper first continuous battery!'],
    ],
  }),

  makePrompt('cur-noodle', 'Name an Asian noodle dish or noodle variety', 'Food & Drink', {
    plankton: ['Ramen', 'Udon', 'Pad Thai', 'Pho', 'Lo mein', 'Chow mein', 'Rice noodles'],
    tooclever: [
      ['Glass noodles', ['cellophane noodles'], 'See-through mung bean magic!'],
      ['Dan dan noodles', [], 'Numbling Sichuan peanut sauce!'],
      ['Japchae', [], 'Glossy sweet-potato glass noodles!'],
      ['Biangbiang noodles', [], '58-stroke Chinese belt noodle!'],
    ],
    schooler: ['Soba', 'Pad See Ew', 'Drunken noodles', 'Vermicelli', 'Egg noodles', 'Laksa', 'Beef noodle soup', 'Khao soi', 'Pancit'],
    rare: ['Jajangmyeon', 'Naengmyeon', 'Tsukemen', 'Somen', 'Shirataki', 'Chow fun', 'Yakisoba', 'Tantanmen'],
    deepcut: ['Mohinga', ['Bún bò Huế', ['bun bo hue']], 'Char kway teow', 'Hokkien mee', 'Bakmi', 'Mee goreng'],
    krillion: [
      ['Inaniwa udon', [], 'Paper-thin silky hand-stretched Akita mountain udon!'],
      ['Kalguksu', [], 'Hand-knife-cut Korean warm anchovy broth wheat noodles!'],
      ['Banmian', [], 'Flat Hakka handmade noodles topped with crispy anchovies!'],
      ['Mee pok', [], 'Springy Teochew flat yellow ribbon tossed in chili-vinegar!'],
    ],
  }),

  makePrompt('cur-dog-breed-4', 'Name a type of hat or headwear', 'Everyday', {
    plankton: ['Baseball cap', 'Beanie', 'Fedora', 'Cowboy hat', 'Helmet', 'Top hat', 'Sombrero'],
    tooclever: [
      ['Fez', [], 'Doctor Who (“fezzes are cool”) keeps it super shallow!'],
      ['Trilby', [], '“It’s not a fedora!” pedant magnet!'],
      ['Balaclava', [], 'Pastry name twin!'],
      ['Tin foil hat', [], 'Conspiracy joke pick!'],
    ],
    schooler: ['Beret', 'Bowler', 'Sun hat', 'Bucket hat', 'Visor', 'Crown', 'Tiara', 'Turban', 'Panama hat', 'Chef hat', 'Bandana'],
    rare: ['Ushanka', 'Flat cap', 'Newsboy cap', 'Pork pie', 'Boater', 'Cloche', 'Stetson', 'Tam o’shanter', 'Deerstalker'],
    deepcut: ['Kepi', 'Pith helmet', 'Biretta', 'Tricorne', 'Shako', 'Busby', 'Toque', 'Kippah'],
    krillion: [
      ['Chullo', [], 'Andean alpaca ear-flapped patterned knit hat!'],
      ['Chupalla', [], 'Wide-brimmed Chilean huaso cowboy straw hat!'],
      ['Bicorn', ['bicorne'], 'Napoleon’s iconic two-cornered fore-and-aft dress hat!'],
      ['Phrygian cap', ['liberty cap'], 'Soft conical forward-tilted ancient symbol of freedom!'],
    ],
  }),

  makePrompt('cur-world-festival', 'Name a famous fountain, waterfall, or canyon', 'Geography', {
    plankton: ['Grand Canyon', 'Niagara Falls', 'Victoria Falls', 'Angel Falls', 'Trevi Fountain', 'Bellagio Fountains'],
    tooclever: [
      ['Bryce Canyon', [], 'Hoodoo spires float pretty shallow!'],
      ['Horseshoe Falls', [], 'Part of Niagara!'],
      ['Manneken Pis', [], 'Tiny peeing Brussels statue fountain!'],
      ['Blood Falls', [], 'Iron-red Antarctic glacier waterfall!'],
    ],
    schooler: ['Iguazu Falls', 'Yosemite Falls', 'Antelope Canyon', 'Zion Canyon', 'Multnomah Falls', 'Fontana di Trevi', 'Waimea Canyon'],
    rare: ['Kaieteur Falls', 'Gullfoss', 'Plitvice Lakes', 'Fish River Canyon', 'Colca Canyon', 'Palo Duro Canyon', 'Tugela Falls'],
    deepcut: ['Dettifoss', 'Skógafoss', 'Havasu Falls', 'Blyde River Canyon', 'Verdon Gorge', 'Taroko Gorge', 'Ban Gioc'],
    krillion: [
      ['Sutherland Falls', [], 'Three-tiered 580m Milford Track emerald New Zealand plunge!'],
      ['Gocta Cataracts', ['gocta'], 'Misty twin-drop Peruvian cloud-forest waterfall!'],
      ['Sumidero Canyon', [], 'Towering Chiapas cliff gorge carved by the Grijalva River!'],
      ['King’s Fountain', ['jet d eau'], 'Jet d’Eau — 140m Lake Geneva vertical water plume!'],
    ],
  }),

  makePrompt('cur-weather-5', 'Name a classic board or party parlor game (no video games)', 'Games', {
    plankton: ['Charades', 'Twister', 'Pictionary', 'Monopoly', 'Uno', 'Jenga', 'Bingo'],
    tooclever: [
      ['Mafia', ['werewolf'], 'Sleep-now-villagers circle game!'],
      ['Apples to Apples', [], 'Clean predecessor to Cards Against Humanity!'],
      ['Wavelength', [], 'Hot-take spectrum dial darling!'],
      ['Bananagrams', [], 'Speed tile dump!'],
    ],
    schooler: ['Taboo', 'Catch Phrase', 'Telestrations', '20 Questions', 'Truth or Dare', 'Spin the Bottle', 'Trivia', 'Mahjong', 'Dominoes'],
    rare: ['Balderdash', 'Scattergories', 'Boggle', 'Rummikub', 'Cranium', 'Outburst', 'Guesstures', 'Sequence', 'Liar’s Dice'],
    deepcut: [['Celebrity', ['monikers']], 'Spyfall', 'Coup', 'The Resistance', 'Secret Hitler', 'Shut the Box', 'Farkle'],
    krillion: [
      ['Botticelli', [], 'Verbal deductive guessing duel pitting twenty questions against one famous identity!'],
      ['Contact', [], 'Cooperative word-guessing chain forcing players to defend clues faster than the host!'],
      ['Carrom', [], 'Flick-disc South Asian wooden tabletop finger-billiards!'],
      ['Crokinole', [], 'Canadian octagonal wooden flick-button center-hole classic!'],
    ],
  }),

  makePrompt('cur-dance-3', 'Name a famous scientist prize, space mission, or physics constant/particle', 'Science & Mind', {
    plankton: ['Proton', 'Neutron', 'Electron', 'Photon', 'Gravity', 'Pi', 'Speed of light'],
    tooclever: [
      ['Higgs boson', ['god particle'], 'CERN collider celebrity!'],
      ['Quark', [], 'Strange, charm, top, bottom!'],
      ['Tachyon', [], 'Faster-than-light sci-fi favorite!'],
      ['Planck’s constant', ['planck constant'], 'Quantum tiny number!'],
    ],
    schooler: ['Atom', 'Quasar', 'Avogadro’s number', 'Neutrino', 'Positron', ['Muons', ['muon']], 'Euler’s number', 'Golden ratio'],
    rare: ['Gluon', 'Boson', 'Fermion', 'Antimatter', 'Alpha particle', 'Boltzmann constant', 'Gravitational constant', 'Pion'],
    deepcut: ['Graviton', 'Hadron', 'Meson', 'Baryon', 'Kaon', 'Lepton', 'Rydberg constant', 'Fine-structure constant'],
    krillion: [
      ['Magnetic monopole', [], 'Hypothetical isolated single north or south quantum pole!'],
      ['Majorana fermion', [], 'Particle that acts simultaneously as its very own antiparticle!'],
      ['Axion', [], 'Ultra-light cold dark matter candidate named after a laundry detergent!'],
      ['Skyrmion', [], 'Tiny swirling magnetic vortex quasiparticle in thin solid films!'],
    ],
  }),

  makePrompt('cur-pop-song', 'Name a famous rock/pop guitar or keyboard brand', 'Music', {
    plankton: ['Fender', 'Gibson', 'Yamaha', 'Roland', 'Casio', 'Steinway'],
    tooclever: [
      ['Rickenbacker', [], 'Jangle-pop 12-string Beatles chime!'],
      ['Moog', [], '“Pronounced mohg!” synthesizer correction!'],
      ['Danelectro', [], 'Lipstick-pickup thrift legend!'],
      ['Teenage Engineering', [], 'Tiny $2,000 pocket synth aesthetic!'],
    ],
    schooler: ['Ibanez', 'Martin', 'Taylor', 'Epiphone', 'PRS', 'Korg', 'Nord', 'Gretsch', 'Jackson', 'Squier'],
    rare: ['ESP', 'Schecter', 'Takamine', 'Guild', 'Bösendorfer', 'Baldwin', 'Hammond', ['Prophet', ['sequential']], 'Arturia'],
    deepcut: ['G&L', 'Music Man', 'Suhr', 'strandberg', 'Elektron', 'Kawai', 'Fazioli', 'Hofner'],
    krillion: [
      ['Buchla', [], 'West Coast banana-cable modular synthesizer pioneer!'],
      ['Maton', [], 'Australian hand-built Tasmanian blackwood acoustic craft!'],
      ['Mellotron', [], 'Pre-digital magnetic-tape-loop choir and flute keyboard used on Strawberry Fields!'],
      ['Fairlight CMI', [], '1979 Australian light-pen workstation that launched modern sampling!'],
    ],
  }),

  makePrompt('cur-pastry-2', 'Name a type of pepper or chili', 'Food & Drink', {
    plankton: [['Jalapeño', ['jalapeno']], 'Habanero', 'Bell pepper', 'Cayenne', 'Ghost pepper', 'Black pepper'],
    tooclever: [
      ['Carolina Reaper', [], 'Hot Ones finale sweat magnet!'],
      ['Pepper X', [], 'Newest Scoville record claimer!'],
      ['Shishito', [], 'One-in-ten Russian roulette tapas blister!'],
      ['Hatch chile', [], 'New Mexico autumn roaster pride!'],
    ],
    schooler: ['Serrano', 'Poblano', 'Chipotle', 'Anaheim', 'Thai chili', 'Banana pepper', 'Scotch bonnet', 'Paprika', 'Chili pepper'],
    rare: ['Fresno', 'Ancho', 'Guajillo', 'Pasilla', 'Pepperoncini', ['Padrón', ['padron']], 'Bird’s eye chili', 'Calabrian chili'],
    deepcut: ['Piquillo', 'Espelette', 'Aleppo pepper', 'Aji amarillo', 'Rocoto', ['Arbol', ['chile de arbol']], 'Hungarian wax'],
    krillion: [
      ['Chiltepin', [], 'Tiny pea-sized wild ancestral “mother of all chiles” of the Sonoran!'],
      ['Datil pepper', [], 'Sweet-fiery golden St. Augustine heritage heirloom!'],
      ['Urfa biber', [], 'Sun-cured burgundy Turkish pepper glowing with smoky raisin notes!'],
      ['Guntur Sannam', [], 'Fiery crimson Andhra Pradesh heirloom coloring Indian spice markets!'],
    ],
  }),

  makePrompt('cur-animal-maritime', 'Name a crab, lobster, shrimp, or crustacean', 'Nature', {
    plankton: ['Crab', 'Lobster', 'Shrimp', ['Crawfish', ['crayfish']], 'Hermit crab', 'Krill'],
    tooclever: [
      ['Mantis shrimp', [], '16 color cones + sonic punch meme!'],
      ['Coconut crab', [], 'Giant trash-can climbing robber!'],
      ['Pistol shrimp', [], 'Bubble-snapping cavitation shockwave!'],
      ['Yeti crab', [], 'Furry hydrothermal-vent claw celebrity!'],
    ],
    schooler: ['King crab', 'Snow crab', 'Blue crab', 'Dungeness crab', 'Prawn', 'Barnacle', ['Roly-poly', ['pill bug', 'woodlouse']], 'Spider crab'],
    rare: ['Fiddler crab', 'Ghost crab', 'Spiny lobster', 'Langoustine', 'Soft-shell crab', 'Cleaner shrimp', 'Decorator crab', 'Copepod'],
    deepcut: ['Peacock mantis shrimp', 'Vampire crab', 'Pom-pom crab', 'Arrow crab', 'Tadpole shrimp', 'Amphipod', 'Isopod'],
    krillion: [
      ['Kiwa hirsuta', ['furry hydrothermal crab'], 'Blind deep-sea white squat lobster waving hairy bacteria-farming claws!'],
      ['Cherry shrimp', ['neocaridina'], 'Jewel-red freshwater aquascape algae grazer!'],
      ['Japanese spider crab', [], 'Twelve-foot leg-span abyssal floor walker!'],
      ['Triops', ['shield shrimp'], 'Three-eyed living fossil puddle crustacean hatched from dry desert cysts!'],
    ],
  }),

  makePrompt('cur-toy-3', 'Name a famous mythical monster (not a dragon, vampire, or werewolf)', 'Myth & History', {
    plankton: ['Medusa', 'Minotaur', 'Cyclops', 'Bigfoot', 'Loch Ness Monster', 'Kraken', 'Sphinx'],
    tooclever: [
      ['Chupacabra', [], 'Goat-sucker desert mystery!'],
      ['Mothman', [], 'Point Pleasant red-eyed bridge watcher!'],
      ['Wendigo', [], 'Antlered winter-forest horror!'],
      ['Hydra', [], 'Cut off one head…'],
    ],
    schooler: ['Centaur', 'Cerberus', 'Gorgon', ['Sirens', ['siren']], 'Banshee', 'Griffin', 'Chimera', 'Basilisk', 'Yeti'],
    rare: ['Manticore', 'Harpy', 'Scylla', 'Charybdis', 'Kelpie', 'Golem', 'Leviathan', 'Behemoth', 'Roc'],
    deepcut: ['Nemean Lion', 'Echidna', 'Typhon', ['Jörmungandr', ['jormungandr']], 'Fenrir', 'Fafnir', 'Tiamat'],
    krillion: [
      ['Cetus', [], 'Sea monster slain by Perseus and preserved in the autumn sky!'],
      ['Geryon', [], 'Three-bodied crimson cattle-herding western island giant!'],
      ['Ouroboros', [], 'Infinite tail-swallowing cosmic serpent!'],
      ['Tarasque', [], 'Six-legged lion-headed spiked-shell Rhône river beast tamed by St. Martha!'],
    ],
  }),

  makePrompt('cur-sports-league', 'Name a famous stadium or sports arena', 'Sports', {
    plankton: ['Madison Square Garden', 'Wembley', 'Fenway Park', 'Wrigley Field', 'Yankee Stadium', 'Camp Nou'],
    tooclever: [
      ['Colosseum', [], 'Roman gladiator venue!'],
      ['Kibbie Dome', [], 'Idaho wooden-arch barrel stadium meme!'],
      ['Maracanã', ['maracana'], 'World Cup samba shrine!'],
      ['Lambeau Field', [], 'Frozen tundra leap!'],
    ],
    schooler: ['Old Trafford', 'Dodger Stadium', 'Rose Bowl', 'Santiago Bernabéu', 'San Siro', 'Anfield', 'Staples Center', 'AT&T Stadium'],
    rare: ['Allianz Arena', 'Oracle Park', 'Coors Field', 'Camden Yards', 'Signal Iduna Park', 'Azteca', ['Melbourne Cricket Ground', ['mcg']]],
    deepcut: ['Estadio Monumental', 'Croke Park', 'Twickenham', ['Lords', ['lord’s']], 'Koshien', 'Olympiastadion'],
    krillion: [
      ['Henningsvær Stadion', [], 'Tiny rocky Norwegian Arctic Lofoten islet football pitch ringed by drying cod racks!'],
      ['Estadio Hernando Siles', [], 'Gasping 3,637m high-altitude Bolivian fortress in La Paz!'],
      ['Panathenaic Stadium', [], 'All-white marble 1896 Olympic birthplace in Athens!'],
      ['Floating Marina Bay', [], 'Singapore’s buoyant steel waterfront stadium barge!'],
    ],
  }),

  makePrompt('cur-board-game-4', 'Name a type of knot (sailing, climbing, or everyday)', 'Everyday', {
    plankton: ['Square knot', 'Bow', 'Slip knot', 'Double knot', 'Granny knot', 'Windsor knot'],
    tooclever: [
      ['Gordian knot', [], 'Alexander the Great sword-slice legend!'],
      ['Hangman’s noose', ['noose'], 'Dark reflex!'],
      ['Half Windsor', [], 'Job-interview tie tutorial!'],
      ['Bunny ears', [], 'Kindergarten shoe loop!'],
    ],
    schooler: ['Bowline', 'Clove hitch', 'Figure-eight', 'Overhand knot', 'Slipknot', 'Reef knot', 'Lark’s head', 'Fisherman’s knot'],
    rare: ['Taut-line hitch', 'Sheet bend', 'Two half hitches', 'Timber hitch', 'Prusik', 'Trucker’s hitch', 'Monkey’s fist'],
    deepcut: ['Alpine butterfly', 'Carrick bend', 'Zeppelin bend', 'Constrictor knot', 'Anchor bend', 'Rolling hitch'],
    krillion: [
      ['Ashley’s bend', [], 'Clifford Ashley’s famously strong symmetrical #1452 rope join!'],
      ['Turks head', ['turk’s head'], 'Endless woven braid bracelet knot wrapping cleanly around spars!'],
      ['Klemheist', [], 'Directional climbing friction hitch gripping smoother than a Prusik!'],
      ['Jug sling', [], 'Clever twin-handle carrying cradle tied around smooth ceramic bottle necks!'],
    ],
  }),

  makePrompt('cur-kitchen-utensil-2', 'Name a famous detective or mystery novel / series', 'Arts', {
    plankton: ['Sherlock Holmes', 'And Then There Were None', 'Murder on the Orient Express', 'Gone Girl', 'The Da Vinci Code', 'Nancy Drew'],
    tooclever: [
      ['The Hound of the Baskervilles', [], 'Glowing swamp dog favorite!'],
      ['House of Leaves', [], 'Maze-footnote cult!'],
      ['In Cold Blood', [], 'True-crime nonfiction borderliner!'],
      ['Rebecca', [], 'Last night I dreamt I went to Manderley again!'],
    ],
    schooler: ['The Maltese Falcon', 'The Big Sleep', 'The Girl with the Dragon Tattoo', 'Death on the Nile', 'Hardy Boys', 'Big Little Lies'],
    rare: ['The Murder of Roger Ackroyd', 'The Name of the Rose', 'The Secret History', 'Tinker Tailor Soldier Spy', 'The Moonstone', 'Shutter Island'],
    deepcut: ['The Thin Man', 'The Talented Mr. Ripley', 'Anatomy of a Murder', 'The Crying of Lot 49', 'A Study in Scarlet', 'The Woman in White'],
    krillion: [
      ['The Devotion of Suspect X', [], 'Keigo Higashino’s airtight alibi math-genius chess match!'],
      ['The Hollow Man', [], 'John Dickson Carr’s locked-room impossible-crime masterclass!'],
      ['Tokyo Zodiac Murders', [], 'Soji Shimada’s outrageous illustrated locked-room puzzle!'],
      ['The Daughter of Time', [], 'Bedridden Scotland Yard inspector solving Richard III’s Tower mystery!'],
    ],
  }),

  makePrompt('cur-music-3', 'Name a percussion, wind, or string instrument from outside Europe/US', 'Music', {
    plankton: ['Sitar', 'Didgeridoo', 'Bongo', 'Ukulele', 'Maracas', 'Steel drum', 'Gong'],
    tooclever: [
      ['Kalimba', [], 'Cozy desktop thumb-piano!'],
      ['Ocarina', [], 'Link’s Legend of Zelda flute!'],
      ['Vuvuzela', [], '2010 World Cup stadium buzz!'],
      ['Rainstick', [], 'Turn-upside-down desert cactus!'],
    ],
    schooler: ['Tabla', 'Djembe', 'Taiko', 'Koto', 'Banjo', 'Conga', ['Cajón', ['cajon']], 'Pan flute'],
    rare: ['Erhu', 'Shamisen', 'Guzheng', 'Oud', 'Balalaika', 'Duduk', 'Shakuhachi', 'Pipa', 'Kora'],
    deepcut: ['Mbira', 'Santoor', 'Sarangi', 'Berimbau', 'Bandoneon', 'Charango', 'Saz', 'Shekere'],
    krillion: [
      ['Gamelan', [], 'Bronze Javanese resonant metallophone orchestra!'],
      ['Khaen', [], 'Bamboo free-reed mouth organ pulsing across Laos and Northeast Thailand!'],
      ['Morin khuur', [], 'Horsehead-carved Mongolian two-string fiddle accompanying throat song!'],
      ['Cuíca', ['cuica'], 'Friction-stick Brazilian samba drum mimicking a playful laughing squeak!'],
    ],
  }),

  makePrompt('cur-fruit-3', 'Name a famous cave, volcano, or crater', 'Geography', {
    plankton: ['Mount Vesuvius', 'Mount St. Helens', 'Krakatoa', 'Mount Etna', 'Yellowstone Caldera', 'Mount Fuji'],
    tooclever: [
      ['Mauna Loa', [], 'Largest volcano by volume flex!'],
      ['Eyjafjallajökull', ['eyjafjallajokull'], '2010 unpronounceable flight-canceler!'],
      ['Kīlauea', ['kilauea'], 'Hawaiian lava river!'],
      ['Chicxulub crater', ['chicxulub'], 'Dinosaur-ending Yucatán asteroid basin!'],
    ],
    schooler: ['Mauna Kea', 'Mammoth Cave', 'Carlsbad Caverns', 'Mount Rainier', 'Mount Pinatubo', 'Mount Kilimanjaro', 'Stromboli'],
    rare: ['Mount Tambora', 'Popocatépetl', 'Cotopaxi', 'Waitomo Glowworm Caves', 'Son Doong', 'Meteor Crater', 'Ngorongoro Crater', 'Mount Erebus'],
    deepcut: ['Lascaux', 'Altamira', 'Fingal’s Cave', 'Mount Nyiragongo', 'Ol Doinyo Lengai', 'Surtsey', 'Laki'],
    krillion: [
      ['Krubera Cave', ['voronya'], 'Abkhazian 2,197m deep subterranean abyss!'],
      ['Erta Ale', [], 'Permanently churning lava lake glowing in Ethiopia’s Danakil Depression!'],
      ['Manjanggul', [], 'Seven-kilometer volcanic Jeju Island lava tube!'],
      ['Reed Flute Cave', [], 'Neon-lit limestone stalactite grotto in Guilin inscribed since 792 AD!'],
    ],
  }),

  makePrompt('cur-drink-4', 'Name a famous ocean current, wind, or tide phenomenon', 'Science & Nature', {
    plankton: ['Gulf Stream', 'High tide', 'Low tide', 'Jet stream', 'El Niño', 'La Niña', 'Trade winds'],
    tooclever: [
      ['Riptide', ['rip current'], 'Swim parallel to the beach!'],
      ['Coriolis effect', [], 'Toilet-swirl myth buster!'],
      ['Doldrums', [], 'Equatorial windless standstill!'],
      ['Roaring Forties', [], 'Sailors’ screaming southern latitudes!'],
    ],
    schooler: ['Monsoon', 'Westerlies', 'Polar vortex', 'King tide', 'Spring tide', 'Neap tide', 'Tidal bore', 'Kuroshio Current'],
    rare: ['Humboldt Current', 'California Current', 'Labrador Current', 'Benguela Current', 'Agulhas Current', 'Upwelling', 'Santa Ana winds', 'Chinook'],
    deepcut: ['Thermohaline circulation', 'Sirocco', 'Mistral', 'Harmattan', 'Maelstrom', 'Whirlpool', 'Ekman spiral'],
    krillion: [
      ['Antarctic Circumpolar Current', [], 'Unbroken planetary current racing nonstop around Antarctica!'],
      ['Pororoca', [], 'Amazon river-mouth four-meter tidal bore roaring hundreds of kilometers upstream!'],
      ['Fremantle Doctor', [], 'Cooling afternoon Indian Ocean sea breeze sweeping across Perth!'],
      ['Beaufort Gyre', [], 'Massive wind-driven clockwise freshwater-trapping Arctic current swirl!'],
    ],
  }),

  makePrompt('cur-science-3', 'Name a type of rock or mineral (not a flashy gemstone)', 'Science & Mind', {
    plankton: ['Granite', 'Marble', 'Limestone', 'Sandstone', 'Basalt', 'Quartz', 'Slate'],
    tooclever: [
      ['Obsidian', [], 'Dragon-glass volcanic speed!'],
      ['Pumice', [], 'The rock that floats on water!'],
      ['Fool’s gold', ['pyrite'], 'Shiny cube decoy!'],
      ['Mica', [], 'Peeling glittery sheets!'],
    ],
    schooler: ['Shale', 'Gneiss', 'Schist', 'Quartzite', 'Coal', 'Pebble', 'Feldspar', 'Calcite', 'Gypsum', 'Flint', 'Chalk'],
    rare: ['Gabbro', 'Rhyolite', 'Andesite', 'Diorite', 'Halite', 'Talc', 'Graphite', 'Sulfur', 'Fluorite', 'Apatite', 'Dolomite'],
    deepcut: ['Hornblende', 'Olivine', 'Magnetite', 'Hematite', 'Galena', 'Orthoclase', 'Cinnabar', 'Serpentine', 'Bauxite'],
    krillion: [
      ['Cummingtonite', [], 'Named in 1824 for Cummington, Massachusetts — geology’s favorite giggle name!'],
      ['Blue John', [], 'Banded purple-and-yellow fluorspar mined beneath Derbyshire’s Treak Cliff Cavern!'],
      ['Fordite', ['detroit agate'], 'Layered cured automotive enamel scraped out of vintage Detroit paint bays!'],
      ['Fulgurite', [], 'Hollow glassy lightning-tube fused straight into beach sand by a strike!'],
    ],
  }),

  makePrompt('cur-sports-3', 'Name a famous chess world champion or grandmaster', 'Games', {
    plankton: ['Magnus Carlsen', 'Garry Kasparov', 'Bobby Fischer', 'Hikaru Nakamura'],
    tooclever: [
      ['Anatoly Karpov', [], 'Twelfth world champion & Kasparov’s eternal rival!'],
      ['GothamChess', ['levy rozman'], 'IM YouTube royalty floats shallow!'],
      ['Judit Polgár', ['judit polgar'], 'Greatest female player ever!'],
      ['Hans Niemann', [], 'Beads drama keeps him shallow!'],
    ],
    schooler: ['Viswanathan Anand', 'Mikhail Tal', 'Boris Spassky', 'José Raúl Capablanca', 'Vladimir Kramnik', 'Ding Liren', 'Gukesh'],
    rare: ['Alexander Alekhine', 'Emanuel Lasker', 'Wilhelm Steinitz', 'Tigran Petrosian', 'Vassily Ivanchuk', 'Fabiano Caruana', 'Alireza Firouzja'],
    deepcut: ['Mikhail Botvinnik', 'Vasily Smyslov', 'Max Euwe', 'Paul Morphy', 'Viktor Korchnoi', 'Bent Larsen', 'Aron Nimzowitsch'],
    krillion: [
      ['Akiba Rubinstein', [], 'Uncrowned Polish rook-endgame artist who suffered tragic stage fright!'],
      ['Vera Menchik', [], 'First Women’s World Chess Champion whose name haunted losing men into the “Vera Menchik Club”!'],
      ['Sultan Khan', [], '1920s Punjabi servant who swept the British Championship with zero formal book theory!'],
      ['Rashid Nezhmetdinov', [], 'Tatar sacrificial tactical wizard feared even by Mikhail Tal!'],
    ],
  }),

  makePrompt('cur-holiday-food', 'Name a classic Thanksgiving or holiday side dish', 'Food & Drink', {
    plankton: ['Mashed potatoes', ['Stuffing', ['dressing']], 'Gravy', 'Cranberry sauce', 'Mac and cheese', 'Green bean casserole'],
    tooclever: [
      ['Ambrosia salad', [], 'Marshmallow-mandarin chaos!'],
      ['Turducken', [], 'Three-bird nesting doll!'],
      ['Sweet potato casserole', [], 'Torched marshmallow crust!'],
      ['Cornbread', [], 'Skillet favorite!'],
    ],
    schooler: ['Dinner rolls', 'Brussels sprouts', 'Sweet potatoes', 'Yams', 'Glazed carrots', 'Creamed corn', 'Collard greens', 'Pecan pie'],
    rare: ['Scalloped potatoes', 'Butternut squash', 'Roasted parsnips', 'Creamed spinach', 'Biscuits', 'Waldorf salad', 'Deviled eggs'],
    deepcut: ['Oyster dressing', 'Jell-O salad', 'Celeriac purée', 'Sausage stuffing', 'Bread pudding', 'Spoonbread', 'Duchess potatoes'],
    krillion: [
      ['Yorkshire pudding', [], 'Crisp billowing roast-dripping popover puff!'],
      ['Kugel', [], 'Baked sweet noodle-or-potato custard glazed crisp along the edges!'],
      ['Cheesy potato funeral potatoes', ['funeral potatoes'], 'Cornflake-crusted Utah hashbrown casserole!'],
      ['Rumbledethumps', [], 'Scottish golden cheddar-crowned cabbage & potato bubble-and-squeak!'],
    ],
  }),

  makePrompt('cur-flower-2', 'Name an ocean-themed movie', 'Pop Culture', {
    plankton: ['Finding Nemo', 'Jaws', 'Titanic', 'Moana', 'The Little Mermaid', 'Pirates of the Caribbean', 'Aquaman'],
    tooclever: [
      ['Sharknado', [], 'Chain-sawing mid-air sharks!'],
      ['The Lighthouse', [], 'Why’d ya spill yer beans?'],
      ['The Life Aquatic', ['life aquatic'], 'Red beanie Steve Zissou!'],
      ['Ponyo', [], 'Ham-loving goldfish princess!'],
    ],
    schooler: ['Cast Away', 'Finding Dory', 'Life of Pi', 'Free Willy', 'Flipper', 'Avatar: The Way of Water', 'Hunt for Red October', 'Das Boot'],
    rare: ['Master and Commander', 'The Abyss', '20,000 Leagues Under the Sea', 'Waterworld', 'The Meg', 'Deep Blue Sea', 'Sphere', 'Captain Phillips'],
    deepcut: ['Song of the Sea', 'The Perfect Storm', 'All Is Lost', 'Leviathan', 'Greyhound', 'Triangle', 'Dead Calm'],
    krillion: [
      ['The Secret of Roan Inish', [], 'John Sayles’s misty Donegal selkie-girl coastal fable!'],
      ['The Red Turtle', [], 'Wordless Studio Ghibli-coproduced desert-island fable!'],
      ['My Octopus Teacher', [], 'Kelp-forest eight-armed friendship Oscar documentary!'],
      ['Local Hero', [], 'Scottish tidal-bay oil-scout comedy under twinkling northern lights!'],
    ],
  }),
];
