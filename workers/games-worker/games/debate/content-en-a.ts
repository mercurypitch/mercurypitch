// ============================================================
// No Filter Debate prompts (EN, Part A) - Topics 1-10 (30 prompts)
// ============================================================

import type { DebatePrompt } from './types'

export const DEBATE_PROMPTS_EN_A: readonly DebatePrompt[] = [
  // 1. Food & Sacred Cows
  {
    id: 'en-food-1',
    topicId: 'en-food',
    statement:
      'Pineapple belongs on pizza, and people who hate it just have boring taste buds.',
    stanceA: 'Defend pineapple on pizza',
    stanceB: 'Ban fruit from pizza forever',
    hintsA: [
      'Sweet and salty is basic culinary science: bacon and maple syrup exist for the same reason.',
      'Tomato is literally a fruit, so your whole argument collapses on the sauce.',
      'Half the people yelling about pineapple still dip crust in ranch dressing.',
    ],
    hintsB: [
      'Warm wet fruit sitting on melted mozzarella is a violation of basic decency.',
      'Next you will put grapes on lasagna and claim it adds contrast.',
      'If a topping makes an entire Italian village weep, leave it off the dough.',
    ],
  },
  {
    id: 'en-food-2',
    topicId: 'en-food',
    statement:
      'Cereal is legally a cold soup, and anyone denying it is just afraid of the truth.',
    stanceA: 'Cereal is a soup',
    stanceB: 'Stop calling cereal soup',
    hintsA: [
      'Solid chunks floating in liquid inside a bowl eaten with a spoon: check every box.',
      'Gazpacho is cold soup and nobody loses their mind at Spanish restaurants.',
      'Milk is just dairy broth with better marketing.',
    ],
    hintsB: [
      'Soup requires cooking, seasoning, and at least one vegetable crying in a pot.',
      'Nobody on Earth wakes up at 7 AM and says "pass me the cinnamon marshmallow soup."',
      'By that logic, iced coffee with boba is a stew.',
    ],
  },
  {
    id: 'en-food-3',
    topicId: 'en-food',
    statement:
      'Ordering a well-done steak at a nice restaurant should revoke your dinner-picking rights.',
    stanceA: 'Well-done steak is a crime',
    stanceB: 'Let people eat cooked meat',
    hintsA: [
      'You just paid forty dollars to chew on a warm leather wallet.',
      'The chef is back in the kitchen weeping into a pan of butter right now.',
      'If you need ketchup to get through a ribeye, just order chicken tenders.',
    ],
    hintsB: [
      'I am paying for the plate, so I get to decide whether my dinner still has a pulse.',
      'A good chef can cook a steak well-done without turning it into shoe rubber.',
      "Food snobs policing other people's plates ruin more dinners than overcooked beef.",
    ],
  },
  // 2. Coffee & Drinks
  {
    id: 'en-coffee-1',
    topicId: 'en-coffee',
    statement:
      'Anyone ordering an iced caramel oat foam latte does not actually like coffee.',
    stanceA: 'That is a milkshake',
    stanceB: 'Sweet coffee is still coffee',
    hintsA: [
      'There are four pumps of syrup, whipped cream, and one frightened drop of espresso.',
      'Calling that coffee is like calling chocolate cake a salad because cocoa is a bean.',
      'Just own it and walk into an ice cream parlor with your head held high.',
    ],
    hintsB: [
      'Drinking bitter burnt bean water black does not make you tough, just sad.',
      'We put sugar and milk in tea for centuries and nobody filed a police report.',
      'Life is hard enough before 9 AM; let people enjoy their delicious caffeine dessert.',
    ],
  },
  {
    id: 'en-coffee-2',
    topicId: 'en-coffee',
    statement:
      'Drinking decaf coffee is completely pointless and deeply suspicious behavior.',
    stanceA: 'Decaf is a scam',
    stanceB: 'Decaf is pure flavor',
    hintsA: [
      'You paid five bucks for hot brown water that refuses to do its one job.',
      'Decaf is like buying a ticket to a rollercoaster that stays parked at the gate.',
      'If you want a warm evening drink without caffeine, tea has existed for five thousand years.',
    ],
    hintsB: [
      'Some of us actually love the taste of coffee without vibrating through the drywall at midnight.',
      "A hot cup with dessert after dinner hits the spot without ruining tomorrow's sleep.",
      'Mocking decaf is just caffeine addicts defending their shaky hands.',
    ],
  },
  {
    id: 'en-coffee-3',
    topicId: 'en-coffee',
    statement:
      'Sparkling water tastes like TV static and people only drink it to look fancy.',
    stanceA: 'Sparkling water is punishment',
    stanceB: 'Fizzy water beats flat water',
    hintsA: [
      'One sip feels like someone whispered the name of a lime from two rooms away.',
      'Water should quench thirst, not attack the roof of your mouth with angry bubbles.',
      'Nobody grew up craving spicy tap water; you trained yourself out of peer pressure.',
    ],
    hintsB: [
      'Regular water is boring; crisp bubbles turn hydration into an actual event.',
      'It kills soda cravings with zero sugar and makes every meal feel like a patio lunch.',
      'Still water is just sparkling water that gave up on its dreams.',
    ],
  },
  // 3. Airports & Travel
  {
    id: 'en-travel-1',
    topicId: 'en-travel',
    statement:
      'Airport dads who arrive four hours early for a domestic flight are the only sane people left.',
    stanceA: 'Four hours early is right',
    stanceB: 'Arriving late saves your life',
    hintsA: [
      'One broken X-ray scanner and the cool, relaxed traveler is watching their plane leave.',
      'Sitting by the gate with a pretzel and zero sweat is worth every spare minute.',
      'Nobody in human history has ever missed a flight by being too early.',
    ],
    hintsB: [
      'Sitting on an uncomfortable airport bench for three hours is voluntary prison.',
      'Gate math is simple: time it right, stroll straight onto the jet bridge, win.',
      'If you spend four hours at the terminal for a ninety-minute flight, you love fluorescent lights.',
    ],
  },
  {
    id: 'en-travel-2',
    topicId: 'en-travel',
    statement:
      'Clapping when the plane lands should come back as a global sign of gratitude.',
    stanceA: 'Clap for the pilot',
    stanceB: 'Stop clapping, it is their job',
    hintsA: [
      'Someone just guided eighty tons of aluminum out of the sky onto a strip of concrete.',
      'Nervous flyers feel real relief, and ten seconds of joy hurts nobody.',
      'People got too cynical to celebrate surviving metal-tube sky travel.',
    ],
    hintsB: [
      'Do you give a standing ovation when the city bus stops without hitting a mailbox?',
      'The pilot is behind a locked armored door and cannot hear a single clap.',
      'Nothing announces "this is my first flight ever" faster than cheering at touchdown.',
    ],
  },
  {
    id: 'en-travel-3',
    topicId: 'en-travel',
    statement:
      'Reclining your airplane seat on a daytime flight under four hours makes you the villain.',
    stanceA: 'Keep your seat upright',
    stanceB: 'The button exists to be pushed',
    hintsA: [
      'My kneecaps are already bruised and now your headrest is resting in my laptop keyboard.',
      'Those two inches of lean barely help you, yet they crush the person behind you.',
      'Read a book upright like an adult until the overnight flights.',
    ],
    hintsB: [
      'I paid for a reclining seat; blame the airline that packed us like sardines, not me.',
      'You have the exact same button on your armrest, so recline yours and restore balance.',
      "A straight 90-degree plastic slab for three hours is a chiropractor's retirement plan.",
    ],
  },
  // 4. Weddings & Parties
  {
    id: 'en-weddings-1',
    topicId: 'en-weddings',
    statement:
      'Hosting a cash bar at a wedding is an insult to every guest who bought a suit and a gift.',
    stanceA: 'Open bar or elope',
    stanceB: 'Couples owe you no free booze',
    hintsA: [
      'Guests paid for outfits, hotels, and a toaster; at least spring for house wine.',
      'Watching your uncle pull out a debit card for a lukewarm beer kills the dance floor.',
      'Cut the custom floral arch before charging friends twelve dollars for a gin and tonic.',
    ],
    hintsB: [
      'Weddings already cost the price of a small house; couples should not go broke for your tab.',
      'If you only showed up for free vodka, you were never a real friend anyway.',
      'A cash bar keeps Uncle Dave from making a speech nobody asked for at 11 PM.',
    ],
  },
  {
    id: 'en-weddings-2',
    topicId: 'en-weddings',
    statement:
      'The Irish goodbye, slipping out without telling anyone, is actually the politest way to leave a party.',
    stanceA: 'Slip out unseen and spare everyone',
    stanceB: 'Say goodbye like a grown-up',
    hintsA: [
      'Saying goodbye to twenty people turns a midnight exit into a forty-minute farewell tour.',
      'Leaving openly kills the vibe and makes five other people look at their watches.',
      'A quick thank-you text the next morning beats interrupting the host mid-sentence.',
    ],
    hintsB: [
      'Vanishing without a word makes the host wonder if you hated the party or got abducted.',
      'Walking over to say "thanks for having me" takes twelve seconds of basic manners.',
      "Ghosts haunt Victorian mansions, not your friend's Saturday housewarming.",
    ],
  },
  {
    id: 'en-weddings-3',
    topicId: 'en-weddings',
    statement:
      'Destination weddings are just a polite way of invoicing your friends for your own vacation.',
    stanceA: 'Destination weddings are selfish',
    stanceB: 'It is a holiday plus a party',
    hintsA: [
      'Nothing says "celebrate our love" like burning four vacation days and two grand on flights.',
      'You are basically grading your friendships by credit score.',
      'If you want a beach ceremony, fly there for the honeymoon after a local dinner.',
    ],
    hintsB: [
      'An invitation is not a courtroom summons; nobody is forcing you onto a plane.',
      'Getting the whole crew together in a sunny resort beats a beige hotel ballroom back home.',
      'It filters the guest list down to people who actually want to celebrate with you.',
    ],
  },
  // 5. Family Gatherings
  {
    id: 'en-family-1',
    topicId: 'en-family',
    statement:
      'Adult children should be allowed to mute the family group chat forever with zero guilt.',
    stanceA: 'Mute the family chat freely',
    stanceB: 'Stay active in the family chat',
    hintsA: [
      'Forty-seven blurred sunset photos and a forwarded hoax before noon is too much.',
      'Love does not require instant thumbs-up reactions during a work presentation.',
      'Call me if there is real news; otherwise I will check in on Sunday.',
    ],
    hintsB: [
      'One day you will miss those blurry dog pictures and over-capitalized good morning texts.',
      'Dropping one reply a day takes ten seconds and keeps your parents happy all week.',
      'You scroll memes for two hours a night; you can survive five family messages.',
    ],
  },
  {
    id: 'en-family-2',
    topicId: 'en-family',
    statement:
      'Competitive board games should be banned at family gatherings before someone flips the table.',
    stanceA: 'Ban cutthroat family board games',
    stanceB: 'Board game chaos builds bonds',
    hintsA: [
      'Every holiday truce dies the second someone buys Boardwalk and smiles.',
      'Nobody forgives the cousin who banked extra fifties while everyone went for pie.',
      'Stick to trivia or charades before Thanksgiving turns into a courtroom drama.',
    ],
    hintsB: [
      'If a family cannot survive Monopoly, it was already hanging by a thread.',
      'Trash-talking your siblings over fake hotels is the finest tradition we have.',
      'Nothing beats watching Dad read the rulebook with glasses halfway down his nose.',
    ],
  },
  {
    id: 'en-family-3',
    topicId: 'en-family',
    statement:
      "Showing up to your parents' house with empty Tupperware is not mooching, it is honoring the cook.",
    stanceA: 'Bring containers and load up',
    stanceB: "Stop raiding your parents' fridge",
    hintsA: [
      'Parents cook for an army on purpose; leaving leftovers behind would actually offend them.',
      'Taking food home guarantees Mom knows you ate at least one vegetable this week.',
      'Free lasagna is the closest thing young adults get to generational wealth.',
    ],
    hintsB: [
      'You have a full-time job and a stove; stop treating Sunday dinner like a grocery store.',
      'At least bring a dessert or wash the dishes before packing a five-day supply.',
      'Empty containers in your backpack scream "I came for the roast, not the company."',
    ],
  },
  // 6. Neighbors & Roommates
  {
    id: 'en-neighbors-1',
    topicId: 'en-neighbors',
    statement:
      'Taking your shoes off at the front door should be mandatory in every home on Earth.',
    stanceA: 'Shoes off at the door',
    stanceB: 'Keep shoes on if you want',
    hintsA: [
      'You walked through gas stations, public restrooms, and mystery puddles; keep that off my rug.',
      'Every guest gets clean slippers; nobody is catching frostbite on hardwood.',
      'My floor, my vacuum, my rules.',
    ],
    hintsB: [
      'I picked out this outfit with matching boots, not mismatched ankle socks with a hole in the toe.',
      'Handing grown guests oversized foam guest slippers kills the dinner-party mood instantly.',
      'Mopping takes five minutes after people leave; hospitality matters more than spotless tile.',
    ],
  },
  {
    id: 'en-neighbors-2',
    topicId: 'en-neighbors',
    statement:
      'Anyone who starts mowing the lawn or drilling walls before 9 AM on a weekend deserves a hefty fine.',
    stanceA: 'No power tools before 9 AM',
    stanceB: 'Early birds get chores done',
    hintsA: [
      'Saturday morning sleep is the only reward for surviving a forty-hour week.',
      'Nobody in the history of civilization had an emergency shelf that needed hanging at 7:15 AM.',
      'A leaf blower outside my bedroom window at sunrise is a declaration of neighborhood war.',
    ],
    hintsB: [
      'Try mowing a yard in blazing 2 PM summer heat and then lecture me about timing.',
      'Some people have kids, errands, and a whole weekend to pack into two short days.',
      'Buy earplugs or shut your window instead of policing the sun.',
    ],
  },
  {
    id: 'en-neighbors-3',
    topicId: 'en-neighbors',
    statement:
      'Leaving dirty pans to "soak" in the sink for three days is just laziness with good PR.',
    stanceA: 'Wash the pan right away',
    stanceB: 'Soaking is real kitchen science',
    hintsA: [
      'After hour six, you are not loosening grease; you are breeding a new swamp ecosystem.',
      'It takes ninety seconds with hot water while the stove is still warm.',
      'Every roommate who says "it is soaking" secretly hopes someone else cracks first.',
    ],
    hintsB: [
      'Scraping baked cheese off a dry pan ruins the non-stick coating and takes ten times longer.',
      'An overnight soak turns brutal scrubbing into one swipe of a sponge.',
      'Rushing straight from dinner to dish duty ruins the whole point of cooking at home.',
    ],
  },
  // 7. Traffic & Driving
  {
    id: 'en-traffic-1',
    topicId: 'en-traffic',
    statement:
      'Drivers who reverse into every parking spot are showing off and blocking the entire lot.',
    stanceA: 'Pull in forward like normal folks',
    stanceB: 'Reverse parking is superior',
    hintsA: [
      'Six cars are stuck behind you while you do a four-point turn in a hatchback.',
      'Now your trunk is pinned against a concrete wall and you cannot load your groceries.',
      'You are at a supermarket, not preparing a bank-heist getaway vehicle.',
    ],
    hintsB: [
      'Pulling straight out with full visibility prevents way more fender benders than backing out blind.',
      'Fire trucks and delivery fleets back in for safety, not vanity.',
      'Spending ten extra seconds arriving beats sweating for three minutes trying to reverse into traffic.',
    ],
  },
  {
    id: 'en-traffic-2',
    topicId: 'en-traffic',
    statement:
      'Driving all the way to the merge point in bumper-to-bumper traffic is smart, not cutting in line.',
    stanceA: 'Zipper merge to the cones',
    stanceB: 'Merge early like decent people',
    hintsA: [
      'Traffic engineers literally designed both lanes to stay full until the merge point.',
      'Leaving half a mile of empty asphalt just makes the backup twice as long for everyone.',
      'Follow the zipper rule one-for-one and the whole highway moves faster.',
    ],
    hintsB: [
      'Everyone else politely merged a mile back while you flew past them at sixty like royalty.',
      'Half the late mergers are not citing civil engineering papers; they just hate waiting.',
      'Cutting in at the last rubber cone forces ten cars to slam the brakes and starts a worse jam.',
    ],
  },
  {
    id: 'en-traffic-3',
    topicId: 'en-traffic',
    statement:
      'The front-seat passenger controls the road-trip music, and the driver gets zero veto power.',
    stanceA: 'Co-pilot owns the playlist',
    stanceB: 'Driver picks the music',
    hintsA: [
      'The driver needs both eyes on the road, not scrolling Spotify at seventy miles an hour.',
      'Shotgun comes with serious duties: snacks, directions, and keeping the car awake.',
      'If the driver picks, we are trapped listening to one niche podcast for four states.',
    ],
    hintsB: [
      'My car, my gas money, my hands on the wheel: I decide what plays through my speakers.',
      'Keep the driver happy or enjoy staring at the back of a truck at fifty miles an hour.',
      'Passenger privileges end the second you skip a classic anthem halfway through the chorus.',
    ],
  },
  // 8. Work & Office
  {
    id: 'en-office-1',
    topicId: 'en-office',
    statement:
      'Ninety percent of workplace meetings could have been a three-bullet email sent before lunch.',
    stanceA: 'Cancel almost every meeting',
    stanceB: 'Live talks solve things faster',
    hintsA: [
      'Eight salaried adults spent an hour reading slides aloud that everyone already opened.',
      'Nothing drains human will faster than a meeting scheduled to plan the next meeting.',
      'Give people their calendars back and actual work suddenly gets finished.',
    ],
    hintsB: [
      'One five-minute conversation avoids a twenty-seven-email reply-all disaster.',
      'Half the team ignores long emails anyway, then acts shocked on Friday afternoon.',
      'Live discussion catches tone and misunderstandings before someone builds the wrong thing.',
    ],
  },
  {
    id: 'en-office-2',
    topicId: 'en-office',
    statement:
      'Microwaving fish in the office breakroom should be grounds for immediate firing.',
    stanceA: 'Office fish is unforgivable',
    stanceB: 'Let coworkers eat their lunch',
    hintsA: [
      'One container of reheated salmon turns the third floor into a dockyard until Thursday.',
      'Eat it cold on a salad or bring pasta like someone who respects shared oxygen.',
      'The breakroom microwave belongs to everyone, not your personal seafood boil.',
    ],
    hintsB: [
      'Fish is healthy, affordable meal prep, and grown adults can survive ten minutes of a smell.',
      'Nobody complains when someone burns popcorn or floods the hallway with cheap cologne.',
      'Open a window and let people eat their protein without an HR trial.',
    ],
  },
  {
    id: 'en-office-3',
    topicId: 'en-office',
    statement:
      'Keeping your camera off during routine video calls is a basic right, not a sign of slacking.',
    stanceA: 'Cameras off by default',
    stanceB: 'Turn your camera on',
    hintsA: [
      'Staring at a tiny square of your own forehead for four hours a day melts your brain.',
      'I listen way better when I am not performing fake nodding for thirty colleagues.',
      'Phone calls worked for a hundred years without proving I brushed my hair.',
    ],
    hintsB: [
      'Talking to fourteen silent gray initials feels like lecturing an empty parking garage.',
      'Seeing real faces stops people from online shopping while pretending to agree.',
      'Throw on a sweatshirt, click the lens open, and join the human race for twenty minutes.',
    ],
  },
  // 9. Adulting & Red Tape
  {
    id: 'en-redtape-1',
    topicId: 'en-redtape',
    statement:
      'High schools should drop advanced trigonometry and teach taxes, leases, and basic cooking.',
    stanceA: 'Teach real life over triangles',
    stanceB: 'Keep pure math in school',
    hintsA: [
      'I can find the hypotenuse of a trapezoid, yet I had to Google how deductibles work.',
      'Nobody went broke over a cosine; millions go broke over bad credit card contracts.',
      'Graduating able to cook five cheap dinners beats memorizing formulas you forget by July.',
    ],
    hintsB: [
      'Math trains the exact logic you need so nobody scams you on that lease or loan.',
      'Tax rules change every few years, while algebra works for life and opens STEM careers.',
      'Teenagers would nap through a tax filing class just as hard as they nap through geometry.',
    ],
  },
  {
    id: 'en-redtape-2',
    topicId: 'en-redtape',
    statement:
      'Any company that lets you sign up online yet makes you call to cancel should face daily fines.',
    stanceA: 'Mandate one-click cancel by law',
    stanceB: 'Just make the quick phone call',
    hintsA: [
      'It took twelve seconds to take my card, yet quitting requires a phone maze and a fax from 1998.',
      'Forcing a retention call is hoping busy customers give up and keep paying for nothing.',
      'Equal clicks in, equal clicks out: easiest consumer law in history.',
    ],
    hintsB: [
      'Calling takes three minutes and half the time they offer you fifty percent off to stay.',
      'Speaking to a real human catches billing errors and gets refunds an automated page skips.',
      'If a two-minute phone call stops you from saving thirty bucks a month, that is on you.',
    ],
  },
  {
    id: 'en-redtape-3',
    topicId: 'en-redtape',
    statement:
      'Paper receipts should be abolished; nobody ever needed a three-foot scroll for one pack of gum.',
    stanceA: 'End paper receipts forever',
    stanceB: 'Keep paper receipts around',
    hintsA: [
      'Millions of trees die every year just to clog coat pockets and fade blank in two weeks.',
      'Your banking app already logged the exact date, store, and dollar amount.',
      'Ask for digital by default and stop handing out pharmacy novels at checkout.',
    ],
    hintsB: [
      'I do not want to give my email address to a shoe store just to return tight sneakers.',
      'Digital receipts always mean thirty promotional spam emails before you reach your car.',
      'A paper slip proves you paid without letting another company track your whole life.',
    ],
  },
  // 10. Money & Splitting Bills
  {
    id: 'en-money-1',
    topicId: 'en-money',
    statement:
      'Splitting a group dinner bill evenly when one friend ordered steak and three cocktails is robbery.',
    stanceA: 'Pay only for what you ordered',
    stanceB: 'Split evenly and keep it fun',
    hintsA: [
      "I had tap water and a side salad; I am not subsidizing Dave's lobster and espresso martinis.",
      'Separate checks take one sentence to the server and prevent three days of silent resentment.',
      'The person yelling "let\'s just split it evenly!" is always the one who ordered the priciest dish.',
    ],
    hintsB: [
      'Pulling out calculators for twenty minutes over four dollars of shared fries ruins the whole night.',
      'Over a year of dinners with good friends, the small differences balance right out.',
      'Servers bless the table that drops cards evenly instead of auditing twelve appetizers.',
    ],
  },
  {
    id: 'en-money-2',
    topicId: 'en-money',
    statement:
      'Sending a friend a payment request for under five dollars damages a friendship more than forgetting a birthday.',
    stanceA: 'Never invoice friends under five bucks',
    stanceB: 'Fairness has no minimum',
    hintsA: [
      'Getting a $2.75 request for half a bag of ice makes our hangout feel like a tax audit.',
      'Just say "you got the next coffee" like normal humans have done for centuries.',
      'If friendship comes with micro-invoices, I am going to start charging you for rides.',
    ],
    hintsB: [
      'Those "tiny" four-dollar favors add up fast when one generous friend always pays first.',
      'Quick payment apps exist so nobody feels awkward keeping a mental scoreboard.',
      'People who hate $3 requests are mysteriously never the ones picking up the tab.',
    ],
  },
  {
    id: 'en-money-3',
    topicId: 'en-money',
    statement:
      'Tip screens at self-checkout kiosks are psychological warfare and everyone should tap zero proudly.',
    stanceA: 'Tap zero with zero guilt',
    stanceB: 'Tip workers whenever you can',
    hintsA: [
      'I scanned the water bottle, bagged it myself, and now the iPad is asking for twenty percent.',
      'Flipping a screen around after handing over a cold muffin is not table service.',
      'Companies should pay real wages instead of guilting customers at every counter.',
    ],
    hintsB: [
      'The teenager behind the counter did not design the software; that dollar still helps their rent.',
      'Until base wages actually rise, punishing workers to prove a point changes nothing.',
      "Leaving a buck in the jar takes zero pain and brightens someone's shift.",
    ],
  },
]
