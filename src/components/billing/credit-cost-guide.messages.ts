// ============================================================
// What a song costs in credits, the messages
// ============================================================
//
// TRANSLATOR NOTE. A small button in Settings, Credits opens this list. It
// says how many credits our server takes for one song. A split takes the song
// apart: into 2 stems, the voice and the band, or into the full band, every
// instrument for itself. A long song counts as two songs or more.
//
//   stem         one track of a song that was taken apart
//   Cloud GPU    the name of our server's way to split a song
//
// The numbers are the server's, and it goes by them. Say what the English
// says, nothing more and nothing less.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // The button.
  open: 'How credits are spent',
  // The title of the list.
  title: 'What one song costs',
  // What a row costs, at its right.
  credits: plural({ one: '{n}\u00a0credit', other: '{n}\u00a0credits' }),
  // Each row's name, and the line under it.
  twoStems: '2\u00a0stems',
  twoStemsText: 'Your voice and the band, apart.',
  fullBand: 'Full band',
  fullBandText:
    'Voice, drums, bass, guitar, piano and the rest, each on its own.',
  longSongs: 'Long songs',
  // The two sentences under that. {n} is a length in minutes: 12, then 6.
  included: plural({
    other: 'Up to {n}\u00a0minutes, a song counts once.',
  }),
  beyond: plural({
    other:
      'Every\u00a0{n}\u00a0minutes past that, even part of it, counts again.',
  }),
  // An example under them. {minutes} is a song's length, {times} is `twice` or
  // `times`, and {credits} is `credits`. {band} is a number of credits too,
  // said without the word. `stems` is for when a full band has no price.
  example: select({
    stems: 'A {minutes}-minute song counts {times}: {credits} as 2\u00a0stems.',
    band: 'A {minutes}-minute song counts {times}: {credits} as 2\u00a0stems, {band} as the full band.',
  }),
  twice: 'twice',
  times: plural({ other: '{n} times' }),
  // The way that costs nothing: "Free" stands at its right.
  onDevice: 'On this device',
  onDeviceText: 'A split your own device runs never uses credits.',
  // At the foot, a promise.
  comeBack:
    'If a Cloud GPU split fails, or you cancel it before it starts, the credits come back.',
} as const

export type CreditCostGuideMessages = typeof EN

export const CREDIT_COST_GUIDE = /* @__PURE__ */ defineCopy(
  'i18n:credit-cost-guide',
  EN,
)
