// ============================================================
// The room kit, in French (fr-FR): the mic, a result, the level, a Warm-up stop
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { RoomKitMessages } from './room-kit.messages'

export const MESSAGES = registerCatalog('i18n:room-kit.fr', {
  // ── The mic, by its name to a screen reader ──
  micWait: 'Attends ton tour. Appuie pour arrêter',
  micListening: 'Micro actif. Appuie pour arrêter',
  micResult: 'Ton résultat arrive. Appuie pour arrêter',
  micOff: 'Micro désactivé',
  micOpening: 'Ouverture du micro',
  micSettle: 'Le micro attend ta note. Appuie pour arrêter',

  // ── The chip over the stage ──
  yourTurn: 'À\u00a0toi',

  // ── A result: the same again, or out of the room ──
  again: 'Recommencer',
  done: 'Terminé',

  // ── The mic would not open ──
  micFailed:
    'Le micro ne s’est pas ouvert. Vérifie qu’aucune autre app ne l’utilise, puis\u00a0réessaie.',
  micRefused:
    'Merc a besoin du micro pour t’entendre. Autorise-le dans les réglages, puis\u00a0réessaie.',
  micRefusedSettings:
    'Merc a besoin du micro pour t’entendre. Autorise-le dans les\u00a0réglages.',
  openSettings: 'Ouvrir les\u00a0réglages',
  tryAgain: 'Réessayer',

  // ── The level: a pill in the bar, and the sheet it opens ──
  levelPill: 'Niveau\u00a0: {level}',
  level: 'Niveau',
  levelLineApp: 'Tes autres exercices utilisent aussi ce\u00a0niveau.',
  levelLine:
    'C’est le «\u00a0Niveau de précision\u00a0» des réglages\u00a0: tes autres exercices l’utilisent\u00a0aussi.',
  close: 'Fermer',
  levels: 'Niveaux',

  // ── A room as a stop of the Warm-up ──
  skipStop: 'Passer l’étape',
  backToWarmUp: 'Retour à l’échauffement',
  stopOf: plural({
    one: '{name} {index} sur\u00a0{n}',
    many: '{name} {index} sur\u00a0{n}',
    other: '{name} {index} sur\u00a0{n}',
  }),
} satisfies Translation<RoomKitMessages>)
