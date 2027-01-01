// ============================================================
// The launch offer, the messages: use the whole gift, and get more
// ============================================================
//
// TRANSLATOR NOTE. A new account got a few credits as a gift, and one credit
// pays for one song that is separated into the voice and the band
// (launch-gift.messages.ts). Whoever uses all of the gift by the end of a day
// gets credits on top of the next pack they buy. Where songs are separated
// and where credits are bought, a small block counts the used ones, with a
// coin for each. Once the last is used, a sheet says so, once, and a button
// on it leads to the packs.
//
// It is a promise with numbers and a day in it. Say what the English says,
// nothing more and nothing less. {goal} is the whole gift, {day} a day
// without its year ("14 January"). What is earned does not run out, so no
// line that says it is earned names a day.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // Over the count, and beside it in a bar: the credits of the gift.
  label: 'Launch credits',
  // The count. {n} is how many are used, from none to all but one.
  used: plural({ other: '{n} of {goal} used' }),
  // The same to a screen reader, with a stop: `progress` is read after it.
  usedSpoken: plural({ other: '{n} of {goal} used.' }),
  // The count once it is full, and the title of the sheet.
  allUsed: plural({ other: 'All {n} used' }),
  // What to do, by when, and what it earns: {n} is the number of extra
  // credits. The twin of `offer` in launch-gift.messages.ts, which a visitor
  // reads before the gift is theirs and which says "credit pack": who reads
  // this one has met the packs. Let the two differ in that alone.
  progress: plural({
    other:
      'Use all {goal} by {day} and your next pack comes with {n} extra credits.',
  }),
  // It is earned: in the block, and on the sheet.
  reward: plural({ other: 'Your next pack comes with {n} extra credits.' }),
  // The same in few words: in a bar over the songs, and over the packs.
  nextPack: plural({ other: '{n} extra credits on your next pack' }),
  // The button that leads to them.
  seePacks: 'See the packs',
  // Closes the sheet, at its top.
  notNow: 'Not now',
} as const

export type LaunchOfferMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web build. Two of
 * them share a row, and neither takes a second line, at 390 by 844 on Karaoke
 * Night's card, the narrowest of three:
 *
 *   label     143 px of Inter 700 at 14.72 px (7.25 px a character)
 *   used      116 px of 600 at the same size (7.19). {n} and {goal} count
 *             seven characters more than the figures in their place
 *   allUsed   the same, and two characters more. It is the title of the sheet
 *             too, which holds 23 at 30.4 px
 *
 * Two share the row in the header of the Karaoke tab, 336 px in any window.
 * Past that the row pushes the buttons beside it to a line of their own:
 *
 *   nextPack  230 px of 400 at 11.52 px (5.47)
 *   seePacks  102 px of 600 (6)
 */
const BUDGETS = {
  label: 20,
  used: 22,
  allUsed: 17,
  nextPack: 42,
  seePacks: 17,
} as const

export const LAUNCH_OFFER = /* @__PURE__ */ defineCopy(
  'i18n:launch-offer',
  EN,
  {},
  { budgets: BUDGETS },
)
