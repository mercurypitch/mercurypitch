// ============================================================
// Lip roll, in German (de-DE): the room, its result and its level
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { LipRollMessages } from './lip-roll.messages'

export const MESSAGES = registerCatalog('i18n:lip-roll.de', {
  // ── The mic, by its name to a screen reader ──
  start: 'Starten: Lass die Lippen über den Wellen flattern',

  // ── During a run ──
  chip: plural({
    one: 'Welle {index} von {n}',
    other: 'Welle {index} von {n}',
  }),

  // ── The result ──
  lit: 'der Wellen leuchten',
  noBreaks: 'Keine Lücken',
  breaks: plural({ one: '{n} Lücke', other: '{n} Lücken' }),
  breaksNear: plural({
    one: '{n} Lücke bei {note}',
    other: '{n} Lücken bei {note}',
  }),
  jumps: plural({ one: '{n} Sprung', other: '{n} Sprünge' }),
  jumpsNear: plural({
    one: '{n} Sprung bei {note}',
    other: '{n} Sprünge bei {note}',
  }),
  topsOf: plural({
    one: 'Gipfel {tops} von {n}',
    other: 'Gipfel {tops} von {n}',
  }),

  // ── What a screen reader hears at the result, from the room's one live region ──
  litSaid: '{pct}\u00a0% der Wellen leuchten',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Langsame Wellen mit viel Spielraum um die gepunktete Linie. In jeder Atempause erklingt der nächste Ton.',
  levelSinger:
    'Wellen in mittlerem Tempo, näher an der gepunkteten Linie. Auch hier erklingt in jeder Atempause der nächste Ton.',
  levelProfessional:
    'Schnelle Wellen, dicht an der gepunkteten Linie, und keine Töne in den Atempausen. Jede Welle muss ihren Gipfel sauber erreichen.',
} satisfies Translation<LipRollMessages>)
