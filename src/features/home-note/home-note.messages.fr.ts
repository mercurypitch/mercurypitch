// ============================================================
// Home note, in French (fr-FR): the room, its lamps and its result
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// Home is `la maison` as a place the chords go to, and `la note maison` as
// a thing to sing or a note with a name. Of two numbers the total picks the
// plural form, so the noun comes first, with a colon.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { HomeNoteMessages } from './home-note.messages'

export const MESSAGES = registerCatalog('i18n:home-note.fr', {
  // ── The mic, by its name to a screen reader ──
  start: 'Commencer\u00a0: écoute le groupe, puis chante la note maison',
  listenBand: 'Écoute le groupe. Appuie pour arrêter',
  nextKey: 'La tonalité suivante arrive. Appuie pour arrêter',

  // ── The chip over the stage ──
  keyOf: plural({
    one: 'Tonalité {index} sur\u00a0{n}',
    many: 'Tonalité {index} sur\u00a0{n}',
    other: 'Tonalité {index} sur\u00a0{n}',
  }),
  home: 'Maison\u00a0: {note}',
  // Its name stays in one piece: on a phone 320 px wide the chip takes two
  // rows with a note such as A#3.
  homeWas: 'La note\u00a0maison était\u00a0{note}',

  // ── The chords' lamps, under the chip, to a screen reader ──
  chordsSaid: 'Les accords du groupe\u00a0: {chords}',
  chordLamp: '{chord} {state}',
  chord: select({
    I: 'le premier degré',
    IV: 'le quatrième degré',
    V: 'le cinquième degré',
  }),
  chordState: select({
    toCome: 'à venir',
    playing: 'en cours',
    played: 'déjà joué',
  }),

  // ── What a screen reader hears, from the room's one live region ──
  bandSaid: plural({
    one: 'Tonalité {index} sur {n}. Écoute le groupe.',
    many: 'Tonalité {index} sur {n}. Écoute le groupe.',
    other: 'Tonalité {index} sur {n}. Écoute le groupe.',
  }),
  singSaid: 'À toi. Chante la note maison.',
  foundLine: plural({
    one: 'Trouvées\u00a0: {found} sur\u00a0{n}',
    many: 'Trouvées\u00a0: {found} sur\u00a0{n}',
    other: 'Trouvées\u00a0: {found} sur\u00a0{n}',
  }),

  hearAgain: 'Réécouter le\u00a0groupe',

  // ── The result ──
  foundOf: plural({
    one: '{found} sur {n}',
    many: '{found} sur {n}',
    other: '{found} sur {n}',
  }),
  // The glossary's short form (its section 4.6); the line under it says
  // what was found.
  detail: 'En {seconds}\u00a0s en\u00a0moyenne',
  foundAt: 'Tonalités trouvées, niveau\u00a0{level}',
  keysSaid:
    'Les tonalités de la séance. Appuie sur l’une d’elles pour réécouter son intro et la note maison',
  keySaid: select({
    found: 'Tonalité {index}, maison {note}, trouvée. Réécouter',
    missed: 'Tonalité {index}, maison {note}, manquée. Réécouter',
  }),
  sharpNote: '{letter} dièse {octave}',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Quatre accords, puis Merc chante la note maison. Reprends-la dans l’octave de ton choix, avec de la marge autour de la\u00a0note.',
  levelSinger:
    'Trois accords qui tendent vers la maison, puis à toi. Personne ne chante la note avant\u00a0toi.',
  levelProfessional:
    'Deux accords seulement, et moins de marge autour de la note\u00a0maison.',
} satisfies Translation<HomeNoteMessages>)
