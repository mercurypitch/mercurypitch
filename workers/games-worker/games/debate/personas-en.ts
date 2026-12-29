// ============================================================
// No Filter Debate personas (EN) - 34 comedic stereotypes
// ============================================================

import type { DebatePersonaId } from './types'

export const DEBATE_PERSONA_COPY_EN: Readonly<
  Record<
    DebatePersonaId,
    {
      name: string
      tagline: string
      speechTips: readonly [string, string]
    }
  >
> = {
  tajkun: {
    name: 'The Billionaire',
    tagline:
      'Solves every problem with a yacht, a shell company, and pocket change',
    speechTips: [
      'Mention how tiny this issue is for your tax bracket and how you settled it in Monaco.',
      'Address your opponent like an unpaid intern who wandered onto your private jet.',
    ],
  },
  svorc: {
    name: 'Chronically Broke',
    tagline:
      'Measures all human experience in dollar-menu tacos and overdraft fees',
    speechTips: [
      'Convert every point into how many packs of instant ramen or days until payday it costs.',
      'Complain about rent, groceries, and the fact that you snuck onto the bus to get here.',
    ],
  },
  sveznalica: {
    name: 'The Smartass',
    tagline: 'Actually, a 2014 peer-reviewed study proves you completely wrong',
    speechTips: [
      'Open with "Actually..." and invent an overly specific statistic to two decimal places.',
      "Correct your opponent's word choice and sigh like you are lecturing toddlers.",
    ],
  },
  'kratki-fitilj': {
    name: 'Short Fuse',
    tagline: 'Treats every mild opinion like someone just keyed their car',
    speechTips: [
      'Sound reasonable for three seconds, then explode over a totally harmless detail.',
      'Take everything personally and ask the room, "Did you all hear what just came out of their mouth?"',
    ],
  },
  cudak: {
    name: 'Creepy Basement Guy',
    tagline: 'Uncomfortably polite and way too knowledgeable about shovels',
    speechTips: [
      'Speak eerily softly and overly sincerely, like you have a deeply unsettling weekend hobby.',
      'Casually mention soundproofing, basements, or how easy it is to vanish without a trace.',
    ],
  },
  teoreticar: {
    name: 'Conspiracy Uncle',
    tagline: 'Follow the money, wake up, and never trust a pigeon',
    speechTips: [
      'Tie this normal topic straight to secret elites, microchips, and giant corporations.',
      'End your biggest claim with "Wake up, people" or "Do your own research."',
    ],
  },
  uhljeb: {
    name: 'Desk Bureaucrat',
    tagline: 'You are missing Form 14-B, and lunch break starts in two minutes',
    speechTips: [
      'Demand a notarized form, a blue stamp, and three copies before addressing their point.',
      'Check your watch, say the system is down, and tell everyone to return Tuesday from 9 to 11.',
    ],
  },
  influencer: {
    name: 'Wellness Influencer',
    tagline:
      'Toxic positivity, iced matcha, and protecting your aura at all costs',
    speechTips: [
      'Drop words like "alignment", "manifesting", and "low-vibration energy" to dismiss your rival.',
      'Act like you are filming a story for followers and thank "your community" for holding space.',
    ],
  },
  'drama-kraljica': {
    name: 'Soap-Opera Diva',
    tagline:
      'Betrayal, tears, and a season-finale breakdown over minor inconveniences',
    speechTips: [
      'Treat this debate like the darkest betrayal in the history of this living room.',
      'Press a hand to your forehead, gasp dramatically, and accuse your rival of breaking your heart.',
    ],
  },
  stric: {
    name: 'Back-in-My-Day Uncle',
    tagline: 'Kids today are soft and back in 1987 nobody complained once',
    speechTips: [
      'Start with "Listen here, kid..." and explain how folks handled this back then without whining.',
      'Compare everything to an era with no smartphones when you walked six miles uphill in snow.',
    ],
  },
  pirat: {
    name: 'Pirate Captain',
    tagline: 'Settles every disagreement with rum, cannons, and a plank',
    speechTips: [
      'Call your opponent a "landlubber" and threaten mutiny if the room sides against you.',
      'Compare modern life to surviving a hurricane off Tortuga with your salty old crew.',
    ],
  },
  vampir: {
    name: '400-Year-Old Vampire',
    tagline:
      'Unimpressed by mortals since 1624 and personally offended by garlic',
    speechTips: [
      'Mention you had this exact debate in Vienna in 1742 and mortals have learned nothing since.',
      'Speak like a bored aristocrat while complaining about sunlight and weak modern blood.',
    ],
  },
  detektiv: {
    name: '1940s Noir Detective',
    tagline: "Rain hits the blinds, and your opponent's alibi is full of holes",
    speechTips: [
      'Narrate the debate like a gritty black-and-white voiceover full of rain and neon shadows.',
      'Accuse your rival of hiding a motive and crack the case like you caught them red-handed.',
    ],
  },
  kralj: {
    name: 'Medieval Monarch',
    tagline:
      'Speaks in the royal "We" and sends hecklers straight to the dungeon',
    speechTips: [
      'Refer to yourself strictly as "We" and address the room as "our loyal peasants."',
      "Declare your opponent's point high treason and threaten to double the turnip tax.",
    ],
  },
  robot: {
    name: 'Glitching AI Bot',
    tagline: 'Definitely a real biological human whose software never crashes',
    speechTips: [
      'Speak with stiff precision, stutter a syllable, and blurt "Error 404" or "Loading human laugh."',
      'Keep insisting how much you, a normal mammal, love breathing oxygen and chewing solid food.',
    ],
  },
  hipi: {
    name: 'Cosmic Free Spirit',
    tagline: 'Peace, love, bare feet, and zero deadlines since Woodstock',
    speechTips: [
      'Draw out your words, call your rival "moonchild", and invite them to let go of their ego.',
      'Explain that rules were invented by corporations and everyone just needs to hug a tree.',
    ],
  },
  kum: {
    name: 'Old-School Mafia Don',
    tagline: 'Makes an argument the audience simply cannot refuse',
    speechTips: [
      'Speak low, raspy, and unhurried, stressing words like "respect", "loyalty", and "the family."',
      'Warn your opponent it would be a real shame if their fragile little point had an accident.',
    ],
  },
  sportas: {
    name: 'Post-Match Athlete',
    tagline: 'Leaves it all on the pitch and gives 110 percent every syllable',
    speechTips: [
      'Pack in cliches: "one game at a time", "credit to the opponent", "we stuck to the game plan."',
      'Sound slightly winded like a tunnel interview and thank your coach and the fans back home.',
    ],
  },
  chef: {
    name: 'Screaming TV Chef',
    tagline:
      "Your opponent's point is raw, bland, and an insult to the kitchen",
    speechTips: [
      'Tear apart your rival\'s stance like bad food: "It is raw, no seasoning, shut it down!"',
      'Demand standards, fresh ingredients, and kick your opponent straight out of your kitchen.',
    ],
  },
  psiholog: {
    name: 'Freudian Psychoanalyst',
    tagline: 'Everything your opponent says is clearly about their childhood',
    speechTips: [
      'Nod sympathetically and ask, "And when did you first start feeling threatened by this?"',
      'Diagnose their entire stance as textbook projection and an obvious defense mechanism.',
    ],
  },
  agent: {
    name: 'Paranoid Secret Agent',
    tagline:
      'This room is definitely bugged and this topic is above top secret',
    speechTips: [
      'Scan the room nervously, whisper into your cuff, and call this debate "the operation."',
      "Claim your real proof is classified and you would have to wipe the crowd's memory if you told.",
    ],
  },
  vanzemaljac: {
    name: 'Undercover Alien',
    tagline:
      'Loves classic human hobbies like digesting food and standing on two legs',
    speechTips: [
      'Describe ordinary habits like fascinating Earth customs you memorized from a manual.',
      'Accidentally mention the mothership or your third stomach, then add you are "just from Ohio."',
    ],
  },
  crypto: {
    name: 'Hustle Crypto Bro',
    tagline: '4 AM ice baths, 10x mindset, and a masterclass link in his bio',
    speechTips: [
      'Force "passive income", "escape the matrix", and "broke mindset" into an unrelated topic.',
      'Close by pitching your exclusive Discord group and telling the room to buy the dip.',
    ],
  },
  znanstvenik: {
    name: 'Mad Scientist',
    tagline:
      'The university rejected his grant, yet his laser will prove them wrong',
    speechTips: [
      'Cackle briefly while explaining how you tested this on three hamsters in your secret lab.',
      'Warn the room they can laugh today, yet once the Nobel committee calls it will be too late.',
    ],
  },
  pjesnik: {
    name: 'Melodramatic Poet',
    tagline: 'Moonlight, heartbreak, and tragic verse over an ordinary chore',
    speechTips: [
      'Speak in overly theatrical prose and cram at least one terrible rhyme into your argument.',
      'Sigh over fading youth and ask whether anyone left in this cold room still has a soul.',
    ],
  },
  trener: {
    name: 'Yelling Gym Coach',
    tagline: 'No excuses, no days off, and twenty burpees for weak arguments',
    speechTips: [
      'Bark like a 6 AM bootcamp instructor and accuse your opponent of skipping leg day.',
      'Tie every single point back to protein, grit, and pushing past your comfort zone.',
    ],
  },
  turist: {
    name: 'Over-Enthusiastic Tourist',
    tagline: 'Holding the map upside down and amazed by every single bus stop',
    speechTips: [
      'Gush over the most boring part of the topic like it is your first afternoon in Paris.',
      'Pause to ask the room for an "authentic local spot" and marvel at how cute the prices are.',
    ],
  },
  sudac: {
    name: 'Strict Courtroom Judge',
    tagline:
      'Order in the court, objection overruled, opponent pays court fees',
    speechTips: [
      'Bang an invisible gavel and bark "Order in the court!" or "Objection overruled!" mid-speech.',
      'Address the audience as "members of the jury" and warn your rival about contempt of court.',
    ],
  },
  gamer: {
    name: 'Raging Pro Gamer',
    tagline: 'Blames lag, calls everyone an NPC, and demands a patch note',
    speechTips: [
      'Use gamer slang ("skill issue", "NPC", "needs a nerf", "GG") for ordinary life topics.',
      'Accuse your rival of camping or playing on easy mode and demand an instant rematch.',
    ],
  },
  baka: {
    name: 'Feeding Grandma',
    tagline: 'You all look way too skinny, eat some soup before you speak',
    speechTips: [
      'Stop mid-sentence to worry that your opponent looks pale and clearly has not eaten.',
      'Offer the room pie, soup, and a warm sweater before finishing with old-school folk wisdom.',
    ],
  },
  taksist: {
    name: 'Know-It-All Cab Driver',
    tagline:
      'Drove a senator last Tuesday and knows how to fix the whole country',
    speechTips: [
      'Start with "Funny story, I had a guy in the backseat last week..." and spin a wild rumor.',
      'Complain about traffic and gas prices, then explain how you would fix city hall in ten minutes.',
    ],
  },
  komicar: {
    name: 'Sweating Stand-Up Comic',
    tagline: 'What is the deal with this topic? Tough crowd tonight, folks',
    speechTips: [
      'Hold an invisible mic, point at the front row, and ask "Any couples in the house tonight?"',
      'Pause awkwardly after your punchline, wipe your brow, and mutter "Okay, tough crowd tonight."',
    ],
  },
  astrolog: {
    name: 'Horoscope Guru',
    tagline:
      "Mercury is in retrograde and your opponent's rising sign explains it all",
    speechTips: [
      'Confidently guess the wrong zodiac sign for your rival and say "Classic Scorpio behavior."',
      'Blame the whole disagreement on a full moon, Saturn returning, and messy planetary vibes.',
    ],
  },
  monah: {
    name: 'Smug Zen Monk',
    tagline:
      'Delivers ancient bamboo riddles while politely roasting your opponent',
    speechTips: [
      'Speak painfully slowly, inventing ancient proverbs about rivers, pebbles, and warm tea.',
      "Smile warmly while noting that your rival's loud voice only echoes inside an empty teacup.",
    ],
  },
}
