// ============================================================
// Stack, the chords' drill, in Spanish (es-ES)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-es.md).
//
// A chord's quality is `el tipo de acorde`, as Merc's plate says it. In a
// sentence the suspended fourth and the dominant seventh have their article:
// `Era una 7.ª de dominante`.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { StackDrillMessages } from './stack-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-stack-drill.es', {
  // ── On its "?" sheet ──
  measures: '{faculty} · tipo de acorde',
  description:
    'Un acorde, sobre una fundamental que cambia cada vez. Di de qué tipo es. El oído para el color empieza aquí: primero, mayor y menor; después, los tipos que por casualidad llevan años y, a propósito, semanas.',

  // ── Before a run ──
  prompt: 'Un acorde. Di de qué tipo es.',
  inList: select({
    'stack:maj': 'mayor',
    'stack:min': 'menor',
    'stack:dim': 'disminuido',
    'stack:aug': 'aumentado',
    'stack:sus4': '4.ª suspendida',
    'stack:dom7': '7.ª de dominante',
  }),

  // ── The answer is due ──
  question: '¿De qué tipo era el acorde?',

  // ── A quality in a sentence ──
  inLine: select({
    'stack:maj': 'mayor',
    'stack:min': 'menor',
    'stack:dim': 'disminuido',
    'stack:aug': 'aumentado',
    'stack:sus4': 'una 4.ª suspendida',
    'stack:dom7': 'una 7.ª de dominante',
  }),

  // ── After a miss ──
  compareAnswer: select({
    'stack:maj': 'el acorde mayor',
    'stack:min': 'el acorde menor',
    'stack:dim': 'el acorde disminuido',
    'stack:aug': 'el acorde aumentado',
    'stack:sus4': 'el acorde de cuarta suspendida',
    'stack:dom7': 'el acorde de séptima de dominante',
  }),
  comparePick: select({
    'stack:maj': 'un acorde mayor',
    'stack:min': 'un acorde menor',
    'stack:dim': 'un acorde disminuido',
    'stack:aug': 'un acorde aumentado',
    'stack:sus4': 'un acorde de cuarta suspendida',
    'stack:dom7': 'un acorde de séptima de dominante',
  }),
} satisfies Translation<StackDrillMessages>)
