// ============================================================
// Ng slides, in German (de-DE): the room, its result and its level
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { NgSlidesMessages } from './ng-slides.messages'

export const MESSAGES = registerCatalog('i18n:ng-slides.de', {
  // ── The mic, by its name to a screen reader ──
  start: 'Starten: Summ die Sirenen über die Brücke',

  // ── During a run ──
  chip: plural({
    one: 'Sirene {index} von {n}',
    other: 'Sirene {index} von {n}',
  }),

  // ── The result ──
  lit: 'der Brücke leuchten',
  noJumps: 'Keine Sprünge',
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
  litSaid: '{pct}\u00a0% der Brücke leuchten',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Langsame Sirenen mit viel Spielraum um die Linie. In jeder Atempause erklingt der nächste Ton.',
  levelSinger:
    'Sirenen in mittlerem Tempo, näher an der Linie. Auch hier erklingt in jeder Atempause der nächste Ton.',
  levelProfessional:
    'Schnelle Sirenen, dicht an der Linie, und keine Töne in den Atempausen. Jeder Gipfel muss sauber sitzen.',
} satisfies Translation<NgSlidesMessages>)
