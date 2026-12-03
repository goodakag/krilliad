import type { PromptItem } from '../engine/types';
import { makePrompt } from './promptHelpers';

export const CURATED_BANK_5: PromptItem[] = [
  makePrompt('cur-drink-non', 'Name a non-alcoholic beverage (not water or coffee/tea)', 'Food & Drink', {
    plankton: ['Orange juice', 'Apple juice', 'Milk', 'Lemonade', 'Hot chocolate', 'Coca-Cola', 'Sprite'],
    tooclever: [
      ['Horchata', [], 'Cinnamon rice-milk taqueria hero!'],
      ['Kombucha', [], 'Fermented scoby jar craze!'],
      ['Shirley Temple', [], 'Extra maraschino cherries!'],
      ['Boba', ['bubble tea'], 'Tapioca pearl craze floats high!'],
    ],
    schooler: ['Chocolate milk', 'Smoothie', 'Milkshake', 'Cranberry juice', 'Grape juice', 'Root beer', 'Ginger ale', 'Coconut water', 'Arnold Palmer', 'Eggnog'],
    rare: ['Mango lassi', 'Thai iced tea', 'Agua fresca', 'Tamarind juice', 'Shirley Temple', 'Limeade', 'Guava juice', 'Buttermilk', 'Kefir'],
    deepcut: ['Kvass', 'Tepache', 'Chicha morada', 'Milo', 'Ovaltine', 'Yakult', 'Sikhye'],
    krillion: [
      ['Calamansi juice', [], 'Zesty Philippine golden citrus refresher!'],
      ['Boza', [], 'Thick tangy fermented Balkan millet & bulgur street drink!'],
      ['Salep', [], 'Steaming orchid-tuber cinnamon winter milk!'],
      ['Sujeonggwa', ['cinnamon punch'], 'Chilled Korean persimmon-cinnamon ginger punch!'],
    ],
  }),

  makePrompt('cur-spiders-bugs', 'Name an arachnid (spider, scorpion, tick, etc.)', 'Animals', {
    plankton: ['Black widow', 'Tarantula', 'Daddy longlegs', 'Scorpion', 'Tick', 'Brown recluse'],
    tooclever: [
      ['Jumping spider', ['peacock spider'], 'Tiny rainbow puppy-eyed TikTok dancer!'],
      ['Camel spider', [], 'Desert-soldier nightmare photo!'],
      ['Huntsman', [], 'Australian car-visor giant!'],
      ['Whip scorpion', ['vinegaroon'], 'Acid-spraying pseudoscorpion!'],
    ],
    schooler: ['Wolf spider', 'Orb weaver', 'Garden spider', 'Harvestman', 'Trapdoor spider', 'Dust mite', 'Chigger'],
    rare: ['Goliath birdeater', 'Funnel-web spider', 'Emperor scorpion', 'Bark scorpion', 'Banana spider', 'Redback spider', 'Crab spider'],
    deepcut: ['Diving bell spider', 'Bolas spider', 'Ogre-faced spider', 'Spitting spider', 'Pseudoscorpion', 'Wind scorpion'],
    krillion: [
      ['Bagheera kiplingi', [], 'Central American mostly vegetarian jumping spider!'],
      ['Portia spider', [], 'Genius spider-hunting jumping spider plotting three-step detours!'],
      ['Pelican spider', ['assassin spider'], 'Long-necked Jurassic-looking spider-stalker from Madagascar!'],
      ['Mirror spider', ['thwaitesia'], 'Mosaic silver reflective belly plates that expand and shrink!'],
    ],
  }),

  makePrompt('cur-olympic-2', 'Name a famous landmark in the United States', 'Geography', {
    plankton: ['Statue of Liberty', 'Golden Gate Bridge', 'Mount Rushmore', 'White House', 'Grand Canyon', 'Empire State Building'],
    tooclever: [
      ['World’s Largest Ball of Twine', [], 'Roadside Kansas oddity floats high!'],
      ['Four Corners', [], 'Standing in four states at once!'],
      ['Wall Drug', [], '500 billboards along I-90!'],
      ['Carhenge', [], 'Nebraska buried Chevys!'],
    ],
    schooler: ['Hollywood Sign', 'Space Needle', 'Gateway Arch', 'Liberty Bell', 'Lincoln Memorial', 'Washington Monument', 'Alcatraz', 'Hoover Dam', 'Brooklyn Bridge'],
    rare: [['Cloud Gate', ['the bean']], 'Alamo', 'Times Square', 'Niagara Falls', 'Plymouth Rock', 'French Quarter', 'Sedona', 'Devils Tower'],
    deepcut: ['Cadillac Ranch', 'Salvation Mountain', 'Crazy Horse Memorial', 'Hearst Castle', 'Biltmore Estate', 'Meteor Crater', 'Cahokia Mounds'],
    krillion: [
      ['Serpent Mound', [], 'Quarter-mile prehistoric undulating effigy earthwork in Ohio!'],
      ['Coral Castle', [], 'Hand-carved 1,100-ton Florida limestone enigma built by one lone man!'],
      ['House on the Rock', [], 'Bizarre cliffside Wisconsin labyrinth housing the world’s largest carousel!'],
      ['Mystery Spot', [], 'Gravity-tilted Santa Cruz redwood shack optical illusion!'],
    ],
  }),

  makePrompt('cur-noble-prize', 'Name a world capital outside Europe & North America', 'Geography', {
    plankton: ['Tokyo', 'Beijing', 'Cairo', 'Seoul', 'Bangkok', 'New Delhi', 'Buenos Aires'],
    tooclever: [
      ['Canberra', [], '“Not Sydney!” geography trap #1!'],
      ['Brasília', ['brasilia'], 'Airplane-shaped planned capital!'],
      ['Naypyidaw', [], '20-lane empty highway capital!'],
      ['Ngerulmud', [], 'Smallest capital trivia favorite!'],
    ],
    schooler: ['Lima', 'Santiago', 'Bogotá', 'Nairobi', 'Jakarta', 'Manila', 'Hanoi', 'Riyadh', 'Jerusalem', 'Abu Dhabi', 'Wellington'],
    rare: ['Addis Ababa', 'Accra', 'Kuala Lumpur', 'Kathmandu', 'Ulaanbaatar', 'Tashkent', 'Montevideo', 'Quito', 'La Paz', 'Rabat'],
    deepcut: ['Astana', 'Bishkek', 'Dushanbe', 'Thimphu', 'Vientiane', 'Phnom Penh', 'Windhoek', 'Gaborone', 'Lusaka'],
    krillion: [
      ['Paramaribo', [], 'UNESCO wooden colonial Dutch-Creole riverfront capital of Suriname!'],
      ['Mbabane', [], 'Highveld misty granite valley capital of Eswatini!'],
      ['Funafuti', [], 'Narrow curving coral-atoll strip capital of Tuvalu!'],
      ['Sri Jayawardenepura Kotte', ['kotte'], 'Sri Lanka’s 27-letter legislative twin capital!'],
    ],
  }),

  makePrompt('cur-fruit-2', 'Name a bone or joint or muscle in the human body', 'Science & Mind', {
    plankton: ['Bicep', 'Tricep', 'Knee', 'Elbow', 'Shoulder', 'Hip', 'Ankle'],
    tooclever: [
      ['Gluteus maximus', [], 'Latin butt laugh floats to the top!'],
      ['Achilles tendon', [], 'Mythological heel weakness!'],
      ['Sartorius', [], 'Longest muscle trivia!'],
      ['Funny bone', [], 'Actually the ulnar nerve!'],
    ],
    schooler: [['Quadriceps', ['quads']], 'Hamstring', 'Calf', 'Abs', 'Pectorals', 'Deltoid', 'Wrist', 'Jaw', 'Spine', 'Trapezius'],
    rare: ['Latissimus dorsi', 'Gastrocnemius', 'Sternocleidomastoid', 'Rotator cuff', 'Meniscus', ['Temporomandibular joint', ['tmj']], 'Biceps femoris'],
    deepcut: ['Masseter', 'Soleus', 'Psoas', 'Brachioradialis', 'Tensor fasciae latae', 'Popliteus', 'Serratus anterior'],
    krillion: [
      ['Stapedius', [], 'Millimeter-long tiniest skeletal muscle dampening loud noises in your inner ear!'],
      ['Palmaris longus', [], 'Vestigial forearm tendon visibly popping when you pinch thumb to pinky — missing in 14% of people!'],
      ['Orbicularis oculi', [], 'Circular sphincter muscle winking your eyelids shut!'],
      ['Pyramidalis', [], 'Small triangular lower-ab muscle absent in roughly one in five humans!'],
    ],
  }),

  makePrompt('cur-kitchen-sauce', 'Name a salad dressing or salad type', 'Food & Drink', {
    plankton: ['Caesar', 'Ranch', 'Greek salad', 'Cobb salad', 'Vinaigrette', 'Italian dressing', 'Thousand Island'],
    tooclever: [
      ['Waldorf', [], 'Apple-walnut hotel namesake!'],
      ['Ambrosia', [], 'Marshmallow-jello Midwest “salad” joke!'],
      ['Green Goddess', [], 'Herby avocado revival!'],
      ['Wedge salad', [], 'Whole quarter head of iceberg!'],
    ],
    schooler: ['Coleslaw', 'Potato salad', 'Pasta salad', 'Caprese', 'Honey mustard', 'Blue cheese', 'Balsamic vinaigrette', 'Nicoise', 'Spinach salad'],
    rare: ['Tabbouleh', 'Fattoush', 'Russian dressing', 'French dressing', 'Poppy seed', 'Sesame ginger', 'Panzanella', 'Tuna salad'],
    deepcut: ['Olivier salad', 'Som tum', 'Larb', 'Gado-gado', 'Shopska', 'Shirazi', 'Watergate salad'],
    krillion: [
      ['Salmagundi', [], '17th-century towering English mosaic platter of meats, anchovies & pickles!'],
      ['Esqueixada', [], 'Catalan shredded salt-cod, tomato, olive & onion summer salad!'],
      ['Yusheng', [], 'Colorful Lunar New Year auspicious raw-fish prosperity toss!'],
      ['Insalata di rinforzo', [], 'Neapolitan pickled-cauliflower & anchovy Christmas Eve refresher!'],
    ],
  }),

  makePrompt('cur-tech-company', 'Name a video game character', 'Games', {
    plankton: ['Mario', 'Link', 'Pikachu', 'Sonic', 'Master Chief', 'Lara Croft', 'Pac-Man'],
    tooclever: [
      ['Waluigi', [], 'Smash Bros snub memes keep him floating!'],
      ['Sans', [], 'Glowing blue eye skeleton!'],
      ['GLaDOS', [], 'Sarcastic ceiling potato AI!'],
      ['Kirby', [], 'Pink cosmic devourer!'],
    ],
    schooler: ['Luigi', 'Princess Peach', 'Bowser', 'Zelda', 'Kratos', 'Solid Snake', 'Cloud Strife', 'Donkey Kong', 'Samus Aran', 'Steve', 'Geralt'],
    rare: ['Arthur Morgan', 'Ellie', 'Sephiroth', 'Chun-Li', 'Ryu', 'Mega Man', 'Crash Bandicoot', 'Spyro', 'Sora', '2B'],
    deepcut: ['Garrus Vakarian', 'Chrono', 'Ness', 'Phoenix Wright', 'Bayonetta', 'Dante', 'Kazuma Kiryu', 'Aloy'],
    krillion: [
      ['Gex', [], '1990s pop-culture-quoting wisecracking gecko!'],
      ['Klonoa', [], 'Long-eared dream-ring traveler!'],
      ['Amaterasu', [], 'Celestial ink-painting white wolf goddess from Ōkami!'],
      ['Harrier Du Bois', ['harry du bois'], 'Amnesiac Disco Elysium detective chatting with his own necktie!'],
    ],
  }),

  makePrompt('cur-currency-3', 'Name a Pixar character or Disney villain', 'Pop Culture', {
    plankton: ['Woody', 'Buzz Lightyear', 'Nemo', 'Scar', 'Maleficent', 'Ursula', 'Cruella de Vil'],
    tooclever: [
      ['Yzma', [], 'Pull the lever, Kronk!'],
      ['Hades', [], 'Blue-flame James Woods motor-mouth!'],
      ['Anton Ego', [], 'Flashback food critic!'],
      ['Wall-E', [], 'Trash-compacting romantic!'],
    ],
    schooler: ['Lightning McQueen', 'Mike Wazowski', 'Sulley', 'Remy', 'Dory', 'Gaston', 'Jafar', 'Captain Hook', 'Simba', 'Elsa'],
    rare: ['Edna Mode', 'Syndrome', 'Joy', 'Dug', 'Carl Fredricksen', 'Judge Frollo', 'Dr. Facilier', 'Mother Gothel', 'Shan Yu'],
    deepcut: ['Horned King', 'Professor Ratigan', 'Madam Mim', 'Lotso', 'Auto', 'Bing Bong'],
    krillion: [
      ['Geri', [], 'Chess-playing solo-dueling park grandpa from the 1997 Pixar short!'],
      ['Percival C. McLeach', [], 'Rescuers Down Under poaching outlaw riding a half-track jeep!'],
      ['Chernabog', [], 'Night on Bald Mountain gargoyle demon towering over Fantasia!'],
      ['Governor Ratcliffe', [], 'Purple-caped gold-obsessed Virginia schemer!'],
    ],
  }),

  makePrompt('cur-elements-common', 'Name a chemical element', 'Science & Mind', {
    plankton: ['Hydrogen', 'Oxygen', 'Carbon', 'Gold', 'Silver', 'Iron', 'Helium', 'Nitrogen'],
    tooclever: [
      ['Bismuth', [], 'Iridescent rainbow staircase crystal crowd favorite!'],
      ['Gallium', [], 'Melts in your hand spoon trick!'],
      ['Francium', [], 'Explodes before you can blink!'],
      ['Oganesson', [], 'Element 118 bottom-right bragging pick!'],
    ],
    schooler: ['Copper', 'Sodium', 'Chlorine', 'Calcium', 'Neon', 'Potassium', 'Mercury', 'Lead', 'Uranium', 'Aluminum', 'Titanium', 'Platinum'],
    rare: ['Argon', 'Lithium', 'Magnesium', 'Phosphorus', 'Sulfur', 'Cobalt', 'Nickel', 'Zinc', 'Tungsten', 'Xenon', 'Radium'],
    deepcut: ['Ytterbium', 'Technetium', 'Astatine', 'Molybdenum', 'Rhenium', 'Osmium', 'Iridium', 'Thallium'],
    krillion: [
      ['Praseodymium', [], 'Rare-earth green glass-coloring twin discovered in 1885!'],
      ['Lawrencium', [], 'Short-lived synthetic actinide #103 forged in Berkeley!'],
      ['Tennessine', [], 'Superheavy halogen #117 named for Oak Ridge research!'],
      ['Promethium', [], 'Radioactive luminous paint lanthanide absent naturally on Earth in bulk!'],
    ],
  }),

  makePrompt('cur-dog-breed-2', 'Name an endangered or rare animal', 'Nature', {
    plankton: ['Giant panda', 'Snow leopard', 'Blue whale', 'Black rhino', 'Orangutan', 'Gorilla'],
    tooclever: [
      ['Axolotl', [], 'Cute pet shop vs wild Xochimilco reality!'],
      ['Vaquita', [], 'Smallest porpoise conservation darling!'],
      ['Kakapo', [], 'Flightless New Zealand moss parrot!'],
      ['Pangolin', [], 'Pinecone armored anteater!'],
    ],
    schooler: ['Red panda', 'Amur leopard', 'Sea otter', 'Cheetah', 'Polar bear', 'Galápagos tortoise', 'Manatee', 'African elephant'],
    rare: ['Sumatran rhino', 'Siberian tiger', 'California condor', 'Aye-aye', 'Okapi', 'Saola', 'Whooping crane', 'Monk seal'],
    deepcut: ['Gharial', 'Tarsier', 'Proboscis monkey', 'Philippine eagle', 'Black-footed ferret', 'Vaquita porpoise', 'Addax'],
    krillion: [
      ['Hirola', [], 'Four-eyed sub-Saharan antelope hovering near fewer than 500 individuals!'],
      ['Kouprey', [], 'Mysterious spiral-horned Cambodian forest ox unseen since the 1980s!'],
      ['Yangtze giant softshell turtle', [], 'Two-hundred-pound mossy freshwater patriarch of Suzhou & Dong Mo!'],
      ['Olm', [], 'Blind pink subterranean cave salamander living up to a century!'],
    ],
  }),

  makePrompt('cur-festivals', 'Name a holiday or cultural festival around the world', 'Myth & History', {
    plankton: ['Christmas', 'Halloween', 'Thanksgiving', 'Easter', 'New Year’s Eve', 'Valentine’s Day', 'Hanukkah'],
    tooclever: [
      ['Festivus', [], 'Aluminum pole airing of grievances!'],
      ['Groundhog Day', [], 'Punxsutawney Phil loop!'],
      ['Boxing Day', [], 'Dec 26 riddle name!'],
      ['April Fools’ Day', [], 'Prank calendar spike!'],
    ],
    schooler: ['Diwali', 'Eid al-Fitr', ['Lunar New Year', ['chinese new year']], 'Passover', 'Oktoberfest', 'Carnival', 'Holi', 'St. Patrick’s Day', 'Cinco de Mayo'],
    rare: [['Day of the Dead', ['dia de los muertos']], 'Mardi Gras', 'Kwanzaa', 'Rosh Hashanah', 'Yom Kippur', 'Songkran', 'Bastille Day', 'Guy Fawkes Night'],
    deepcut: ['Nowruz', 'Inti Raymi', 'Obon', 'Mid-Autumn Festival', 'Vesak', 'Beltane', 'Walpurgis Night'],
    krillion: [
      ['Up Helly Aa', [], 'Torch-bearing Shetland Islands Viking galley burning midwinter festival!'],
      ['Krampusnacht', [], 'Alpine December 5th jingling-bell devil parade!'],
      ['Thaipusam', [], 'Processional Tamil devotional festival across Malaysia & Singapore!'],
      ['La Tomatina', [], 'Buñol’s glorious one-hour 100-ton Spanish tomato battle!'],
    ],
  }),

  makePrompt('cur-clothing-acc', 'Name an accessory or piece of jewelry', 'Everyday', {
    plankton: ['Ring', 'Necklace', 'Bracelet', 'Earrings', 'Watch', 'Sunglasses', 'Hat'],
    tooclever: [
      ['Monocle', [], 'Monopoly man eye glass!'],
      ['Fanny pack', ['bum bag'], 'Dad-tourist waist pouch!'],
      ['Tiara', [], 'Princess sparkle flex!'],
      ['Grillz', [], 'Hip-hop sparkle reflex!'],
    ],
    schooler: ['Belt', 'Scarf', 'Tie', 'Bow tie', 'Anklet', 'Brooch', 'Cufflinks', 'Choker', 'Purse', 'Wallet', 'Gloves'],
    rare: ['Pendant', 'Locket', 'Bangle', 'Cuff', 'Bandana', 'Hairpin', 'Pocket watch', 'Suspenders', 'Signet ring'],
    deepcut: ['Chatelaine', 'Torc', 'Ascot', 'Cameo', 'Fascinator', 'Ear cuff', 'Bolo tie', 'Muff'],
    krillion: [
      ['Netsuke', [], 'Miniature carved Japanese toggle anchoring medicine boxes to kimono sashes!'],
      ['Fibula', [], 'Ancient Roman ornate cloak-fastening safety-pin brooch!'],
      ['Sporran', [], 'Tasseled leather pouch hanging proudly in front of a Highland kilt!'],
      ['Lorgnette', [], 'Long-handled folding opera glasses held elegantly beside one cheek!'],
    ],
  }),

  makePrompt('cur-sports-2', 'Name an outdoor or extreme sport / activity', 'Sports', {
    plankton: ['Surfing', 'Skiing', 'Snowboarding', 'Skateboarding', 'Rock climbing', 'Skydiving', 'Hiking'],
    tooclever: [
      ['Extreme ironing', [], 'Cliffside wrinkle-pressing meme sport!'],
      ['Cheese rolling', [], 'Gloucestershire downhill tumble!'],
      ['Parkour', ['freerunning'], 'Office-episode rooftop flips!'],
      ['Wingsuit flying', [], 'Squirrel-suit cliff leap!'],
    ],
    schooler: ['Kayaking', 'Mountain biking', 'Scuba diving', 'Bungee jumping', 'Paragliding', 'Rafting', 'BMX', 'Wakeboarding', 'Paddleboarding'],
    rare: ['Canyoning', ['Spelunking', ['caving']], 'Kitesurfing', 'Hang gliding', 'Slacklining', 'Base jumping', 'Bouldering', 'Heli-skiing'],
    deepcut: ['Ice climbing', 'Sandboarding', 'Free soloing', 'Coasteering', 'Zorbing', 'Windsurfing', 'Via ferrata'],
    krillion: [
      ['Mountaineering', ['alpinism'], 'High-altitude mixed rock, snow & glacier summit pushes!'],
      ['Packrafting', [], 'Hike-in inflatable river-crossing expedition craft!'],
      ['Apnea freediving', ['freediving'], 'Single-breath descent plunging deep beneath ocean waves!'],
      ['Skijoring', [], 'Horse-or-dog-towed winter high-speed skiing!'],
    ],
  }),

  makePrompt('cur-ocean-landmark', 'Name a strait, canal, cape, or peninsula', 'Geography', {
    plankton: ['Panama Canal', 'Suez Canal', 'Bering Strait', 'Strait of Gibraltar', 'Cape of Good Hope', 'Florida'],
    tooclever: [
      ['Cape Horn', [], 'Sailors’ stormy South American graveyard!'],
      ['Strait of Hormuz', [], 'World-news tanker choke point!'],
      ['Korean Peninsula', [], 'Geopolitical reflex!'],
      ['Yucatán Peninsula', ['yucatan'], 'Asteroid-crater vacation coast!'],
    ],
    schooler: ['Iberian Peninsula', 'Italian Peninsula', 'Arabian Peninsula', 'Baja California', 'English Channel', 'Bosporus', 'Cape Cod'],
    rare: ['Strait of Malacca', 'Strait of Magellan', 'Erie Canal', 'Kiel Canal', 'Sinai Peninsula', 'Scandinavian Peninsula', 'Cape Canaveral'],
    deepcut: ['Dardanelles', 'Cook Strait', 'Bass Strait', 'Drake Passage', 'Kamchatka', 'Jutland', 'Peloponnese'],
    krillion: [
      ['Bab-el-Mandeb', [], '“Gate of Grief” strait linking the Red Sea to the Gulf of Aden!'],
      ['Torres Strait', [], 'Reef-strewn shallow passage separating Australia from Papua New Guinea!'],
      ['Kerch Strait', [], 'Connecting the Black Sea north into the shallow Sea of Azov!'],
      ['Musandam Peninsula', [], 'Dramatic fjord-carved Omani exclave guarding the Persian Gulf!'],
    ],
  }),

  makePrompt('cur-music-2', 'Name a famous album (studio LP from any era)', 'Music', {
    plankton: ['Abbey Road', 'Thriller', 'The Dark Side of the Moon', 'Rumours', 'Nevermind', 'Back in Black', 'Purple Rain'],
    tooclever: [
      ['In the Aeroplane Over the Sea', [], 'Indie-forum potato-head drum cover meme!'],
      ['Sgt. Pepper’s Lonely Hearts Club Band', ['sgt pepper'], 'Band uniform collage!'],
      ['Kid A', [], 'Blizzard-peak mountain art!'],
      ['IGOR', [], 'Blonde wig pink suit!'],
    ],
    schooler: ['21', 'Lemonade', 'To Pimp a Butterfly', '1989', 'Appetite for Destruction', 'Hotel California', 'Born to Run', 'Kind of Blue', 'OK Computer'],
    rare: ['Pet Sounds', 'Revolver', 'Blonde', 'Random Access Memories', 'Discovery', 'Illmatic', 'Loveless', 'Remain in Light', 'Vespertine'],
    deepcut: ['Marquee Moon', 'Astral Weeks', 'Disintegration', 'Homogenic', 'Dummy', 'Endtroducing', 'Blue'],
    krillion: [
      ['Lift Your Skinny Fists Like Antennas to Heaven', [], 'Godspeed You! Black Emperor’s 87-minute post-rock cathedral!'],
      ['Spirit of Eden', [], 'Talk Talk’s whispered improv masterpiece born in candlelight!'],
      ['Crumbling', ['long season'], 'Fishmans’ 35-minute single-track aquatic ambient pop epic Long Season!'],
      ['Since I Left You', [], 'The Avalanches’ 3,500-vinyl-sample collage joyride!'],
    ],
  }),

  makePrompt('cur-drink-wine', 'Name a grape variety or wine style', 'Food & Drink', {
    plankton: ['Cabernet Sauvignon', 'Merlot', 'Chardonnay', 'Pinot Noir', 'Pinot Grigio', 'Sauvignon Blanc', 'Rosé'],
    tooclever: [
      ['Malbec', [], 'Argentine steakhouse staple!'],
      ['Prosecco', [], 'Mimosa sparkler!'],
      ['Orange wine', ['skin-contact wine'], 'Natural-wine bar amber reflex!'],
      ['Champagne', [], 'Celebration pop!'],
    ],
    schooler: ['Riesling', 'Syrah', 'Shiraz', 'Zinfandel', 'Sangiovese', 'Moscato', 'Port', 'Cava', 'Tempranillo'],
    rare: ['Nebbiolo', 'Grenache', 'Chianti', 'Barolo', 'Bordeaux', 'Burgundy', 'Gewürztraminer', 'Chenin Blanc', 'Viognier'],
    deepcut: ['Grüner Veltliner', 'Albariño', 'Gamay', 'Beaujolais', 'Lambrusco', 'Carménère', 'Pinotage', 'Sauternes'],
    krillion: [
      ['Assyrtiko', [], 'Crisp volcanic-soil mineral white grown in coiled baskets on Santorini!'],
      ['Tokaji Aszú', ['tokaji'], '“Wine of kings” noble-rot golden Hungarian elixir!'],
      ['Txakoli', ['txakolina'], 'Slightly sparkling bone-dry Basque white poured from chest height!'],
      ['Saperavi', [], 'Ancient Georgian teinturier grape with crimson juice & clay-qvevri soul!'],
    ],
  }),

  makePrompt('cur-architecture', 'Name an architectural style or building element', 'Arts', {
    plankton: ['Gothic', 'Baroque', 'Art Deco', 'Modern', 'Arch', 'Column', 'Dome'],
    tooclever: [
      ['Brutalism', ['brutalist'], 'Raw concrete fortress internet cult!'],
      ['Flying buttress', [], 'Cathedral skeleton vocabulary snap!'],
      ['Gargoyle', [], 'Rain-spouting stone monster!'],
      ['Googie', [], 'Retro space-age diner neon!'],
    ],
    schooler: ['Victorian', 'Renaissance', 'Neoclassical', 'Romanesque', 'Tudor', 'Bauhaus', 'Minimalist', 'Spire', 'Pillar'],
    rare: ['Rococo', 'Art Nouveau', 'Mid-century modern', 'Byzantine', 'Georgian', 'Prairie School', 'Gable', 'Vault', 'Rose window'],
    deepcut: ['Deconstructivism', 'Metabolism', 'Beaux-Arts', 'Corbel', 'Pediment', 'Clerestory', 'Cupola', 'Truss'],
    krillion: [
      ['Muqarnas', [], 'Honeycomb stalactite vaulted Islamic geometric ceiling ornament!'],
      ['Oculus', [], 'Open circular heavenly sky-eye at the crown of Rome’s Pantheon!'],
      ['Caryatid', [], 'Sculpted draped maiden statue serving as a load-bearing temple column!'],
      ['Oriel window', [], 'Cantilevered upper-story bay window projecting outward on corbels!'],
    ],
  }),

  makePrompt('cur-cat-toy', 'Name a famous fictional detective or spy', 'Pop Culture', {
    plankton: ['Sherlock Holmes', 'James Bond', 'Batman', 'Scooby-Doo', 'Nancy Drew', 'Inspector Gadget'],
    tooclever: [
      ['Columbo', [], '“Just one more thing…” rumpled raincoat legend!'],
      ['Benoit Blanc', [], 'Southern-drawl Knives Out donut!'],
      ['Austin Powers', [], 'Yeah baby velvet suit!'],
      ['Perry the Platypus', ['agent p'], 'Teal fedora secret agent!'],
    ],
    schooler: ['Hercule Poirot', 'Ethan Hunt', 'Jason Bourne', 'Miss Marple', 'Inspector Clouseau', 'Evelyn Salt', 'Sam Spade', 'Philip Marlowe'],
    rare: ['Veronica Mars', 'Shawn Spencer', 'Adrian Monk', 'Rust Cohle', 'Dale Cooper', 'Lisbeth Salander', 'Nick Charles', 'Dupin'],
    deepcut: ['Jessica Fletcher', 'Father Brown', 'Maigret', 'George Smiley', 'Harry Palmer', 'Lord Peter Wimsey', 'Nero Wolfe'],
    krillion: [
      ['Kim Kitsuragi', [], 'Steadfast orange-bomber-jacket precinct partner in Revachol!'],
      ['Detective Chimp', [], 'Bobo T. Chimpanzee — Sherlock-hat-wearing talking primate sleuth!'],
      ['Judge Dee', [], 'Tang Dynasty magistrate-detective of Robert van Gulik’s mysteries!'],
      ['Inspector Zenigata', [], 'Trench-coated Interpol relentless pursuer of Lupin III!'],
    ],
  }),

  makePrompt('cur-weather-4', 'Name a river in North America', 'Geography', {
    plankton: ['Mississippi', 'Colorado', 'Rio Grande', 'Hudson', 'Missouri', 'Columbia'],
    tooclever: [
      ['Cuyahoga', [], 'Famous for catching fire in Cleveland!'],
      ['Chicago River', [], 'Dyed emerald green every March!'],
      ['St. Lawrence', [], 'Atlantic Seaway border giant!'],
      ['Potomac', [], 'Washington cherry-blossom mirror!'],
    ],
    schooler: ['Ohio', 'Yukon', 'Tennessee', 'Arkansas', 'Delaware', 'Snake', 'Mackenzie', 'Sacramento', 'Rio Bravo'],
    rare: ['Saskatchewan', 'Red River', 'Platte', 'Cumberland', 'Shenandoah', 'Allegheny', 'Monongahela', 'Fraser', 'Susquehanna'],
    deepcut: ['Klamath', 'Willamette', 'Pecos', 'Gila', 'Niobrara', 'Kennebec', 'Merrimack', 'Suwannee'],
    krillion: [
      ['Atchafalaya', [], 'Great cypress-swamp distributary carrying a third of Mississippi’s flow!'],
      ['Wabash', [], 'Heartland frontier river celebrated across Indiana!'],
      ['Peace River', [], 'Rocky Mountain trench river flowing north toward the Arctic Ocean!'],
      ['Owyhee', [], 'Remote crimson-rhyolite canyon river carving Oregon-Idaho desert!'],
    ],
  }),

  makePrompt('cur-science-unit', 'Name a unit of measurement (metric, imperial, or scientific)', 'Science & Mind', {
    plankton: ['Meter', 'Foot', 'Inch', 'Kilogram', 'Pound', 'Second', 'Mile'],
    tooclever: [
      ['Smoot', [], 'Oliver Smoot’s body length painted across Harvard Bridge!'],
      ['Banana equivalent dose', [], 'Potassium radiation joke!'],
      ['Light-year', [], 'Distance, not time!'],
      ['Furlong', [], 'Horse-racing eighth of a mile!'],
    ],
    schooler: ['Gram', 'Liter', 'Gallon', 'Ounce', 'Yard', 'Kilometer', 'Watt', 'Volt', 'Joule', 'Newton', 'Hertz', 'Kelvin'],
    rare: ['Pascal', 'Ampere', 'Mole', 'Candela', 'Nautical mile', 'Knot', 'Fathom', 'League', 'Acre', 'Hectare', 'Carat'],
    deepcut: ['Parsec', 'Angstrom', 'Barn', 'Tesla', 'Weber', 'Sievert', 'Becquerel', 'Gray', 'Cubits'],
    krillion: [
      ['Sagan', [], 'Humorous unit equal to at least four billion (“billions and billions”)!'],
      ['Shake', [], 'Nuclear physics unit equal to ten nanoseconds (“two shakes of a lamb’s tail”)!'],
      ['Femtometer', ['fermi'], 'Quadrillionth of a meter measuring the radius of an atomic nucleus!'],
      ['Picoliter', [], 'Trillionth of a liter — tiny droplet fired by inkjet printheads!'],
    ],
  }),
];
