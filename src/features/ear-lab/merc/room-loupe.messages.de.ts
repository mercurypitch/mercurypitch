// ============================================================
// The loupe, Hairline's instrument, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { RoomLoupeMessages } from './room-loupe.messages'

export const MESSAGES = registerCatalog('i18n:ear-room-loupe.de', {
  // `Der zweite war höher`, as the question asks it, is 143.9 px of 142.
  higher: select({
    first: 'Der erste ist höher',
    second: 'Der zweite ist höher',
  }),

  // ── The instrument's name, to a screen reader ──
  apart:
    'Eine senkrechte Skala unter einer Lupe: zwei feine Linien mit {gap} Abstand',
  firstHigher: plural({
    one: 'Eine senkrechte Skala unter einer Lupe: zwei feine Linien mit {gap} Abstand, {n}-fach vergrößert; der erste Ton ist höher',
    other:
      'Eine senkrechte Skala unter einer Lupe: zwei feine Linien mit {gap} Abstand, {n}-fach vergrößert; der erste Ton ist höher',
  }),
  secondHigher: plural({
    one: 'Eine senkrechte Skala unter einer Lupe: zwei feine Linien mit {gap} Abstand, {n}-fach vergrößert; der zweite Ton ist höher',
    other:
      'Eine senkrechte Skala unter einer Lupe: zwei feine Linien mit {gap} Abstand, {n}-fach vergrößert; der zweite Ton ist höher',
  }),
} satisfies Translation<RoomLoupeMessages>)
