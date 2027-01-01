// ============================================================
// The Map, the messages: every room, and the one to start in
// ============================================================
//
// TRANSLATOR NOTE. The last screen of the website's welcome: a grid of cards,
// one for each room of the website, with a painted cover. The room that suits
// the visitor's voice comes first, and its card says why. Under the cards are
// a few more rooms, the button that closes the welcome and, for some, a line
// about the launch gift or the free account. One can open the Map again at
// any time.
//
// A card has to tell somebody new what the room is before it says what one
// does in it, in words a beginner knows. The names of most rooms come from
// src/lib/tab-names.messages.ts, and the title over the cards is the one over
// the rooms on Home (`heading`, destination-gallery.messages.ts).
//
//   The Ascent   a course of seven weeks, a climb with a stop a week
//   the gift     a few songs free for a new account: a song is taken apart
//                into the voice and the band, and a long one uses up more
//                than one, so any number above one is "up to"
//                (src/lib/launch-gift.messages.ts)
//
// Names, kept as they are: Karaoke, Voice Mirror.
//
// The owner of the website may change any of these lines. Each is written
// once, here.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The top ──
  // Small, over the title.
  yourMap: 'Your map',
  // Under the title. "Runs on your own device": the work is done on the
  // visitor's computer or phone. Nothing is locked: no room costs money or
  // waits for another.
  everythingFree:
    "Everything here is free and runs on your own device. Start where we've pointed you, or go anywhere you like: nothing is locked.",

  // ── The cards ──
  // The one room whose card has a name of its own. Every other card has the
  // name its page has in the menu, from tab-names.messages.ts.
  ascent: 'The Ascent',
  // What each room is, and then what one does there. `practice` is the page to
  // sing on, "Singing" in the menu.
  roomLine: select({
    practice:
      'The live singing stage: every note you sing, drawn and scored as it happens.',
    // The number is how many drills there are, and a test holds it to them.
    exercises:
      'A library of twenty-one short drills for range, agility, intervals and control.',
    ascent: 'A seven-week guided course: one themed week at a time.',
    karaoke:
      'Your own songs turned into karaoke: the vocal split out, with lyrics and scoring.',
    // The code opens the room to whoever has it.
    jam: 'A shared room for singing together in real time. Send someone the code.',
    // "Tone" is the color of a voice.
    analysis:
      'A plain-language read of your voice: where your pitch went, how steady you held it, and what your tone is made of.',
  }),
  // On the first card, in a small pill beside the room's name: start here.
  firstStop: 'Your first stop',
  // On the same card, after the room's name and a dot, "The Ascent · Range
  // week": the week of the course that is about singing higher and lower. In
  // its place may stand an exercise, by its own name.
  rangeWeek: 'Range week',
  // Why that room, under what the room is. From what was just measured, said
  // as a friendly teacher would, and never a judgment. The plan, which comes
  // before the Map, says it too.
  reason: select({
    // Nothing was measured.
    start: 'Start here: everything else branches off it.',
    // A held note moved up and down.
    steadiness: "Your tone wavers when you hold. Let's steady it.",
    // The five notes to sing back were a little off.
    accuracy: 'Your ear is close but not yet locked onto the note.',
    // The voice reached less than an octave. "Up there" is in the high notes.
    range: "There's more voice up there than you're using.",
    // All of it was good.
    strong: "That was solid. You're ready to sing a real song.",
  }),
  // A link at the foot of a card: opens the room, and Merc, the small figure
  // who lives on the website, shows what is where.
  takeTour: 'Take the tour',

  // ── Under the cards ──
  // In front of a row of five more rooms, each a small button. `lessons` is
  // one of them, and stands again over the lesson at the foot of the page:
  // the free lessons on notes and singing.
  andAlso: 'And also',
  lessons: 'Lessons',
  // The large button, which closes the welcome: the first time, and when
  // somebody opened the Map again.
  startSinging: 'Start singing',
  done: 'Done',

  // ── The launch gift ──
  // A small amber tag at the corner of the card of `karaoke`, right beside
  // the room's name there. So it is shorter than the gift's name elsewhere
  // (`gift`, src/features/mirror/mirror-account.messages.ts) can be.
  giftTag: 'Launch gift',
  // For an account that has not taken its gift yet. Behind it the link that
  // takes it.
  giftWaiting: plural({
    one: 'Your launch gift is waiting: {n} free song separation.',
    other: 'Your launch gift is waiting: up to {n} free song separations.',
  }),
  claim: 'Claim my gift',
  // For somebody with no account. Behind it the link that makes one.
  giftToJoin: plural({
    one: 'Launch gift: {n} free song separation with a free account.',
    other: 'Launch gift: up to {n} free song separations with a free account.',
  }),
  getGift: 'Get my gift',

  // ── The voiceprint, for somebody with no account ──
  // LEGAL. Where it is stored. Behind it the link that makes an account: the
  // second while there is a gift.
  savedHere: 'Your voiceprint is saved in this browser only.',
  saveIt: 'Save it to a free account',
  saveItForGift: 'Save it and get the launch gift',
} as const

export type FirstLightMapMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build at 320 px,
 * where a card has 136 px for its words.
 *
 *   yourMap,        small capitals on one line of 276 px: Inter 600 at 10.9 px,
 *   andAlso         1.7 px apart (8.4 px a character), and at 11.2 px
 *   ascent          one line, Outfit 600 at 17 px (7.8)
 *   firstStop       a pill that never wraps, Inter 600 at 9.9 px in capitals
 *                   (7.3). Past this the card cuts it off. "Start here" says it
 *                   as well
 *   takeTour        one line, Inter 600 at 11.5 px (6.1)
 *   giftTag         never wraps, Inter 700 at 11.8 px (6.1). At 360 px it ends
 *                   right before the room's name, and a longer one covers it
 *   lessons         one line beside a picture of 120 px, Inter 600 at 11.2 px in
 *                   capitals (8.3). As a button it has room for 46
 *   startSinging,   a button on one line of 286 px at 390 px, 600 at 15.7 px
 *   done            (8.2)
 *   claim, getGift  a link that stays on one line, Inter 600 at 15.2 px (7.8)
 *   saveIt,         the same, 400 at 12 px (5.9)
 *   saveItForGift
 */
const BUDGETS = {
  yourMap: 32,
  andAlso: 32,
  ascent: 17,
  firstStop: 15,
  takeTour: 21,
  giftTag: 11,
  lessons: 13,
  startSinging: 34,
  done: 34,
  claim: 29,
  getGift: 29,
  saveIt: 46,
  saveItForGift: 46,
} as const

export const FIRST_LIGHT_MAP = /* @__PURE__ */ defineCopy(
  'i18n:first-light-map',
  EN,
  {},
  { budgets: BUDGETS },
)
