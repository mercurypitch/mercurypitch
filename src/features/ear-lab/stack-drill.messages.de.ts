// ============================================================
// Stack, the chords' drill, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
//
// A chord's quality is its `Akkordtyp`. In a sentence `Dur`, `Moll`,
// `vermindert` and `übermäßig` stand bare, and the two nouns have their
// article: `Das war ein Septakkord.`

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { StackDrillMessages } from './stack-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-stack-drill.de', {
  // ── On its "?" sheet ──
  measures: '{faculty} · Akkordtyp',
  description:
    'Ein Akkord, jedes Mal auf einem anderen Grundton. Nenne den Akkordtyp. Hier beginnt das Gehör für Klangfarben: zuerst Dur und Moll, dann die Typen, die nebenbei Jahre brauchen und mit gezieltem Üben nur Wochen.',

  // ── Before a run ──
  prompt: 'Ein Akkord. Nenne den Akkordtyp.',
  inList: select({
    'stack:maj': 'Dur',
    'stack:min': 'Moll',
    'stack:dim': 'vermindert',
    'stack:aug': 'übermäßig',
    'stack:sus4': 'Quartvorhalt',
    'stack:dom7': 'Septakkord',
  }),

  // ── The answer is due ──
  question: 'Welcher Akkordtyp war das?',

  // ── A quality in a sentence ──
  inLine: select({
    'stack:maj': 'Dur',
    'stack:min': 'Moll',
    'stack:dim': 'vermindert',
    'stack:aug': 'übermäßig',
    'stack:sus4': 'ein Quartvorhalt',
    'stack:dom7': 'ein Septakkord',
  }),

  // ── After a miss ──
  compareAnswer: select({
    'stack:maj': 'der Durakkord',
    'stack:min': 'der Mollakkord',
    'stack:dim': 'der verminderte Akkord',
    'stack:aug': 'der übermäßige Akkord',
    'stack:sus4': 'der Quartvorhalt',
    'stack:dom7': 'der Septakkord',
  }),
  comparePick: select({
    'stack:maj': 'ein Durakkord',
    'stack:min': 'ein Mollakkord',
    'stack:dim': 'ein verminderter Akkord',
    'stack:aug': 'ein übermäßiger Akkord',
    'stack:sus4': 'ein Quartvorhalt',
    'stack:dom7': 'ein Septakkord',
  }),
} satisfies Translation<StackDrillMessages>)
