// ============================================================
// Echo, in French (fr-FR): the room, its result and its levels
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Of two numbers the total picks the plural form, so the noun comes first,
// with a colon.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { EchoMessages } from './echo.messages'

export const MESSAGES = registerCatalog('i18n:echo.fr', {
  // ── The mic, by its name to a screen reader ──
  start: 'Commencer\u00a0: Merc chante une phrase, tu la reprends',

  // ── The result ──
  landedOf: plural({
    one: '{landed} sur {n}',
    many: '{landed} sur {n}',
    other: '{landed} sur {n}',
  }),
  // It goes on from the count over it: "8 sur 9", "notes justes".
  notesOnPitch: 'notes justes',
  accuracy: 'Précision\u00a0: {accuracy}\u00a0%',
  inTime: plural({
    one: 'En rythme\u00a0: {inTime} sur\u00a0{n}',
    many: 'En rythme\u00a0: {inTime} sur\u00a0{n}',
    other: 'En rythme\u00a0: {inTime} sur\u00a0{n}',
  }),
  // The glossary's short form (its section 4.6).
  accuracyInTime: plural({
    one: 'Précision\u00a0: {accuracy}\u00a0% · Rythme\u00a0: {inTime}/{n}',
    many: 'Précision\u00a0: {accuracy}\u00a0% · Rythme\u00a0: {inTime}/{n}',
    other: 'Précision\u00a0: {accuracy}\u00a0% · Rythme\u00a0: {inTime}/{n}',
  }),

  // ── What a screen reader hears at the result, from the room's one live region ──
  landedSaid: plural({
    one: 'Notes justes\u00a0: {landed} sur {n}.',
    many: 'Notes justes\u00a0: {landed} sur {n}.',
    other: 'Notes justes\u00a0: {landed} sur {n}.',
  }),
  accuracySaid: 'Précision\u00a0: {accuracy}\u00a0%.',
  inTimeSaid: plural({
    one: 'En rythme\u00a0: {inTime} sur {n}.',
    many: 'En rythme\u00a0: {inTime} sur {n}.',
    other: 'En rythme\u00a0: {inTime} sur {n}.',
  }),
  accuracyInTimeSaid: plural({
    one: 'Précision\u00a0: {accuracy}\u00a0%. En rythme\u00a0: {inTime} sur {n}.',
    many: 'Précision\u00a0: {accuracy}\u00a0%. En rythme\u00a0: {inTime} sur {n}.',
    other:
      'Précision\u00a0: {accuracy}\u00a0%. En rythme\u00a0: {inTime} sur {n}.',
  }),

  // ── In the Warm-up ──
  // In one piece: on the Warm-up's card a row breaks before it.
  stopLine: plural({
    one: 'Justes\u00a0: {landed}\u00a0sur\u00a0{n}',
    many: 'Justes\u00a0: {landed}\u00a0sur\u00a0{n}',
    other: 'Justes\u00a0: {landed}\u00a0sur\u00a0{n}',
  }),

  hearAgain: 'Réécouter',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Trois notes lentes par phrase. Une octave plus haut ou plus bas compte aussi, et Merc rechante une phrase chaque fois que tu le\u00a0demandes.',
  levelSinger:
    'Quatre notes par phrase, dans l’octave où chante Merc. Il rechante chaque phrase une fois si tu le\u00a0demandes.',
  levelProfessional:
    'Cinq notes rapides, avec moins de marge autour de chacune. Pas de réécoute, et ton rythme compte\u00a0aussi.',
} satisfies Translation<EchoMessages>)
