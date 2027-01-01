// ============================================================
// Two tabs of the website and one library, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The heading names the other tab, and `y` is that tab: `cet onglet` or
// `celui-ci` could be either of the two. What the older version holds is
// said by what it stops, `la mise à jour de ta bibliothèque`: `occuper une
// bibliothèque` is to hold a sit-in there.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { DatabaseLifecycleMessages } from './database-lifecycle.messages'

export const MESSAGES = registerCatalog('i18n:database-lifecycle.fr', {
  outOfDate: 'Cet onglet n’est plus à jour.',
  outOfDateText:
    'Un autre onglet a mis Mercury Pitch à jour pendant que tu étais ici. Recharge la page pour continuer. Rien n’a été\u00a0perdu.',
  reload: 'Recharger',
  waiting: 'En attente d’un autre onglet.',
  waitingText:
    'Une version plus ancienne de Mercury Pitch y est encore ouverte et bloque la mise à jour de ta bibliothèque. Ferme les autres onglets et la mise à jour continuera. Rien n’a été\u00a0perdu.',
} satisfies Translation<DatabaseLifecycleMessages>)
