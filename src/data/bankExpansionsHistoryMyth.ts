import type { PromptExpansion } from './bankExpansions';

/**
 * History, myth, money and folklore expansions: the prompts the wordbank batches did not reach.
 * Additive only: entries already on a prompt keep their tier and just gain aliases.
 */
export const BANK_EXPANSIONS_HISTORY_MYTH: Record<string, PromptExpansion> = {
  'cur-greek-god': {
    aliases: {
      Kronos: ['cronus', 'cronos'],
      Hephaestus: ['hephaistos'],
      Dionysus: ['dionysos', 'bacchus'],
      Persephone: ['kore', 'proserpina'],
      Asclepius: ['asklepios'],
      Helios: ['helius'],
      Eros: ['cupid'],
      Uranus: ['ouranos'],
      Gaia: ['gaea', 'ge'],
    },
    add: {
      schooler: ['Hypnos', 'Thanatos', 'Rhea'],
      rare: ['Hecate', 'Eileithyia', 'Harmonia', 'Hymenaios', 'Themis', 'Tethys', 'Hyperion', 'Leto', 'Maia', 'Nereus', 'Amphitrite', 'Pontus', 'Erebus'],
      deepcut: [
        'Notus', 'Eurus', 'Aeolus', 'Iapetus', 'Coeus', 'Crius', 'Phoebe', 'Theia', 'Dione', 'Metis',
        'Styx', 'Hemera', 'Aether', 'Chaos', 'Tartarus', 'Hygieia', 'Panacea', 'Nemesis', 'Plutus',
        'Priapus', 'Aristaeus', 'Glaucus', 'Palaemon', 'Ino', 'Thetis', 'Galatea', 'Astraea',
        ['Enyo', ['enyo goddess of war']], 'Pheme', 'Peitho', 'Kratos', 'Bia', 'Zelus',
      ],
      krillion: [
        'Achlys', 'Oizys', 'Momus', 'Geras', 'Apate', 'Dolos', 'Eupheme', 'Hesperus', 'Phosphorus',
        'Ponos', 'Philotes', 'Horkos', 'Alastor', 'Kakia', 'Arete', 'Eunomia', 'Dike', 'Eirene',
        'Thalia', 'Aglaea', 'Euphrosyne', 'Phanes', 'Chronos', 'Pallas', 'Perses', 'Astraeus',
      ],
    },
  },

  'cur-currency': {
    aliases: {
      Dollar: ['us dollar', 'usd', 'american dollar', 'buck'],
      Euro: ['eur'],
      Pound: ['pound sterling', 'british pound', 'quid', 'gbp', 'sterling'],
      Yen: ['japanese yen', 'jpy'],
      Yuan: ['renminbi', 'rmb', 'chinese yuan', 'cny'],
      Rupee: ['indian rupee', 'inr'],
      Won: ['south korean won', 'korean won'],
      Ruble: ['rouble', 'russian ruble'],
      Real: ['brazilian real', 'reais'],
      Złoty: ['zloty', 'polish zloty'],
      Krona: ['swedish krona', 'icelandic krona'],
      Krone: ['danish krone', 'norwegian krone'],
      Shekel: ['new shekel', 'israeli shekel', 'sheqel'],
      Tugrik: ['tögrög', 'togrog'],
    },
    add: {
      schooler: ['Swiss franc', 'Mexican peso', 'Hong Kong dollar', 'New Zealand dollar', 'Singapore dollar', 'Lira', 'Ethereum'],
      rare: [
        'Lev', 'Leu', 'Hryvnia', 'Tenge', 'Som', 'Somoni', 'Afghani', 'Kyat', 'Riel', 'Dalasi',
        'Cedi', 'Lempira', 'Córdoba', 'Colón', 'Guaraní', 'Boliviano', 'Balboa', 'Dram', 'Mark',
        'Convertible mark', 'Denar', 'Kuna', 'Rial', 'Tala', 'Pa’anga', 'Vatu', 'Kina',
        ['East Caribbean dollar', ['ec dollar']], ['CFA franc', ['cfa']], ['Rufiyaa', ['maldivian rufiyaa']],
      ],
      deepcut: [
        'Kwanza', 'Pula', 'Loti', 'Lilangeni', 'Nakfa', 'Leone', 'Metical', 'Dobra', 'Escudo',
        'Ugandan shilling', 'Kenyan shilling', 'Tanzanian shilling', 'Somali shilling', 'Djiboutian franc',
        'Comorian franc', 'Burundian franc', 'Rwandan franc', 'Congolese franc', 'Guinean franc',
        'Lek', 'Rupiah', 'Taka', 'Fijian dollar', 'Belize dollar', 'Bahamian dollar', 'Bermudian dollar',
        'Jamaican dollar', 'Trinidad and Tobago dollar', 'Guyanese dollar', 'Surinamese dollar', 'Aruban florin',
        'Netherlands Antillean guilder', 'Uruguayan peso', 'Cuban peso', 'Dominican peso',
      ],
      krillion: [
        ['Tiyin', ['tyiyn']], 'Pesewa', 'Luma', 'Qindarka', 'Stotinka', 'Bututs', 'Thebe', 'Ngwee',
        'Laari', 'Chhertum', 'Sen', 'Jiao', 'Fen', 'Agora', 'Halala', 'Fils', 'Baisa', 'Millime',
        'Solomon Islands dollar', 'Seychellois rupee', 'Mauritian rupee', 'Saint Helena pound',
        'Falkland Islands pound', 'Transnistrian ruble', 'Cayman Islands dollar',
      ],
    },
  },

  'cur-mythical': {
    aliases: {
      Griffin: ['gryphon', 'griffon'],
      Pegasus: ['winged horse'],
      Cyclops: ['cyclopes'],
      Yeti: ['abominable snowman'],
      Roc: ['rukh'],
      Kitsune: ['nine tailed fox', 'nine-tailed fox'],
      Hippocampus: ['hippokampos'],
    },
    add: {
      schooler: ['Leprechaun', 'Ogre', 'Elf', 'Dwarf', 'Gnome', 'Siren', 'Hippogriff', ['Bigfoot', ['sasquatch']], 'Loch Ness Monster', 'Zombie', 'Ghost', 'Genie', 'Golem', 'Gargoyle'],
      rare: [
        'Wyvern', 'Leviathan', 'Behemoth', 'Thunderbird', 'Djinn', 'Imp', 'Pixie', 'Sprite', 'Brownie',
        'Naga', 'Garuda', 'Qilin', 'Oni', 'Yokai', 'Lamia', 'Echidna', 'Scylla', 'Charybdis',
        'Mothman', 'Jersey Devil', 'Will-o’-the-wisp', 'Valkyrie',
        'Ent', 'Wraith', 'Ghoul', 'Succubus', 'Incubus', 'Mermaid', 'Merman', 'Sea serpent',
      ],
      deepcut: [
        'Amphisbaena', 'Catoblepas', 'Lamassu', 'Shedu', 'Ziz', 'Bahamut', 'Anzu', 'Pixiu', 'Fenghuang',
        'Bai Ze', 'Nue', 'Jorogumo', 'Nurikabe', 'Rokurokubi', 'Umibozu', 'Tsukumogami', 'Bakeneko',
        'Nekomata', 'Jinmenju', 'Alicanto', 'Encantado', 'Curupira', 'Boitatá', 'Ahuizotl', 'Camazotz',
        'Quetzalcoatl', 'Mishipeshu', 'Piasa', 'Ccoa', 'Adlet', 'Qalupalik', 'Draugr', 'Nisse', 'Tomte',
        'Huldra', 'Nøkken', 'Fossegrim', 'Lindworm', 'Tatzelwurm', 'Wolpertinger', 'Questing Beast',
        'Afanc', 'Cù-sìth', 'Cait Sìth', 'Each-uisge', 'Bean nighe', 'Leucrotta', 'Monocerus',
      ],
      krillion: [
        'Allocamelus', 'Bulchin', 'Yale', 'Caladrius', 'Hercinia', 'Muscaliet', 'Parandrus', 'Shadhavar',
        'Karkadann', 'Ziphius', 'Haietlik', 'Hokhokw', 'Kurangaituku', 'Taniwha', 'Ponaturi', 'Tipua',
        'Akkorokamui', 'Kasa-obake', 'Hitotsume-kozō', 'Ittan-momen', 'Mokumokuren', 'Yamawaro',
      ],
    },
  },

  'cur-myth-hero': {
    aliases: {
      Hercules: ['heracles', 'herakles'],
      Odysseus: ['ulysses'],
      Ajax: ['aias', 'ajax the great'],
      'Helen of Troy': ['helen'],
      Paris: ['alexander of troy'],
    },
    add: {
      schooler: ['Oedipus', 'Medea', 'Aeneas', 'Prometheus', 'Tantalus', 'Echo', 'Arachne', 'Pygmalion', 'Leda', 'Europa', 'Ganymede'],
      rare: [
        'Castor', ['Pollux', ['polydeuces']], 'Clytemnestra', 'Antigone', 'Jocasta', 'Laius',
        'Hippolyta', 'Penthesilea', 'Andromache', 'Hecuba', 'Calypso', 'Circe', 'Nausicaa', 'Eurydice',
        'Psyche', 'Adonis', 'Hyacinth', 'Endymion', 'Ixion', 'Niobe', 'Io', 'Danaë', 'Semele', 'Alcmene',
        'Minos', 'Pasiphaë', 'Phaedra', 'Hippolytus', 'Tiresias', 'Calchas', 'Nestor', 'Laocoön', 'Atreus',
      ],
      deepcut: [
        'Thyestes', 'Aegisthus', 'Pelops', 'Myrtilus', 'Oenomaus', 'Erichthonius', 'Cecrops', 'Aegeus',
        'Pirithous', 'Neoptolemus', 'Deiphobus', 'Troilus', 'Anchises', 'Sarpedon', 'Glaucus',
        'Memnon', 'Rhesus', 'Dolon', 'Teucer', 'Ajax the Lesser', 'Idomeneus', 'Palamedes', 'Eurystheus',
        'Iolaus', 'Deianira', 'Hylas', 'Meleager', 'Atalanta', 'Jason', 'Pelias', 'Aeson', 'Tydeus',
        'Polynices', 'Eteocles', 'Amphiaraus', 'Adrastus', 'Capaneus', 'Cadmus', 'Actaeon', 'Pentheus',
      ],
      krillion: [
        'Erysichthon', 'Salmoneus', 'Bellerophon', 'Stheneboea', 'Iobates', 'Proetus', 'Acrisius',
        'Polydectes', 'Dictys', 'Alcestis', 'Admetus', 'Protesilaus', 'Laodamia', 'Phineus', 'Zetes',
        'Calais', 'Euphemus', 'Mopsus', 'Idmon', 'Tiphys', 'Ancaeus', 'Euneus', 'Hypsipyle', 'Talos',
      ],
    },
  },

  // Prompt text: "Name a historical ship (real or legendary)"
  'cur-weather-storm': {
    aliases: {
      Titanic: ['rms titanic'],
      Lusitania: ['rms lusitania'],
      'USS Constitution': ['old ironsides'],
      'Santa Maria': ['santa maría'],
      'HMS Beagle': ['beagle'],
      'Edmund Fitzgerald': ['ss edmund fitzgerald', 'the fitz'],
      'Kon-Tiki': ['kon tiki'],
    },
    add: {
      schooler: ['Argo', 'Britannic', 'Queen Elizabeth 2', 'HMS Bounty', 'Mary Celeste', 'Andrea Gail', 'Carpathia', 'Calypso'],
      rare: [
        ['Queen Anne’s Revenge', ['queen annes revenge']], 'Whydah Gally', 'Adventure Galley', 'Essex',
        ['Endeavour', ['hms endeavour']], ['Resolute', ['hms resolute']], 'Batavia', 'Pequod',
        'Amistad', 'Clotilda', 'Exxon Valdez', 'Costa Concordia', 'Wilhelm Gustloff',
        'HMS Hood', 'Tirpitz', 'Graf Spee', 'Scharnhorst', 'USS Indianapolis', 'USS Nautilus', 'SS Great Britain', 'SS Great Eastern', 'Thermopylae',
      ],
      deepcut: [
        'Victoria', 'Trinidad', 'Mary Rose', 'Grace Dieu', 'Henry Grace à Dieu', 'Great Michael', 'La Couronne',
        'Soleil Royal', 'Kronan', 'Nuestra Señora de Atocha', 'San José galleon', 'Revenge',
        'HMS Dreadnought', 'HMS Warrior', 'Gloire', 'Mikasa', 'Potemkin', 'Aurora', 'Musashi', 'Shinano',
        'USS Housatonic', 'H.L. Hunley', 'Turtle', 'Clermont', 'Savannah', 'Sultana', 'General Slocum',
        'SS Eastland', 'Morro Castle', 'Empress of Ireland', 'Doña Paz',
      ],
      krillion: [
        'Khufu ship', 'Uluburun ship', 'Kyrenia ship', 'Nemi ships', 'Gokstad ship', 'Skuldelev ships',
        'Syracusia', 'Tessarakonteres', 'Isis of Alexandria', 'Zheng He’s treasure ship', 'Geobukseon',
        'Atakebune', 'Baychimo', 'Octavius', 'Jenny', 'Carroll A. Deering', 'Kobenhavn',
      ],
    },
  },

  // Prompt text: "Name a famous battle in world history"
  'cur-weather-2': {
    aliases: {
      'D-Day': ['normandy', 'normandy landings', 'battle of normandy', 'operation overlord'],
      'Battle of the Bulge': ['ardennes offensive'],
      Alamo: ['battle of the alamo'],
      'Little Bighorn': ['custers last stand', 'battle of the little bighorn', 'greasy grass'],
      Tours: ['battle of tours', 'tours-poitiers'],
      Kadesh: ['qadesh'],
      Crecy: ['crécy'],
      'Teutoburg Forest': ['teutoburg'],
    },
    add: {
      schooler: [ 'Battle of Britain', 'Saratoga', 'Lexington and Concord', 'Okinawa', 'Dunkirk', 'El Alamein', 'Leningrad', 'Bull Run', 'Shiloh', 'Vicksburg'],
      rare: [
        'Fredericksburg', 'Chancellorsville', 'Appomattox', 'Fort Sumter', 'New Orleans', 'Guadalcanal',
        'Leyte Gulf', 'Coral Sea', 'Tet Offensive', 'Dien Bien Phu', 'Inchon', 'Chosin Reservoir',
        'Ypres', 'Passchendaele', 'Marne', 'Tannenberg', 'Jutland', 'Leipzig', 'Jena', 'Plassey', ['Plains of Abraham', ['battle of quebec', 'quebec']], 'Blenheim', 'Bosworth', 'Bannockburn', 'Culloden', 'Stirling Bridge',
        'Poitiers', 'Hattin', 'Ain Jalut', 'Red Cliffs', 'Plataea', 'Issus', 'Alesia', 'Pharsalus', 'Philippi',
      ],
      deepcut: [
        'Megiddo', 'Leuctra', 'Chaeronea', 'Hydaspes', 'Cynoscephalae', 'Pydna', 'Carrhae',
        'Adrianople', 'Catalaunian Plains', 'Yarmouk', 'Talas', 'Lechfeld', 'Stamford Bridge', 'Legnano',
        'Bouvines', 'Lake Peipus', 'Mohi', 'Kulikovo', 'Grunwald', 'Nicopolis', 'Varna',
        'Kosovo', 'Mohács', 'Pavia', 'Panipat', 'Lützen', 'White Mountain', 'Rocroi', 'Naseby', 'Vienna 1683',
        'Poltava', 'Fontenoy', 'Rossbach', 'Valmy', 'Aboukir', 'Wagram', 'Trenton', 'Cowpens', 'Isandlwana',
        'Rorke’s Drift', 'Omdurman', 'Adwa', 'Tsushima', 'Mukden', 'Caporetto', 'Monte Cassino', 'Arnhem',
      ],
      krillion: [
        'Ager Sanguinis', 'Ankara', 'Chaldiran', 'Talikota', 'Hansan Island', 'Noryang', 'Nagashino',
        'Okehazama', 'Dan-no-ura', 'Shiroyama', 'Mount Hermon', 'Khalkhin Gol', 'Kohima', 'Imphal',
        'Sedan', ['Sadowa', ['koniggratz', 'königgrätz']], 'Solferino', 'Magenta', 'Navarino', 'Ayacucho', 'Boyacá',
        'Carabobo', 'Pichincha', 'San Jacinto', 'Chapultepec', 'Puebla', 'Curupayty', 'Pavón', 'Arica',
      ],
    },
  },

  'cur-festivals': {
    aliases: {
      'Lunar New Year': ['chinese new year', 'spring festival', 'tet', 'seollal'],
      'Day of the Dead': ['dia de los muertos', 'día de muertos', 'dia de muertos'],
      Diwali: ['deepavali', 'festival of lights'],
      Carnival: ['carnaval', 'rio carnival'],
      'Eid al-Fitr': ['eid', 'eid ul fitr'],
      'Mid-Autumn Festival': ['moon festival', 'chuseok'],
      Obon: ['bon festival', 'bon'],
      Vesak: ['buddha day', 'buddha purnima'],
      'Guy Fawkes Night': ['bonfire night'],
    },
    add: {
      schooler: [['Independence Day', ['fourth of july', '4th of july']], 'Mother’s Day', 'Father’s Day', 'Labor Day', 'Memorial Day', 'Ramadan', 'Eid al-Adha', 'Good Friday', 'Mardi Gras', 'Burning Man', 'Coachella'],
      rare: [
        'Purim', 'Sukkot', 'Shavuot', 'Lent', 'Ash Wednesday', 'Epiphany', 'Pentecost', 'Navratri', 'Dussehra',
        'Ganesh Chaturthi', 'Raksha Bandhan', 'Pongal', 'Onam', 'Hanami', 'Tanabata', 'Dragon Boat Festival',
        'Lantern Festival', 'Qingming', 'Juneteenth', 'Canada Day', 'Australia Day', 'Anzac Day',
        'Hogmanay', 'Burns Night', 'Midsummer', 'Saint Lucia’s Day', 'Running of the Bulls', 'Carnival of Venice',
        'Notting Hill Carnival', 'Edinburgh Fringe', 'Glastonbury', 'Remembrance Day', 'Veterans Day',
      ],
      deepcut: [
        'Samhain', 'Imbolc', 'Lughnasadh', 'Yule', 'Ostara', 'Mabon', 'Saturnalia', 'Lupercalia',
        'Losar', 'Naadam', 'Tihar', 'Teej', 'Bihu', 'Hornbill Festival', 'Pushkar Camel Fair', 'Kumbh Mela',
        'Setsubun', 'Shichi-Go-San', 'Gion Matsuri', 'Sapporo Snow Festival', 'Kanamara Matsuri', 'Boryeong Mud Festival',
        'Loy Krathong', 'Yi Peng', 'Nyepi', 'Galungan', 'Sinulog', 'Ati-Atihan',
        'Timkat', 'Meskel', 'Fête de la Musique', 'Las Fallas', 'Semana Santa', 'Feria de Abril',
        'Guelaguetza', 'Fiestas Patrias', 'Junkanoo', 'Crop Over', 'Pchum Ben',
      ],
      krillion: [ 'Tu BiShvat', 'Lag BaOmer', 'Simchat Torah', 'Mawlid', 'Ashura', 'Laylat al-Qadr',
        'Chaharshanbe Suri', 'Yalda', 'Sizdah Bedar', 'Thingyan', 'Bun Bang Fai', 'Phi Ta Khon', 'Hungry Ghost Festival',
        'Qixi', 'Double Ninth Festival', 'Kanto Matsuri', 'Omizutori', 'Hadaka Matsuri', 'Onbashira',
        'Jaanipäev', 'Juhannus', 'Kupala Night', 'Maslenitsa', 'Busójárás', 'Kukeri', 'Fasnacht', 'Basler Fasnacht',
        'Gilles of Binche', 'Burryman', 'Cheese rolling', 'Padstow ’Obby ’Oss', 'Whuppity Scoorie', 'Baby jumping festival',
      ],
    },
  },

  // Prompt text: "Name a famous mythical monster (not a dragon, vampire, or werewolf)"
  'cur-toy-3': {
    aliases: {
      'Loch Ness Monster': ['nessie'],
      Bigfoot: ['sasquatch'],
      Yeti: ['abominable snowman'],
      Jörmungandr: ['jormungandr', 'midgard serpent', 'world serpent'],
      Fenrir: ['fenris', 'fenris wolf'],
      Sirens: ['siren'],
      Griffin: ['gryphon', 'griffon'],
    },
    add: {
      schooler: ['Kraken', 'Banshee', 'Goblin', 'Troll', 'Ogre', 'Zombie', 'Mummy', 'Frankenstein’s monster', 'Gargoyle', 'Jersey Devil', 'Godzilla', 'King Kong'],
      rare: [
        'Grendel', 'Grendel’s mother', 'Wendigo', 'Skinwalker', 'Thunderbird', 'Ogopogo', 'Bunyip', 'Yowie',
        'Lamia', 'Empusa', 'Stymphalian birds', 'Calydonian Boar', 'Ladon', 'Python', 'Orthrus', 'Polyphemus', 'Talos', 'Argus', 'Oni', 'Kappa', 'Rakshasa',
        'Baba Yaga', 'Krampus', 'Djinn', 'Ghoul', 'Golem of Prague', 'Bogeyman', 'Headless Horseman', 'Bloody Mary',
      ],
      deepcut: [
        'Humbaba', 'Pazuzu', 'Lamashtu', 'Mušḫuššu', 'Ammit', 'Apep', 'Bakunawa', 'Manananggal', 'Aswang',
        'Nuckelavee', 'Each-uisge', 'Black Shuck', 'Grindylow', 'Jenny Greenteeth', 'Peg Powler', 'Draugr',
        'Hafgufa', 'Lyngbakr', 'Nidhogg', 'Garmr', 'Skoll', 'Hati', 'Bake-kujira', 'Gashadokuro', 'Nue',
        'Yamata no Orochi', 'Ōmukade', 'Tsuchigumo', 'Taotie', 'Hundun', 'Qiongqi', 'Taowu', 'Nian',
        'Ahuizotl', 'Cipactli', 'Tzitzimitl', 'Mapinguari', 'Chonchon', 'Trauco', 'Mishipeshu', 'Uktena',
      ],
      krillion: [
        'Ladon of the Hesperides', 'Campe', 'Ketos Troias', 'Mormo', 'Akhlut', 'Amarok',
        'Qallupilluit', 'Ijiraq', 'Tikoloshe', 'Impundulu', 'Popobawa', 'Inkanyamba', 'Adze', 'Asanbosam',
        'Ninki Nanka', 'Olitiau', 'Emela-ntouka', 'Kasai rex', 'Bolla', 'Kulshedra', 'Zlatorog',
      ],
    },
  },

  'cur-b7-explorer': {
    aliases: {
      'Christopher Columbus': ['columbus', 'cristoforo colombo', 'cristobal colon'],
      'Ferdinand Magellan': ['magellan', 'fernão de magalhães'],
      'Leif Erikson': ['leif ericson', 'leif eriksson', 'leif the lucky'],
      'James Cook': ['captain cook'],
      'Lewis and Clark': ['lewis & clark'],
    },
    add: {
      schooler: ['Hernando de Soto', 'Daniel Boone', 'Davy Crockett', 'Buzz Aldrin', 'Sally Ride', 'John Glenn'],
      rare: ['Erik the Red', 'Giovanni da Verrazzano', 'Juan Sebastián Elcano', 'Martin Frobisher', 'William Baffin', 'Zebulon Pike', 'John C. Frémont', 'Robert Burke', 'William Wills', 'Douglas Mawson', 'Valentina Tereshkova', 'Jacques Piccard', 'Don Walsh', 'Bertrand Piccard'],
      deepcut: ['Willem Barentsz', 'Jacob Roggeveen', 'Louis Antoine de Bougainville', 'Jean-François de La Pérouse', 'Matthew Flinders', 'Ludwig Leichhardt', 'John McDouall Stuart', 'Heinrich Barth', 'René Caillié', 'Pierre Savorgnan de Brazza', 'Nikolai Przhevalsky', 'Ibn Majid', 'Faxian', 'Rabban Bar Sauma', 'Giovanni da Pian del Carpine'],
      krillion: ['Gil Eanes', 'Diogo Cão', 'Pêro da Covilhã', 'Sebastian Cabot', 'Jens Munk', 'Ida Pfeiffer', 'Ynés Mexía', 'Louise Arner Boyd'],
    },
  },

  'cur-b7-myth-god-other': {
    aliases: {
      Thor: ['donar', 'thunor'],
      Odin: ['woden', 'wotan', 'allfather'],
      Freya: ['freyja'],
      Baldur: ['balder', 'baldr'],
      Tyr: ['týr', 'tiw'],
      Ra: ['re', 'amun-ra', 'amun ra'],
      Set: ['seth', 'sutekh'],
      Thoth: ['djehuty'],
      Ganesha: ['ganesh', 'ganapati', 'vinayaka'],
      Hanuman: ['anjaneya'],
      Kartikeya: ['murugan', 'skanda'],
      Isis: ['aset'],
      Osiris: ['usir'],
    },
    add: {
      schooler: ['Frey', 'Hel', 'Atum', 'Sita',],
      rare: [ 'Nuit', 'Anuket', 'Hapi', 'Min', 'Wepwawet', 'Ganga', 'Yamuna', 'Shakti', 'Radha', 'Balarama', 'Narasimha', 'Vamana', 'Parashurama', 'Garuda', 'Shesha'],
      deepcut: ['Hermod', 'Vali', 'Hoenir', 'Lodurr', 'Eir', 'Saga', 'Sigyn', 'Nanna', 'Sol', 'Mani', 'Nott', 'Dagr', 'Heqet', 'Mafdet', 'Qetesh', 'Renenutet', 'Satet', 'Meretseger', 'Aker', 'Heh', 'Kek', 'Nun', 'Mitra', 'Aryaman', 'Rudra', 'Prajapati', 'Vishvakarma', 'Dhanvantari', 'Annapurna', 'Bhairava'],
      krillion: ['Snotra', 'Hlin', 'Lofn', 'Sjöfn', 'Vör', 'Syn', 'Fulla', 'Gná', 'Mehet-Weret', 'Pakhet', 'Wosret', 'Hedetet', 'Ushas', 'Ratri', 'Aditi', 'Savitr', 'Bhaga', 'Tvashtr'],
    },
  },

  'cur-b7-kitchen-herb-fruit-tree': {
    aliases: {
      'Roman Empire': ['rome', 'ancient rome'],
      'Byzantine Empire': ['byzantium', 'eastern roman empire'],
      'Persian Empire': ['achaemenid empire', 'persia'],
      'Holy Roman Empire': ['hre'],
      'Maya': ['mayan civilization', 'mayans', 'maya civilization'],
      'Aztec Empire': ['aztecs', 'mexica'],
      'Inca Empire': ['incas', 'tawantinsuyu'],
      'Vikings': ['norse'],
    },
    add: {
      schooler: ['Ancient China', 'Kingdom of England', 'Soviet Union', 'Napoleonic Empire', 'Japanese Empire'],
      rare: ['Seleucid Empire', 'Ptolemaic Kingdom', 'Carolingian Empire', 'Frankish Kingdom', 'Visigothic Kingdom', 'Ostrogothic Kingdom', 'Kingdom of Hawaii', 'Kingdom of Jerusalem', 'Fatimid Caliphate', 'Ayyubid Sultanate', 'Mamluk Sultanate', 'Delhi Sultanate', 'Song Dynasty', 'Yuan Dynasty', 'Zhou Dynasty', 'Qin Dynasty', 'Tokugawa Shogunate', 'Kingdom of Aragon', 'Portuguese Empire', 'Dutch Empire'],
      deepcut: ['Neo-Babylonian Empire', 'Old Kingdom of Egypt', 'Hyksos', 'Kingdom of Saba', 'Himyarite Kingdom', 'Kingdom of Armenia', 'Kingdom of Pontus', 'Bactria', 'Greco-Bactrian Kingdom', 'Satavahana Empire', 'Pala Empire', 'Rashtrakuta Dynasty', 'Chalukya Dynasty', 'Ghaznavid Empire', 'Seljuk Empire', 'Khwarazmian Empire', 'Rouran Khaganate', 'Xiongnu', 'Liao Dynasty', 'Jin Dynasty', 'Western Xia', 'Ryukyu Kingdom', 'Kingdom of Ghana', 'Kingdom of Dahomey', 'Oyo Empire', 'Sokoto Caliphate', 'Kingdom of Mapungubwe', 'Wari Empire', 'Purépecha Empire', 'Triple Alliance'],
      krillion: ['Kingdom of Kerma', 'Kingdom of Punt', 'Ebla', 'Mari', 'Kingdom of Urartu', 'Sea Peoples', 'Kingdom of Funan', 'Dvaravati', 'Kingdom of Nan Madol', 'Tuʻi Tonga Empire', 'Cahokia', 'Kingdom of Mutapa', 'Kilwa Sultanate', 'Kingdom of Aksum'],
    },
  },

  'cur-b7-body-sense-reflex': {
    aliases: {
      Hiccup: ['hiccough', 'hiccups'],
      Burp: ['belch'],
      Goosebumps: ['goose bumps', 'goose pimples', 'goose flesh', 'piloerection'],
      'Dejà vu': ['deja vu', 'déjà vu'],
      'Knee-jerk reflex': ['knee jerk', 'patellar reflex'],
      'Brain freeze': ['ice cream headache'],
      'Hypnic jerk': ['sleep start', 'sleep twitch'],
      'Mammalian dive reflex': ['diving reflex', 'dive reflex'],
    },
    add: {
      schooler: ['Fart', 'Snort', 'Whistle', 'Hum', 'Whisper', 'Shout', 'Sob', 'Squint', 'Pins and needles'],
      rare: ['Gag reflex', 'Swallowing reflex', 'Sucking reflex', 'Withdrawal reflex', 'Pupillary light reflex', 'Accommodation reflex', 'Blink reflex', 'Cough reflex', 'Sneeze reflex', 'Fight or flight', 'Adrenaline rush', 'Sleep paralysis', 'Sleepwalking', 'Sleep talking'],
      deepcut: ['Achilles reflex', 'Biceps reflex', 'Triceps reflex', 'Plantar reflex', 'Jaw jerk reflex', 'Hering–Breuer reflex', 'Bainbridge reflex', 'Oculocardiac reflex', 'Galant reflex', 'Stepping reflex', 'Tonic neck reflex', 'Micturition reflex', 'Vagal response'],
      krillion: ['Ciliospinal reflex', 'Glabellar reflex', 'Hoffmann’s sign', 'Landau reflex', 'Parachute reflex', 'Lazarus sign', 'Jendrassik maneuver', 'Cushing reflex'],
    },
  },

  'cur-b7-kitchen-herb-cheese-pasta-world': {
    aliases: {
      David: ['michelangelos david', 'statue of david'],
      'Venus de Milo': ['aphrodite of milos'],
      'King Tut’s mask': ['tutankhamun mask', 'mask of tutankhamun', 'king tut'],
      'Terracotta Army': ['terracotta warriors'],
      'Lion-man': ['lowenmensch', 'löwenmensch'],
      'Elgin Marbles': ['parthenon marbles', 'parthenon sculptures'],
      'Great Wave': ['great wave off kanagawa', 'the great wave'],
    },
    add: {
      schooler: ['Statue of Liberty', 'Spirit of St. Louis', 'Wright Flyer', 'Apollo 11 command module', 'Star-Spangled Banner flag', 'Ruby slippers', 'The Scream', 'Girl with a Pearl Earring', 'Night Watch'],
      rare: ['Venus of Brassempouy', 'Hoxne Hoard', 'Staffordshire Hoard', 'Mildenhall Treasure', 'Warka Vase', 'Narmer Palette', 'Tara Brooch', 'Ardagh Chalice', 'Hunterston Brooch', 'Book of Durrow', 'Lindisfarne Gospels', 'Ghent Altarpiece', 'Little Dancer Aged Fourteen'],
      deepcut: [ 'Venus of Hohle Fels', 'Mask of Warka', 'Mask of Pakal', 'Royal Game of Ur', 'Ram in a Thicket', 'Queen’s Lyre', 'Uffington White Horse', 'Bronze Head from Ife', 'Queen Idia mask', 'Sword of Goujian', 'Jade burial suit', 'Flying Horse of Gansu'],
      krillion: ['Guennol Lioness', 'Ishango bone', 'Lebombo bone', 'Blombos ochre', 'Venus of Dolní Věstonice', 'Kensington Runestone', 'Dropa stones', 'Sabu disk'],
    },
  },

  'cur-b7-kitchen-herb-cheese-drink-everyday-3': {
    aliases: {
      'Scooby-Doo': ['scooby', 'scooby doo'],
      'Winnie the Pooh': ['pooh', 'pooh bear'],
      Hachikō: ['hachiko', 'hachi'],
      'Santa’s Little Helper': ['santas little helper'],
      Snowy: ['milou'],
      Dogmatix: ['idefix', 'idéfix'],
    },
    add: {
      schooler: ['Sonic', 'Pikachu', 'Kermit the Frog', 'Miss Piggy', 'Big Bird', 'Hello Kitty', 'Peter Rabbit', 'Remy', 'Dory', 'Marlin', 'Rocket Raccoon', 'Groot', 'Grumpy Cat', 'Mr. Ed', 'Eddie', 'Comet', 'Cujo'],
      rare: ['Hooch', 'Verdell', 'Skip', 'Shiloh', 'Sounder', 'Old Dan', 'Little Ann', 'Uggie', 'Frank the Pug', 'Gidget', 'Bruiser', 'Spuds MacKenzie', 'Sandy', 'Nana', 'Jock', 'Trusty', 'Dodger', 'Scamp', 'Krypto', 'Ace the Bat-Hound', 'Lucky', 'Max', 'Mr. Peabody', 'Brain', 'Dogbert', 'Catbert'],
      deepcut: ['Mr. Bigglesworth', 'Jonesy', 'Church', 'Orangey', 'Pyewacket', 'Jake', 'Smokey Bear', 'Pal', 'Terry', 'Moose', 'Bullseye', 'Nymeria', 'Ghost', 'Summer', 'Lady', 'Shaggydog', 'Grey Wind', 'Drogon',],
      krillion: [ 'Kashtanka', 'Mukhtar', 'Pilot', 'Diamond', 'Greyfriars Bobby',],
    },
  },

  'cur-b7-kitchen-herb-cheese-drink-everyday-7': {
    aliases: {
      Dollar: ['$', 'buck', 'greenback'],
      Euro: ['€'],
      Pound: ['£', 'pound sterling', 'quid'],
      Yen: ['¥'],
      Bitcoin: ['btc', '₿'],
      'Piece of eight': ['pieces of eight', 'spanish dollar'],
      Loonie: ['loony'],
      Toonie: ['twonie'],
    },
    add: {
      schooler: ['Dollar bill', 'Twenty-dollar bill', 'Hundred-dollar bill', 'Two-dollar bill', 'Susan B. Anthony dollar', 'Sacagawea dollar', 'Buffalo nickel', 'Wheat penny', 'Mercury dime', 'Double eagle', 'Gold eagle', 'Euro cent'],
      rare: ['Morgan dollar', 'Peace dollar', 'Liberty Head nickel', 'Indian Head penny', 'Standing Liberty quarter', 'Walking Liberty half dollar', 'Kennedy half dollar', 'Eisenhower dollar', 'Continental currency', 'Confederate dollar', 'Greenback', 'Gold certificate', 'Silver certificate', 'Rupee sign', 'Won sign', 'Bitcoin sign', 'Cent sign'],
      deepcut: ['1933 Double Eagle', '1804 silver dollar', 'Brasher Doubloon', 'Flowing Hair dollar', 'Hutt River dollar', 'Hell money', 'Notgeld', 'Emergency money', 'Ration stamp', 'Trade dollar', 'Hacksilver', 'Manilla', 'Kissi penny', 'Tally stick', 'Shilling sign', 'Pound sign', 'Hryvnia sign', 'Tenge sign', 'Lari sign', 'Manat sign'],
      krillion: ['Edward III florin', 'Umayyad gold dinar', 'Gold mohur', 'Bracteate', 'Spade money', 'Ant nose money', 'Wen', 'Cash coin', 'Mark banco'],
    },
  },

  'cur-b7-kitchen-herb-cheese-drink-everyday-8': {
    aliases: {
      Blackbeard: ['edward teach', 'edward thatch'],
      'Jack Sparrow': ['captain jack sparrow'],
      'Calico Jack': ['jack rackham', 'john rackham'],
      'Black Bart': ['bartholomew roberts'],
      'Henry Morgan': ['captain morgan'],
      'Ching Shih': ['zheng yi sao', 'cheng i sao'],
      'Captain Kidd': ['william kidd'],
      'Bonnie and Clyde': ['bonnie parker', 'clyde barrow'],
      'François l’Olonnais': ['francis lolonois', 'lolonnais'],
      'Sir Francis Drake': ['francis drake'],
      'Captain Barbossa': ['hector barbossa', 'barbossa'],
      'Billy the Kid': ['william bonney', 'henry mccarty'],
      'Sundance Kid': ['harry longabaugh'],
    },
    add: {
      schooler: [ 'Smee', 'Wild Bunch', 'Lone Ranger', 'Captain Blood', 'Captain Flint', 'Will Turner', 'Nami', 'Roronoa Zoro'],
      rare: [ 'Edward England', 'Howell Davis', 'Thomas Tew', 'Paulsgrave Williams', 'Israel Hands', 'William Fly', 'John Avery', 'Charlotte de Berry', 'Sam Bass', 'Tom Horn', 'Cole Younger', 'Kid Curry', 'Harry Tracy', 'Black Jack Ketchum',],
      deepcut: [ 'Walter Raleigh', 'Piet Heyn', 'Jean Bart', 'Robert Surcouf', 'Bartholomew Sharp', 'William Dampier', 'Laurens de Graaf', 'Michel de Grammont', 'Zheng Zhilong', 'Koxinga', 'Wang Zhi', 'Murakami Takeyoshi', 'Grace O’Malley', 'Lady Killigrew', 'Charles Gibbs',],
      krillion: ['Aruj Barbarossa', 'Dragut', 'Kurtoğlu Muslihiddin Reis', 'Peter Easton', 'John Ward', 'Henry Mainwaring', 'Jan Janszoon', 'Murat Reis', 'Hippolyte de Bouchard', 'Benito de Soto'],
    },
  },

  'cur-b7-kitchen-herb-cheese-drink-everyday-15': {
    aliases: {
      'Loch Ness Monster': ['nessie'],
      Bigfoot: ['sasquatch'],
      Yeti: ['abominable snowman'],
      'Slender Man': ['slenderman'],
      Frankenstein: ['frankensteins monster', 'frankenstein’s monster'],
      'Bloody Mary': ['mary worth'],
    },
    add: {
      schooler: ['Tooth Fairy', 'Grim Reaper', 'Kraken', 'Leviathan', 'Wendigo', 'Area 51 aliens', 'Roswell alien', 'Grey alien',],
      rare: ['Bunnyman', 'Goatman', 'Pope Lick Monster', 'Lizard Man of Scape Ore Swamp', 'Bear Lake Monster', 'White Thang', 'Snallygaster', 'Michigan Dogman', 'Beast of Gévaudan', 'Owlman', 'Beast of Bodmin Moor', 'Grey Man of Ben Macdhui', 'Bell Witch', 'Black-eyed children', 'Vanishing hitchhiker', 'Hook Man', 'Candyman'],
      deepcut: ['Teke Teke', 'Hanako-san', 'Aka Manto', 'Kunekune', 'Hachishakusama', 'Jinmenken', 'Kashima Reiko', 'Momo', 'Smiling Man', 'Rake', 'Crawler', 'Pukwudgie', 'Wampus cat', 'Fouke Monster', 'Batsquatch', 'Mngwa', 'Popobawa', 'Bukavac', 'Almas', 'Yeren'],
      krillion: ['Van Meter Visitor', 'Lake Worth Monster', 'Mogollon Monster', 'Ozark Howler', 'Grafton Monster', 'Beast of Busco', 'Sheepsquatch', 'Melon Heads', 'Brosno dragon'],
    },
  },
};
