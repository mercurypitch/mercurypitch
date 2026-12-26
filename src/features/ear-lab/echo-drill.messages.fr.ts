// ============================================================
// Echo, the drill, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { EchoDrillMessages } from './echo-drill.messages'

export const MESSAGES = registerCatalog('i18n:ear-echo-drill.fr', {
  // ── On its "?" sheet ──
  measures: '{faculty} · dictée',
  description:
    'Une cadence installe la tonalité, puis tu entends une courte phrase, de trois à six notes. Reproduis-la sur la gamme, note après note, dans l’ordre\u00a0: 1 est la maison, et 8 la maison du dessus. Tant que la dernière note manque, la touche Retour arrière en efface une\u00a0; la phrase est vérifiée d’un seul coup. Si tu la manques, tu la réentends, plus lentement. Plus ta cote monte, plus les phrases passent des notes voisines aux sauts.',

  // ── Before a run ──
  prompt:
    'Une phrase dans une tonalité installée. Reproduis-\u2060la dans\u00a0l’ordre.',
  singNote:
    'Quand la phrase est finie, chante-la ou joue-la à ton rythme\u00a0: ta réponse montre chaque note que le micro entend, et elle se termine toute seule après un moment de silence, ou avec «\u00a0Terminé\u00a0». À la voix, tes réponses ont une cote à part\u00a0; les phrases gardent la difficulté fixée par tes réponses sur les touches.',
} satisfies Translation<EchoDrillMessages>)
