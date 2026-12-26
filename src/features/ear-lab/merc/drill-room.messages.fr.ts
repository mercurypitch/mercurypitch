// ============================================================
// The drill room, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A round is a `question`, in Pulse a `rythme` and in The Chart a `mesure`; a
// calibration's track is a `piste`. The three buttons after a miss,
// `Réécouter`, `Comparer` and `Suivant`, are 191.5 px of the 195 they share.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { DrillRoomMessages } from './drill-room.messages'

export const MESSAGES = registerCatalog('i18n:ear-drill-room.fr', {
  // ── The head ──
  sealed: 'Scellée',
  help: 'À propos de l’exercice «\u00a0{drill}\u00a0» et de ses réglages',

  // ── The pill: how far the run is ──
  left: plural({
    one: 'encore env.\u00a0{n}',
    many: 'encore env.\u00a0{n}',
    other: 'encore env.\u00a0{n}',
  }),
  track: plural({
    one: 'Piste {index} sur {n}',
    many: 'Piste {index} sur {n}',
    other: 'Piste {index} sur {n}',
  }),
  round: plural({
    one: 'Question {index} sur {n}',
    many: 'Question {index} sur {n}',
    other: 'Question {index} sur {n}',
  }),
  call: plural({
    one: 'Rythme {index} sur {n}',
    many: 'Rythme {index} sur {n}',
    other: 'Rythme {index} sur {n}',
  }),
  chart: plural({
    one: 'Mesure {index} sur {n}',
    many: 'Mesure {index} sur {n}',
    other: 'Mesure {index} sur {n}',
  }),
  answered: plural({
    one: '{n}\u00a0réponse sur\u00a0{total}',
    many: '{n}\u00a0de\u00a0réponses sur\u00a0{total}',
    other: '{n}\u00a0réponses sur\u00a0{total}',
  }),
  staircase: 'L’escalier jusqu’ici\u00a0: {answers}, {turns}',
  staircaseStill: 'L’escalier n’a pas encore\u00a0bougé',

  // ── The pads ──
  answer: 'Réponse',
  pick: 'Ton choix',
  truth: 'La solution',
  judged: select({
    right: '{name}. Ton choix, et la solution',
    wrong: '{name}. Ton choix, mais pas la solution',
    truth: '{name}. La solution',
  }),
  flat: '{degree} bémol',
  sharp: '{degree} dièse',
  yourPhrase: 'Ta phrase',
  yourRoots: 'Tes fondamentales',

  // ── Under the mic, where an answer is sung ──
  mic: select({
    wait: 'Écoute d’abord',
    ready: 'Micro prêt',
    done: 'Micro fermé',
  }),

  // ── The row under the pads ──
  again: 'Réécouter',
  againLeft: plural({
    one: 'Réécouter · il en reste {n}',
    many: 'Réécouter · il en reste {n}',
    other: 'Réécouter · il en reste {n}',
  }),
  compare: 'Comparer',
  listening: 'Écoute',
  yourCall: 'À\u00a0toi',
  nextSoon: 'La suite dans un instant',
  next: 'Suivant',

  // ── On the plate a run ends on ──
  whatNext: 'Et maintenant',

  // ── The "?" sheet: a heading over each part of it ──
  instrument: 'L’exercice',
  sound: 'Le son',
  click: 'Le clic',
  roundTrip: 'Aller-retour',
  roundTripUnknown:
    'Pas encore mesuré\u00a0: tes frappes comptent telles\u00a0quelles.',
  whyNoPercent: 'Pourquoi il n’y a pas de\u00a0pourcentage',

  // ── The sheet over a run whose sound was taken away ──
  resume: 'Reprendre',

  // ── The sheet before a calibration ──
  calibrationTerms: 'Comment se passe la calibration',
} satisfies Translation<DrillRoomMessages>)
