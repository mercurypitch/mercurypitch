// ============================================================
// Stack, a chord's quality, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// In a sentence a quality brings its noun, `durski akord`, and is always in
// the nominative.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { StackDrillMessages } from './stack-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-stack-drill.hr', {
  // ── On its "?" sheet ──
  measures: '{faculty} · vrste akorda',
  description:
    'Jedan akord, svaki put na drugom temeljnom tonu. Imenuj njegovu vrstu. Ovdje počinje sluh za boju akorda: prvo dur i mol, a zatim vrste koje se slučajno nauče za nekoliko godina, a namjerno za nekoliko\u00a0tjedana.',

  // ── Before a run ──
  prompt: 'Jedan akord. Imenuj vrstu.',
  inList: select({
    'stack:maj': 'durski',
    'stack:min': 'molski',
    'stack:dim': 'smanjeni',
    'stack:aug': 'povećani',
    'stack:sus4': 'suspendirani',
    'stack:dom7': 'dominantni',
  }),

  // ── The answer is due ──
  question: 'Koja je to vrsta akorda?',

  // ── A quality in a sentence ──
  inLine: select({
    'stack:maj': 'durski akord',
    'stack:min': 'molski akord',
    'stack:dim': 'smanjeni akord',
    'stack:aug': 'povećani akord',
    'stack:sus4': 'suspendirani akord',
    'stack:dom7': 'dominantni septakord',
  }),

  // ── After a miss ──
  compareAnswer: select({
    'stack:maj': 'durski akord',
    'stack:min': 'molski akord',
    'stack:dim': 'smanjeni akord',
    'stack:aug': 'povećani akord',
    'stack:sus4': 'suspendirani akord',
    'stack:dom7': 'dominantni septakord',
  }),
  comparePick: select({
    'stack:maj': 'durski akord',
    'stack:min': 'molski akord',
    'stack:dim': 'smanjeni akord',
    'stack:aug': 'povećani akord',
    'stack:sus4': 'suspendirani akord',
    'stack:dom7': 'dominantni septakord',
  }),
} satisfies Translation<StackDrillMessages>)
