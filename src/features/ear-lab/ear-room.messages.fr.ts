// ============================================================
// The Ear Lab room's settings, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The room here is its picture, `le décor`, and the four steps of its slider
// are the Sing room's words, for the same slider.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { EarRoomMessages } from './ear-room.messages'

export const MESSAGES = registerCatalog('i18n:ear-room.fr', {
  // ── The panel's head ──
  roomKicker: 'Décor',
  roomTitle: 'Choisis le décor',
  close: 'Fermer',
  roomNote:
    'Le décor est seulement visuel. Il ne change jamais un son ni un résultat, et ton choix reste sur cet appareil.',

  // ── How much of the room shows ──
  glassName: 'Présence du décor',
  glassTitle: 'À quel point on voit le décor',
  glass: select({
    focused: 'Discret',
    soft: 'Doux',
    clear: 'Net',
    open: 'Entier',
  }),
  glassValue: '{stop} · présence du décor\u00a0: {percent}',

  // ── How loud the drills play ──
  volumeName: 'Volume des exercices',
  volumeTitle: 'Le volume des sons de l’établi, en plus du volume de l’app',

  // ── The pace between trials ──
  pace: 'Entre les questions',
  holdName: 'Pause après la solution',
  holdTitle:
    'Combien de temps la solution reste affichée avant la question suivante',
  // The switch by its name: `Activée, la question suivante…` would say that
  // the question is on.
  paceNote:
    'Avec la suite automatique, la question suivante arrive après la pause\u00a0; sans elle, chaque exercice reste sur la solution jusqu’à «\u00a0Suivant\u00a0». C’est le même réglage que dans la barre de chaque exercice.',

  // ── The click The Grid plays ──
  gridClick: 'Le clic de l’exercice «\u00a0Grille\u00a0»',
  click: select({ wood: 'Bois', tick: 'Tic', soft: 'Doux' }),
  clickNote: select({
    wood: 'un bloc de bois au son rond, agréable au\u00a0casque',
    tick: 'brillant et sec',
    soft: 'grave et doux',
  }),
  clicksNote:
    'Tous les sons de l’établi et les clics de «\u00a0Grille\u00a0» suivent le volume des exercices, en plus du volume de l’app. Quand tu choisis un clic, tu l’entends une fois.',

  // ── Why there is no percent here ──
  rulersScore:
    'Des exercices qui s’adaptent gardent tout le monde autour de 75\u00a0% de réponses justes, pour toujours\u00a0: un score ne peut donc jamais montrer tes progrès. L’Ear Lab donne des seuils en unités réelles (cents, millisecondes) qui ne cessent de baisser et, face à des questions de difficulté fixe, des cotes (comme aux échecs) qui ne cessent de monter.',
  rulersSeal:
    'La calibration mesure à nouveau ton oreille, selon un protocole scellé. Les marques sur la colonne sont méritées, pas estimées\u00a0; l’entraînement ne trace jamais que la ligne plus pâle au-dessus.',
} satisfies Translation<EarRoomMessages>)
