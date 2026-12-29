// ============================================================
// International Pub Quiz (EN) pack A: 36 questions across 5 topics
// ============================================================
//
// Covers en-absurd, en-food, en-world, en-pop, and en-sport with a balanced
// mix of choice, two_lies, estimate, and type formats.

import type { QuizQuestion } from './types'

export const QUIZ_QUESTIONS_EN_A: readonly QuizQuestion[] = [
  // 1. Wild Laws & Absurdities (7)
  {
    id: 'q-en-abs-1',
    topicId: 'en-absurd',
    kind: 'choice',
    tags: ['party', 'world'],
    prompt:
      "Under Switzerland's 2008 Animal Protection Ordinance, it is illegal to keep a single pet of which social species?",
    options: ['Syrian hamster', 'Guinea pig', 'Bearded dragon', 'Betta fish'],
    correctIndex: 1,
    hints: [
      'Local matchmaking services even lend out temporary companions for widowed pets.',
      'This squeaky rodent comes from the Andes and lives in groups.',
    ],
    explanation:
      'Swiss law classifies guinea pigs as social animals that suffer in isolation, so owners must keep at least two.',
  },
  {
    id: 'q-en-abs-2',
    topicId: 'en-absurd',
    kind: 'two_lies',
    tags: ['party', 'world', 'history'],
    prompt:
      'Two of these strange historical stories are invented, and one actually happened. Which one is true?',
    options: [
      'In 1932, the Australian military sent soldiers with machine guns against tens of thousands of emus.',
      'In 1898, France required every night cyclist to carry a live firefly in a glass jar.',
      'In 1954, Canada briefly leased Prince Edward Island to Norway for six months.',
    ],
    correctIndex: 0,
    hints: [
      'The real incident took place in Western Australia to protect wheat crops.',
      'The birds proved surprisingly agile, and the operation became known as the Great Emu War.',
    ],
    explanation:
      'In late 1932, Australian soldiers armed with Lewis machine guns tried to cull around 20,000 crop-eating emus with limited success.',
  },
  {
    id: 'q-en-abs-3',
    topicId: 'en-absurd',
    kind: 'choice',
    tags: ['party', 'world'],
    prompt:
      'In 1992, Singapore famously banned the import and sale of which everyday item to protect public transit and streets?',
    options: ['Plastic straws', 'Sunflower seeds', 'Chewing gum', 'Soda cans'],
    correctIndex: 2,
    hints: [
      'Vandals had been sticking it onto subway door sensors on the new MRT line.',
      'Limited therapeutic and dental exceptions were introduced in 2004.',
    ],
    explanation:
      'Singapore banned the import and sale of chewing gum in January 1992 after discarded gum disrupted train doors and fouled public spaces.',
  },
  {
    id: 'q-en-abs-4',
    topicId: 'en-absurd',
    kind: 'type',
    tags: ['party', 'world'],
    prompt:
      'Which mythical creature has served as the official national animal of Scotland for centuries?',
    accepted: ['unicorn', 'the unicorn', 'a unicorn'],
    displayAnswer: 'Unicorn',
    hints: [
      'It appears chained in gold on the Royal Coat of Arms of Scotland.',
      'A white horse-like beast with a single spiraled horn.',
    ],
    explanation:
      'Adopted by Scottish kings in the 14th century, the unicorn symbolizes purity, pride, and untamable strength.',
  },
  {
    id: 'q-en-abs-5',
    topicId: 'en-absurd',
    kind: 'two_lies',
    tags: ['party', 'world'],
    prompt:
      'One of these statements about European quirks is real, while two are made up. Which one is true?',
    options: [
      'Italy charges an extra annual roof tax on any house painted yellow.',
      'Vatican City operates an ATM whose screen menus can be switched to Latin.',
      'Iceland requires every coastal village with over 300 residents to run two lighthouses.',
    ],
    correctIndex: 1,
    hints: [
      "The real quirk belongs to the world's smallest independent state.",
      'It belongs to the Vatican Bank and asks users to insert their card in an ancient language.',
    ],
    explanation:
      'The Institute for the Works of Religion in Vatican City runs an ATM offering Latin prompts such as "Inserito scidulam quaeso".',
  },
  {
    id: 'q-en-abs-6',
    topicId: 'en-absurd',
    kind: 'choice',
    tags: ['party', 'world'],
    prompt:
      'Why does the rural Japanese village of Nagoro have far more life-sized handmade dolls than human residents?',
    options: [
      'A toy factory went bankrupt and left its stock in the village square',
      'Residents sew a new doll to mark every major winter snowstorm',
      'The village was dressed as a permanent television film set in 1999',
      'A local artist began sewing scarecrow dolls to stand in for neighbors who left or passed on',
    ],
    correctIndex: 3,
    hints: [
      'Artist Tsukimi Ayano started the project in the early 2000s after returning home.',
      'The dolls sit in classrooms, bus stops, and fields across the shrinking village.',
    ],
    explanation:
      'Tsukimi Ayano crafted hundreds of life-sized dolls in Nagoro to remember departed neighbors and repopulate empty streets.',
  },
  {
    id: 'q-en-abs-7',
    topicId: 'en-absurd',
    kind: 'estimate',
    tags: ['party', 'history', 'world'],
    prompt:
      'How many minutes did the Anglo-Zanzibar War of 1896, the shortest recorded war in history, last?',
    answer: 38,
    unit: 'min',
    min: 5,
    max: 180,
    hints: [
      'British warships opened fire at 9:02 a.m. and stopped before 10:00 a.m.',
      'Most historical records place the ceasefire right around 38 to 40 minutes.',
    ],
    explanation:
      "Fought on August 27, 1896, the Anglo-Zanzibar War lasted roughly 38 minutes before the Sultan's flag was struck down.",
  },

  // 2. Food, Drink & Kitchen Lore (7)
  {
    id: 'q-en-food-1',
    topicId: 'en-food',
    kind: 'choice',
    tags: ['party', 'world'],
    prompt:
      'Which spice is harvested by hand from the dried red stigmas of the Crocus sativus flower and ranks as the costliest by weight?',
    options: ['Cardamom', 'Vanilla', 'Saffron', 'Star anise'],
    correctIndex: 2,
    hints: [
      'It gives Spanish paella and Milanese risotto their vivid golden color.',
      'Each purple flower yields only three delicate crimson threads.',
    ],
    explanation:
      'Roughly 150,000 Crocus sativus blossoms must be hand-picked to produce a single kilogram of dried saffron.',
  },
  {
    id: 'q-en-food-2',
    topicId: 'en-food',
    kind: 'two_lies',
    tags: ['party', 'world'],
    prompt:
      'Two of these kitchen claims are false, and one is completely true. Which one is real?',
    options: [
      'Traditional Modena balsamic vinegar must be aged inside solid copper vats.',
      'White chocolate contains twice as much roasted cocoa solids as dark chocolate.',
      'Cashews grow inside a hard shell hanging from the bottom of a fleshy fruit called a cashew apple.',
    ],
    correctIndex: 2,
    hints: [
      'White chocolate uses cocoa butter, not dark cocoa solids.',
      'The real fact describes a tropical nut whose raw shell contains irritating oils.',
    ],
    explanation:
      'Each cashew seed grows in a curved, toxic shell dangling beneath the pear-shaped cashew apple and must be roasted before eating.',
  },
  {
    id: 'q-en-food-3',
    topicId: 'en-food',
    kind: 'type',
    tags: ['world'],
    prompt:
      'What Japanese word, literally meaning "pleasant savory taste", names the fifth basic human taste?',
    accepted: ['umami'],
    displayAnswer: 'Umami',
    hints: [
      'Chemist Kikunae Ikeda identified it in kombu seaweed broth in 1908.',
      'It is rich in aged Parmesan, ripe tomatoes, mushrooms, and soy sauce.',
    ],
    explanation:
      'Umami joined sweet, sour, salty, and bitter as the fifth recognized basic taste, driven largely by glutamates.',
  },
  {
    id: 'q-en-food-4',
    topicId: 'en-food',
    kind: 'choice',
    tags: ['world', 'history'],
    prompt:
      'Which country gave rise to the kipferl, the crescent-shaped pastry ancestor of the French croissant?',
    options: ['Austria', 'Belgium', 'Italy', 'Denmark'],
    correctIndex: 0,
    hints: [
      'Viennese baker August Zang brought the pastry to Paris in the late 1830s.',
      'French bakers later adapted it using buttery laminated puff pastry.',
    ],
    explanation:
      'Records of the Austrian kipferl date back to the 13th century, long before French bakers turned it into the flaky croissant.',
  },
  {
    id: 'q-en-food-5',
    topicId: 'en-food',
    kind: 'choice',
    tags: ['party', 'world'],
    prompt:
      'Which classic Italian cocktail combines equal parts gin, sweet red vermouth, and Campari?',
    options: ['Boulevardier', 'Negroni', 'Manhattan', 'Spritz'],
    correctIndex: 1,
    hints: [
      'Served over ice with an orange peel twist, it dates to Florence around 1919.',
      'Count Camillo requested gin instead of soda water in his Americano.',
    ],
    explanation:
      'The Negroni takes its name from Count Camillo Negroni, who asked bartender Fosco Scarselli in Florence to strengthen his Americano with gin.',
  },
  {
    id: 'q-en-food-6',
    topicId: 'en-food',
    kind: 'type',
    tags: ['world'],
    prompt:
      'What is the name of the traditional Korean fermented vegetable dish most commonly made with napa cabbage and chili?',
    accepted: ['kimchi', 'kimchee'],
    displayAnswer: 'Kimchi',
    hints: [
      'It is served as a staple side dish at nearly every Korean meal.',
      'Six letters, starting with K and ending with I.',
    ],
    explanation:
      "Kimchi is Korea's signature lactic-fermented dish, with hundreds of regional varieties using cabbage, radish, and scallions.",
  },
  {
    id: 'q-en-food-7',
    topicId: 'en-food',
    kind: 'estimate',
    tags: ['party', 'world'],
    prompt:
      'To the nearest whole milliliter, how many milliliters of beer fit inside a traditional British imperial pint?',
    answer: 568,
    unit: 'ml',
    min: 250,
    max: 1000,
    hints: [
      'It is noticeably larger than a standard half-liter glass (500 ml) and a US pint (473 ml).',
      'Equal to 20 imperial fluid ounces, somewhere between 550 and 590 ml.',
    ],
    explanation:
      'One British imperial pint equals 568.26 milliliters, almost 20 percent larger than the 473-milliliter US pint.',
  },

  // 3. World, Geography & History (8)
  {
    id: 'q-en-wld-1',
    topicId: 'en-world',
    kind: 'choice',
    tags: ['world'],
    prompt: 'Which country has the longest total coastline in the world?',
    options: ['Russia', 'Indonesia', 'Australia', 'Canada'],
    correctIndex: 3,
    hints: [
      'It borders the Atlantic, Pacific, and Arctic oceans and includes tens of thousands of islands.',
      'Its coastline exceeds 202,000 kilometers, more than double second-place Norway or Indonesia.',
    ],
    explanation:
      'With vast Arctic archipelagos and deeply indented bays, Canada has roughly 202,080 kilometers of coastline.',
  },
  {
    id: 'q-en-wld-2',
    topicId: 'en-world',
    kind: 'type',
    tags: ['world'],
    prompt: 'What is the capital city of Australia?',
    accepted: ['canberra'],
    displayAnswer: 'Canberra',
    hints: [
      'It is neither Sydney nor Melbourne, having been planned as a compromise between both rivals.',
      'Its name starts with C and sits inland in the Australian Capital Territory.',
    ],
    explanation:
      "Selected in 1908 to settle the rivalry between Sydney and Melbourne, Canberra was purpose-built as Australia's capital.",
  },
  {
    id: 'q-en-wld-3',
    topicId: 'en-world',
    kind: 'choice',
    tags: ['world', 'history'],
    prompt:
      'Which historic overland trade network connected East Asia with the Mediterranean world from the 2nd century BCE onward?',
    options: [
      'The Amber Road',
      'The Silk Road',
      'The Incense Route',
      'The Royal Road',
    ],
    correctIndex: 1,
    hints: [
      "Named in the 19th century after China's most prized luxury textile export.",
      'Caravans carried paper, spices, glassware, and ideas across Central Asia.',
    ],
    explanation:
      'The Silk Road linked Han Dynasty China to Central Asia, Persia, and the Roman world, transforming commerce and culture across Eurasia.',
  },
  {
    id: 'q-en-wld-4',
    topicId: 'en-world',
    kind: 'two_lies',
    tags: ['world', 'party'],
    prompt:
      'Two of these geography claims are false, and only one is true. Which one holds up?',
    options: [
      'The Sahara Desert has a larger land area than the entire continent of Europe.',
      'Alaska is both the westernmost and easternmost US state because the Aleutian Islands cross the 180th meridian.',
      'Every single country in South America shares a land border with Brazil.',
    ],
    correctIndex: 1,
    hints: [
      'Chile and Ecuador do not border Brazil, and Europe is slightly larger than the Sahara.',
      'A long volcanic island chain stretches across the boundary between the Western and Eastern hemispheres.',
    ],
    explanation:
      "Because Semisopochnoi Island in Alaska's Aleutian chain lies east of 180 degrees longitude, Alaska spans both hemispheres.",
  },
  {
    id: 'q-en-wld-5',
    topicId: 'en-world',
    kind: 'choice',
    tags: ['world'],
    prompt: 'Which sovereign nation is completely surrounded by South Africa?',
    options: ['Lesotho', 'Eswatini', 'Botswana', 'Namibia'],
    correctIndex: 0,
    hints: [
      'Known as the Kingdom in the Sky, its entire territory sits above 1,400 meters in elevation.',
      'Eswatini also touches Mozambique, whereas this enclave borders only one country.',
    ],
    explanation:
      'Lesotho is one of only three sovereign enclaves in the world completely surrounded by a single nation, along with San Marino and Vatican City.',
  },
  {
    id: 'q-en-wld-6',
    topicId: 'en-world',
    kind: 'type',
    tags: ['world', 'history'],
    prompt:
      'What is the name of the 15th-century Inca citadel perched high in the Andes Mountains of Peru?',
    accepted: ['machu picchu', 'machupicchu'],
    displayAnswer: 'Machu Picchu',
    hints: [
      'Built under Emperor Pachacuti, it sits above the Sacred Valley near Cusco.',
      'Two words starting with M and P, meaning "Old Peak" in Quechua.',
    ],
    explanation:
      "Constructed around 1450 and brought to international attention by Hiram Bingham in 1911, Machu Picchu is Peru's most iconic archaeological site.",
  },
  {
    id: 'q-en-wld-7',
    topicId: 'en-world',
    kind: 'choice',
    tags: ['world', 'history'],
    prompt:
      'In which year did the Berlin Wall fall, opening border crossings between East and West Berlin?',
    options: ['1985', '1987', '1989', '1991'],
    correctIndex: 2,
    hints: [
      'Crowds climbed onto the wall near the Brandenburg Gate on November 9.',
      'Germany formally reunified less than a year later in October 1990.',
    ],
    explanation:
      'After 28 years dividing the city, the Berlin Wall opened on November 9, 1989 following a botched press announcement by East German officials.',
  },
  {
    id: 'q-en-wld-8',
    topicId: 'en-world',
    kind: 'estimate',
    tags: ['world'],
    prompt:
      'How many official member states make up the United Nations (excluding non-member observer states)?',
    answer: 193,
    unit: 'states',
    min: 100,
    max: 260,
    hints: [
      'South Sudan became the newest full member state upon independence in 2011.',
      'The total sits just shy of 200.',
    ],
    explanation:
      'The United Nations has 193 full member states, plus two permanent non-member observer states: the Holy See and Palestine.',
  },

  // 4. Music, Film & Pop Culture (7)
  {
    id: 'q-en-pop-1',
    topicId: 'en-pop',
    kind: 'choice',
    tags: ['party', 'world'],
    prompt:
      'Which 2019 South Korean thriller directed by Bong Joon-ho became the first non-English-language film to win the Best Picture Oscar?',
    options: ['Oldboy', 'Parasite', 'Minari', 'Burning'],
    correctIndex: 1,
    hints: [
      'The plot follows the struggling Kim family infiltrating the wealthy Park household.',
      'It swept four Academy Awards in February 2020, including Best Director.',
    ],
    explanation:
      'Parasite made Oscar history at the 92nd Academy Awards by winning Best Picture alongside Best Director, Original Screenplay, and International Feature.',
  },
  {
    id: 'q-en-pop-2',
    topicId: 'en-pop',
    kind: 'type',
    tags: ['party', 'world'],
    prompt:
      'Which Swedish pop quartet launched to global fame by winning the 1974 Eurovision Song Contest with "Waterloo"?',
    accepted: ['abba'],
    displayAnswer: 'ABBA',
    hints: [
      "The group's name is a palindrome built from the members' first initials.",
      'Their hits inspired the stage musical and film "Mamma Mia".',
    ],
    explanation:
      "Agnetha, Bjorn, Benny, and Anni-Frid won Eurovision in Brighton in April 1974, becoming Sweden's best-selling musical export.",
  },
  {
    id: 'q-en-pop-3',
    topicId: 'en-pop',
    kind: 'choice',
    tags: ['party', 'world'],
    prompt:
      'On the iconic 1969 cover of the Beatles\' album "Abbey Road", which band member walks barefoot across the zebra crossing?',
    options: [
      'John Lennon',
      'Ringo Starr',
      'Paul McCartney',
      'George Harrison',
    ],
    correctIndex: 2,
    hints: [
      'He is also the only one walking out of step with the other three.',
      'The bare feet fueled a bizarre 1969 conspiracy theory about his supposed replacement.',
    ],
    explanation:
      'Paul McCartney kicked off his sandals on the warm August morning of the photo shoot, accidentally fueling the "Paul is dead" rumor.',
  },
  {
    id: 'q-en-pop-4',
    topicId: 'en-pop',
    kind: 'two_lies',
    tags: ['party', 'world'],
    prompt:
      'Two of these cinema claims are fake, and one is real Hollywood history. Which one is true?',
    options: [
      'The mechanical shark built for "Jaws" broke down so often that Spielberg kept it unseen for most of the film.',
      'Charlie Chaplin won four competitive Best Actor Oscars during the silent film era.',
      '"Toy Story" was the first animated feature film ever nominated for Best Picture at the Oscars.',
    ],
    correctIndex: 0,
    hints: [
      'Disney\'s "Beauty and the Beast" earned an animated Best Picture nod in 1991, and Chaplin never won Best Actor.',
      'Salt water repeatedly corroded the hydraulic creature nicknamed Bruce.',
    ],
    explanation:
      "Constant malfunctions of the mechanical shark forced Steven Spielberg to rely on John Williams's score and floating yellow barrels, heightening the suspense.",
  },
  {
    id: 'q-en-pop-5',
    topicId: 'en-pop',
    kind: 'type',
    tags: ['party', 'world'],
    prompt:
      "Other than its nickname Dune, what is the official name of the desert planet at the center of Frank Herbert's 1965 sci-fi novel?",
    accepted: ['arrakis'],
    displayAnswer: 'Arrakis',
    hints: [
      'It is the sole source of the prized spice melange in the universe.',
      'Seven letters, starting with A and ending with S.',
    ],
    explanation:
      "Arrakis is the harsh desert world inhabited by the Fremen and giant sandworms in Frank Herbert's Dune saga.",
  },
  {
    id: 'q-en-pop-6',
    topicId: 'en-pop',
    kind: 'choice',
    tags: ['party', 'world'],
    prompt:
      'Which artist released "Thriller" in November 1982, still widely cited as the best-selling studio album in history?',
    options: ['Prince', 'Stevie Wonder', 'David Bowie', 'Michael Jackson'],
    correctIndex: 3,
    hints: [
      'Produced by Quincy Jones, it spawned seven Top 10 singles including "Billie Jean".',
      'Its 14-minute title music video was directed by John Landis.',
    ],
    explanation:
      "Michael Jackson's Thriller won a record-setting eight Grammy Awards in 1984 and remains the top-selling album worldwide.",
  },
  {
    id: 'q-en-pop-7',
    topicId: 'en-pop',
    kind: 'estimate',
    tags: ['party', 'world', 'history'],
    prompt:
      'In what year was the very first Academy Awards (Oscars) ceremony held in Hollywood?',
    answer: 1929,
    unit: 'year',
    min: 1900,
    max: 1960,
    hints: [
      'It was a 15-minute private banquet at the Hollywood Roosevelt Hotel just before the Wall Street Crash.',
      'The silent war drama "Wings" won the top prize at the end of the Roaring Twenties.',
    ],
    explanation:
      'The first Academy Awards took place on May 16, 1929 with 270 guests, and the winners had already been announced three months earlier.',
  },

  // 5. Sports & Rivalries (7)
  {
    id: 'q-en-spt-1',
    topicId: 'en-sport',
    kind: 'choice',
    tags: ['world'],
    prompt:
      "Which country has won the FIFA Men's World Cup more times than any other, with five titles?",
    options: ['Germany', 'Italy', 'Argentina', 'Brazil'],
    correctIndex: 3,
    hints: [
      'It is the only nation to have played in every single World Cup finals tournament since 1930.',
      'Its victories came in 1958, 1962, 1970, 1994, and 2002.',
    ],
    explanation:
      "Brazil leads all nations with five FIFA Men's World Cup trophies, ahead of Germany and Italy with four each.",
  },
  {
    id: 'q-en-spt-2',
    topicId: 'en-sport',
    kind: 'type',
    tags: ['world'],
    prompt:
      'In tennis, what four-letter English word is spoken instead of zero when calling the score?',
    accepted: ['love'],
    displayAnswer: 'Love',
    hints: [
      'A popular origin theory links it to the French word "l\'oeuf" (the egg), shaped like a zero.',
      'Starting a service game at 0-0 is called "all" after this word.',
    ],
    explanation:
      'In tennis scoring, zero is called "love", likely adapted from French "l\'oeuf" or the phrase "playing for love" (for no money).',
  },
  {
    id: 'q-en-spt-3',
    topicId: 'en-sport',
    kind: 'choice',
    tags: ['world', 'history'],
    prompt: 'Which city hosted the first modern Olympic Games in April 1896?',
    options: ['Athens', 'Paris', 'London', 'Rome'],
    correctIndex: 0,
    hints: [
      'Events took place inside the restored marble Panathenaic Stadium.',
      'The Games returned to the birthplace of the ancient Olympics.',
    ],
    explanation:
      'Athens hosted 241 athletes from 14 nations in April 1896, reviving the Olympic Games after more than 1,500 years.',
  },
  {
    id: 'q-en-spt-4',
    topicId: 'en-sport',
    kind: 'two_lies',
    tags: ['party', 'world', 'history'],
    prompt:
      'One of these Olympic history statements is true, and two are pure fiction. Which one happened?',
    options: [
      'Chess was dropped from the Summer Olympics in 1964 after one match lasted 19 days.',
      'Olympic gold medals awarded since 1924 have been cast from 100 percent solid pure gold.',
      'Tug-of-war was an official Summer Olympic medal event at five Games between 1900 and 1920.',
    ],
    correctIndex: 2,
    hints: [
      'Modern Olympic gold medals are mostly silver coated with at least six grams of gold.',
      'London police teams famously won gold in this rope-pulling contest.',
    ],
    explanation:
      'Tug-of-war awarded Olympic medals at the 1900, 1904, 1908, 1912, and 1920 Summer Games before being retired.',
  },
  {
    id: 'q-en-spt-5',
    topicId: 'en-sport',
    kind: 'choice',
    tags: ['world'],
    prompt:
      'How many players per team are on the pitch at kickoff in a standard rugby union match?',
    options: ['11', '15', '13', '18'],
    correctIndex: 1,
    hints: [
      'Rugby league fields 13 players per side, while union adds two extra forwards.',
      'It splits into eight forwards and seven backs.',
    ],
    explanation:
      'A standard rugby union team fields 15 players on the pitch: eight forwards in the scrum and seven backs behind them.',
  },
  {
    id: 'q-en-spt-6',
    topicId: 'en-sport',
    kind: 'type',
    tags: ['world'],
    prompt:
      "What is the surname of the Jamaican sprinter who set the men's 100-meter world record of 9.58 seconds in Berlin in 2009?",
    accepted: ['bolt', 'usain bolt'],
    displayAnswer: 'Bolt',
    hints: [
      'His famous lightning-strike celebration matched his nickname and surname.',
      'Four letters, starting with B.',
    ],
    explanation:
      'Usain Bolt ran 9.58 seconds in the 100m final at the 2009 World Championships in Berlin, shaving 0.11 seconds off his own record.',
  },
  {
    id: 'q-en-spt-7',
    topicId: 'en-sport',
    kind: 'estimate',
    tags: ['world', 'party'],
    prompt:
      'How many points is a standard maximum break in snooker (potting all 15 reds with blacks, then clearing all colors without a free ball)?',
    answer: 147,
    unit: 'pts',
    min: 50,
    max: 250,
    hints: [
      'Fifteen red-plus-black pairs equal 120 points, plus the six final colors add 27.',
      'A famous three-digit number just under 150.',
    ],
    explanation:
      "Clearing all 15 reds paired with the 7-point black (120) plus yellow through black (27) produces snooker's prized 147 maximum break.",
  },
]
