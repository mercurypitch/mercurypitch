// ============================================================
// Merc's lines in Lip roll, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Merc speaks English; his bubble shows these. Each keeps the English
// order and about its length, so it reads while he speaks. He never says
// `je suis` for "I follow": it reads "I am".

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LipRollMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:lip-roll-merc.fr', {
  // ── As the room opens, and after a run is stopped (said aloud) ──
  introRoll:
    'Fais vibrer tes lèvres, brrr\u00a0: monte avec la vague, puis\u00a0redescends.',
  introFollow:
    'Fais vibrer tes lèvres et suis la vague, montée et\u00a0descente.',
  routineRoll: 'Fais vibrer tes lèvres, brrr, et suis la\u00a0vague.',
  anySet:
    'Chante d’abord une note confortable. Les vagues partiront de\u00a0là.',
  foundStart: 'Je l’ai. La première vague commence sur\u00a0{note}.',

  // ── Before the first wave: the first note plays, then the wave rolls in ──
  listenReach:
    'Voici {note}. Fais vibrer tes lèvres quand la vague\u00a0m’atteint.',
  listenRide:
    'C’est un\u00a0{note}. Fais vibrer tes lèvres dessus, puis monte avec la\u00a0vague.',

  // ── Between waves: about the wave just sung ──
  onAir: 'Sur la vague. Continue de\u00a0souffler.',
  cleanLit: 'Toute la vague est\u00a0illuminée.',
  cleanBreaks: 'Montée et descente, sans\u00a0coupure.',
  behind: 'Derrière la vague. Monte plus\u00a0tôt.',
  ahead: 'Devant la vague.\u00a0Ralentis.',
  shortTop: 'Le son reste sous {top}. Monte jusqu’en\u00a0haut.',
  pastTop: 'Le son dépasse {top}. Redescends plus\u00a0tôt.',
  // `Un saut vers C4` would be a jump to C4.
  jump: 'Un saut autour de {note}. Passe cet endroit\u00a0lentement.',
  break:
    'Le son s’est arrêté vers {note}. Continue de souffler à cet\u00a0endroit.',
  breath: 'Respire. La vague suivante commence sur\u00a0{note}.',
  tipCheeks:
    'Rien entendu sur celle-là. Relâche tes lèvres. Si elles ne vibrent pas, appuie doucement un doigt sur chaque\u00a0joue.',

  // ── At the result: about the whole run ──
  // His bubble is narrow here (98 px of text on a phone 320 px wide), so no
  // two words are held together that would not fit it.
  resultClean: 'Trois vagues, aucune\u00a0coupure.',
  resultFlip:
    'Le son saute chaque fois autour de {note}. Ralentis à cet\u00a0endroit.',
  resultBreaks:
    'Le son s’arrête vers {note}. Prends plus d’air et continue de\u00a0souffler.',
  tipOo:
    'Si tes lèvres ne vibrent pas, «\u00a0ouuu\u00a0» marche aussi. J’écoute la\u00a0note.',
  resultShort:
    'Les sommets sont restés trop bas. Suis chaque vague jusqu’en\u00a0haut.',
  result: 'Sur la vague {pct} du\u00a0temps.',
  newBest: 'Nouveau record\u00a0: sur la vague {pct} du\u00a0temps.',
  again: 'Mêmes vagues, nouveau\u00a0souffle.',

  // ── The mic closed by itself ──
  restOff:
    'Une minute sans aucun son\u00a0: le micro s’est arrêté. Appuie dessus pour\u00a0recommencer.',
  leftStopped:
    'La séance s’est arrêtée quand tu as quitté l’app. Appuie sur le micro pour\u00a0recommencer.',
} satisfies Translation<LipRollMercMessages>)
