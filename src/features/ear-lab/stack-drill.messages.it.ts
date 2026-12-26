// ============================================================
// Stack, the chords' drill, in Italian (it-IT)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The seventh is `di settima` alone, as on its pad, where `di dominante` has
// no room.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { StackDrillMessages } from './stack-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-stack-drill.it', {
  // ── On its "?" sheet ──
  measures: '{faculty} · tipo di accordo',
  description:
    'Un accordo, su una fondamentale che cambia ogni volta. Nomina il tipo di accordo. Qui il tuo orecchio impara il colore degli accordi: prima maggiore e minore, poi i tipi che per caso si imparano in anni, e di proposito in qualche\u00a0settimana.',

  // ── Before a run ──
  prompt: 'Un accordo. Di che tipo è?',
  inList: select({
    'stack:maj': 'maggiore',
    'stack:min': 'minore',
    'stack:dim': 'diminuito',
    'stack:aug': 'aumentato',
    'stack:sus4': 'sospeso',
    'stack:dom7': 'settima',
  }),

  // ── The answer is due ──
  question: 'Che tipo di accordo era?',

  // ── A quality in a sentence ──
  inLine: select({
    'stack:maj': 'un accordo maggiore',
    'stack:min': 'un accordo minore',
    'stack:dim': 'un accordo diminuito',
    'stack:aug': 'un accordo aumentato',
    'stack:sus4': 'un accordo sospeso',
    'stack:dom7': 'un accordo di settima',
  }),

  // ── After a miss ──
  compareAnswer: select({
    'stack:maj': 'l’accordo maggiore',
    'stack:min': 'l’accordo minore',
    'stack:dim': 'l’accordo diminuito',
    'stack:aug': 'l’accordo aumentato',
    'stack:sus4': 'l’accordo sospeso',
    'stack:dom7': 'l’accordo di settima',
  }),
  comparePick: select({
    'stack:maj': 'un accordo maggiore',
    'stack:min': 'un accordo minore',
    'stack:dim': 'un accordo diminuito',
    'stack:aug': 'un accordo aumentato',
    'stack:sus4': 'un accordo sospeso',
    'stack:dom7': 'un accordo di settima',
  }),
} satisfies Translation<StackDrillMessages>)
