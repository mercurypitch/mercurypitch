// ============================================================
// The Ear Lab's words about a lesson's set: what it asks, and its rating
// ============================================================
//
// TRANSLATOR NOTE. A lesson can open an Ear Lab drill on only what the
// lesson taught: Leap on the perfect intervals and the tritone, Gravity on
// Te and Ti. Before the run, under the pad that begins it, the console says
// what the set asks and that the drill's own rating is left alone (a
// phone's width leaves the two sentences out):
//
//   "Only P4, TT, P5 and P8 this time, four of the twelve. Rated on their
//   own: your Leap rating stays as it is."
//
// `{list}` is the set's answers as the drill writes them ("P4, TT, P5 and
// P8", "♭7 (Te) and 7 (Ti)", "3/4 and 6/8"), joined by `listAnd` below.
// `{drill}` is the drill's name, as the Ear Lab names it.
//
// The two counts are words, and both are in the one sentence: how many
// answers the set asks, of how many the drill has. Each case of `setLine`
// is named by the two counts, the set's first: "4/12" is four of the
// twelve. Leap and Gravity have twelve, Stack has six chords; a set asks
// two of them or more, and never all. Subdivide counts its five meters by
// name (`setLineMetres`), and a set of its bars, two to a meter, can ask
// all five. Write each case whole, the numbers in words as your language
// agrees them with what they count (intervals, degrees, chords; meters
// where the sentence names them). The `...Many` forms are for any other
// count, which is written in digits: `{n}` is the set's count and
// `{whole}` the drill's.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // A list's last two words, joined: `{list}` is every word before the
  // last, joined by code with ", " ("P4, TT, P5"), and `{last}` the last
  // ("P8"). A list of two is `{list}` and `{last}` alone.
  listAnd: '{list} and {last}',
  // The same, where the list is a choice: "triplets or sixteenths".
  listOr: '{list} or {last}',

  // What a set asks, said at rest before the run: its answers, how many,
  // of how many the drill has.
  setLine: select({
    '2/6': 'Only {list} this time, two of the six.',
    '3/6': 'Only {list} this time, three of the six.',
    '4/6': 'Only {list} this time, four of the six.',
    '5/6': 'Only {list} this time, five of the six.',
    '2/12': 'Only {list} this time, two of the twelve.',
    '3/12': 'Only {list} this time, three of the twelve.',
    '4/12': 'Only {list} this time, four of the twelve.',
    '5/12': 'Only {list} this time, five of the twelve.',
    '6/12': 'Only {list} this time, six of the twelve.',
    '7/12': 'Only {list} this time, seven of the twelve.',
    '8/12': 'Only {list} this time, eight of the twelve.',
    '9/12': 'Only {list} this time, nine of the twelve.',
    '10/12': 'Only {list} this time, ten of the twelve.',
    '11/12': 'Only {list} this time, eleven of the twelve.',
  }),
  setLineMany: plural({ other: 'Only {list} this time, {n} of the {whole}.' }),
  // Subdivide's, which names what it counts: its five meters.
  setLineMetres: select({
    '2/5': 'Only {list} this time, two of the five meters.',
    '3/5': 'Only {list} this time, three of the five meters.',
    '4/5': 'Only {list} this time, four of the five meters.',
    '5/5': 'Only {list} this time, five of the five meters.',
  }),
  setLineMetresMany: plural({
    other: 'Only {list} this time, {n} of the {whole} meters.',
  }),

  // After it: a run over the set is rated apart from the drill's own.
  ratingApart: 'Rated on their own: your {drill} rating stays as it is.',
} as const

export type EarSubsetsMessages = typeof EN

export const EAR_SUBSETS = /* @__PURE__ */ defineCopy('i18n:ear-subsets', EN, {
  es: () => import('./subsets.messages.es'),
  de: () => import('./subsets.messages.de'),
  fr: () => import('./subsets.messages.fr'),
  it: () => import('./subsets.messages.it'),
  hr: () => import('./subsets.messages.hr'),
})

/** The English itself, for subsets.ts: the counts a set's line has in words. */
export const EAR_SUBSETS_ENGLISH: EarSubsetsMessages = EN
