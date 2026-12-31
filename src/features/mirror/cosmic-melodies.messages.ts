// ============================================================
// Sing the Universe, the messages: the melodies and the screens around them
// ============================================================
//
// TRANSLATOR NOTE. A small extra of Voice Mirror, the website's page that
// listens to somebody sing: three short melodies made out of measured numbers
// from the sky, set into the singer's own range. They hear one, sing it back
// note by note and get a score from 0 to 100. The tone is one of wonder, and
// every fact is a true one: keep the numbers and the names of stars,
// telescopes and catalogs exact.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── The three to pick from ──
  // The page's title, and the button that leads to it from the results.
  title: 'Sing the Universe',
  lede: 'Short melodies made from real cosmic data, fitted to your range. Listen, then sing them back.',
  // Each by its name, with what one sings under it and where the numbers come
  // from. `orion`: how far north or south of the sky's equator five stars of
  // Orion stand. `pulsar-clock`: how fast five dead stars spin.
  // `perseus`: one note, sound waves in the gas around a black hole. "B♭"
  // is the note's name as the app writes notes.
  melody: select({
    orion: 'Orion Rising',
    'pulsar-clock': 'Pulsar Clock',
    perseus: 'The Perseus Note',
  }),
  blurb: select({
    orion:
      "Orion's belt and shoulders, sung by declination: one semitone per degree of sky.",
    'pulsar-clock':
      'Five famous pulsars: each spin frequency octave-shifted into your voice.',
    perseus:
      'The deepest note observed in the universe: the Perseus cluster black hole hums a B♭. Hold it, 57 octaves up.',
  }),
  source: select({
    orion: 'Star positions: ESA Gaia / Hipparcos',
    'pulsar-clock': 'Spin rates: ATNF pulsar catalogue',
    perseus: 'NASA Chandra X-ray Observatory (2003)',
  }),
  // The button back, by where the visitor came from.
  back: select({
    results: 'Back to results',
    mirror: 'Back to Voice Mirror',
  }),
  // The microphone did not open.
  noMic:
    "We couldn't open the microphone. Check the browser's mic permission and try again.",

  // ── Singing one ──
  // Under its name: which of its notes comes now, by name. The singer may
  // sing it higher or lower by an octave.
  noteOf: 'Note {n} of {all}: {note} (any octave counts)',

  // ── The score ──
  // The buttons under it. A picture with the score can be sent, or copied:
  // the second line is what that button says when a pointer rests on it (its
  // name is `copy` in src/features/mirror/mirror-results.messages.ts).
  share: 'Share it',
  copyHint: 'Copy the card image to the clipboard',
  another: 'Sing another',
  done: 'Done',
} as const

export type CosmicMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px on one line of 350 px,
 * found by drawing English and Spanish in the web build. The page draws in
 * the device's own font: here Inter. Buttons that do not fit side by side go
 * one under the other, so each has a line to itself.
 *
 *   title, melody  a screen's title, 700 at 27.2 px (13.4 px a character).
 *                  `title` is a button on the options sheet too, which holds
 *                  40, and `melody` a card's name, which holds 37
 *   back, another, a button, 600 at 16.8 px (8.2 px)
 *   done
 *   share          the same with its sign
 *   noteOf         400 at 16 px (7.7 px): 44, and "Note 1 of 5: A#3" is nine
 *                  shorter than its placeholders
 */
const BUDGETS = {
  title: 24,
  melody: 24,
  back: 33,
  another: 33,
  done: 33,
  share: 29,
  noteOf: 53,
} as const

export const COSMIC = /* @__PURE__ */ defineCopy(
  'i18n:cosmic',
  EN,
  {
    es: () => import('./cosmic-melodies.messages.es'),
    de: () => import('./cosmic-melodies.messages.de'),
    fr: () => import('./cosmic-melodies.messages.fr'),
    it: () => import('./cosmic-melodies.messages.it'),
    hr: () => import('./cosmic-melodies.messages.hr'),
  },
  { budgets: BUDGETS },
)
