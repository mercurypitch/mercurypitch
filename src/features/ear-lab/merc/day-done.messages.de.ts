// ============================================================
// The Ear Lab's day, done, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// An orb on the path is a `Licht`, which `leuchtet` once it is lit.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { DayDoneMessages } from './day-done.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-day-done.de',
  {
    // ── The head ──
    headline: 'Alle drei fertig.',
    merc: 'Drei Messwerte mehr. Morgen um dieselbe Zeit?',
    close: 'Schließen, zurück ins Ear Lab',

    // ── What each drill moved, a row for each ──
    moves: 'Was sich heute bewegt hat',
    firstReading: '· erster Messwert',
    moveKind: select({
      practice: 'beim Üben',
      provisional: 'vorläufig',
      rating: 'Wertung',
      // `Wertung, vorläufig` takes its room from the numbers.
      'rating, settling': 'vorläufig',
    }),
    // A number may come as `5 Töne`, which `von` would bend.
    moved: '{before}, jetzt {after}',
    done: 'fertig',

    // ── The orb the day lit ──
    orbLit: select({
      '1': 'Das erste Licht leuchtet: {orb}.',
      '2': 'Das zweite Licht leuchtet: {orb}.',
      '3': 'Das dritte Licht leuchtet: {orb}.',
      '4': 'Das vierte Licht leuchtet: {orb}.',
      '5': 'Das fünfte Licht leuchtet: {orb}.',
      '6': 'Das sechste Licht leuchtet: {orb}.',
      '7': 'Das siebte Licht leuchtet: {orb}.',
      '8': 'Das achte Licht leuchtet: {orb}.',
      '9': 'Das neunte Licht leuchtet: {orb}.',
      '10': 'Das zehnte Licht leuchtet: {orb}.',
      '11': 'Das elfte Licht leuchtet: {orb}.',
    }),
    orbLitMany: 'Licht {place} leuchtet: {orb}.',

    // ── The morning reminder, on a phone ──
    remind: 'Morgen um\u00a08:30\u00a0Uhr erinnern',
    reminderTitle: 'Merc',
    reminder: 'Deine drei Hörübungen für heute warten im Ear Lab.',
    refused:
      'Mitteilungen sind für Mercury Pitch in den Einstellungen ausgeschaltet.',
    unavailable:
      'Dieses Gerät kann keine Erinnerungen von Mercury Pitch anzeigen.',
    failed:
      'Die Erinnerungen konnten nicht eingerichtet werden. Versuch es noch mal.',
  } satisfies Translation<DayDoneMessages>,
  { sameAsEnglish: ['reminderTitle'] },
)
