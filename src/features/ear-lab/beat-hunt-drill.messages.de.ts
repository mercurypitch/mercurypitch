// ============================================================
// Beat Hunt, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
//
// The rate follows a colon in both verdicts, since it leaves its own noun out:
// `Schwebungen: 5,6 pro Sekunde`, `Schwebungen: eine alle 1,4 s`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { BeatHuntDrillMessages } from './beat-hunt-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-beat-hunt-drill.de', {
  // ── On its "?" sheet ──
  measures: '{faculty} · Schwebungen',
  description:
    'Zwei Tonpaare. Eines ist in sich rein; im anderen ist ein Ton um ein paar Cent verstimmt, und das Paar hat Schwebungen: Es wird langsam lauter und wieder leiser, weil die beiden Wellen mal im Gleichschritt laufen und mal nicht. Finde das Paar mit den Schwebungen. Die Verstimmung schrumpft bis zur feinsten Schwebung, die dein Gehör noch bemerkt. Diese Zahl, in Cent, ist dein Messwert.',

  // ── Before the first question ──
  prompt: 'Zwei Tonpaare. Welches Paar hatte Schwebungen?',

  // ── The answer is due ──
  question: 'Welches Paar hatte Schwebungen: das erste oder das zweite?',
  padsName: 'Welches Paar hatte Schwebungen?',
  pad: select({ first: 'Das erste', second: 'Das zweite' }),

  // ── The staircase's level ──
  caption: 'Verstimmung',

  // ── The verdict, said over the stage ──
  right: select({
    first: 'Richtig. Das erste Paar hatte Schwebungen: {rate} bei {detune}.',
    second: 'Richtig. Das zweite Paar hatte Schwebungen: {rate} bei {detune}.',
  }),
  wrong: select({
    first:
      'Das erste Paar hatte Schwebungen: {rate} bei {detune}. Die Verstimmung wird größer.',
    second:
      'Das zweite Paar hatte Schwebungen: {rate} bei {detune}. Die Verstimmung wird größer.',
  }),
} satisfies Translation<BeatHuntDrillMessages>)
