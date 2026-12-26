// ============================================================
// The voice rest, in French (fr-FR): a clock that says when to stop singing
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md). The
// rest is `la pause` and its clock `le minuteur`. `min` is alike at every
// number, and keeps the first notice to two rows with 120 minutes in it.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { VoiceRestMessages } from './voice-rest.messages'

export const MESSAGES = registerCatalog('i18n:voice-rest.fr', {
  // ── The two notices ──
  due: plural({
    one: '{n}\u00a0min de chant. Repose ta voix {rest}\u00a0min. Le minuteur repart quand tu\u00a0t’arrêtes.',
    many: '{n}\u00a0min de chant. Repose ta voix {rest}\u00a0min. Le minuteur repart quand tu\u00a0t’arrêtes.',
    other:
      '{n}\u00a0min de chant. Repose ta voix {rest}\u00a0min. Le minuteur repart quand tu\u00a0t’arrêtes.',
  }),
  over: plural({
    one: 'Fin de la pause\u00a0: ta voix s’est reposée {n}\u00a0minute. On reprend quand tu\u00a0veux.',
    many: 'Fin de la pause\u00a0: ta voix s’est reposée {n}\u00a0de minutes. On reprend quand tu\u00a0veux.',
    other:
      'Fin de la pause\u00a0: ta voix s’est reposée {n}\u00a0minutes. On reprend quand tu\u00a0veux.',
  }),

  // ── The pill ──
  singing: 'Tu chantes, encore {time} avant la pause',
  resting: 'Ta voix fait une pause, encore {time}',
  rest: 'Pause',
  resume: 'Reprendre',
  startTip: plural({
    one: 'Commencer maintenant la pause de {n}\u00a0minute',
    many: 'Commencer maintenant la pause de {n}\u00a0de minutes',
    other: 'Commencer maintenant la pause de {n}\u00a0minutes',
  }),
  endTip: 'Terminer la pause et se remettre à chanter',
  startName: plural({
    one: 'Pause\u00a0: commencer maintenant la pause de {n}\u00a0minute. {state}.',
    many: 'Pause\u00a0: commencer maintenant la pause de {n}\u00a0de minutes. {state}.',
    other:
      'Pause\u00a0: commencer maintenant la pause de {n}\u00a0minutes. {state}.',
  }),
  endName:
    'Reprendre\u00a0: terminer la pause et se remettre à chanter. {state}.',
} satisfies Translation<VoiceRestMessages>)
