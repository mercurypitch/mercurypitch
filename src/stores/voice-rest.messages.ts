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
// The minutes come from the singer's settings. English says "minutes" at
// every number, so each of these has one form. Give yours the forms it needs.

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
  // The button's name to a screen reader: what it does, then how the clock
  // stands. `{state}` is `singing` in the first and `resting` in the second.
  startName: plural({ other: 'Start the {n}-minute break now. {state}.' }),
  endName: 'End the break and go back to singing. {state}.',
} as const

export type VoiceRestMessages = typeof EN

export const VOICE_REST = /* @__PURE__ */ defineCopy('i18n:voice-rest', EN)
