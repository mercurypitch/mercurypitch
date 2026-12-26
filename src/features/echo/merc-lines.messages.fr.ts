// ============================================================
// Merc's lines in Echo, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Merc speaks English; his bubble shows these. Each keeps the English
// order and about its length, so it reads while he speaks.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { EchoMercMessages } from './merc-lines.messages'

export const MESSAGES = registerCatalog('i18n:echo-merc.fr', {
  // ── As the room opens, and after a run is stopped (said aloud) ──
  introFirst: 'Je chante d’abord. Puis tu reprends la\u00a0phrase.',
  introListen: 'Écoute ma phrase, puis reprends-\u2060la à ton\u00a0tour.',
  anyEasy:
    'Chante d’abord une note confortable. Mes phrases partiront de\u00a0là.',
  anyStart:
    'Commence sur une note confortable. Je construirai mes phrases dessus.',
  foundFirst: 'Je l’ai\u00a0: {note}. Voici la première\u00a0phrase.',
  foundFrom: 'Va pour {note}. Voici ma première\u00a0phrase.',

  // ── While a phrase is sung back ──
  earlyLast: 'Attends ma dernière note, puis\u00a0chante.',
  earlyFinish: 'Laisse-\u2060moi finir, puis reprends la\u00a0phrase.',
  flatLift: select({
    '1': 'La première note était trop basse. Monte-\u2060la un\u00a0peu.',
    '2': 'La deuxième note était trop basse. Monte-\u2060la un\u00a0peu.',
    '3': 'La troisième note était trop basse. Monte-\u2060la un\u00a0peu.',
    '4': 'La quatrième note était trop basse. Monte-\u2060la un\u00a0peu.',
    '5': 'La cinquième note était trop basse. Monte-\u2060la un\u00a0peu.',
    '6': 'La sixième note était trop basse. Monte-\u2060la un\u00a0peu.',
    other: 'La note\u00a0{nth} était trop basse. Monte-\u2060la un\u00a0peu.',
  }),
  flatUp: select({
    '1': 'La première note était un peu basse. Vise plus\u00a0haut.',
    '2': 'La deuxième note était un peu basse. Vise plus\u00a0haut.',
    '3': 'La troisième note était un peu basse. Vise plus\u00a0haut.',
    '4': 'La quatrième note était un peu basse. Vise plus\u00a0haut.',
    '5': 'La cinquième note était un peu basse. Vise plus\u00a0haut.',
    '6': 'La sixième note était un peu basse. Vise plus\u00a0haut.',
    other: 'La note\u00a0{nth} était un peu basse. Vise plus\u00a0haut.',
  }),
  sharpEase: select({
    '1': 'La première note était trop haute. Redescends un\u00a0peu.',
    '2': 'La deuxième note était trop haute. Redescends un\u00a0peu.',
    '3': 'La troisième note était trop haute. Redescends un\u00a0peu.',
    '4': 'La quatrième note était trop haute. Redescends un\u00a0peu.',
    '5': 'La cinquième note était trop haute. Redescends un\u00a0peu.',
    '6': 'La sixième note était trop haute. Redescends un\u00a0peu.',
    other: 'La note\u00a0{nth} était trop haute. Redescends un\u00a0peu.',
  }),
  sharpDown: select({
    '1': 'La première note était un peu haute. Chante-\u2060la un peu plus\u00a0bas.',
    '2': 'La deuxième note était un peu haute. Chante-\u2060la un peu plus\u00a0bas.',
    '3': 'La troisième note était un peu haute. Chante-\u2060la un peu plus\u00a0bas.',
    '4': 'La quatrième note était un peu haute. Chante-\u2060la un peu plus\u00a0bas.',
    '5': 'La cinquième note était un peu haute. Chante-\u2060la un peu plus\u00a0bas.',
    '6': 'La sixième note était un peu haute. Chante-\u2060la un peu plus\u00a0bas.',
    other:
      'La note\u00a0{nth} était un peu haute. Chante-\u2060la un peu plus\u00a0bas.',
  }),
  otherWas: 'Tu as chanté un\u00a0{sung}. La note était un\u00a0{target}.',
  otherLanded: 'Ta note était un\u00a0{sung}. La mienne, un\u00a0{target}.',
  slidLand: 'Pose-\u2060toi sur chaque note avant de\u00a0continuer.',
  slidStay: 'Reste un instant sur chaque note, puis avance.',
  silentAfter:
    'Je n’ai rien entendu. Reprends la phrase après ma dernière\u00a0note.',
  silentTurn:
    'Rien ne m’est parvenu. Quand ma dernière note s’arrête, c’est à\u00a0toi.',

  // ── After each phrase ──
  allCount: plural({
    one: '{n}\u00a0note sur\u00a0{n}. Phrase suivante.',
    many: 'Les {n}\u00a0de notes y\u00a0sont. Phrase suivante.',
    other: 'Les {n}\u00a0notes y\u00a0sont. Phrase suivante.',
  }),
  allPitch: 'Toutes justes. Voici la phrase\u00a0suivante.',
  someNext: plural({
    one: '{landed}\u00a0sur\u00a0{n}. À la\u00a0suivante.',
    many: '{landed}\u00a0sur\u00a0{n}. À la\u00a0suivante.',
    other: '{landed}\u00a0sur\u00a0{n}. À la\u00a0suivante.',
  }),
  someOn: plural({
    one: 'Justes\u00a0: {landed}\u00a0sur\u00a0{n}. Phrase\u00a0suivante.',
    many: 'Justes\u00a0: {landed}\u00a0sur\u00a0{n}. Phrase\u00a0suivante.',
    other: 'Justes\u00a0: {landed}\u00a0sur\u00a0{n}. Phrase\u00a0suivante.',
  }),
  replayOnce: 'Encore une\u00a0fois. Écoute.',
  replayAgain: 'La revoilà.',

  // ── At the result: the run's `{n}` notes ──
  resultAll: plural({
    one: '{n}\u00a0note juste sur\u00a0{n}.',
    many: 'Les {n}\u00a0de notes sont justes.',
    other: 'Les {n}\u00a0notes sont justes.',
  }),
  resultEvery: plural({
    one: 'Toutes les notes sont justes\u00a0: {n}\u00a0sur\u00a0{n}.',
    many: 'Toutes les notes sont justes\u00a0: {n}\u00a0sur\u00a0{n}.',
    other: 'Toutes les notes sont justes\u00a0: {n}\u00a0sur\u00a0{n}.',
  }),
  leapsFlat:
    'Tes sauts vers le haut sont arrivés trop bas. Vise plus\u00a0haut.',
  stepsSharp:
    'En descendant, les notes restaient trop hautes. Va un peu plus\u00a0bas.',
  endsSlipped:
    'Les fins de phrase ont bougé. Tiens un instant la dernière\u00a0note.',
  resultOn: plural({
    one: 'Notes justes\u00a0: {landed}\u00a0sur\u00a0{n}.',
    many: 'Notes justes\u00a0: {landed}\u00a0sur\u00a0{n}.',
    other: 'Notes justes\u00a0: {landed}\u00a0sur\u00a0{n}.',
  }),
  resultStars: plural({
    one: 'Étoiles allumées\u00a0: {landed}\u00a0sur\u00a0{n}.',
    many: 'Étoiles allumées\u00a0: {landed}\u00a0sur\u00a0{n}.',
    other: 'Étoiles allumées\u00a0: {landed}\u00a0sur\u00a0{n}.',
  }),
  bestLevel: plural({
    one: 'Nouveau record au niveau {level}\u00a0: {landed}\u00a0sur\u00a0{n}.',
    many: 'Nouveau record au niveau {level}\u00a0: {landed}\u00a0sur\u00a0{n}.',
    other:
      'Nouveau record au niveau {level}\u00a0: {landed}\u00a0sur\u00a0{n}.',
  }),
  againNew: 'Nouvelles phrases, même\u00a0niveau.',
  againFresh: 'D’autres phrases. Même\u00a0niveau.',

  // ── At rest ──
  restOff:
    'Une minute sans t’entendre\u00a0: le micro s’est arrêté. Appuie dessus pour\u00a0chanter.',
  leftStopped:
    'La séance s’est arrêtée quand tu as quitté l’app. Appuie sur le micro pour recommencer.',
} satisfies Translation<EchoMercMessages>)
