import type { PromptItem } from '../engine/types';
import { makePrompt } from './promptHelpers';

export const CURATED_BANK_4: PromptItem[] = [
  makePrompt('cur-us-president', 'Name a U.S. President', 'Myth & History', {
    plankton: ['George Washington', 'Abraham Lincoln', 'Barack Obama', 'Donald Trump', 'Joe Biden', ['John F. Kennedy', ['jfk']], 'Thomas Jefferson'],
    tooclever: [
      ['William Henry Harrison', [], '31-day pneumonia trivia champion floats straight up!'],
      ['Martin Van Buren', [], 'Sideburns + OK etymology magnet!'],
      ['Millard Fillmore', [], 'Everyone picks the “most forgettable” one — making him memorable!'],
      ['Grover Cleveland', [], '22nd and 24th non-consecutive trick!'],
    ],
    schooler: [['Franklin D. Roosevelt', ['fdr']], ['Theodore Roosevelt', ['teddy roosevelt']], 'Ronald Reagan', 'Bill Clinton', 'George W. Bush', 'Jimmy Carter', 'Richard Nixon', 'Andrew Jackson', 'Ulysses S. Grant'],
    rare: ['Harry S. Truman', 'Dwight D. Eisenhower', 'John Adams', 'James Madison', 'James Monroe', 'Woodrow Wilson', 'Calvin Coolidge', 'Herbert Hoover', ['Lyndon B. Johnson', ['lbj']]],
    deepcut: ['Chester A. Arthur', 'Rutherford B. Hayes', 'James K. Polk', 'Zachary Taylor', 'Benjamin Harrison', 'James Garfield', 'Warren G. Harding'],
    krillion: [
      ['Franklin Pierce', [], '14th president who gave his entire inaugural address from memory!'],
      ['John Tyler', [], '10th president who still had living grandsons in the 2020s!'],
      ['James Buchanan', [], '15th bachelor president just before the Civil War!'],
      ['John Quincy Adams', [], 'Skinny-dipped daily in the Potomac River while serving in office!'],
    ],
  }),

  makePrompt('cur-pokemon-type', 'Name an original Generation 1 Pokémon (Kanto #001–#151)', 'Games', {
    plankton: ['Pikachu', 'Charizard', 'Bulbasaur', 'Squirtle', 'Charmander', 'Eevee', 'Mewtwo'],
    tooclever: [
      ['Magikarp', [], 'Useless splash meme makes it super shallow!'],
      ['MissingNo.', ['missingno'], 'Glitch bird bonus nostalgia!'],
      ['Porygon', [], '1997 anime flashing-light episode trivia reflex!'],
      ['Ditto', [], 'Pink transform blob floats high!'],
    ],
    schooler: ['Gengar', 'Snorlax', 'Jigglypuff', 'Meowth', 'Psyduck', 'Gyarados', 'Dragonite', 'Mew', 'Arcanine', 'Lapras'],
    rare: ['Alakazam', 'Machamp', 'Scyther', 'Aerodactyl', 'Chansey', 'Vulpix', 'Ninetales', 'Onix', 'Starmie', 'Jolteon', 'Vaporeon'],
    deepcut: ['Tangela', ['Farfetch’d', ['farfetchd']], 'Lickitung', 'Mr. Mime', 'Pinsir', 'Kabutops', 'Omastar', 'Electabuzz', 'Magmar'],
    krillion: [
      ['Exeggcute', [], 'Six telepathic cracked eggs bouncing together in tall grass!'],
      ['Venomoth', [], 'All-terrain powder-scattering Gen 1 Twitch Plays Pokémon hero!'],
      ['Golduck', [], 'Confusion-free blue duck carrying a glowing forehead jewel!'],
      ['Seadra', [], 'Spiny coral-reef dragon-fish tucked deep in Seafoam Islands!'],
    ],
  }),

  makePrompt('cur-candy-nonchoc', 'Name a non-chocolate candy', 'Food & Drink', {
    plankton: ['Skittles', 'Starburst', 'Sour Patch Kids', 'Gummy bears', 'Jolly Rancher', 'Twizzlers', 'Nerds'],
    tooclever: [
      ['Candy corn', [], 'Autumn polarization magnet!'],
      ['Circus peanuts', [], 'Orange banana-flavored foam insult target!'],
      ['Smarties', [], 'Chalky pastel rolls!'],
      ['Necco Wafers', [], '1847 Civil War chalk discs!'],
    ],
    schooler: ['Swedish Fish', 'Airheads', 'Laffy Taffy', 'Ring Pop', 'Life Savers', 'Tootsie Roll', 'Mike and Ike', 'Trolli', 'Warheads', 'Pez'],
    rare: ['Hot Tamales', 'Push Pop', 'Gushers', 'Hi-Chew', 'Pop Rocks', 'Pixy Stix', 'Now and Later', 'Gobstopper', 'Lemonheads'],
    deepcut: ['Bit-O-Honey', 'Mary Jane', 'Dots', 'Salt water taffy', 'Charms Blow Pop', 'Runts', 'Bottle Caps'],
    krillion: [
      ['Violet crumble', ['c. howard violet'], 'C. Howard’s Choward’s Violet perfumed floral squares!'],
      ['Salmiakki', ['salty licorice'], 'Ammonium-chloride Nordic black salty licorice punch!'],
      ['Kasugai gummy', [], 'Ultra-juicy Japanese muscat grape & lychee jewel gummies!'],
      ['Barley sugar', [], 'Twisted amber Victorian boiled-malt-sugar drops!'],
    ],
  }),

  makePrompt('cur-toy-2', 'Name a famous mythical weapon, artifact, or relic', 'Myth & History', {
    plankton: ['Excalibur', 'Mjolnir', 'Pandora’s Box', 'Holy Grail', ['Poseidon’s Trident', ['trident']]],
    tooclever: [
      ['Arc of the Covenant', ['ark of the covenant'], 'Indiana Jones face-melting reflex!'],
      ['Golden Fleece', [], 'Jason’s glittering ram pelt!'],
      ['Trojan Horse', [], 'Wooden surprise gift!'],
      ['Necklace of Harmonia', [], 'Cursed mythological jewel!'],
    ],
    schooler: ['Zeus’s Lightning Bolt', 'Aegis', 'Caduceus', 'Spear of Destiny', 'Gungnir', 'Philosopher’s Stone', 'Cornucopia'],
    rare: ['Kusanagi', 'Durandal', 'Gram', 'Golden Apple', 'Tarnhelm', 'Draupnir', 'Necklace of Brísingamen'],
    deepcut: ['Joyeuse', 'Tyrfing', 'Ruyi Jingu Bang', 'Sudarshana Chakra', 'Sampo', 'Claiomh Solais'],
    krillion: [
      ['Gáe Bulg', ['gae bulg'], 'Cú Chulainn’s barbed bone-spear cast from between his toes!'],
      ['Skidbladnir', [], 'Freyr’s folding Viking longship fitting neatly inside a pocket!'],
      ['Gleipnir', [], 'Dwarven silk ribbon forged from cat footsteps & mountain roots binding Fenrir!'],
      ['Nandaka', [], 'Vishnu’s radiant cosmic sword of pure knowledge!'],
    ],
  }),

  makePrompt('cur-body-water', 'Name a famous lake', 'Geography', {
    plankton: ['Lake Superior', 'Lake Michigan', 'Loch Ness', 'Great Salt Lake', 'Lake Tahoe', 'Lake Victoria'],
    tooclever: [
      ['Lake Titicaca', [], 'High-altitude name giggles keep it permanently shallow!'],
      ['Lake Baikal', [], '“Deepest lake in the world!” nerdy snap!'],
      ['Dead Sea', [], 'Hyper-saline rift lake masquerading as a sea!'],
      ['Lake Chargoggagoggmanchauggagoggchaubunagungamaugg', ['webster lake'], 'Famous 45-letter spelling test!'],
    ],
    schooler: ['Lake Huron', 'Lake Erie', 'Lake Ontario', 'Lake Como', 'Lake Geneva', 'Crater Lake', 'Lake Mead', 'Lake Huron'],
    rare: ['Lake Tanganyika', 'Lake Malawi', 'Lake Winnipeg', 'Great Bear Lake', 'Lake Garda', 'Lake Bled', 'Lake Nicaragua'],
    deepcut: ['Lake Vostok', 'Lake Maracaibo', 'Lake Eyre', 'Lake Balkhash', 'Issyk-Kul', 'Lake Van', 'Lake Constance'],
    krillion: [
      ['Lake Natron', [], 'Alkaline crimson Tanzanian soda lake turning birds into mineral statues!'],
      ['Jellyfish Lake', [], 'Eil Malk marine lagoon in Palau teeming with stingless golden jellies!'],
      ['Lake Kaindy', [], 'Turquoise Kazakh sunken pine forest submerged after a 1911 quake!'],
      ['Lake Hillier', [], 'Bubblegum-pink salt lagoon tucked beside Western Australia’s coast!'],
    ],
  }),

  makePrompt('cur-sports-trophy', 'Name a famous sports trophy or championship cup', 'Sports', {
    plankton: ['Stanley Cup', 'Vince Lombardi Trophy', ['World Cup', ['fifa world cup']], 'Super Bowl', 'Larry O’Brien', 'Heisman Trophy'],
    tooclever: [
      ['The Ashes', [], 'Tiny wooden cricket urn burned in 1882!'],
      ['Green Jacket', [], 'Wearable Masters prize!'],
      ['Claret Jug', [], 'Silver golf decanter!'],
      ['America’s Cup', [], 'Oldest yachting trophy!'],
    ],
    schooler: ['Commissioner’s Trophy', 'Davis Cup', 'Ryder Cup', 'Wimbledon', 'Borg-Warner Trophy', 'Bill Russell Trophy'],
    rare: ['Calder Cup', 'Grey Cup', 'Webb Ellis Cup', 'Premier League Trophy', 'Ballon d’Or', 'Cy Young Award'],
    deepcut: ['Paul Bunyan’s Axe', 'Floyd of Rosedale', 'Gagarin Cup', 'Allan Cup', 'Bledisloe Cup', 'Currie Cup'],
    krillion: [
      ['Auld Mug', [], 'Affectionate nickname for the bottomless silver America’s Cup!'],
      ['Plunket Shield', [], 'New Zealand century-old domestic first-class cricket prize!'],
      ['Land of Lincoln', ['illibuck'], 'Illibuck — carved wooden turtle trophy traded by Illinois and Ohio State!'],
      ['Ranfurly Shield', [], 'Historic New Zealand rugby challenger “Log o’ Wood”!'],
    ],
  }),

  makePrompt('cur-coffee-pastry', 'Name a cocktail garnish or bar ingredient', 'Food & Drink', {
    plankton: ['Lime', 'Lemon', 'Olive', 'Cherry', 'Mint', 'Orange peel', 'Salt'],
    tooclever: [
      ['Tiny umbrella', ['cocktail umbrella'], 'Paper parasol novelty!'],
      ['Celery', [], 'Bloody Mary salad stalk!'],
      ['Tajín', ['tajin'], 'Chili-lime rim craze!'],
      ['Cucumber', [], 'Hendrick’s spa glass reflex!'],
    ],
    schooler: ['Bitters', 'Simple syrup', 'Grenadine', 'Club soda', 'Tonic water', 'Vermouth', 'Maraschino cherry', 'Pineapple wedge', 'Jalapeno'],
    rare: ['Luxardo cherry', 'Cocktail onion', 'Egg white', 'Rosemary', 'Thyme', 'Ginger beer', 'Cinnamon stick', 'Nutmeg', 'Sugar cube'],
    deepcut: ['Orgeat', 'Falernum', 'Aquafaba', 'Borage flower', 'Dehydrated blood orange', 'Peychaud’s bitters', 'Star anise'],
    krillion: [
      ['Oleo saccharum', [], 'Citrus-oil sugar syrup pressed overnight from muddled peels!'],
      ['Smoked sea salt', [], 'Hickory-infused rim crystal elevating a smoky mezcal sour!'],
      ['Pickled green bean', ['dilly bean'], 'Crunchy brine-jar Southern Bloody Mary stirrer!'],
      ['Spiced pickled plum', [], 'Savory tart umeboshi garnish inside Tokyo highballs!'],
    ],
  }),

  makePrompt('cur-ocean-zone', 'Name a type of cloud', 'Science & Nature', {
    plankton: ['Cumulus', 'Stratus', 'Cirrus', 'Nimbus', 'Cumulonimbus', 'Fog'],
    tooclever: [
      ['Lenticular', ['lenticular cloud'], 'UFO flying-saucer mountain cap!'],
      ['Mammatus', [], 'Bulbous thunderbelly pockets!'],
      ['Morning glory', [], 'Australian rolling tube cloud!'],
      ['Contrail', [], 'Jet condensation streak decoy!'],
    ],
    schooler: ['Altocumulus', 'Altostratus', 'Nimbostratus', 'Stratocumulus', 'Cirrostratus', 'Cirrocumulus'],
    rare: ['Anvil cloud', 'Wall cloud', 'Shelf cloud', 'Pyrocumulus', 'Kelvin-Helmholtz'],
    deepcut: ['Asperitas', 'Virga', 'Pileus', 'Arcus', 'Nacreous', 'Noctilucent'],
    krillion: [
      ['Fallstreak hole', ['hole punch cloud'], 'Circular supercooled ice-crystal punch-out window in altocumulus!'],
      ['Flammagenitus', [], 'Wildfire-spawned thunderstorm anvil rising into the stratosphere!'],
      ['Volutus', [], 'Detached horizontal rotating roll tube cloud!'],
      ['Actinoform', [], 'Leaf-patterned marine stratocumulus chain visible only from orbit!'],
    ],
  }),

  makePrompt('cur-weather-2', 'Name a famous battle in world history', 'Myth & History', {
    plankton: ['Waterloo', 'Gettysburg', ['D-Day', ['normandy']], 'Pearl Harbor', 'Stalingrad', 'Thermopylae'],
    tooclever: [
      ['Agincourt', [], 'Muddy longbow underdog!'],
      ['Battle of the Bulge', [], 'Winter Ardennes pocket!'],
      ['Cannae', [], 'Hannibal double-envelopment flex!'],
      ['Marathon', [], '26-mile runner origin!'],
    ],
    schooler: ['Hastings', 'Trafalgar', 'Midway', 'Verdun', 'Somme', 'Bunker Hill', 'Yorktown', 'Alamo', 'Iwo Jima'],
    rare: ['Antietam', 'Austerlitz', 'Kursk', 'Lepanto', 'Tours', 'Zama', 'Gaugamela', 'Little Bighorn', 'Gallipoli'],
    deepcut: ['Sekigahara', 'Teutoburg Forest', 'Kadesh', 'Manzikert', 'Crecy', 'Borodino', 'Salamis', 'Actium'],
    krillion: [
      ['Battle of Myeongnyang', [], 'Admiral Yi Sun-sin’s 13 Korean ships holding off over 130 in a tidal strait!'],
      ['Battle of Karansebes', [], 'Apocryphal friendly-fire schnapps brawl in the Austrian camp!'],
      ['Battle of Diu', [], '1509 Portuguese naval triumph reshaping Indian Ocean spice trade!'],
      ['Battle of Lake Trasimene', [], 'Largest lakeside fog ambush in ancient military history!'],
    ],
  }),

  makePrompt('cur-board-game-3', 'Name a classic video game item or power-up', 'Games', {
    plankton: [['Super Mushroom', ['mushroom']], 'Fire Flower', ['Starman', ['super star']], 'Master Sword', ['Poké Ball', ['pokeball']], 'Health potion'],
    tooclever: [
      ['Blue Shell', ['spiny shell'], 'Friendship-ender flying spike magnet!'],
      ['Portal Gun', [], 'Orange-and-blue wall wormhole!'],
      ['Buster Sword', [], 'Absurdly giant FF7 slab!'],
      ['Crowbar', [], 'Gordon Freeman red steel!'],
    ],
    schooler: ['Golden Ring', 'Chaos Emerald', 'Hookshot', 'Ocarina', '1-Up Mushroom', 'Red Shell', 'Banana peel', 'Energy Tank', 'Frostmourne'],
    rare: ['BFG 9000', 'Keyblade', 'Gjallarhorn', 'Gravity Gun', 'Morph Ball', 'Tanooki Suit', 'Phoenix Down', 'Estus Flask'],
    deepcut: ['Blue Rupee', 'Hammer Suit', 'Wabbajack', 'Moonlight Greatsword', 'Ray Gun', 'Blades of Chaos', 'Chao'],
    krillion: [
      ['Crissaegrim', [], 'Castlevania Symphony of the Night wind-slashing effortless blade!'],
      ['Skip Sandwich', [], 'EarthBound bakery boost doubling party walking speed!'],
      ['Cerebral Bore', [], 'Turok 2 heat-seeking whirring skull drill!'],
      ['Mr. Saturn', ['mr saturn coin'], 'Franklin Badge — EarthBound’s lightning-reflecting safety pin!'],
    ],
  }),

  makePrompt('cur-currency-2', 'Name an ice hockey, baseball, or basketball term', 'Sports', {
    plankton: ['Home run', 'Slam dunk', 'Hat trick', 'Three-pointer', 'Strikeout', 'Power play', 'Steal'],
    tooclever: [
      ['Zamboni', [], 'Ice-resurfacing truck crowd delight!'],
      ['Alley-oop', [], 'Airborne lob reflex!'],
      ['Balk', [], 'Even umpires can’t explain it!'],
      ['Gordie Howe hat trick', [], 'Goal, assist, and a fight!'],
    ],
    schooler: ['Grand slam', 'Double play', 'Fastball', 'Free throw', 'Rebound', 'Assist', 'Icing', 'Offside', 'Slapshot', 'Bunt', 'Curveball'],
    rare: ['Slider', 'Knuckleball', 'Fadeaway', 'Pick and roll', 'Eurostep', 'One-timer', 'Check', 'Penalty box', 'Infield fly'],
    deepcut: ['Changeup', 'Squeeze play', 'Backdoor cut', 'Deke', 'Saucer pass', 'Forecheck', 'Suicide squeeze'],
    krillion: [
      ['Eephus pitch', [], 'High-arcing 50mph lob dropping straight onto home plate!'],
      ['Michigan goal', ['lacrosse goal'], 'Scooping the puck onto your stick blade from behind the net!'],
      ['Sombrero', [], 'Striking out four times in one baseball game — Golden Sombrero!'],
      ['Cherry picking', ['snowbirding'], 'Camped solo right beneath the opponent’s hoop awaiting an outlet pass!'],
    ],
  }),

  makePrompt('cur-dog-2', 'Name a famous animated TV show for adults or teens', 'Pop Culture', {
    plankton: ['The Simpsons', 'South Park', 'Family Guy', 'Rick and Morty', 'Futurama', 'Bob’s Burgers'],
    tooclever: [
      ['BoJack Horseman', [], 'Existential equine sadness floats straight up!'],
      ['Over the Garden Wall', [], 'Autumn lantern miniseries darling!'],
      ['Venture Bros.', ['the venture bros'], 'Go Team Venture cult magnet!'],
      ['Archer', [], 'Phrasing keeps Sterling near the surface!'],
    ],
    schooler: ['King of the Hill', 'Adventure Time', 'Gravity Falls', 'Avatar: The Last Airbender', 'American Dad', 'Boondocks', 'Beavis and Butt-Head'],
    rare: ['Samurai Jack', 'Smiling Friends', 'Primal', 'Harley Quinn', 'Metalocalypse', 'Castlevania', 'Arcane', 'Invincible'],
    deepcut: ['Moral Orel', 'Home Movies', 'Mission Hill', 'Clone High', 'Space Ghost Coast to Coast', 'Frisky Dingo', 'Tuca & Bertie'],
    krillion: [
      ['Scavengers Reign', [], 'Lush, terrifying alien ecosystem survival masterpiece!'],
      ['Xavier: Renegade Angel', [], 'Fever-dream CGI philosophical pun marathon!'],
      ['Downtown', [], '1999 MTV hand-drawn late-night NYC twenty-something gem!'],
      ['The Critic', [], '“It stinks!” Jon Lovitz Broadway film-reviewer cartoon!'],
    ],
  }),

  makePrompt('cur-dog-3', 'Name a classic fairytale monster or witch/giant', 'Myth & History', {
    plankton: ['Big Bad Wolf', 'Wicked Witch', 'Giant', 'Troll', 'Ogre', 'Goblin'],
    tooclever: [
      ['Krampus', [], 'Holiday goat-demon punisher floats shallow!'],
      ['Baba Yaga', [], 'Chicken-leg mortar-flying witch!'],
      ['Headless Horseman', [], 'Sleepy Hollow pumpkin toss!'],
      ['Boogeyman', [], 'Under-the-bed shadow!'],
    ],
    schooler: ['Rumpelstiltskin', 'Maleficent', 'Evil Queen', 'Captain Hook', 'Snow Queen', 'Pied Piper', 'Cyclops'],
    rare: ['Grendel', 'Jabberwocky', 'Redcap', 'Spriggan', 'Jenny Greenteeth', 'Erlking'],
    deepcut: ['Gogmagog', 'Frau Perchta', 'Nuckelavee', 'Boggart', 'Bugbear', 'Leshy'],
    krillion: [
      ['Kikimora', [], 'Slavic nocturnal house spirit spinning yarn behind the stove!'],
      ['Rawhead and Bloody Bones', [], 'Southern & English folklore bogey hiding near dark ponds!'],
      ['Grýla', ['gryla'], 'Icelandic mountain ogress mother of the thirteen Yule Lads!'],
      ['Vodyanoy', [], 'Slavic mossy frog-bearded river-mill water sprite!'],
    ],
  }),
];
