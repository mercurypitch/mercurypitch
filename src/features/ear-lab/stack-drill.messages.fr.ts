// ============================================================
// Stack, the chords' drill, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
//
// A chord's quality is its `type d’accord`. In a sentence the noun comes with
// it and carries the article: `C’était un accord mineur.`, `un accord de
// septième`. In a set's list the names stand bare.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { StackDrillMessages } from './stack-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-stack-drill.fr', {
  // ── On its "?" sheet ──
  measures: '{faculty} · type d’accord',
  description:
    'Un accord, sur une fondamentale qui change à chaque fois. Nomme le type d’accord. C’est ici que ton oreille apprend la couleur des accords\u00a0: d’abord majeur et mineur, puis les types qu’on met des années à reconnaître par hasard, et quelques semaines quand on s’y met exprès.',

  // ── Before a run ──
  prompt: 'Un accord. Nomme son\u00a0type.',
  inList: select({
    'stack:maj': 'majeur',
    'stack:min': 'mineur',
    'stack:dim': 'diminué',
    'stack:aug': 'augmenté',
    'stack:sus4': 'suspendu',
    'stack:dom7': 'septième',
  }),

  // ── The answer is due ──
  question: 'C’était quel type\u00a0d’accord\u00a0?',

  // ── A quality in a sentence ──
  inLine: select({
    'stack:maj': 'un accord majeur',
    'stack:min': 'un accord mineur',
    'stack:dim': 'un accord diminué',
    'stack:aug': 'un accord augmenté',
    'stack:sus4': 'un accord suspendu',
    'stack:dom7': 'un accord de septième',
  }),

  // ── After a miss ──
  compareAnswer: select({
    'stack:maj': 'l’accord majeur',
    'stack:min': 'l’accord mineur',
    'stack:dim': 'l’accord diminué',
    'stack:aug': 'l’accord augmenté',
    'stack:sus4': 'l’accord suspendu',
    'stack:dom7': 'l’accord de septième',
  }),
  comparePick: select({
    'stack:maj': 'un accord majeur',
    'stack:min': 'un accord mineur',
    'stack:dim': 'un accord diminué',
    'stack:aug': 'un accord augmenté',
    'stack:sus4': 'un accord suspendu',
    'stack:dom7': 'un accord de septième',
  }),
} satisfies Translation<StackDrillMessages>)
