// ============================================================
// The Ear Path, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// An orb is a `Licht`. The Column is the glass the seals are marked on, so it
// is `das Glas`, as everywhere else. Regulation, the day's three short runs,
// is the `Feineinstellung`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EarPathMessages } from './path.messages'

export const MESSAGES = registerCatalog('i18n:ear-path.de', {
  // ── The card, on the bench and on the day's close ──
  title: 'Weg des Gehörs',
  // The lamps are counted, not said to be lit: a verb would have to agree
  // with `{lit}`, which the plural does not see.
  count: plural({
    one: '{lit} von {n} Licht',
    other: '{lit} von {n} Lichtern',
  }),
  next: 'Als Nächstes auf dem Weg: {orb}.',
  allLit: 'Alle Lichter auf dem Weg leuchten.',

  // ── The milestones: a name, and what lights the orb ──
  firstReading: 'Erster Messwert',
  firstReadingNote: 'Mit jedem Instrument und in jeder Runde möglich.',
  firstSeal: 'Erstes Siegel',
  firstSealNote: 'Eine Kalibrierung setzt eine Marke ins Glas.',
  sealed: select({
    resolution: 'Feingehör versiegelt',
    function: 'Funktion versiegelt',
    shape: 'Melodie versiegelt',
    colour: 'Klangfarbe versiegelt',
    time: 'Rhythmus versiegelt',
  }),
  sealedNote: select({
    resolution: 'Ein Siegel mit einem Messwert für „Feingehör“.',
    function: 'Ein Siegel mit einem Messwert für „Funktion“.',
    shape: 'Ein Siegel mit einem Messwert für „Melodie“.',
    colour: 'Ein Siegel mit einem Messwert für „Klangfarbe“.',
    time: 'Ein Siegel mit einem Messwert für „Rhythmus“.',
  }),
  firstRhythm: 'Erste Rhythmusrunde',
  firstRhythmNote: '„Puls“, „Vom Blatt“, „Taktart“, „Drift“ oder „Raster“.',
  firstWild: 'Erste Seite im Feldbuch',
  firstWildNote: 'Eine Übung mit einem der Beispielsongs.',
  firstDesk: 'Erster Messwert am Mischpult',
  firstDeskNote: '„Klangfarbe“, „Tiefbass“ oder „Klangfehler“ am Mischpult.',
  regulation: 'Dreißig Tage Feineinstellung',
  regulationNote: 'An dreißig Tagen alle drei Kurzrunden geschafft.',
} satisfies Translation<EarPathMessages>)
