// ============================================================
// The voice rest, the messages: a clock that says when to stop singing
// ============================================================
//
// TRANSLATOR NOTE. A singer may ask the app to watch over the voice: so many
// minutes of singing, then a rest of so many. The clock counts singing alone,
// and runs only while the microphone is open. In the rest it counts silence.
// The advice is friendly and never an order: nothing stops the singer.
//
// A small pill in the corner shows the time that is left ("12:34") and one
// button. Two notices come over whatever is open, one as the rest is due and
// one as it is over. Resting the voice is not singing for a while.
//
//   {n}, {sung}, {rest}   minutes, whole numbers from 1 up
//   {time}                minutes and seconds, "4:59"
//
// The minutes come from the singer's settings: at least five of singing, and
// at least one of rest. A sentence with one English form reads the same at
// every number. Give yours the forms it needs.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── The two notices ──
  // The rest is due. `{n}` is how long the singer sang, `{rest}` how long to
  // rest: the form is by `{n}`. "When you stop" is when the singing stops.
  due: plural({
    other:
      '{n} minutes of singing. Rest your voice for {rest}. The timer resumes when you stop.',
  }),
  // The rest is over.
  over: plural({
    one: 'Break over: your voice has had {n} minute off. Ready when you are.',
    other:
      'Break over: your voice has had {n} minutes off. Ready when you are.',
  }),

  // ── The pill ──
  // Over the time on a computer, as a tip, and inside the button's name.
  singing: 'Singing, {time} until a break is due',
  resting: 'Resting your voice, {time} left',
  // The button, one word: into the rest now, or back out of it.
  rest: 'Rest',
  resume: 'Resume',
  // What the button does, as a tip on a computer.
  startTip: plural({ other: 'Start the {n}-minute break now' }),
  endTip: 'End the break and go back to singing',
  // The button's name to a screen reader: the word on it (`rest`, `resume`),
  // by which somebody who controls the phone by voice asks for it, then what
  // it does, then how the clock stands. `{state}` is `singing` in the first
  // and `resting` in the second.
  startName: plural({
    other: 'Rest: start the {n}-minute break now. {state}.',
  }),
  endName: 'Resume: end the break and go back to singing. {state}.',
} as const

export type VoiceRestMessages = typeof EN

/**
 * The longest text for each slot at 390 by 844, measured in a store-contents
 * build.
 *
 *   due, over     a notice's pill, two lines of 304 px of Inter 600 at 14 px
 *                 (7.03 px a character): 84 drawn. A rest is 30 minutes at
 *                 most and a time to sing 120, so what the numbers save on
 *                 their names is given back, but for one of three digits
 *   rest, resume  the pill's button, in Inter 600 at 11.52 px (5.78 px). The
 *                 pill is as wide as its words, and with 11 letters after a
 *                 time of six characters it keeps to the left half of the
 *                 screen: the right half has the floating controls
 */
const BUDGETS = {
  due: 88,
  over: 85,
  rest: 11,
  resume: 11,
} as const

export const VOICE_REST = /* @__PURE__ */ defineCopy(
  'i18n:voice-rest',
  EN,
  {
    es: () => import('./voice-rest.messages.es'),
    de: () => import('./voice-rest.messages.de'),
    fr: () => import('./voice-rest.messages.fr'),
    it: () => import('./voice-rest.messages.it'),
    hr: () => import('./voice-rest.messages.hr'),
  },
  { budgets: BUDGETS },
)
