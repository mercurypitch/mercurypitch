// ============================================================
// Merc's lines in Long note, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Merc speaks English; his bubble shows these. Each keeps the English
// order and about its length, so it reads while he speaks. `Pleine` and
// `à moitié` are said of the lantern, `la`, `une` and `tenue` of the note.

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { LongNoteMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:long-note-merc.fr', {
  // ── As the room opens, and after a take is stopped (said aloud) ──
  introBreathe: 'Inspire, puis tiens ta\u00a0note.',
  introEasy: 'Tiens ta note tant que ça reste\u00a0confortable.',
  introFills: 'Tiens ta note. La lumière monte tant que tu restes\u00a0dessus.',
  anyEasy: 'Chante une note confortable. Je la\u00a0trouverai.',
  anyFollow: 'Commence sur une note confortable. Je te\u00a0suivrai.',

  // ── While the mic listens for the note ──
  listenReady: 'Quand tu veux. Je\u00a0t’écoute.',
  listenBreathe: 'Respire, puis chante un\u00a0{note}.',

  // ── In the chip while the note is held ──
  lockHold: 'Sur {note}. Tiens-\u2060la comme\u00a0ça.',
  lockRight: 'Pile sur\u00a0{note}.',
  foundHold: 'Je l’ai\u00a0: {note}. Maintenant, tiens-\u2060la.',
  foundThere: 'Va pour {note}. Tiens-\u2060la comme\u00a0ça.',
  steadyKeep: 'Stable. Continue comme\u00a0ça.',
  steadyNice: 'Bien\u00a0stable.',
  sharpTouch: 'Un peu trop haut. Redescends d’un\u00a0rien.',
  sharpEase: 'Trop haut. Redescends\u00a0doucement.',
  flatTouch: 'Un peu trop bas. Remonte d’un\u00a0rien.',
  flatLift: 'Trop bas. Remonte un\u00a0peu.',
  breakOff: 'À côté de la note. Retrouve\u00a0{note}.',
  fullKeepGoing: '12\u00a0secondes, la moitié. Tiens jusqu’en\u00a0haut.',
  fullHalfway: 'À mi-\u2060hauteur. Reste dessus jusqu’en\u00a0haut.',
  topSteady: 'Stable. Le haut se\u00a0remplit.',
  topRising: 'Bien stable. Le haut se\u00a0remplit.',
  topFilling: 'Sur la note. Le haut se\u00a0remplit.',
  topStay: 'Toujours sur la note. Le haut se\u00a0remplit.',
  topSteadier: 'Pour le haut, il faut une note plus\u00a0stable.',
  // `Plus stable` would open the sentence, and it can be read "no longer
  // steady".
  topStill: 'Sur la note. Stabilise-\u2060la pour le\u00a0haut.',
  brimLetGo: 'Pleine jusqu’en haut. Tu peux\u00a0relâcher.',
  brimGo: 'Pleine à ras bord. Relâche quand tu\u00a0veux.',

  // ── After the take ──
  bestNote: 'Nouveau record sur {note}\u00a0!',
  bestLongest: 'C’est ton {note} le plus long\u00a0jusqu’ici.',
  resultAgain: 'Bien tenue. Encore une\u00a0?',
  resultTwelve:
    'Bien tenue. 12\u00a0secondes sur la note remplissent la lanterne à\u00a0moitié.',
  resultLonger:
    'Au-\u2060delà de 12\u00a0secondes sur {note}. Tiens plus longtemps pour remplir le\u00a0haut.',
  resultHoldLonger:
    'Tiens ton {note} plus longtemps, et le haut se remplit\u00a0aussi.',
  resultSteadier:
    'Au-\u2060delà de 12\u00a0secondes sur {note}. Une note plus stable remplit le\u00a0haut.',
  resultStiller: 'Stabilise ton {note} pour remplir davantage le\u00a0haut.',
  resultBrimOn: 'Pleine à ras bord sur\u00a0{note}.',
  resultTop: 'Tu as rempli la lanterne jusqu’en haut sur\u00a0{note}.',
  missedHear: 'Appuie sur {note} pour entendre la note, puis\u00a0recommence.',
  missedNever:
    'Jamais tout à fait sur {note}. Écoute la note, puis\u00a0recommence.',
  againFresh: 'Même note, nouveau\u00a0souffle.',
  againTwo: 'Deuxième prise. Inspire\u00a0d’abord.',

  // ── At rest ──
  sleepWake: 'Chante un {note} pour me\u00a0réveiller.',
  sleepAny: 'Chante n’importe quelle note pour me\u00a0réveiller.',
  restQuiet:
    'Une minute sans t’entendre\u00a0: le micro s’est arrêté. Appuie dessus pour\u00a0chanter.',
  restAgain:
    'Micro arrêté après une minute sans t’entendre. Appuie dessus pour\u00a0recommencer.',
  leftStopped:
    'La note s’est arrêtée quand tu as quitté l’app. Appuie sur le micro pour\u00a0recommencer.',
} satisfies Translation<LongNoteMercMessages>)
