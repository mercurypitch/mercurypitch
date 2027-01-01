// ============================================================
// The guided warm-up, the messages
// ============================================================
//
// TRANSLATOR NOTE. The Guided Warmup is a drill of the website's Exercises
// page. It leads a singer through a few short steps before practice, or after
// it. Each step has a name and an instruction, and under them stands a canvas:
// a line moves over it from left to right, past the notes to sing. Nothing is
// graded here. Write it the way a singing teacher talks at the start of a
// lesson: kind, short and plain.
//
//   warmup         the whole of it, and the longest of its routines
//   routine        a set of steps. There are six to choose from
//   hum            to sing with the lips closed
//   lip trill      to sing while the lips flutter loosely
//   siren          a glide over a whole octave, as a siren goes
//   scale          five notes in a row, up and down again
//   comfort note   a note that is easy for the singer, where the steps begin
//   guide          what the warmup plays: two clicks before each step, and the
//                  notes to sing
//
// Merc's rooms have a warm-up too, a path with a stop in each room. It has
// messages of its own.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── Before it ──
  brief:
    'A coached warmup: breathing, hums, lip trills, sirens, a light scale. No grades, just get the voice moving.',
  // The name over a list of six routines, and the six in it. All but the last
  // begin with the breath. The last is for after practice.
  routine: 'Routine',
  routines: select({
    full: 'Full warmup',
    gentle: 'Gentle (breath + hums)',
    'lip-trill': 'Lip trills',
    sirens: 'Sirens',
    'ascending-scale': 'Scales',
    cooldown: 'Cool-down',
  }),
  // The name over a dial with the notes of the singer's range.
  comfortNote: 'Comfort note',
  // On a phone the two are behind a button, which says this, as the sheet does
  // that it opens.
  settings: 'Routine & comfort note',
  // And a line there says what they are set to: "Full warmup · ~2 min ·
  // around E3". {routine} is one of the six above, and ~ says about.
  setTo: plural({ other: '{routine} · ~{n} min · around {note}' }),
  start: 'Start Warmup',

  // ── A step ──
  // Over its name, in capitals: the second of nine, say.
  stepOf: plural({ other: 'Step {step} of {n}' }),
  // Its name, large, and its instruction under it. Two steps after one another
  // often have the same name. The second is then the first one a step higher,
  // or from the top, and its instruction says so.
  name: select({
    'warmup-breath-cycle': 'Settle the breath',
    'warmup-hum-low': 'Gentle hum',
    'warmup-hum-high': 'Gentle hum',
    'warmup-lip-trill-low': 'Lip trill',
    'warmup-lip-trill-high': 'Lip trill',
    'warmup-siren-up': 'Siren',
    'warmup-siren-down': 'Siren',
    'warmup-scale-low': 'Five-note scale',
    'warmup-scale-high': 'Five-note scale',
    'warmup-cooldown-hum': 'Soft hum down',
    'warmup-sigh': 'Sigh it out',
    'warmup-final-breath': 'Breathe out',
  }),
  instruction: select({
    'warmup-breath-cycle':
      'In slowly through the nose, low into the belly. Hold gently with the shoulders down. Then release on a long, steady hiss ("sssss") and let it run out evenly.',
    'warmup-hum-low':
      'Hum the falling line softly: lips closed, feel the buzz on the front of the face.',
    'warmup-hum-high': 'Again, a step higher. Keep it light and easy.',
    'warmup-lip-trill-low':
      'Loose lips, "brrr" up to the top note and back down.',
    'warmup-lip-trill-high': 'One step up. Keep the air flowing evenly.',
    'warmup-siren-up':
      'Glide smoothly up an octave and back, like a slow siren.',
    'warmup-siren-down': 'Now start high, swoop down, and rise again.',
    'warmup-scale-low': 'Sing "mah" up and down the five notes, nice and even.',
    'warmup-scale-high': 'Up a step. Stay relaxed as it rises.',
    'warmup-cooldown-hum':
      'Hum gently down the line, letting the voice settle.',
    'warmup-sigh':
      'A relaxed sliding sigh from high to low. Let everything go.',
    'warmup-final-breath': 'One last slow exhale. Done, great session.',
  }),
  // The same again on the canvas, a word or a sound at the place where one
  // does it. What to do with the breath, under a ring that grows and shrinks:
  breath: select({ in: 'Breathe in', hold: 'Hold' }),
  // The sound to make, small, on the first note of it. Spell it as a reader of
  // your language would make it, and as the instructions above spell it: a
  // hiss on "s", a hum on "m", the flutter of a lip trill, a siren on "oo",
  // the syllable of the scale, a sigh.
  sound: select({
    hiss: 'Sssss',
    hum: 'Mmm',
    lipTrill: 'Brrr',
    siren: 'Ooo',
    scale: 'Mah',
    sigh: 'Haa',
  }),

  // ── Between two steps ──
  // The line over the canvas: a moment before a step begins, and when one is
  // over. {name} is the next step's.
  getReady: 'Get ready…',
  next: 'Nice. Next: {name}',

  // ── While it runs ──
  // A button beside that line turns the guide's sounds off and on. On a phone
  // it is a loudspeaker alone. What it says, then what a screen reader says of
  // it: what a tap does.
  guideOn: 'Guide on',
  guideMuted: 'Guide muted',
  muteGuide: 'Mute guide sounds',
  unmuteGuide: 'Unmute guide sounds',
  // What a screen reader says of the canvas: before a voice is heard, and the
  // note it is on. {note} is a letter and a number, "A3".
  waiting: plural({
    other: '{name}, step {step} of {n}; waiting for your voice.',
  }),
  singing: plural({
    other: '{name}, step {step} of {n}; current pitch {note}.',
  }),
  // The name of the button that stops it. It is a square, without a word.
  end: 'End Warmup',

  // ── After it ──
  // On the card, where a drill has its score: all steps done, or stopped
  // before the last. Under it, how many were done: "Steps: 3/9".
  complete: 'Warmup complete',
  ended: 'Warmup ended',
  stepsDone: plural({ other: 'Steps: {done}/{n}' }),
} as const

export type GuidedWarmupMessages = typeof EN

/** A step that has words here, by the id of its exercise. */
export type WarmupStepId = keyof (typeof EN)['name']['cases']

export const isWarmupStep = (id: string): id is WarmupStepId =>
  Object.hasOwn(EN.name.cases, id)

/**
 * The longest text each tight slot holds, measured in the web app:
 *
 *   routines      the closed list. On a wide screen it is as wide as its
 *                 longest entry, up to 220 px with 198 px for the words, Inter
 *                 500 at 13.6 px (6.9 px a letter). What is longer is cut off
 *   name, next    the line over the canvas, Inter 600 at 15.2 px (7.7), with
 *                 the guide's button beside it: 31 letters as they are drawn
 *                 at 360 px wide and 34 at 390 px. So a name has 17, and
 *                 `next` 14 around it, 20 with its placeholder. A longer line
 *                 runs under the button
 *   instruction   four lines of 328 px at 390 px wide, Inter 400 at 14.08 px
 *                 (6.9), as the first step has in English. A fifth would push
 *                 the lane with the hiss below the edge of the screen. The
 *                 other steps have two lines, which hold 90
 *   breath        under the ring, 242 px at 320 px wide, Inter 700 at 12 px (7)
 *   sound         from the left end of a note on, Inter 700 at 10 px (6.3). A
 *                 note of the scale is 24 px wide at 390 px, and "Mah" is over
 *                 its end already. Six letters end where the third note begins,
 *                 which stands higher
 *
 * All else here wraps, or has a line to itself.
 */
const BUDGETS = {
  routines: 28,
  name: 17,
  next: 20,
  instruction: 170,
  breath: 30,
  sound: 6,
} as const

export const GUIDED_WARMUP = /* @__PURE__ */ defineCopy(
  'i18n:guided-warmup',
  EN,
  {},
  { budgets: BUDGETS },
)
