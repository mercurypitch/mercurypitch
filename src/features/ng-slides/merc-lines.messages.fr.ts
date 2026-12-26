// ============================================================
// Merc's lines in Ng slides, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Merc speaks English; his bubble shows these. Each keeps the English
// order and about its length, so it reads while he speaks. The hum is the
// sound itself, `le « ng »`: French has no short noun for it that is not a
// bee's.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { NgSlidesMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:ng-slides-merc.fr', {
  // ── As the room opens, and after a run is stopped (said aloud) ──
  introSing:
    'Fredonne sur «\u00a0ng\u00a0», comme à la fin de «\u00a0parking\u00a0». Monte en glissant, puis\u00a0redescends.',
  introFollow:
    'Fredonne sur «\u00a0ng\u00a0» et suis l’arche, montée et\u00a0descente.',
  routineSlide:
    'Fredonne sur «\u00a0ng\u00a0» en glissant le long de\u00a0l’arche.',
  anyBuild:
    'Fredonne d’abord une note confortable. Les sirènes partiront de\u00a0là.',
  foundStart: 'Je l’ai. La première sirène commence sur\u00a0{note}.',

  // ── Before the first slide: the first note plays, then the arch rolls in ──
  listenReach: 'Voici {note}. Fredonne-\u2060la quand l’arche\u00a0m’atteint.',
  listenStart:
    'C’est un\u00a0{note}. Commence à fredonner quand l’arche\u00a0m’atteint.',

  // ── Between slides: about the slide just sung ──
  onKeep: 'Sur la ligne. Continue en\u00a0glissant.',
  behind: 'Un peu derrière. Commence la sirène plus\u00a0tôt.',
  ahead: 'Devant la ligne. Ralentis la\u00a0sirène.',
  topFlat: 'Le son reste sous {top}. Monte un peu plus\u00a0haut.',
  topSharp: 'Le son dépasse {top}. Redescends plus\u00a0tôt.',
  jump: 'Un saut autour de {note}. Passe cet endroit en glissant\u00a0lentement.',
  break:
    'Le «\u00a0ng\u00a0» s’est arrêté. Tiens-\u2060le jusqu’à la fin de la\u00a0sirène.',
  breath: 'Respire. La sirène suivante commence sur\u00a0{note}.',
  silent:
    'Je n’ai rien entendu sur celle-\u2060là. La suivante commence sur\u00a0{note}.',
  cleanSmooth: 'Une sirène bien\u00a0fluide.',
  cleanJumps: 'Aucun saut sur\u00a0celle-\u2060là.',

  // ── At the result: about the whole run ──
  resultClean: 'Cinq sirènes, aucun\u00a0saut.',
  resultFlip:
    'Le son saute chaque fois autour de {note}. Ralentis à cet\u00a0endroit.',
  resultTops:
    'Les sommets étaient trop bas. Monte bien jusqu’à la note la plus\u00a0haute.',
  resultLate:
    'Le son restait derrière la ligne. Commence chaque sirène un peu plus\u00a0tôt.',
  result: 'Sur la ligne {pct} du\u00a0temps.',
  newBest: 'Nouveau record\u00a0: sur la ligne {pct} du\u00a0temps.',
  again: 'Mêmes sirènes, nouveau\u00a0souffle.',

  // ── The mic closed by itself ──
  restOff:
    'Une minute sans «\u00a0ng\u00a0»\u00a0: le micro s’est arrêté. Appuie dessus pour\u00a0recommencer.',
  leftStopped:
    'La séance s’est arrêtée quand tu as quitté l’app. Appuie sur le micro pour recommencer.',
} satisfies Translation<NgSlidesMercMessages>)
