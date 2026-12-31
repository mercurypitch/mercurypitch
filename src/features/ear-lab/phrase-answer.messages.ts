// ============================================================
// Giving a phrase back: what a drill says while a phrase is tapped on the
// ladder, or sung or played into the microphone
// ============================================================
//
// TRANSLATOR NOTE. Some Ear Lab drills play a short phrase, two notes or
// more, and ask the singer to give it back in order: Echo, Span, and Echo in
// the Wild. The answer is tapped on the ladder, a row of pads that carry the
// degrees of the scale from the lowest to the highest, or it is sung or
// played on an instrument while the microphone listens. These are the lines
// such drills share. What each asks before a run, and what it says of itself,
// is in the drill's own messages.
//
// "Sing or play it back" always means either the voice or an instrument.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── The answer is due ──
  // Said over the stage once the phrase has sounded: by voice or instrument,
  // and on the ladder.
  sing: 'Sing or play it back at your own pace, then take a breath.',
  tap: 'Tap it back on the ladder, note by note.',
  // The ladder's name to a screen reader: how many notes it takes back, two
  // at least.
  ladder: plural({ other: 'Tap the {n} notes back' }),

  // ── The big microphone, to a screen reader ──
  // Its name and a comma and what follows, by where the question is. The
  // phrase is still sounding:
  waiting: 'Sing or play it back',
  waitingNote: 'the mic opens after the phrase',
  // The microphone is open, and pressing it closes the answer:
  close: 'Done',
  closeNote: 'or wait for silence to close it',
  // The verdict holds, and the chain of beads over it marks each note.
  judged: 'Judged',
  judgedNote: 'the chain shows each note',

  // ── What the microphone heard ──
  // In the place of the singer's answer, where no note was heard: "Do Re Mi
  // (answered nothing the mic could hear)" on a round's mark, and alone
  // beside the phrase where the plate names a mistake.
  nothingHeard: 'nothing the mic could hear',
} as const

export type PhraseAnswerMessages = typeof EN

export const PHRASE_ANSWER = /* @__PURE__ */ defineCopy(
  'i18n:ear-phrase-answer',
  EN,
  {
    es: () => import('./phrase-answer.messages.es'),
    de: () => import('./phrase-answer.messages.de'),
    fr: () => import('./phrase-answer.messages.fr'),
    it: () => import('./phrase-answer.messages.it'),
    hr: () => import('./phrase-answer.messages.hr'),
  },
)
