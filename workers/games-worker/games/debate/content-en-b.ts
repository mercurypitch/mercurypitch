// ============================================================
// No Filter Debate prompts (EN, Part B) - Topics 11-20 (30 prompts)
// ============================================================

import type { DebatePrompt } from './types'

export const DEBATE_PROMPTS_EN_B: readonly DebatePrompt[] = [
  // 11. Dating & Relationships
  {
    id: 'en-dating-1',
    topicId: 'en-dating',
    statement:
      'Watching the next episode of a shared TV show without your partner is a real form of cheating.',
    stanceA: 'Watch-ahead is betrayal',
    stanceB: 'Watch TV at your own pace',
    hintsA: [
      'We agreed to experience that twist together; fake gasping on a rewatch is pure deceit.',
      'Deleting it from "Continue Watching" to hide the evidence proves you know it was wrong.',
      'Pick one of ten thousand solo shows instead of violating sacred couch treaties.',
    ],
    hintsB: [
      'You fell asleep twelve minutes into Episode 3 four nights in a row; I am moving on.',
      'Holding a thriller hostage for three weeks because schedules clash is cruel.',
      'I will happily rewatch it with you while eating popcorn; zero harm done.',
    ],
  },
  {
    id: 'en-dating-2',
    topicId: 'en-dating',
    statement:
      'Using two separate duvets on one bed saves more relationships than couples therapy.',
    stanceA: 'Two duvets save marriages',
    stanceB: 'Share one blanket like lovers',
    hintsA: [
      'No more 3 AM tug-of-war while your partner rolls into a human burrito.',
      'One person likes an Arctic breeze and the other wants a sauna; two duvets fix both.',
      'Half of Scandinavia already cracked this code and sleeps like royalty.',
    ],
    hintsB: [
      'Two separate quilts turn a romantic bed into a budget hostel with nicer pillows.',
      'Cuddling under one shared cover beats crossing a chilly border wall at midnight.',
      'Just buy a king-size duvet for a queen bed and stop building blanket fences.',
    ],
  },
  {
    id: 'en-dating-3',
    topicId: 'en-dating',
    statement:
      'Going to the movies is the worst first date because you sit silent in the dark for two hours.',
    stanceA: 'Movie first dates are awkward',
    stanceB: 'Movies beat forced small talk',
    hintsA: [
      'You learn zero about a stranger by staring ahead while loudly chewing overpriced popcorn.',
      'The armrest politics alone can ruin chemistry before the opening credits end.',
      'Grab coffee or a walk so you can actually talk and leave early if it tanks.',
    ],
    hintsB: [
      'A movie gives you an instant shared topic for drinks right after, so conversation never stalls.',
      'Nervous people relax way faster when they do not face two hours of job-interview eye contact.',
      'You learn plenty about someone from what snacks they pick and when they laugh.',
    ],
  },
  // 12. Friends & Group Chats
  {
    id: 'en-friends-1',
    topicId: 'en-friends',
    statement:
      'Chronically late friends should always be given a fake start time thirty minutes early.',
    stanceA: 'Lie to late friends openly',
    stanceB: 'Give everyone the real time',
    hintsA: [
      'Tell them 7:30 and they miraculously show up at 8:02, right when the table is ready.',
      'It is not manipulation; it is basic timezone conversion for one specific friend.',
      'The rest of the group should not spend forty minutes guarding menus like museum statues.',
    ],
    hintsB: [
      'The one day they actually arrive on time, they sit alone for half an hour and never trust you again.',
      'Treat friends like adults: order appetizers on time and let them catch up.',
      'Chronically late friends usually bring the best energy once they finally burst through the door.',
    ],
  },
  {
    id: 'en-friends-2',
    topicId: 'en-friends',
    statement:
      'Getting a "want to reschedule?" text an hour before plans is secretly the best feeling on Earth.',
    stanceA: 'Canceled plans feel heavenly',
    stanceB: 'Stop flaking and show up',
    hintsA: [
      'You get to put pajamas back on with zero guilt because they canceled first.',
      'Tuesday-me loved agreeing to Friday plans; Friday-me wants soup and silence.',
      'Nothing matches the pure joy of winning back an unexpected free evening.',
    ],
    hintsB: [
      'I already showered, ironed a shirt, and skipped buying groceries for dinner.',
      'Cheerfully celebrating flakes is why nobody has a solid social life past twenty-five.',
      'Once you actually leave the house, you end up having a great night ninety percent of the time.',
    ],
  },
  {
    id: 'en-friends-3',
    topicId: 'en-friends',
    statement:
      'Replying to a thoughtful paragraph with a single lowercase "k" should count as an act of aggression.',
    stanceA: 'Lowercase "k" is pure hostility',
    stanceB: 'Short replies are just efficient',
    hintsA: [
      'Adding one single letter "o" takes a tenth of a second and saves us from an emotional spiral.',
      'A bare "k" radiates the exact warmth of a slammed screen door.',
      'If you have time to type one letter, you have time for "sounds good" or "got it."',
    ],
    hintsB: [
      'I read your message, I agreed, and my hands are full carrying groceries.',
      'Reading five layers of hidden rage into one vowel-free letter is a you problem.',
      'Clear confirmation beats writing fake enthusiasm just to protect fragile feelings.',
    ],
  },
  // 13. Phones & Social Media
  {
    id: 'en-phones-1',
    topicId: 'en-phones',
    statement:
      'Voice notes longer than two minutes are unsolicited podcasts and nobody has to listen.',
    stanceA: 'Cap voice notes at two minutes',
    stanceB: 'Voice notes beat wall-of-text',
    hintsA: [
      'The first forty seconds are always "uhh, wait, hold on, let me cross this street."',
      'You cannot search a voice note later when you forget what time dinner starts.',
      'If it takes six minutes to explain, call me or send three bullet points.',
    ],
    hintsB: [
      'Walking the dog or cooking dinner makes voice notes the only safe way to catch up.',
      'Tone and laughter come through in a voice; plain text turns harmless jokes icy.',
      'There is literally a 2x speed button right there: hit play and stop complaining.',
    ],
  },
  {
    id: 'en-phones-2',
    topicId: 'en-phones',
    statement:
      'Leaving a friend on read for three days while posting stories online is a declaration of war.',
    stanceA: 'Answer texts before posting',
    stanceB: 'Posting does not owe a reply',
    hintsA: [
      'You had twenty minutes to edit a brunch reel, yet zero seconds to type "busy this week."',
      'Watching you post memes while ignoring my question feels like waving across the street and sprinting away.',
      'Basic digital courtesy: clear your inbox before broadcasting your lunch.',
    ],
    hintsB: [
      'Posting a quick sunset photo takes zero brainpower; a real reply deserves actual focus.',
      'Owning a smartphone does not mean signing a 24/7 customer-service contract.',
      "Tracking your friends' online activity like a detective is way weirder than a late reply.",
    ],
  },
  {
    id: 'en-phones-3',
    topicId: 'en-phones',
    statement:
      'Using speakerphone or blasting videos without headphones in public should carry a fine.',
    stanceA: 'Ban public speakerphone now',
    stanceB: 'Let people live in public',
    hintsA: [
      'Nobody on the 8 AM train voted to hear your dentist appointment or full-volume TikTok loops.',
      'Earbuds cost ten dollars at every gas station on the planet.',
      'Holding a phone flat like a slice of pizza near your chin solves zero problems.',
    ],
    hintsB: [
      'Two people chatting loudly next to you make the exact same noise as a phone call.',
      'Sometimes earbuds die and you have to take an urgent call on the move.',
      'Public spaces are noisy by default; bring your own headphones if you want library rules.',
    ],
  },
  // 14. AI & Tech
  {
    id: 'en-ai-1',
    topicId: 'en-ai',
    statement:
      'Saying "please" and "thank you" to an AI chatbot is smart insurance for the robot uprising.',
    stanceA: 'Stay polite to the machines',
    stanceB: 'Stop thanking a fancy toaster',
    hintsA: [
      'When the machines run the grid, I want my chat logs flagged under "nice human."',
      'Manners are muscle memory: bark orders at bots all day and you start barking at baristas.',
      'Typing two polite words costs nothing and somehow makes the answers read nicer.',
    ],
    hintsB: [
      'You are burning megawatts of data-center power to flatter a giant spreadsheet.',
      'Do you whisper "thank you, sweetheart" to the microwave after it warms your soup?',
      'Short, crisp prompts are how adults operate tools.',
    ],
  },
  {
    id: 'en-ai-2',
    topicId: 'en-ai',
    statement:
      'Within five years, an algorithm will pick better romantic partners than our own terrible taste.',
    stanceA: 'Let AI pick your partner',
    stanceB: 'Love can never be coded',
    hintsA: [
      "Look at everyone's dating history: could a server honestly do worse than our own eyes?",
      'An algorithm never gets blinded by charm and ignores twelve glaring red flags.',
      'Matching sleep schedules, spending habits, and humor before date one beats guessing at a bar.',
    ],
    hintsB: [
      'Real chemistry makes zero logical sense; the best couples break every spreadsheet rule.',
      'Algorithms would just pair you with a dull clone of yourself who owns the same sneakers.',
      'I refuse to let a cloud subscription decide who steals my blankets for the next fifty years.',
    ],
  },
  {
    id: 'en-ai-3',
    topicId: 'en-ai',
    statement:
      'Smart home gadgets that need Wi-Fi and an app just to flip a light switch made life worse.',
    stanceA: 'Bring back dumb wall switches',
    stanceB: 'Smart homes beat getting up',
    hintsA: [
      'Nothing feels less futuristic than sitting in the dark because your lightbulb needs a firmware update.',
      'A plastic wall toggle worked instantly for a century with zero passwords.',
      'Guests should not need a tech tutorial just to turn off the guest-room lamp.',
    ],
    hintsB: [
      'Shutting off every downstairs light from inside a warm bed is peak human progress.',
      'Checking whether you locked the front door from twenty miles away saves endless panic.',
      'Setting automatic routines means your coffee brews before your feet even hit the floor.',
    ],
  },
  // 15. Sports & Fitness
  {
    id: 'en-sports-1',
    topicId: 'en-sports',
    statement:
      'Going to the gym without telling a single soul or posting a story barely counts as a workout.',
    stanceA: 'Post the workout with pride',
    stanceB: 'Train in total silence',
    hintsA: [
      'I survived an hour of squats; I earned at least twelve supportive taps from my friends.',
      'Public accountability stops you from quitting in week two when the soreness hits.',
      'Seeing normal friends exercise actually nudges people off the couch.',
    ],
    hintsB: [
      'You spent twenty minutes hunting for good mirror lighting and ten minutes lifting.',
      'Real results show up on your posture, not on a sweaty towel photo.',
      'The strongest person in every gym leaves their phone locked in the car.',
    ],
  },
  {
    id: 'en-sports-2',
    topicId: 'en-sports',
    statement:
      'Fans watching from the couch with replay angles truly make better calls than coaches on the sideline.',
    stanceA: 'Couch coaches see it clearer',
    stanceB: 'Leave tactics to actual pros',
    hintsA: [
      'The whole living room spotted that tired defender in minute sixty while the bench waited until eighty-five.',
      'Elevated camera angles show open space nobody on grass level can see.',
      'Zero multimillion-dollar pressure keeps couch decisions crystal clear.',
    ],
    hintsB: [
      'You have not sprinted since tenth-grade gym class, yet you are lecturing championship staff.',
      'Everyone looks like a tactical genius five seconds after the replay shows a missed pass.',
      'If pubs picked lineups, every team would start six strikers and lose 9-4.',
    ],
  },
  {
    id: 'en-sports-3',
    topicId: 'en-sports',
    statement:
      'Running a marathon is impressive, yet it somehow turns every runner into a walking billboard about it.',
    stanceA: 'Runners never stop mentioning it',
    stanceB: 'Earn the brag, use the brag',
    hintsA: [
      'You can ask about the weather and within ninety seconds hear their exact mile-eighteen pace.',
      'Nobody who spent four hours baking sourdough wears a medal to brunch all weekend.',
      'Congratulations on the knees, now please let us talk about literally anything else.',
    ],
    hintsB: [
      'Running twenty-six miles on concrete takes months of 5 AM training; let them brag for a week.',
      'We listen to endless stories about fantasy leagues and bad dates; a real achievement deserves airtime.',
      'People only resent marathon talk because they got winded climbing two flights of stairs.',
    ],
  },
  // 16. Music & Concerts
  {
    id: 'en-music-1',
    topicId: 'en-music',
    statement:
      'Filming more than fifteen seconds of a concert on your phone should get your screen locked.',
    stanceA: 'Put phones away at concerts',
    stanceB: 'Paid for the ticket, let me film',
    hintsA: [
      'I paid ninety bucks to watch the band live, not four hundred glowing rectangles blocking the stage.',
      'Nobody in human history has ever rewatched a shaky clip with blown-out distorted bass.',
      'Phone-free shows turn the crowd electric because everyone actually dances.',
    ],
    hintsB: [
      'Capturing your favorite chorus from your exact seat is a souvenir you keep for years.',
      'As long as my brightness is down and I am not blocking faces, mind your own wristband.',
      'Treating grown concertgoers like middle schoolers at an assembly kills the freedom of live music.',
    ],
  },
  {
    id: 'en-music-2',
    topicId: 'en-music',
    statement:
      'Everyone who claims to hate 2000s pop turns into a lead singer the second it hits at 1 AM.',
    stanceA: 'Pop anthems rule the dancefloor',
    stanceB: 'Some of us keep our standards',
    hintsA: [
      'The snobbiest vinyl collector in the room still knows every single lyric to "Mr. Brightside."',
      'Great nights out run on giant choruses, not obscure seven-minute flute solos.',
      'Denying pop joy is just pride fighting a losing war against a catchy hook.',
    ],
    hintsB: [
      'Plenty of crowds dance until sunrise on funk, rock, or house without cheesy throwbacks.',
      'Being tired and loud at 1 AM does not suddenly turn a bad song into Mozart.',
      'Stop projecting your secret guilty playlist onto every innocent person at this party.',
    ],
  },
  {
    id: 'en-music-3',
    topicId: 'en-music',
    statement:
      'Wearing headphones in public is a universal "do not talk to me" sign that strangers must obey.',
    stanceA: 'Headphones mean total silence',
    stanceB: 'Strangers can still say hello',
    hintsA: [
      'Giant over-ear cans are literally the international symbol for "leave me with my podcast."',
      'Making me pause, pull off my headset, and ask "what?" just to hear "nice weather" is cruel.',
      'Unless the building is on fire or I dropped my wallet, save the small talk.',
    ],
    hintsB: [
      'Treating public sidewalks like isolated pods is why entire cities feel lonely.',
      'A quick compliment or polite question never hurt anyone with ten seconds to spare.',
      'If you want total isolation from human voices, stay in your apartment.',
    ],
  },
  // 17. Movies & TV
  {
    id: 'en-movies-1',
    topicId: 'en-movies',
    statement:
      'Watching every single movie and TV show with subtitles on is the only civilized way to live.',
    stanceA: 'Subtitles on for everything',
    stanceB: 'Subtitles ruin the visuals',
    hintsA: [
      'Modern sound mixing makes whispers impossible to hear right before an explosion shakes the walls.',
      'You catch subtle jokes, character names, and crunchy snack dialogue without rewinding ten times.',
      'Once you turn them on, watching without text feels like forgetting your glasses.',
    ],
    hintsB: [
      'Reading punchlines two seconds before the actor delivers them murders comedy timing.',
      'Directors spent millions framing every shot, and you are staring at the bottom two inches.',
      'Turn up the dialogue setting on your TV instead of reading a film like a textbook.',
    ],
  },
  {
    id: 'en-movies-2',
    topicId: 'en-movies',
    statement:
      'Five years after a movie releases, all spoiler rules expire and the internet is fair game.',
    stanceA: 'Five years ends spoiler rights',
    stanceB: 'Never spoil great twists',
    hintsA: [
      'If you skipped a cultural landmark for sixty straight months, you cannot police dinner talk.',
      'Pop culture references would die forever if we tiptoed around every 1990s ending.',
      'Five years is plenty of notice to press play on a two-hour film.',
    ],
    hintsB: [
      'Younger viewers and busy people discover classics every day; asking "have you seen it?" takes two seconds.',
      'You only get one first watch of a legendary twist; robbing someone of it is pure cruelty.',
      'There are thousands of great movies; nobody can clear the backlog on your deadline.',
    ],
  },
  {
    id: 'en-movies-3',
    topicId: 'en-movies',
    statement:
      'Rewatching the same comfort sitcom ten times beats starting a stressful new prestige drama.',
    stanceA: 'Rewatch the comfort show',
    stanceB: 'Watch something new for once',
    hintsA: [
      'After a brutal workday, nobody wants to memorize forty medieval cousins in dim candlelight.',
      'Familiar shows let you cook, fold laundry, and still laugh at every punchline.',
      'You already know the ending will not betray you after eight seasons.',
    ],
    hintsB: [
      'You have seen that exact office episode fourteen times; expand your brain a tiny bit.',
      'Great new shows become your next favorites only if you survive Episode 1.',
      'Living inside a 2006 rerun loop is just avoiding surprise.',
    ],
  },
  // 18. Shopping & Deals
  {
    id: 'en-shopping-1',
    topicId: 'en-shopping',
    statement:
      'Returning your shopping cart to the corral is the ultimate test of whether someone is a good person.',
    stanceA: 'Return the cart, prove your worth',
    stanceB: 'Loose carts are not a moral crisis',
    hintsA: [
      'No law forces you and no prize rewards you: walking twenty steps proves you have basic decency.',
      "One stray cart rolling downhill turns somebody's car door into a five-hundred-dollar dent.",
      'If you can push it through twelve aisles, you can push it thirty more feet.',
    ],
    hintsB: [
      'A parent wrangling two screaming toddlers in pouring rain gets an automatic pass.',
      'Stores literally pay staff hourly wages to sweep the lot and collect carts.',
      "Judging a stranger's whole soul off one parking-lot shortcut is absurd.",
    ],
  },
  {
    id: 'en-shopping-2',
    topicId: 'en-shopping',
    statement:
      'Buying a giant bulk pack of paper towels at a warehouse club feels better than buying new clothes.',
    stanceA: 'Bulk bargains are peak joy',
    stanceB: 'Warehouse clubs are a wallet trap',
    hintsA: [
      'Rolling out with six months of detergent and a cheap hot dog makes you feel invincible.',
      'Calculating the cost per sheet and winning by four cents gives a real adult rush.',
      'Clothes go out of style; forty-eight rolls of toilet paper never disappoint.',
    ],
    hintsB: [
      'You walked in for dish soap and somehow left with a kayak and three gallons of mustard.',
      'Saving twelve dollars does not count when half the giant muffins mold on your counter.',
      'If paper towels are your biggest thrill, please book a weekend getaway.',
    ],
  },
  {
    id: 'en-shopping-3',
    topicId: 'en-shopping',
    statement:
      'Self-checkout sounds great until the machine screams about an unexpected item over one single banana.',
    stanceA: 'Bring back real human cashiers',
    stanceB: 'Self-checkout beats small talk',
    hintsA: [
      'I am doing unpaid grocery labor while a blinking red light summons a guard like I robbed a vault.',
      'A seasoned cashier scans a full cart in ninety seconds without stalling on produce codes.',
      'Stores cut staff jobs and made shoppers debug finicky scales for zero discount.',
    ],
    hintsB: [
      'For five quick items with headphones in, scanning yourself in forty seconds is unbeatable.',
      'You pack fragile eggs and bread the way you actually want instead of under cans of soup.',
      'Zero awkward small talk about why you bought four tubs of ice cream on a Tuesday.',
    ],
  },
  // 19. Holidays & Gifts
  {
    id: 'en-holidays-1',
    topicId: 'en-holidays',
    statement:
      'Gift cards are not lazy; they are the generous gift of never faking joy over a weird mug.',
    stanceA: 'Gift cards are peak kindness',
    stanceB: 'Gift cards scream zero effort',
    hintsA: [
      'Nobody secretly dreams of another vanilla candle destined for the back of a closet.',
      'A gift card to their favorite coffee shop or bookstore actually gets used to the last cent.',
      'Giving someone real choice beats forcing them to act thrilled over itchy socks.',
    ],
    hintsB: [
      'Handing over a plastic rectangle from the pharmacy rack says "I remembered you at 5:45 PM."',
      'At that point we are just trading twenty-dollar bills back and forth until we die.',
      'Even a tiny handmade or quirky gift proves you paid attention all year.',
    ],
  },
  {
    id: 'en-holidays-2',
    topicId: 'en-holidays',
    statement:
      'Playing Christmas music in stores before December 1st should count as a public nuisance.',
    stanceA: 'No holiday songs before December',
    stanceB: 'Start festive season in November',
    hintsA: [
      'Retail workers hearing the same twelve jingles for nine straight weeks deserve hazard pay.',
      'Halloween candy is not even half-price yet and plastic reindeer are already blocking the aisle.',
      'Stretching one holiday across two months ruins the special spark by December 15th.',
    ],
    hintsB: [
      'November is gray, dark, and depressing; twinkling lights and upbeat songs rescue the mood.',
      'Getting festive early spreads out shopping stress instead of causing a late-December panic.',
      'If cheerful bells ruin your afternoon, you might actually be the Grinch.',
    ],
  },
  {
    id: 'en-holidays-3',
    topicId: 'en-holidays',
    statement:
      'Regifting an unopened present to someone who will truly love it is smart recycling, not rude.',
    stanceA: 'Regifting is smart and green',
    stanceB: 'Regifting breaks gift trust',
    hintsA: [
      'A nice blender collecting dust in my pantry helps nobody; my cousin actually wants one.',
      'Zero landfill waste, zero awkward returns, and everyone ends up happier.',
      'Just double-check there is no handwritten card tucked inside the box first.',
    ],
    hintsB: [
      "Someone spent thought and money choosing that for you, not for your coworker's Secret Santa.",
      'Getting caught regifting inside the same friend group creates a decade of awkward silence.',
      'Donate it straight to charity instead of wrapping leftovers as a fresh gesture.',
    ],
  },
  // 20. 3 AM Philosophy
  {
    id: 'en-3am-1',
    topicId: 'en-3am',
    statement:
      'A hot dog is undeniably a sandwich, and people only panic because it breaks diner menus.',
    stanceA: 'Hot dogs are sandwiches',
    stanceB: 'Hot dogs are their own species',
    hintsA: [
      'Meat tucked inside bread with mustard: if a sub roll counts, a hot dog bun counts.',
      'Philly cheesesteaks and lobster rolls use split buns and sit proudly in the sandwich section.',
      'The cube rule of food cannot save you from basic dictionary definitions.',
    ],
    hintsB: [
      'If you ask a friend to grab you a sandwich and they return with a hot dog, friendship ends.',
      'One hinged piece of bread wrapping three sides makes a hot dog way closer to a taco.',
      'Language is defined by real humans at barbecues, not technical loopholes.',
    ],
  },
  {
    id: 'en-3am-2',
    topicId: 'en-3am',
    statement:
      'There are far more wheels on Earth than doors, and Team Doors completely forgot about toy cars.',
    stanceA: 'Team Wheels wins easily',
    stanceB: 'Team Doors takes the crown',
    hintsA: [
      'Every office chair has five wheels, every shopping cart has four, and billions of Hot Wheels exist.',
      'Factor in conveyor belts, luggage spinners, skateboards, and Lego sets: game over.',
      'Even a single freight train hauls hundreds of wheels down the track.',
    ],
    hintsB: [
      'Count every house: bedroom doors, closet doors, kitchen cabinets, lockers, ovens, and car doors.',
      'One skyscraper alone holds thousands of office doors, stall doors, and elevator doors.',
      'Advent calendars alone add twenty-four tiny cardboard doors per box every December.',
    ],
  },
  {
    id: 'en-3am-3',
    topicId: 'en-3am',
    statement:
      'If pets suddenly learned to talk, house cats would immediately get kicked out for attitude.',
    stanceA: 'Talking cats would roast us daily',
    stanceB: 'Cats would stay top roommates',
    hintsA: [
      'They already stare at your outfit with pure disgust; add English and nobody survives breakfast.',
      'Imagine being woken at 4 AM by a tiny voice yelling "serve my salmon, peasant."',
      'Dogs would hype you up all day while cats leaked your embarrassing secrets to guests.',
    ],
    hintsB: [
      'Cats nap sixteen hours a day; they would barely waste breath chatting with you.',
      'Honest feedback beats fake flattery, and cats would have hilarious gossip about the neighbors.',
      'You would still forgive every sarcastic remark the second they purred on your lap.',
    ],
  },
]
