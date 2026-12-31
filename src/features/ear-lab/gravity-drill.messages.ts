// ============================================================
// Gravity's own words: Home's question over all twelve notes
// ============================================================
//
// TRANSLATOR NOTE. Gravity is an Ear Lab drill: a cadence plants a key, one
// note sounds, and the singer names its degree, as in Home, but the note may
// be any of the twelve and not only one of the scale's seven. Everything the
// two drills say alike is in home-drill.messages.ts. A degree is written by
// its number, with a sign where it sits between two degrees of the scale:
// ♭3, ♯4.
//
// A lesson can open Gravity on only some of the twelve, and its two questions
// then name them or count them: `{list}` is the set's degrees, joined with
// "or" ("♭7 or 7"), from subsets.messages.ts.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── On its "?" sheet ──
  // What it trains: the faculty, by its own name (Function), and over what:
  // the chromatic scale, all twelve notes.
  measures: '{faculty} · chromatic',
  // "Gravity" is the drill, kept as drills.messages.ts names it. A guess
  // floor is how often a blind guess would be right, and the yardsticks are
  // the questions' own fixed difficulties, which a rating is measured by.
  description:
    'A cadence plants the key and one note sounds (any of the twelve, not just the scale). Name it: the diatonic seven by number, the others by their leaning (♭2, ♭3, ♯4, ♭6, ♭7). Tap answers rate under Gravity with a one-in-twelve guess floor; sung or played answers rate on their own track and never touch the yardsticks.',

  // ── Before a run ──
  // What it asks, said by Merc beside the pad that begins it: over the
  // twelve, and over a lesson's set.
  prompt: 'A cadence, then one note (any of the twelve). Which?',
  promptOf: 'A cadence, then one note ({list}). Which?',

  // ── The answer is due ──
  // Said over the stage, and the pads' name to a screen reader: over the
  // twelve, and over a lesson's set, by how many degrees it has. Write each
  // count in words, as your language agrees it with "degree". A set has two
  // degrees or more and never all twelve; `questionOfMany` is for any other
  // count, in digits.
  question: 'Which of the twelve was that?',
  questionOf: select({
    '2': 'Which of the two was that?',
    '3': 'Which of the three was that?',
    '4': 'Which of the four was that?',
    '5': 'Which of the five was that?',
    '6': 'Which of the six was that?',
    '7': 'Which of the seven was that?',
    '8': 'Which of the eight was that?',
    '9': 'Which of the nine was that?',
    '10': 'Which of the ten was that?',
    '11': 'Which of the eleven was that?',
  }),
  questionOfMany: plural({ other: 'Which of the {n} was that?' }),
} as const

export type GravityDrillMessages = typeof EN

export const GRAVITY_DRILL = /* @__PURE__ */ defineCopy(
  'i18n:ear-gravity-drill',
  EN,
  {
    es: () => import('./gravity-drill.messages.es'),
    de: () => import('./gravity-drill.messages.de'),
    fr: () => import('./gravity-drill.messages.fr'),
    it: () => import('./gravity-drill.messages.it'),
    hr: () => import('./gravity-drill.messages.hr'),
  },
)
