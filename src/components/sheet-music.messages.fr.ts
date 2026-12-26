// ============================================================
// The sheet view, in French (fr-FR): a song as standard notation
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { SheetMusicMessages } from './sheet-music.messages'

export const MESSAGES = registerCatalog('i18n:sheet-music.fr', {
  // ── The heading ──
  // What French calls a score whose cursor moves with the music. `En direct`
  // is a broadcast.
  kicker: 'Partition animée · {key}',
  // As the Sing room's key chip has them (sing-room.messages.fr.ts).
  keyName: select({
    major: '{key}\u00a0majeur',
    minor: '{key}\u00a0mineur',
    'natural-minor': '{key}\u00a0mineur naturel',
    'harmonic-minor': '{key}\u00a0mineur harmonique',
    'melodic-minor': '{key}\u00a0mineur mélodique',
    dorian: '{key}\u00a0dorien',
    phrygian: '{key}\u00a0phrygien',
    lydian: '{key}\u00a0lydien',
    mixolydian: '{key}\u00a0mixolydien',
    locrian: '{key}\u00a0locrien',
    pentatonic: '{key}\u00a0pentatonique',
    'pentatonic-major': '{key}\u00a0pentatonique majeure',
    'pentatonic-minor': '{key}\u00a0pentatonique mineure',
    blues: '{key}\u00a0blues',
    chromatic: '{key}\u00a0chromatique',
  }),
  ownScale: '{key} {scale}',

  // ── What a click does, small, at the right of the heading ──
  following: 'La partition suit la lecture',
  clickToSeek: 'Appuie sur la portée pour aller à cet endroit',
  clickToAdd: 'Appuie pour ajouter · clic droit pour retirer',
  clickToScrub:
    'Appuie sur une mesure pour y aller · fais glisser pour avancer ou reculer',

  // ── The two ways a click works in Compose, side by side ──
  pointerMode: 'Mode du pointeur sur la partition',
  edit: 'Modifier',
  editTip: 'Modifier\u00a0: appuie sur la portée pour ajouter des notes',
  scrub: 'Parcourir',
  scrubTip:
    'Parcourir\u00a0: appuie sur la portée ou fais glisser pour déplacer la lecture',

  // ── In the place of the staff: a line, and a smaller one under it ──
  empty: 'Aucune mélodie à afficher pour l’instant',
  emptyHow:
    'Charge une mélodie ou ajoute des notes dans «\u00a0Composition\u00a0» pour créer la\u00a0partition.',
  preparing: 'Préparation de la partition',
  preparingFont:
    'La police de la partition se charge, puis la partition\u00a0s’affiche.',
  unavailable: 'Partition indisponible',
  fontFailed:
    'La police de la partition n’a pas pu être chargée. Rouvre cette vue pour\u00a0réessayer.',
  notDrawn: 'La partition n’a pas pu être\u00a0dessinée.',
} satisfies Translation<SheetMusicMessages>)
