// ============================================================
// International Pub Quiz (EN) pack B: 34 questions across 5 topics
// ============================================================
//
// Covers en-estimates, en-inventions, en-visual, en-guinness, and en-spicy.
// Includes 11 estimates, 6 two_lies, and 9 visual image rounds using QUIZ_VISUALS.

import type { QuizQuestion } from './types'

export const QUIZ_QUESTIONS_EN_B: readonly QuizQuestion[] = [
  // 6. Wild Estimates & Numbers (7 - ALL ESTIMATE)
  {
    id: 'q-en-est-1',
    topicId: 'en-estimates',
    kind: 'estimate',
    tags: ['party', 'world'],
    prompt: 'How many keys are on a standard full-size acoustic piano?',
    answer: 88,
    unit: 'keys',
    min: 40,
    max: 140,
    hints: [
      'It combines 52 white keys and 36 black keys across just over seven octaves.',
      'A double-digit number between 80 and 95.',
    ],
    explanation:
      'A modern full-size piano has 88 keys: 52 white naturals and 36 black sharps and flats, spanning A0 to C8.',
  },
  {
    id: 'q-en-est-2',
    topicId: 'en-estimates',
    kind: 'estimate',
    tags: ['party', 'world'],
    prompt: 'How many bones are in the typical adult human skeleton?',
    answer: 206,
    unit: 'bones',
    min: 100,
    max: 400,
    hints: [
      'Babies are born with nearly 270 to 300 bones, many of which fuse as we grow.',
      'Just over 200, with more than half located in the hands and feet.',
    ],
    explanation:
      'A typical adult human has 206 bones, including 54 in the hands and 52 in the feet.',
  },
  {
    id: 'q-en-est-3',
    topicId: 'en-estimates',
    kind: 'estimate',
    tags: ['party', 'world'],
    prompt:
      'How many confirmed chemical elements sit on the current IUPAC periodic table?',
    answer: 118,
    unit: 'elements',
    min: 60,
    max: 200,
    hints: [
      'Four superheavy elements completed the seventh row in 2016, ending with Oganesson.',
      'Just under 120.',
    ],
    explanation:
      'The IUPAC periodic table lists 118 confirmed elements, from hydrogen (1) to oganesson (118).',
  },
  {
    id: 'q-en-est-4',
    topicId: 'en-estimates',
    kind: 'estimate',
    tags: ['party', 'world'],
    prompt:
      'Roughly how many kilometers long is the Panama Canal connecting the Atlantic and Pacific oceans?',
    answer: 82,
    unit: 'km',
    min: 10,
    max: 300,
    hints: [
      'It is roughly 51 miles long, less than half the length of the Suez Canal.',
      'Between 70 and 95 kilometers.',
    ],
    explanation:
      'Opened in 1914, the Panama Canal stretches approximately 82 kilometers across the Isthmus of Panama.',
  },
  {
    id: 'q-en-est-5',
    topicId: 'en-estimates',
    kind: 'estimate',
    tags: ['party', 'world', 'history'],
    prompt:
      'In what year was the world\'s first SMS text message ("Merry Christmas") sent over a mobile network?',
    answer: 1992,
    unit: 'year',
    min: 1975,
    max: 2010,
    hints: [
      'British engineer Neil Papworth typed it on a PC and sent it to a Vodafone Orbitel handset in December.',
      'Early 1990s, before mobile phones even had full texting keypads.',
    ],
    explanation:
      "Neil Papworth sent the first SMS text message on December 3, 1992 over Vodafone's UK network to executive Richard Jarvis.",
  },
  {
    id: 'q-en-est-6',
    topicId: 'en-estimates',
    kind: 'estimate',
    tags: ['party', 'world'],
    prompt:
      'How many letter tiles (including the two blanks) come in a standard English-language Scrabble set?',
    answer: 100,
    unit: 'tiles',
    min: 50,
    max: 200,
    hints: [
      'E is the most common tile with 12 copies, while Q and Z appear once each.',
      'An exact round three-digit number.',
    ],
    explanation:
      'A standard English Scrabble game contains exactly 100 tiles: 98 letter tiles plus 2 blank wildcards.',
  },
  {
    id: 'q-en-est-7',
    topicId: 'en-estimates',
    kind: 'estimate',
    tags: ['party', 'world'],
    prompt:
      'Rounded to the nearest whole number, how many Earth days does Mercury take to complete one orbit around the Sun?',
    answer: 88,
    unit: 'days',
    min: 20,
    max: 365,
    hints: [
      'As the innermost planet, a Mercurian year lasts slightly less than three Earth months.',
      'The exact same whole number as the keys on a standard piano.',
    ],
    explanation:
      'Mercury whips around the Sun in 87.97 Earth days, making its year the shortest of any planet in our solar system.',
  },

  // 7. Inventions & Firsts (6)
  {
    id: 'q-en-inv-1',
    topicId: 'en-inventions',
    kind: 'choice',
    tags: ['history', 'world'],
    prompt:
      'Which Scottish bacteriologist accidentally discovered penicillin in 1928 after noticing mold killing bacteria on an unwashed petri dish?',
    options: [
      'Louis Pasteur',
      'Alexander Fleming',
      'Joseph Lister',
      'Robert Koch',
    ],
    correctIndex: 1,
    hints: [
      "He returned from a summer holiday to his messy London lab at St Mary's Hospital.",
      'He shared the 1945 Nobel Prize in Medicine with Howard Florey and Ernst Chain.',
    ],
    explanation:
      'Alexander Fleming spotted a zone of dead Staphylococcus around Penicillium mold in September 1928, ushering in the antibiotic age.',
  },
  {
    id: 'q-en-inv-2',
    topicId: 'en-inventions',
    kind: 'two_lies',
    tags: ['history', 'party', 'world'],
    prompt:
      'Two of these invention origin stories are fake, and one is true. Which one actually happened?',
    options: [
      "Swiss engineer George de Mestral invented Velcro after inspecting burdock burrs stuck to his dog's fur under a microscope.",
      'Thomas Edison patented the steel paperclip in 1883 to organize telegraph paper strips.',
      'Bubble wrap was originally designed in 1968 as thermal lining for Apollo astronaut helmets.',
    ],
    correctIndex: 0,
    hints: [
      'Bubble wrap actually started in 1957 as an attempt to create textured plastic wallpaper.',
      'The real fastener name blends the French words "velours" (velvet) and "crochet" (hook).',
    ],
    explanation:
      'After a 1941 hunting walk in the Alps, George de Mestral copied the tiny hooks on burdock burrs to invent Velcro.',
  },
  {
    id: 'q-en-inv-3',
    topicId: 'en-inventions',
    kind: 'type',
    tags: ['history', 'world'],
    prompt:
      'What is the surname of the German goldsmith who introduced mechanical movable-type printing to Europe around 1450?',
    accepted: ['gutenberg', 'johannes gutenberg'],
    displayAnswer: 'Gutenberg',
    hints: [
      'Working in Mainz, he printed a famous 42-line Latin Bible.',
      'Starts with G and lends its name to a major free e-book archive.',
    ],
    explanation:
      "Johannes Gutenberg's press combined oil-based ink, metal alloy type, and a screw press, transforming European literacy.",
  },
  {
    id: 'q-en-inv-4',
    topicId: 'en-inventions',
    kind: 'choice',
    tags: ['history', 'world'],
    prompt:
      'Who invented the World Wide Web in 1989 while working at the CERN physics laboratory in Switzerland?',
    options: ['Vint Cerf', 'Alan Turing', 'Tim Berners-Lee', 'Linus Torvalds'],
    correctIndex: 2,
    hints: [
      'He created HTML, HTTP, and the first web browser to help scientists share documents.',
      'The British computer scientist was knighted in 2004.',
    ],
    explanation:
      'Sir Tim Berners-Lee proposed the World Wide Web in March 1989 and gave the core protocols to the public royalty-free in 1993.',
  },
  {
    id: 'q-en-inv-5',
    topicId: 'en-inventions',
    kind: 'two_lies',
    tags: ['history', 'party', 'world'],
    prompt: 'Only one of these everyday invention facts is real. Which one?',
    options: [
      'Post-it Notes were invented by a baker trying to stick cake recipes onto hot oven doors.',
      'The microwave oven was originally designed to roast coffee beans inside Italian espresso bars.',
      'The metal tin can was patented nearly fifty years before the dedicated can opener.',
    ],
    correctIndex: 2,
    hints: [
      'Percy Spencer discovered microwave heating by melting a chocolate bar near a radar magnetron.',
      'Early instructions on canned food told buyers to open tins with a hammer and chisel.',
    ],
    explanation:
      'Peter Durand patented the tin can in 1810, but Ezra Warner did not patent a dedicated lever-style can opener until 1858.',
  },
  {
    id: 'q-en-inv-6',
    topicId: 'en-inventions',
    kind: 'estimate',
    tags: ['history', 'world'],
    prompt:
      'In what year did Orville and Wilbur Wright make the first controlled, sustained powered airplane flight at Kitty Hawk?',
    answer: 1903,
    unit: 'year',
    min: 1870,
    max: 1940,
    hints: [
      'The 12-second flight took place on December 17 in North Carolina.',
      'Right at the dawn of the 20th century, in the first decade after 1900.',
    ],
    explanation:
      'On December 17, 1903, the Wright Flyer lifted off for 12 seconds and flew 36.5 meters at Kill Devil Hills near Kitty Hawk.',
  },

  // 8. Visual Round (9 - ALL IMAGE USING VALID QUIZ_VISUALS KEYS)
  {
    id: 'q-en-vis-1',
    topicId: 'en-visual',
    kind: 'image',
    tags: ['world', 'history', 'party'],
    visualId: 'vis-eiffel',
    prompt:
      'During hot Paris summers, thermal expansion of its puddle iron makes this landmark grow taller by roughly how much?',
    options: [
      { label: 'About 2 millimeters' },
      { label: 'About 15 centimeters' },
      { label: 'About 1.5 meters' },
      { label: 'It never changes height' },
    ],
    correctIndex: 1,
    hints: [
      'Metal expands predictably as temperatures climb in July and August.',
      'Roughly the length of an unsharpened wooden pencil.',
    ],
    explanation:
      'Thermal expansion can stretch the Eiffel Tower by up to 15 centimeters in summer heat compared with winter cold.',
  },
  {
    id: 'q-en-vis-2',
    topicId: 'en-visual',
    kind: 'image',
    tags: ['world', 'history'],
    visualId: 'vis-pisa',
    prompt:
      'Why did this Italian bell tower start leaning before builders even finished the third floor in the 12th century?',
    options: [
      { label: 'Soft clay and sand soil under shallow foundations' },
      { label: 'A playful tilt requested by local city leaders' },
      { label: 'A coastal hurricane during its first winter' },
      { label: 'An oversized bronze bell hung off-center' },
    ],
    correctIndex: 0,
    hints: [
      'The problem lay directly underground, where foundations were only three meters deep.',
      "Pisa's name itself traces back to a word linked to marshy land.",
    ],
    explanation:
      'The Leaning Tower of Pisa tilted during construction because its three-meter foundation rested on soft clay, fine sand, and shells.',
  },
  {
    id: 'q-en-vis-3',
    topicId: 'en-visual',
    kind: 'image',
    tags: ['world', 'history'],
    visualId: 'vis-pyramids',
    prompt:
      'When these monuments at Giza were first completed, what originally covered their smooth outer faces?',
    options: [
      { label: 'Glazed blue ceramic tiles' },
      { label: 'Hammered sheets of copper' },
      { label: 'Polished white Tura limestone' },
      { label: 'Black volcanic basalt blocks' },
    ],
    correctIndex: 2,
    hints: [
      'They gleamed so brightly in the desert sun that travelers spotted them from miles away.',
      'Much of the outer casing was later stripped for building projects in Cairo.',
    ],
    explanation:
      "The Pyramids of Giza were originally clad in smooth, polished white Tura limestone, with a small cap still visible atop Khafre's pyramid.",
  },
  {
    id: 'q-en-vis-4',
    topicId: 'en-visual',
    kind: 'image',
    tags: ['world', 'history'],
    visualId: 'vis-stonehenge',
    prompt:
      "This prehistoric monument on England's Salisbury Plain aligns closely with which annual astronomical event?",
    options: [
      { label: 'Noon on the spring equinox' },
      { label: 'Sunset on the autumn equinox' },
      { label: 'The cycle of total lunar eclipses' },
      { label: 'Sunrise on the summer solstice' },
    ],
    correctIndex: 3,
    hints: [
      'Thousands gather there every year around June 21 to watch the light align over the Heel Stone.',
      'It marks the longest day of the year in the Northern Hemisphere.',
    ],
    explanation:
      "Stonehenge's main axis points directly toward the summer solstice sunrise in one direction and the winter solstice sunset in the other.",
  },
  {
    id: 'q-en-vis-5',
    topicId: 'en-visual',
    kind: 'image',
    tags: ['world', 'history'],
    visualId: 'vis-arena',
    prompt:
      'Built in the 1st century CE, this remarkably preserved Roman amphitheatre with all four side towers intact stands in which city?',
    options: [
      { label: 'Verona, Italy' },
      { label: 'Pula, Croatia' },
      { label: 'Nimes, France' },
      { label: 'Tarragona, Spain' },
    ],
    correctIndex: 1,
    hints: [
      'It overlooks the Adriatic harbor at the southern tip of the Istrian peninsula.',
      'Today it hosts open-air concerts and a famous summer film festival.',
    ],
    explanation:
      'Pula Arena in Croatia is the sixth-largest surviving Roman amphitheatre and the only one with all four side towers preserved.',
  },
  {
    id: 'q-en-vis-6',
    topicId: 'en-visual',
    kind: 'image',
    tags: ['world', 'history', 'party'],
    visualId: 'vis-cravat',
    prompt:
      'The English word "cravat", ancestor of the modern necktie shown here, comes from 17th-century French soldiers admiring scarves worn by cavalry from which country?',
    options: [
      { label: 'Croatia' },
      { label: 'Poland' },
      { label: 'Hungary' },
      { label: 'Austria' },
    ],
    correctIndex: 0,
    hints: [
      'Parisians called the style "a la croate" during the reign of Louis XIV.',
      'Its modern name is still only a couple of letters away from "cravat".',
    ],
    explanation:
      'French courtiers adopted the knotted neckcloth worn by Croatian mercenary cavalry in the 1600s, giving the world the word "cravat".',
  },
  {
    id: 'q-en-vis-7',
    topicId: 'en-visual',
    kind: 'image',
    tags: ['world', 'party'],
    visualId: 'vis-sea-organ',
    prompt:
      'Beneath these seaside marble steps in Zadar lie 35 tuned organ pipes. What natural force plays the music?',
    options: [
      { label: 'Warm geothermal vents below the pier' },
      { label: 'Mountain winds funneled off the coast' },
      { label: 'Sea waves pushing air through underwater tubes' },
      { label: 'Solar-heated pistons inside the stone' },
    ],
    correctIndex: 2,
    hints: [
      'Passing ferries create deeper, louder chords along the waterfront.',
      'Architect Nikola Basic designed it to turn Adriatic swells into shifting harmonies.',
    ],
    explanation:
      "Zadar's Sea Organ uses incoming waves to push air through 35 polyethylene pipes tuned to traditional Dalmatian harmonies.",
  },
  {
    id: 'q-en-vis-8',
    topicId: 'en-visual',
    kind: 'image',
    tags: ['world', 'history'],
    visualId: 'vis-trams',
    prompt:
      "Electric streetcars transformed city transit in the late 19th century. Which European city opened the world's first permanent commercial electric tram line in 1881?",
    options: [
      { label: 'Vienna' },
      { label: 'Prague' },
      { label: 'Milan' },
      { label: 'Berlin (Lichterfelde)' },
    ],
    correctIndex: 3,
    hints: [
      'Werner von Siemens built the 2.4-kilometer line using electrified running rails.',
      'It opened in a southwestern suburb of the German capital on May 16, 1881.',
    ],
    explanation:
      "Siemens & Halske launched the Gross-Lichterfelde tramway in Berlin in May 1881, the world's first permanent public electric tram service.",
  },
  {
    id: 'q-en-vis-9',
    topicId: 'en-visual',
    kind: 'image',
    tags: ['world', 'party'],
    visualId: 'vis-island-brac',
    prompt:
      'This Adriatic island is known for its white limestone and the horn-shaped pebble beach Zlatni Rat, whose tip visibly shifts angle depending on what?',
    options: [
      { label: 'Monthly full-moon spring tides' },
      { label: 'Changing wind direction and sea currents' },
      { label: 'Seasonal river silt from the mainland' },
      { label: 'Annual reshaping by local fishing boats' },
    ],
    correctIndex: 1,
    hints: [
      'Its fine white pebbles constantly migrate east or west along the shore.',
      "Summer Maestral breezes and winter winds redraw the beach's point.",
    ],
    explanation:
      'Zlatni Rat on the island of Brac bends left or right over time as winds, waves, and coastal currents push its smooth pebbles.',
  },

  // 9. World Records & Oddities (6)
  {
    id: 'q-en-gui-1',
    topicId: 'en-guinness',
    kind: 'estimate',
    tags: ['guinness', 'party', 'world'],
    prompt:
      'For how many consecutive years did American farmer Charles Osborne endure the longest recorded bout of hiccups, from 1922 until 1990?',
    answer: 68,
    unit: 'years',
    min: 5,
    max: 95,
    hints: [
      'His hiccups started while weighing a hog in 1922 and stopped a year before his death.',
      'Subtract 1922 from 1990.',
    ],
    explanation:
      'Charles Osborne hiccuped continuously for 68 years, an estimated 430 million times, yet still lived a full family life in Iowa.',
  },
  {
    id: 'q-en-gui-2',
    topicId: 'en-guinness',
    kind: 'estimate',
    tags: ['guinness', 'party', 'world'],
    prompt:
      'In 1964, student Randy Gardner stayed awake for how many straight hours in a landmark sleep-deprivation study (a record Guinness later retired)?',
    answer: 264,
    unit: 'hours',
    min: 48,
    max: 480,
    hints: [
      'He stayed awake for 11 straight days without coffee or stimulants.',
      'Multiply 11 days by 24 hours.',
    ],
    explanation:
      'Randy Gardner stayed awake for 264 hours (11 days and 25 minutes) under medical observation before sleeping for 14 hours straight.',
  },
  {
    id: 'q-en-gui-3',
    topicId: 'en-guinness',
    kind: 'two_lies',
    tags: ['guinness', 'party', 'world'],
    prompt:
      'Two of these record claims are fake, and one is a verified milestone. Which one really happened?',
    options: [
      'The longest Wimbledon tennis match lasted 24 hours spread across four days.',
      'In 2012, Felix Baumgartner broke the sound barrier in freefall after jumping from 39 kilometers up.',
      'In 1986, a Swiss bakery assembled a 90-meter-tall croissant using a tower crane.',
    ],
    correctIndex: 1,
    hints: [
      'The famous 2010 Isner-Mahut marathon at Wimbledon lasted 11 hours and 5 minutes.',
      'The real feat happened over New Mexico from a helium stratosphere balloon.',
    ],
    explanation:
      'On October 14, 2012, Felix Baumgartner leaped from 38,969 meters and reached Mach 1.25 (1,357.6 km/h) before opening his chute.',
  },
  {
    id: 'q-en-gui-4',
    topicId: 'en-guinness',
    kind: 'choice',
    tags: ['guinness', 'party', 'world'],
    prompt:
      "Who initiated the first Guinness Book of Records in 1955 after a pub argument over Europe's fastest game bird?",
    options: [
      'A British railway timetable publisher',
      'Sir Hugh Beaver, managing director of the Guinness Brewery',
      'A committee of Oxford trivia captains',
      'A Dublin newspaper sports editor',
    ],
    correctIndex: 1,
    hints: [
      'He hired twin fact-checkers Norris and Ross McWhirter in London to compile it.',
      "The book shares its name with Ireland's famous dark stout.",
    ],
    explanation:
      'Sir Hugh Beaver launched the Guinness Book of Records in August 1955 as a promotional reference to settle bar debates.',
  },
  {
    id: 'q-en-gui-5',
    topicId: 'en-guinness',
    kind: 'type',
    tags: ['guinness', 'world'],
    prompt:
      'Which spotted wild cat holds the record as the fastest land animal on Earth, reaching burst speeds above 100 km/h?',
    accepted: ['cheetah', 'the cheetah'],
    displayAnswer: 'Cheetah',
    hints: [
      'Distinct black tear stripes run down its face to cut sunlight glare.',
      'Seven letters, starting with C and ending with H.',
    ],
    explanation:
      'Built with a flexible spine and semi-retractable claws for traction, the cheetah can accelerate from 0 to 100 km/h in roughly three seconds.',
  },
  {
    id: 'q-en-gui-6',
    topicId: 'en-guinness',
    kind: 'two_lies',
    tags: ['guinness', 'party', 'world'],
    prompt:
      'Which single statement about extreme natural records is actually true?',
    options: [
      'A bolt of lightning is roughly half as hot as the surface of the Sun.',
      "The deepest borehole ever drilled by humans reached Earth's liquid outer core.",
      "An adult blue whale's heart weighs roughly 180 kilograms, about the weight of a small motorcycle.",
    ],
    correctIndex: 2,
    hints: [
      "Lightning is around five times hotter than the Sun's surface, and the deepest borehole stopped at 12.26 kilometers.",
      'The Royal Ontario Museum in Toronto preserved an intact specimen of this massive organ in 2015.',
    ],
    explanation:
      'The intact blue whale heart preserved by the Royal Ontario Museum weighed roughly 180 kilograms (about 400 pounds) fresh.',
  },

  // 10. Spicy, Dating & Late-Night (6)
  {
    id: 'q-en-spy-1',
    topicId: 'en-spicy',
    kind: 'choice',
    tags: ['spicy', 'party', 'world'],
    prompt:
      'Which chemical compound in chili peppers tricks heat receptors on your tongue into feeling a burning sensation?',
    options: ['Piperine', 'Capsaicin', 'Menthol', 'Allicin'],
    correctIndex: 1,
    hints: [
      'Birds lack sensitivity to this molecule, allowing them to disperse chili seeds.',
      'Its name mirrors Capsicum, the botanical genus of chili peppers.',
    ],
    explanation:
      'Capsaicin binds to TRPV1 nerve receptors that normally detect physical heat, fooling the brain into sensing fire without burning tissue.',
  },
  {
    id: 'q-en-spy-2',
    topicId: 'en-spicy',
    kind: 'two_lies',
    tags: ['spicy', 'party', 'world', 'history'],
    prompt:
      'Two of these romance and dating claims are invented, and one is genuine history. Which one is true?',
    options: [
      'In Victorian England, resting a closed parasol on the left shoulder legally announced an engagement.',
      'Ancient Roman grooms commonly gave plain iron betrothal rings to symbolize strength and permanence.',
      'The dating app Tinder originally launched in 2009 as a college roommate matching tool.',
    ],
    correctIndex: 1,
    hints: [
      'Tinder debuted in 2012 inside Hatch Labs.',
      'Roman author Pliny the Elder wrote about this durable metal ring in his Natural History.',
    ],
    explanation:
      'Pliny the Elder recorded that Roman brides traditionally received a plain iron ring (anulus pronubus) symbolizing durability and commitment.',
  },
  {
    id: 'q-en-spy-3',
    topicId: 'en-spicy',
    kind: 'estimate',
    tags: ['spicy', 'party', 'world'],
    prompt:
      'On the Scoville heat scale, pure crystalline capsaicin sits at the very top: roughly how many million Scoville Heat Units (SHU) is it?',
    answer: 16,
    unit: 'M SHU',
    min: 1,
    max: 40,
    hints: [
      'A hot habanero sits around 0.2 to 0.35 million SHU, while pure capsaicin is dozens of times stronger.',
      'Between 12 and 20 million SHU.',
    ],
    explanation:
      'Pure isolated capsaicin measures 16 million Scoville Heat Units, setting the theoretical ceiling for chili pepper heat.',
  },
  {
    id: 'q-en-spy-4',
    topicId: 'en-spicy',
    kind: 'choice',
    tags: ['spicy', 'party', 'world'],
    prompt:
      'Why does cold milk cool chili-pepper burn far better than drinking plain water?',
    options: [
      'Milk temporarily numbs human taste buds for five minutes',
      'A milk protein called casein binds to oily capsaicin and washes it off receptors',
      'Calcium rapidly neutralizes citric acid inside pepper seeds',
      'Lactose coats the throat in an oxygen-proof barrier',
    ],
    correctIndex: 1,
    hints: [
      'Capsaicin is fat-soluble, so plain water mostly spreads the oil around your mouth.',
      'The hero is a dairy protein acting like soap on grease.',
    ],
    explanation:
      'Casein proteins in milk surround fat-soluble capsaicin molecules and lift them off tongue receptors, unlike water.',
  },
  {
    id: 'q-en-spy-5',
    topicId: 'en-spicy',
    kind: 'type',
    tags: ['spicy', 'party', 'world'],
    prompt:
      "Which northern Italian city is home to Juliet's famous stone balcony, where visitors leave thousands of love notes every year?",
    accepted: ['verona'],
    displayAnswer: 'Verona',
    hints: [
      'William Shakespeare set "Romeo and Juliet" in its streets.',
      'Six letters, starting with V and sitting in the Veneto region.',
    ],
    explanation:
      "Verona's Casa di Giulietta draws romantics from around the world, complete with a volunteer club that answers letters addressed to Juliet.",
  },
  {
    id: 'q-en-spy-6',
    topicId: 'en-spicy',
    kind: 'two_lies',
    tags: ['spicy', 'party', 'world'],
    prompt:
      'Only one of these late-night party and drink facts is real. Which one?',
    options: [
      'French law requires authentic Champagne corks to be carved from recycled Alpine pine wood.',
      'In 18th-century London, taverns were banned by Parliament from serving beer after 6 p.m. on Fridays.',
      'The word "karaoke" comes from Japanese words meaning "empty orchestra".',
    ],
    correctIndex: 2,
    hints: [
      'Champagne corks are harvested from the bark of cork oak trees, not pine.',
      'The real term blends "kara" (empty) with an abbreviation of the English word for a symphony ensemble.',
    ],
    explanation:
      'Karaoke combines Japanese "kara" (empty) and "oke" (short for okesutora, orchestra), describing backing tracks without lead vocals.',
  },
]
