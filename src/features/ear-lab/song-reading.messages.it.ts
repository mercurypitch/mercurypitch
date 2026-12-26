// ============================================================
// A song being read for the Ear Lab, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The steps are nouns: `caricamento`, with no verb that would be an order.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { SongReadingMessages } from './song-reading.messages'

export const MESSAGES = registerCatalog('i18n:ear-song-reading.it', {
  // ── What the reading is doing now ──
  step: select({
    vocal: 'caricamento della voce originale',
    instrumental: 'caricamento della base',
    bass: 'caricamento del basso',
    stems: 'caricamento delle tracce',
    notes: 'ascolto della voce originale',
    chords: 'ricerca degli accordi',
  }),

  // ── What it found, counted ──
  landings: plural({
    one: '{n}\u00a0nota lunga',
    many: '{n}\u00a0di note lunghe',
    other: '{n}\u00a0note lunghe',
  }),
  phrases: plural({
    one: '{n}\u00a0frase',
    many: '{n}\u00a0di frasi',
    other: '{n}\u00a0frasi',
  }),
  rootMotions: plural({
    one: '{n}\u00a0movimento della fondamentale',
    many: '{n}\u00a0di movimenti della fondamentale',
    other: '{n}\u00a0movimenti della fondamentale',
  }),

  // ── Why it could not be read ──
  noStems: 'La voce e la base di questa canzone non sono ancora separate.',
  unreachable:
    'La canzone non si è caricata. Controlla la connessione, poi riapri questa pagina.',
  unreadable: 'L’analisi della canzone non è riuscita.',

  // ── The song ──
  unnamed: 'Canzone {id}',
} satisfies Translation<SongReadingMessages>)
