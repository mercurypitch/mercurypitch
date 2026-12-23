// ============================================================
// The Chart's words, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// A chart is a `Takt`, notated, and the notes one is written in come from
// instruments.messages.de.ts (`Viertel und Achtel`). After `ohne` their plural
// stays as it is; `mit` would ask for `Achteln`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { ChartDrillMessages } from './chart-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-chart-drill.de', {
  // ── On its "?" sheet ──
  measures: '{faculty} · Notenlesen',
  description:
    'Der Rhythmus steht in Noten über dem Feld, und zu hören ist nur der Puls. Vier Klicks zählen das Tempo vor, dann wartet die App: Nichts klingt bis zu deinem ersten Schlag (auf dem Feld oder mit der Leertaste). Er ist der erste notierte Schlag, wann immer du ihn setzt. Von da an begleitet dich der Puls, und der Takt füllt sich von links nach rechts. Tippe den Rest im selben Tempo, jeden Schlag der Reihe nach und keinen zu viel. Hier liest du; in der Übung „Puls“ ist es ein Diktat.',

  // ── Before the first chart ──
  prompt: 'Ein notierter Takt, dazu der Klick. Tippe ihn vom Blatt.',
  charts: plural({ one: '{n} Takt', other: '{n} Takte' }),
  chartsAsking: plural({
    one: '{n} Takt · {asks}',
    other: '{n} Takte · {asks}',
  }),
  asks: 'nur {values}',

  setLine: select({
    '3/15': 'Diesmal nur drei der fünfzehn Takte.',
    '4/15': 'Diesmal nur vier der fünfzehn Takte.',
    '5/15': 'Diesmal nur fünf der fünfzehn Takte.',
    '6/15': 'Diesmal nur sechs der fünfzehn Takte.',
    '7/15': 'Diesmal nur sieben der fünfzehn Takte.',
    '8/15': 'Diesmal nur acht der fünfzehn Takte.',
    '9/15': 'Diesmal nur neun der fünfzehn Takte.',
    '10/15': 'Diesmal nur zehn der fünfzehn Takte.',
    '11/15': 'Diesmal nur elf der fünfzehn Takte.',
    '12/15': 'Diesmal nur zwölf der fünfzehn Takte.',
    '13/15': 'Diesmal nur dreizehn der fünfzehn Takte.',
    '14/15': 'Diesmal nur vierzehn der fünfzehn Takte.',
  }),
  setLineMany: plural({
    one: 'Diesmal nur {n} der {whole} Takte.',
    other: 'Diesmal nur {n} der {whole} Takte.',
  }),
  setLineWithout: select({
    '2/15': 'Diesmal nur zwei der fünfzehn Takte, alle ohne {values}.',
    '3/15': 'Diesmal nur drei der fünfzehn Takte, alle ohne {values}.',
    '4/15': 'Diesmal nur vier der fünfzehn Takte, alle ohne {values}.',
    '5/15': 'Diesmal nur fünf der fünfzehn Takte, alle ohne {values}.',
    '6/15': 'Diesmal nur sechs der fünfzehn Takte, alle ohne {values}.',
    '7/15': 'Diesmal nur sieben der fünfzehn Takte, alle ohne {values}.',
    '8/15': 'Diesmal nur acht der fünfzehn Takte, alle ohne {values}.',
    '9/15': 'Diesmal nur neun der fünfzehn Takte, alle ohne {values}.',
    '10/15': 'Diesmal nur zehn der fünfzehn Takte, alle ohne {values}.',
    '11/15': 'Diesmal nur elf der fünfzehn Takte, alle ohne {values}.',
    '12/15': 'Diesmal nur zwölf der fünfzehn Takte, alle ohne {values}.',
  }),
  setLineWithoutMany: plural({
    one: 'Diesmal nur {n} der {whole} Takte, alle ohne {values}.',
    other: 'Diesmal nur {n} der {whole} Takte, alle ohne {values}.',
  }),

  // ── Its rating ──
  ratingName: 'Vom Blatt',

  // ── On the pad, while the clicks count in and after the verdict ──
  padRead: 'Lies',
  padNextChart: 'gleich kommt der nächste Takt',
} satisfies Translation<ChartDrillMessages>)
