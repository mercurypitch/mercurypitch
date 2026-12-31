// ============================================================
// The Ear Lab stage's own words: the drill kit's
// ============================================================
//
// TRANSLATOR NOTE. The Ear Lab's drills play a sound and ask what it was:
// a run is a set of rounds (trials, on a staircase that finds a
// threshold), each a question, an answer on the pads, and a verdict. These
// are the words the stage's parts write themselves, whichever drill draws
// them: the pad that starts a run, the switch that lets the next trial
// follow a verdict by itself, the strip over the ladder a phrase is tapped
// or sung back on, and the two ways a drill's answers can be taken. A
// drill's own words are in its own messages.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // The pad that starts a run, on the console at rest. Several drills'
  // consoles write it.
  begin: 'Begin',

  // The switch behind every drill's pacing: its name, beside it in the
  // room's settings and to a screen reader, and what each position does,
  // as its tooltip. "Next" is the pad a verdict waits on when it is off.
  autoAdvance: 'Auto-advance',
  autoAdvanceOn: 'Auto-advance on: the next trial follows the verdict',
  autoAdvanceOff: 'Auto-advance off: each verdict waits for Next',

  // The strip over the ladder a phrase is tapped back on, by its name to a
  // screen reader; and the same strip filled by the mic, on a sung answer.
  phraseSoFar: 'Your phrase so far',
  micSoFar: 'What the mic has heard so far',
  // At the strip's end: the notes in so far, of the phrase's notes ("2 of
  // 4"). `{n}` is the phrase's length.
  phraseCount: plural({ other: '{count} of {n}' }),
  // The link that takes the last tapped note back off the strip.
  takeOneBack: 'Take one back',
  // Under the ladder. Its rungs are the scale's degrees, 1 to 7, and its top
  // rung, written 1′, is the first degree again an octave up.
  topRung: '1′ is home again, an octave up: the top rung.',

  // How a drill's answers are taken, offered on a drill's sheet before the
  // run: tapped on the pads, or sung (or played) into the microphone.
  answerTap: 'Tap',
  answerSing: 'Sing or play',
  // The link under the line that says the microphone was refused
  // (mic-refused.messages.ts), in every drill that takes a sung answer:
  // answer by tapping, and begin. "Tap" is the way to answer named above.
  useTap: 'Use Tap instead',
} as const

export type EarStageMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   begin         a lead pad's name, on one row with its line ("Begin ·
 *                 about 50 questions · marks the glass"). The row is 322 px
 *                 (the pad's 358 less its padding), less 6 between the two
 *                 and 8 for the line's "· ": the name takes 7 of Inter 600
 *                 at 16 px (8.04 px a character) and leaves its line 36 of
 *                 Inter 500 at 14 px (6.97), which the drills' lines are
 *                 held to (threshold-drill.messages.ts and
 *                 identification-drill.messages.ts)
 *   phraseCount   the count at the end of the phrase strip's first row,
 *                 after six of the widest syllables, Echo's longest phrase:
 *                 49.6 px of Inter 500 at 13 px (6.48), 7 drawn, 15 as
 *                 written with its two values (1 each). In a longer phrase
 *                 it goes on to the next row, as in English
 *   takeOneBack   the link after it. The strip wraps, and with four wide
 *                 syllables in, the English already stands on a row of its
 *                 own: 310 px of Inter 600 at 13 px (6.53)
 *   answerTap, answerSing
 *                 a station's "Answer by", two buttons side by side, each
 *                 its icon and its name: 120.9 and 111.8 px of Inter 600 at
 *                 15 px (7.53)
 *   useTap        a row of its own under the refused microphone's line: 348
 *                 px of Inter 400 at 15 px (7.37)
 */
const BUDGETS = {
  begin: 7,
  phraseCount: 15,
  takeOneBack: 47,
  answerTap: 16,
  answerSing: 14,
  useTap: 47,
} as const

export const EAR_STAGE = /* @__PURE__ */ defineCopy(
  'i18n:ear-stage',
  EN,
  {
    es: () => import('./ear-stage.messages.es'),
    de: () => import('./ear-stage.messages.de'),
    fr: () => import('./ear-stage.messages.fr'),
    it: () => import('./ear-stage.messages.it'),
    hr: () => import('./ear-stage.messages.hr'),
  },
  { budgets: BUDGETS },
)
