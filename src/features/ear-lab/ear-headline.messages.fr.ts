// ============================================================
// The Ear Lab's headline, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A short date brings a full stop of its own (`1er nov.`), so the line about
// the seal has the date in its middle.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { EarHeadlineMessages } from './ear-headline.messages'

export const MESSAGES = registerCatalog(
  'i18n:ear-headline.fr',
  {
    // ── A sealed Index ──
    index: 'Mercury Index\u00a0: {index}.',
    indexWas: 'En {month}, il était à {index}.',
    sealed: 'Calibration du {date}, scellée.',

    // ── The cents, before a seal ──
    cents: plural({
      one: '{n} cent.',
      many: '{n} de cents.',
      other: '{n} cents.',
    }),
    centsWere: plural({
      one: 'En {month}, c’était {n}.',
      many: 'En {month}, c’était {n}.',
      other: 'En {month}, c’était {n}.',
    }),
    unmarked: 'Fais une calibration pour marquer la\u00a0colonne.',

    // ── Before either ──
    nothing: 'Aucun résultat pour l’instant.',
    nothingNext:
      'Deux minutes avec «\u00a0D’un cheveu\u00a0» donnent un premier\u00a0résultat.',
  } satisfies Translation<EarHeadlineMessages>,
  { sameAsEnglish: ['cents'] },
)
