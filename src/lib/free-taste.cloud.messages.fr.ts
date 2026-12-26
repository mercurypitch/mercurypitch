// ============================================================
// The free taste, in French (fr-FR): a room's free runs, on its card
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). A room
// gives three runs at most, so `many`, the form for whole millions, has no
// `de`: with it the line would be one character over its slot.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { FreeTasteMessages } from './free-taste.cloud.messages'

export const MESSAGES = registerCatalog('i18n:free-taste-cloud.fr', {
  runs: plural({
    one: '{n}\u00a0séance gratuite',
    many: '{n}\u00a0séances gratuites',
    other: '{n}\u00a0séances gratuites',
  }),
  // The chip counts down with the noun alone: `Il reste 1 séance gratuite` is
  // 26 characters, and it holds 23.
  runsLeft: plural({
    one: '{n}\u00a0séance gratuite',
    many: '{n}\u00a0séances gratuites',
    other: '{n}\u00a0séances gratuites',
  }),
  runsUsed: '0\u00a0séance gratuite',

  // The Warm-up's card.
  warmUp: 'Ton échauffement gratuit',
  warmUpUsed: 'Échauffement gratuit utilisé',
} satisfies Translation<FreeTasteMessages>)
