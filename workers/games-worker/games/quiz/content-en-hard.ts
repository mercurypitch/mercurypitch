// ============================================================
// International Pub Quiz (EN) hard pack: 24 sharp pub-quiz-pro questions
// ============================================================
//
// All questions carry the 'hard' tag plus relevant domain tags ('world',
// 'history', 'party', 'guinness', 'spicy') across choice, type, estimate,
// and two_lies formats.

import type { QuizQuestion } from './types'

export const QUIZ_QUESTIONS_EN_HARD: readonly QuizQuestion[] = [
  {
    id: 'q-en-hrd-1',
    topicId: 'en-world',
    kind: 'choice',
    tags: ['hard', 'world', 'history'],
    prompt:
      "Which 1648 diplomatic settlement ended the Thirty Years' War in Europe and laid foundations for modern state sovereignty?",
    options: [
      'Treaty of Utrecht',
      'Peace of Westphalia',
      'Treaty of Tordesillas',
      'Congress of Vienna',
    ],
    correctIndex: 1,
    hints: [
      'Negotiated over several years in the German cities of Munster and Osnabruck.',
      'Named after the northwestern German region where those cities sit.',
    ],
    explanation:
      "Signed in October 1648, the Peace of Westphalia ended both the Thirty Years' War and the Eighty Years' War, shaping international law.",
  },
  {
    id: 'q-en-hrd-2',
    topicId: 'en-world',
    kind: 'type',
    tags: ['hard', 'world'],
    prompt:
      'Alongside Liechtenstein, which Central Asian nation is the only other doubly landlocked country in the world?',
    accepted: ['uzbekistan'],
    displayAnswer: 'Uzbekistan',
    hints: [
      'Every country it borders is itself landlocked, requiring at least two border crossings to reach an open ocean.',
      'Home to the historic Silk Road cities of Samarkand and Bukhara.',
    ],
    explanation:
      'Uzbekistan is surrounded entirely by five landlocked neighbors: Kazakhstan, Kyrgyzstan, Tajikistan, Afghanistan, and Turkmenistan.',
  },
  {
    id: 'q-en-hrd-3',
    topicId: 'en-inventions',
    kind: 'choice',
    tags: ['hard', 'world', 'history'],
    prompt:
      "Which 19th-century mathematician wrote the first published algorithm intended for Charles Babbage's proposed Analytical Engine?",
    options: ['Emmy Noether', 'Sophie Germain', 'Ada Lovelace', 'Grace Hopper'],
    correctIndex: 2,
    hints: [
      'Her 1843 notes included a step-by-step method for computing Bernoulli numbers.',
      'She was the only legitimate child of poet Lord Byron.',
    ],
    explanation:
      "Ada Lovelace foresaw that Babbage's machine could manipulate symbols beyond pure arithmetic and published its first algorithm in 1843.",
  },
  {
    id: 'q-en-hrd-4',
    topicId: 'en-estimates',
    kind: 'estimate',
    tags: ['hard', 'world', 'history'],
    prompt:
      'In what year did King John of England seal the Magna Carta at Runnymede?',
    answer: 1215,
    unit: 'year',
    min: 1000,
    max: 1500,
    hints: [
      'Rebellious English barons forced the royal charter on June 15 in the early 13th century.',
      'Exactly 800 years before 2015.',
    ],
    explanation:
      'Sealed at Runnymede on June 15, 1215, Magna Carta established that even the monarch was bound by the rule of law.',
  },
  {
    id: 'q-en-hrd-5',
    topicId: 'en-absurd',
    kind: 'two_lies',
    tags: ['hard', 'history', 'world', 'party'],
    prompt:
      'Only one of these surprising historical timelines is true. Which one?',
    options: [
      'Teaching at Oxford University was already documented more than two centuries before the Aztecs founded Tenochtitlan.',
      'Julius Caesar and Cleopatra visited the Great Pyramid of Giza shortly after the Roman Colosseum opened.',
      'Johannes Gutenberg built his printing press after Britain established its first colony in Australia.',
    ],
    correctIndex: 0,
    hints: [
      'The Colosseum opened in 80 CE, over a century after Caesar died, and Gutenberg worked around 1450.',
      'Scholars were teaching at Oxford by 1096, whereas Tenochtitlan was founded in 1325.',
    ],
    explanation:
      'Evidence of teaching at Oxford dates back to 1096, making it over 225 years older than the Aztec capital Tenochtitlan (founded 1325).',
  },
  {
    id: 'q-en-hrd-6',
    topicId: 'en-food',
    kind: 'choice',
    tags: ['hard', 'world'],
    prompt:
      "Which blue-veined French cheese must legally be made from sheep's milk and aged inside the natural limestone caves of Combalou?",
    options: ['Gorgonzola', 'Stilton', 'Roquefort', 'Danablu'],
    correctIndex: 2,
    hints: [
      "Its three competitors listed here are all made with cow's milk.",
      "It earned France's very first Appellation d'Origine protection in 1925.",
    ],
    explanation:
      "Roquefort is crafted from raw Lacaune sheep's milk and ripened by Penicillium roqueforti mold in the breezy Combalou caves of Aveyron.",
  },
  {
    id: 'q-en-hrd-7',
    topicId: 'en-inventions',
    kind: 'type',
    tags: ['hard', 'world'],
    prompt:
      'Which chemical element with the highest melting point of all pure metals uses the symbol W after the mineral wolframite?',
    accepted: ['tungsten', 'wolfram'],
    displayAnswer: 'Tungsten',
    hints: [
      'Its name means "heavy stone" in Swedish.',
      'Long used for incandescent lightbulb filaments because it melts above 3,400 degrees Celsius.',
    ],
    explanation:
      'Tungsten (atomic number 74, symbol W) melts at 3,422 degrees Celsius, the highest melting point of any pure metallic element.',
  },
  {
    id: 'q-en-hrd-8',
    topicId: 'en-world',
    kind: 'choice',
    tags: ['hard', 'world'],
    prompt:
      'Which windswept strait separates the North and South Islands of New Zealand?',
    options: ['Bass Strait', 'Cook Strait', 'Torres Strait', 'Foveaux Strait'],
    correctIndex: 1,
    hints: [
      'Wellington sits on its northern shore, only 22 kilometers across at its narrowest point.',
      'Named after the British explorer who first sailed through it in 1770.',
    ],
    explanation:
      "Cook Strait divides New Zealand's two main islands and connects the Tasman Sea to the South Pacific Ocean.",
  },
  {
    id: 'q-en-hrd-9',
    topicId: 'en-estimates',
    kind: 'estimate',
    tags: ['hard', 'world', 'history'],
    prompt:
      "How many plays were collected in William Shakespeare's First Folio, published in 1623?",
    answer: 36,
    unit: 'plays',
    min: 10,
    max: 80,
    hints: [
      'Divided into 14 comedies, 10 histories, and 12 tragedies; Pericles was left out.',
      'A neat multiple of 12 between 30 and 45.',
    ],
    explanation:
      'Compiled by actors John Heminges and Henry Condell in 1623, the First Folio preserved 36 plays, 18 of which had never been printed before.',
  },
  {
    id: 'q-en-hrd-10',
    topicId: 'en-pop',
    kind: 'choice',
    tags: ['hard', 'world', 'history'],
    prompt:
      'Which Baroque composer published the "Goldberg Variations" in 1741 as an aria followed by thirty keyboard variations?',
    options: [
      'Wolfgang Amadeus Mozart',
      'Johann Sebastian Bach',
      'Joseph Haydn',
      'George Frideric Handel',
    ],
    correctIndex: 1,
    hints: [
      'Written for a two-manual harpsichord and famously recorded twice by pianist Glenn Gould.',
      'He spent his final decades as cantor at St. Thomas Church in Leipzig.',
    ],
    explanation:
      'Johann Sebastian Bach published the Goldberg Variations (BWV 988) in 1741, one of the summit works of Baroque keyboard music.',
  },
  {
    id: 'q-en-hrd-11',
    topicId: 'en-world',
    kind: 'type',
    tags: ['hard', 'world', 'history'],
    prompt:
      'Which ancient Egyptian port city housed the greatest library of the Hellenistic world, founded under the Ptolemaic dynasty?',
    accepted: ['alexandria', 'library of alexandria'],
    displayAnswer: 'Alexandria',
    hints: [
      'It was also home to the towering Pharos lighthouse, one of the Seven Wonders.',
      'Named after the Macedonian conqueror who founded the city in 331 BCE.',
    ],
    explanation:
      'Founded by Alexander the Great, Alexandria became the intellectual capital of the Mediterranean under the Ptolemaic rulers.',
  },
  {
    id: 'q-en-hrd-12',
    topicId: 'en-guinness',
    kind: 'two_lies',
    tags: ['hard', 'world', 'guinness', 'party'],
    prompt:
      'Two of these physics and astronomy claims are false, and one is true. Which one holds up?',
    options: [
      'Sound waves travel faster through dry sea-level air than through liquid ocean water.',
      "One full sidereal rotation (day) on Venus lasts longer than Venus's entire orbit (year) around the Sun.",
      'Hot water can never freeze faster than colder water under any laboratory setup.',
    ],
    correctIndex: 1,
    hints: [
      'Sound moves over four times faster in water than air, and the Mpemba effect contradicts the third claim.',
      "Earth's nearest planetary neighbor spins slowly backward on its axis.",
    ],
    explanation:
      'Venus takes about 243 Earth days to rotate once on its axis, compared with just 224.7 Earth days to complete one orbit of the Sun.',
  },
  {
    id: 'q-en-hrd-13',
    topicId: 'en-sport',
    kind: 'choice',
    tags: ['hard', 'world', 'history'],
    prompt:
      "Which country hosted and won the inaugural FIFA Men's World Cup in July 1930?",
    options: ['Argentina', 'Italy', 'Brazil', 'Uruguay'],
    correctIndex: 3,
    hints: [
      'All matches were staged in Montevideo, including the final at Estadio Centenario.',
      'It defeated neighbor Argentina 4-2 in the final after winning Olympic football gold in 1924 and 1928.',
    ],
    explanation:
      'Uruguay hosted 13 invited teams in 1930 to mark its constitutional centenary and beat Argentina 4-2 in the final.',
  },
  {
    id: 'q-en-hrd-14',
    topicId: 'en-pop',
    kind: 'type',
    tags: ['hard', 'world', 'history'],
    prompt:
      'What is the surname of the Dutch Post-Impressionist painter who created "The Starry Night" in June 1889 in Saint-Remy-de-Provence?',
    accepted: ['van gogh', 'vincent van gogh', 'gogh'],
    displayAnswer: 'Van Gogh',
    hints: [
      'He painted the swirling night sky from the east-facing window of his asylum room.',
      'First name Vincent.',
    ],
    explanation:
      'Vincent van Gogh painted The Starry Night in June 1889; it has been in the Museum of Modern Art in New York since 1941.',
  },
  {
    id: 'q-en-hrd-15',
    topicId: 'en-inventions',
    kind: 'choice',
    tags: ['hard', 'world', 'history'],
    prompt:
      "Which ancient Greek scholar calculated Earth's circumference around 240 BCE by comparing midday shadows in Syene and Alexandria?",
    options: ['Archimedes', 'Eratosthenes', 'Euclid', 'Ptolemy'],
    correctIndex: 1,
    hints: [
      'He served as chief librarian at the Great Library of Alexandria.',
      'He also devised a famous prime-number sieve still taught in math classes.',
    ],
    explanation:
      "Using solstice shadow angles and the overland distance between Syene and Alexandria, Eratosthenes estimated Earth's circumference with remarkable accuracy.",
  },
  {
    id: 'q-en-hrd-16',
    topicId: 'en-estimates',
    kind: 'estimate',
    tags: ['hard', 'world', 'history'],
    prompt:
      'In what year did French soldiers uncover the Rosetta Stone in Egypt, providing the key to deciphering ancient hieroglyphs?',
    answer: 1799,
    unit: 'year',
    min: 1650,
    max: 1920,
    hints: [
      "Found during Napoleon Bonaparte's Egyptian campaign while rebuilding Fort Julien.",
      'The very final year of the 18th century.',
    ],
    explanation:
      'French officer Pierre-Francois Bouchard recognized the trilingual stele on July 15, 1799 near the town of Rashid (Rosetta).',
  },
  {
    id: 'q-en-hrd-17',
    topicId: 'en-world',
    kind: 'two_lies',
    tags: ['hard', 'world', 'party'],
    prompt:
      'Two of these counterintuitive map claims are false, and one is strictly true. Which one?',
    options: [
      'Rome lies further south in latitude than New York City.',
      'Ships crossing the Panama Canal from the Atlantic to the Pacific sail straight due west.',
      'Reno, Nevada lies further west in longitude than Los Angeles, California.',
    ],
    correctIndex: 2,
    hints: [
      "Rome sits around 41.9 degrees north versus New York's 40.7 degrees north, and the Panama Canal angles southeast.",
      "California's coastline bends sharply eastward south of San Francisco.",
    ],
    explanation:
      'Reno sits near 119.8 degrees west while Los Angeles lies near 118.2 degrees west, placing inland Nevada further west than LA.',
  },
  {
    id: 'q-en-hrd-18',
    topicId: 'en-food',
    kind: 'choice',
    tags: ['hard', 'world'],
    prompt:
      'Which single botanical ingredient must legally provide the predominant flavor in true gin?',
    options: ['Coriander seed', 'Angelica root', 'Juniper berry', 'Orris root'],
    correctIndex: 2,
    hints: [
      'Its name derives from the Dutch "genever" and French "genievre".',
      'Actually a purple-blue seed cone from an evergreen shrub, giving a crisp pine note.',
    ],
    explanation:
      "While distillers layer citrus peel, coriander, and roots, both EU and US regulations require juniper berries as gin's dominant flavor.",
  },
  {
    id: 'q-en-hrd-19',
    topicId: 'en-sport',
    kind: 'type',
    tags: ['hard', 'world', 'history'],
    prompt:
      'What is the surname of the 14-year-old Romanian gymnast who scored the first perfect 10.0 in Olympic history at Montreal in 1976?',
    accepted: ['comaneci', 'nadia comaneci'],
    displayAnswer: 'Comaneci',
    hints: [
      'The Swiss-built stadium scoreboard was only programmed for three digits and displayed "1.00".',
      'First name Nadia; eight-letter surname starting with C.',
    ],
    explanation:
      'Nadia Comaneci earned seven perfect 10.0 scores at the 1976 Montreal Olympics, beginning on the uneven bars.',
  },
  {
    id: 'q-en-hrd-20',
    topicId: 'en-inventions',
    kind: 'choice',
    tags: ['hard', 'world', 'history'],
    prompt:
      "Which astronomer first observed Jupiter's four largest moons through a telescope in January 1610, challenging the Earth-centered cosmos?",
    options: [
      'Johannes Kepler',
      'Tycho Brahe',
      'Galileo Galilei',
      'Christiaan Huygens',
    ],
    correctIndex: 2,
    hints: [
      'Io, Europa, Ganymede, and Callisto are still named after him.',
      'He published the discovery weeks later in his treatise "Sidereus Nuncius".',
    ],
    explanation:
      "Galileo Galilei tracked Jupiter's four major moons in Padua in January 1610, providing direct proof that not all celestial bodies orbit Earth.",
  },
  {
    id: 'q-en-hrd-21',
    topicId: 'en-world',
    kind: 'choice',
    tags: ['hard', 'world', 'history'],
    prompt:
      'Which strategic city served as the imperial capital of the Byzantine Empire for over a thousand years until its fall in 1453?',
    options: ['Antioch', 'Thessaloniki', 'Constantinople', 'Alexandria'],
    correctIndex: 2,
    hints: [
      'Emperor Constantine consecrated it on the Bosphorus Strait in 330 CE.',
      'Today it is known as Istanbul.',
    ],
    explanation:
      'Constantinople stood as the seat of the Eastern Roman (Byzantine) Empire from 330 CE until Ottoman forces captured it in May 1453.',
  },
  {
    id: 'q-en-hrd-22',
    topicId: 'en-spicy',
    kind: 'two_lies',
    tags: ['hard', 'history', 'spicy', 'party'],
    prompt:
      'Only one of these historical facts about drinks and nightlife is true. Which one?',
    options: [
      'During US Prohibition, Paris temporarily banned jazz clubs for five years in diplomatic solidarity.',
      "Bavaria's 1516 Reinheitsgebot beer law originally listed only water, barley, and hops because yeast was not yet understood.",
      'Coffee remained completely unknown in Europe until British traders imported beans from Brazil in 1790.',
    ],
    correctIndex: 1,
    hints: [
      'Paris welcomed American jazz musicians during Prohibition, and Venice had coffeehouses in the 1600s.',
      'Louis Pasteur did not explain fermentation microorganisms until the 19th century.',
    ],
    explanation:
      'Enacted on April 23, 1516 in Ingolstadt, the Reinheitsgebot restricted brewing ingredients to water, barley, and hops; yeast was added centuries later.',
  },
  {
    id: 'q-en-hrd-23',
    topicId: 'en-estimates',
    kind: 'estimate',
    tags: ['hard', 'world', 'guinness'],
    prompt:
      'How many meters above sea level is Uhuru Peak, the summit of Mount Kilimanjaro and the highest point in Africa?',
    answer: 5895,
    unit: 'm',
    min: 3000,
    max: 8000,
    hints: [
      "Standing in northeastern Tanzania, it is the world's tallest free-standing mountain.",
      'Just over 100 meters shy of 6,000 meters.',
    ],
    explanation:
      'Mount Kilimanjaro rises to 5,895 meters (19,341 feet), towering nearly 4,900 meters above its surrounding plateau.',
  },
  {
    id: 'q-en-hrd-24',
    topicId: 'en-world',
    kind: 'type',
    tags: ['hard', 'world'],
    prompt:
      'Which coastal South American desert in northern Chile is widely recognized as the driest non-polar desert on Earth?',
    accepted: [
      'atacama',
      'atacama desert',
      'the atacama',
      'the atacama desert',
    ],
    displayAnswer: 'Atacama',
    hints: [
      'Its crystal-clear high-altitude skies host major astronomical observatories like ALMA.',
      'Seven letters, starting and ending with A.',
    ],
    explanation:
      "Blocked from moisture by the Andes and the cold Humboldt Current, parts of Chile's Atacama Desert go decades without measurable rain.",
  },
]
