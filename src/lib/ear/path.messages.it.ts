// ============================================================
// The Ear Path, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// Its lamps are `le luci`, and one that is lit is `accesa`. A seal carries `un
// risultato` for a station.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EarPathMessages } from './path.messages'

export const MESSAGES = registerCatalog('i18n:ear-path.it', {
  // ── The card, on the bench and on the day's close ──
  title: 'Strada dell’orecchio',
  count: plural({
    one: 'Luci accese: {lit}\u00a0su\u00a0{n}',
    many: 'Luci accese: {lit}\u00a0su\u00a0{n}',
    other: 'Luci accese: {lit}\u00a0su\u00a0{n}',
  }),
  next: 'La prossima luce: {orb}.',
  allLit: 'Tutte le luci della strada sono\u00a0accese.',

  // ── The milestones: a name, and what lights the orb ──
  firstReading: 'Primo risultato',
  firstReadingNote: 'Con una prova qualsiasi, in una sessione\u00a0qualsiasi.',
  firstSeal: 'Primo sigillo',
  firstSealNote: 'Una calibrazione lascia un segno sulla\u00a0colonnina.',
  sealed: select({
    resolution: 'Finezza sigillata',
    function: 'Funzione sigillata',
    shape: 'Melodia sigillata',
    colour: 'Colore sigillato',
    time: 'Ritmo sigillato',
  }),
  sealedNote: select({
    resolution: 'Un sigillo con un risultato per\u00a0“Finezza”.',
    function: 'Un sigillo con un risultato per\u00a0“Funzione”.',
    shape: 'Un sigillo con un risultato per\u00a0“Melodia”.',
    colour: 'Un sigillo con un risultato per\u00a0“Colore”.',
    time: 'Un sigillo con un risultato per\u00a0“Ritmo”.',
  }),
  firstRhythm: 'Prima sessione di ritmo',
  firstRhythmNote:
    '“Pulsazione”, “A prima vista”, “Suddivisione”, “Deriva” o\u00a0“Griglia”.',
  firstWild: 'Prima pagina del taccuino',
  firstWildNote: 'Una prova su una delle canzoni di\u00a0esempio.',
  firstDesk: 'Primo risultato al mixer',
  firstDeskNote: '“Colore”, “Bassi” o “Ascolto critico”, al\u00a0mixer.',
  regulation: 'Trenta giorni di messa a punto',
  regulationNote: 'Trenta giorni con le tre prove del giorno\u00a0completate.',
} satisfies Translation<EarPathMessages>)
