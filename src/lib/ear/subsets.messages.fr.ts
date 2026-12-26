// ============================================================
// The Ear Lab's words about a lesson's set, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// What a set counts (intervals, degrees, chords) stands after a colon, by its
// number alone: `quatre sur douze`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EarSubsetsMessages } from './subsets.messages'

export const MESSAGES = registerCatalog('i18n:ear-subsets.fr', {
  listAnd: '{list} et {last}',
  listOr: '{list} ou {last}',

  setLine: select({
    '2/6': 'Cette fois, seulement {list}\u00a0: deux sur six.',
    '3/6': 'Cette fois, seulement {list}\u00a0: trois sur six.',
    '4/6': 'Cette fois, seulement {list}\u00a0: quatre sur six.',
    '5/6': 'Cette fois, seulement {list}\u00a0: cinq sur six.',
    '2/12': 'Cette fois, seulement {list}\u00a0: deux sur douze.',
    '3/12': 'Cette fois, seulement {list}\u00a0: trois sur douze.',
    '4/12': 'Cette fois, seulement {list}\u00a0: quatre sur douze.',
    '5/12': 'Cette fois, seulement {list}\u00a0: cinq sur douze.',
    '6/12': 'Cette fois, seulement {list}\u00a0: six sur douze.',
    '7/12': 'Cette fois, seulement {list}\u00a0: sept sur douze.',
    '8/12': 'Cette fois, seulement {list}\u00a0: huit sur douze.',
    '9/12': 'Cette fois, seulement {list}\u00a0: neuf sur douze.',
    '10/12': 'Cette fois, seulement {list}\u00a0: dix sur douze.',
    '11/12': 'Cette fois, seulement {list}\u00a0: onze sur douze.',
  }),
  setLineMany: plural({
    one: 'Cette fois, seulement {list}\u00a0: {n} sur {whole}.',
    many: 'Cette fois, seulement {list}\u00a0: {n} sur {whole}.',
    other: 'Cette fois, seulement {list}\u00a0: {n} sur {whole}.',
  }),
  setLineMetres: select({
    '2/5': 'Cette fois, seulement {list}\u00a0: deux des cinq métriques.',
    '3/5': 'Cette fois, seulement {list}\u00a0: trois des cinq métriques.',
    '4/5': 'Cette fois, seulement {list}\u00a0: quatre des cinq métriques.',
    // `Seulement` and all five would contradict each other.
    '5/5': 'Cette fois, {list}\u00a0: les cinq métriques.',
  }),
  setLineMetresMany: plural({
    one: 'Cette fois, seulement {list}\u00a0: {n} des {whole} métriques.',
    many: 'Cette fois, seulement {list}\u00a0: {n} des {whole} métriques.',
    other: 'Cette fois, seulement {list}\u00a0: {n} des {whole} métriques.',
  }),

  ratingApart:
    'Ces réponses ont une cote à part\u00a0: celle de «\u00a0{drill}\u00a0» ne change pas.',
} satisfies Translation<EarSubsetsMessages>)
