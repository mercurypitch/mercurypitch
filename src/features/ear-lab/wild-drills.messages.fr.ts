// ============================================================
// Home, Echo and Bassline in the Wild, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The Column is `la colonne`. Who sings in the song is `la voix`, never a man
// or a woman.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WildDrillsMessages } from './wild-drills.messages'

export const MESSAGES = registerCatalog('i18n:ear-wild-drills.fr', {
  measures: '{faculty} · {key}',

  // `le degré 3`, `le degré ii`, as Home on the bench says it.
  inLine: 'le degré {degree}',

  // ── Home in the Wild ──
  homeDescription:
    'La tonalité de la chanson elle-même, trouvée à partir de la voix d’origine. Un accord l’installe, puis tu entends la chanson jusqu’à une note longue de la voix\u00a0: dis sur quel degré elle se pose, de un à sept. Si tu réponds à côté, tu réentends la fin de l’extrait. La cote est à part, celle du carnet de terrain, et la colonne ne bouge jamais pour elle.',
  homePrompt: 'La voix se pose sur quel\u00a0degré\u00a0?',
  homeAnswer: 'C’était quel degré de la tonalité de la\u00a0chanson\u00a0?',

  // ── Echo in the Wild ──
  echoDescription:
    'Un accord installe la tonalité de la chanson, puis tu entends une phrase de la voix d’origine\u00a0: trois à six notes trouvées par l’analyse. Reproduis-la sur la gamme, dans l’ordre\u00a0; 8 compte comme 1, parce que les degrés de la chanson sont nommés à l’intérieur de l’octave. Si tu la manques, tu la réentends. La cote est à part, celle du carnet de terrain, et la colonne ne bouge jamais pour elle.',
  echoPrompt:
    'Une phrase de la voix d’origine. Reproduis-\u2060la dans\u00a0l’ordre.',
  echoSingNote:
    'Quand la phrase est finie, chante-la ou joue-la à ton rythme\u00a0: ta réponse montre chaque note que le micro entend, et elle se termine toute seule après un moment de silence, ou avec «\u00a0Terminé\u00a0». À la voix, tes réponses ont une cote à part.',

  // ── Bassline in the Wild ──
  basslineDescription:
    'Un accord installe la tonalité de la chanson, puis tu entends deux de ses accords (la piste de basse, si la chanson a ses pistes séparées). La première fondamentale t’est donnée\u00a0; réponds par le degré où va la suivante. Si tu réponds à côté, tu réentends les deux. La cote est à part, celle du carnet de terrain, et la colonne ne bouge jamais pour elle.',
  basslinePrompt: 'La fondamentale bouge. Vers quel\u00a0degré\u00a0?',
  basslineAnswer:
    'La fondamentale a quitté {numeral}. Vers quel\u00a0degré\u00a0?',
} satisfies Translation<WildDrillsMessages>)
