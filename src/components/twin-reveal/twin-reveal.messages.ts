// ============================================================
// The voice twin's reveal, the messages
// ============================================================
//
// TRANSLATOR NOTE. After a singer's first test a card turns in the air until
// it shows their voice twin: a famous singer whose kind of voice theirs is
// closest to. One side of the card is the singer's own range on a piano, the
// other the twin's picture with the same piano keys at its edge, the singer's
// notes in gold and the notes of the twin's voice type (tenor, alto) in
// violet beside them.
//
// We do not know which notes the famous singer can sing, so no line may name
// one of theirs or say that they have as many. What is counted are the
// singer's own notes that belong to the twin's voice type: "22 tenor notes in
// common". `share` says it with the owner's own word from the mockup, "You
// and ... share", and never without the voice type.
//
// The words on the card are printed into a picture. A long one shrinks until
// it fits, so short ones look best.
//
//   {twin}         a famous singer's full name, never translated
//   {low} {high}   note names with their octave, "G3", never translated
//   {n}            a count of notes, 1 to about 30
//   {notes}        one of the six counts below, "22 tenor notes"
//   {span}         one of the `spanInLine` messages, "more than two octaves"

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── On the card ──
  // Small, over the famous singer's name, which is large.
  twinTitle: 'Your voice twin',
  // Beside the singer's lowest and highest note: "G3 lowest". Say it of the
  // note, or write "lowest note" where your language needs the noun.
  lowest: 'lowest',
  highest: 'highest',
  // Under the name. `{notes}` is in gold, the rest is not.
  inCommon: '{notes} in common',

  // The notes of one voice type, counted. Each goes into `{notes}`.
  bassNotes: plural({ one: '{n} bass note', other: '{n} bass notes' }),
  baritoneNotes: plural({
    one: '{n} baritone note',
    other: '{n} baritone notes',
  }),
  tenorNotes: plural({ one: '{n} tenor note', other: '{n} tenor notes' }),
  altoNotes: plural({ one: '{n} alto note', other: '{n} alto notes' }),
  mezzoNotes: plural({
    one: '{n} mezzo-soprano note',
    other: '{n} mezzo-soprano notes',
  }),
  sopranoNotes: plural({
    one: '{n} soprano note',
    other: '{n} soprano notes',
  }),

  // How wide the singer's range is, under their voice type on the card. By
  // the number of half steps: 11 or 12 is an octave, 21 to 23 almost two.
  span: select({
    under: 'Under an octave',
    one: 'One octave',
    overOne: 'More than one octave',
    nearTwo: 'Almost two octaves',
    two: 'Two octaves',
    overTwo: 'More than two octaves',
    three: 'Three octaves',
    overThree: 'More than three octaves',
  }),
  // The same inside a line, after "G3 to C6 ·".
  spanInLine: select({
    under: 'under an octave',
    one: 'one octave',
    overOne: 'more than one octave',
    nearTwo: 'almost two octaves',
    two: 'two octaves',
    overTwo: 'more than two octaves',
    three: 'three octaves',
    overThree: 'more than three octaves',
  }),

  // ── Beside the card, on a wide screen ──
  // The heading. `{notes}` is in gold, on a line of its own beside a long
  // name: the no-break space keeps "share" from standing alone over it.
  share: 'You and {twin}\u00a0share {notes}',
  rangeLine: '{low} to {high} \u00b7 {span}',

  // ── The buttons ──
  // The way on, where the next step asks for an account to keep it.
  keepButton: 'Keep my voiceprint',
  // And where there is no such step.
  goOn: 'Continue',
  shareButton: 'Share',
  // Starts the card's turning from the beginning.
  playAgain: 'Play it again',
} as const

export type TwinRevealMessages = typeof EN

/**
 * The card's two small words stand beside a note at 42 px; the buttons share
 * one row of 350 px on a phone with "Find my range again" on the next.
 */
const BUDGETS = {
  twinTitle: 32,
  lowest: 16,
  highest: 16,
  keepButton: 32,
  goOn: 32,
  shareButton: 12,
  playAgain: 20,
} as const

export const TWIN_REVEAL = /* @__PURE__ */ defineCopy(
  'i18n:twin-reveal',
  EN,
  {
    es: () => import('./twin-reveal.messages.es'),
    de: () => import('./twin-reveal.messages.de'),
    fr: () => import('./twin-reveal.messages.fr'),
    it: () => import('./twin-reveal.messages.it'),
    hr: () => import('./twin-reveal.messages.hr'),
  },
  { budgets: BUDGETS },
)
