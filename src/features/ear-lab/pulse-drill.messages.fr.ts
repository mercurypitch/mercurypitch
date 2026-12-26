// ============================================================
// Pulse's words, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Its faculty is `Rythme` already, so what it trains is the `dictée`: the
// singer gives back the rhythm that was heard. A call is a `rythme`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { PulseDrillMessages } from './pulse-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-pulse-drill.fr', {
  // ── On its "?" sheet ──
  measures: '{faculty} · dictée',
  description:
    'Quatre clics donnent le tempo, puis tu entends une mesure de rythme. Ensuite, l’app attend\u00a0: aucun son avant ta première frappe (sur la touche ou avec la barre d’espace). C’est la première frappe du rythme, quel que soit le moment où tu la places. À partir de là, la pulsation t’accompagne et la mesure se remplit de gauche à droite. Tape le reste du rythme au même tempo, chaque frappe dans l’ordre, et rien en trop. Le résultat est la subdivision la plus fine que tu réussis\u00a0: noires, croches, triolets ou doubles croches.',

  // ── Before the first call ──
  prompt:
    'Une mesure de rythme, puis une mesure à toi. Reproduis le\u00a0rythme.',
  calls: plural({
    one: '{n}\u00a0rythme',
    many: '{n}\u00a0de\u00a0rythmes',
    other: '{n}\u00a0rythmes',
  }),

  // ── On the pad, while a call sounds and after its verdict ──
  padListen: 'Écoute',
  padTheCall: 'le rythme',
  padNextCall: 'le rythme suivant arrive',
} satisfies Translation<PulseDrillMessages>)
