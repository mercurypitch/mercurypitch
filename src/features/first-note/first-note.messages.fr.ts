// ============================================================
// First note, in French (fr-FR): the room, its result and its levels
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// The singer on the recording is `le chant`, a note's name is masculine,
// and the note itself is `la note`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { FirstNoteMessages } from './first-note.messages'

export const MESSAGES = registerCatalog('i18n:first-note.fr', {
  // ── The mic, by its name to a screen reader ──
  start:
    'Commencer\u00a0: écoute le groupe, puis entre sur la première note du chant',
  opening: 'Ouverture du micro',
  band: 'Écoute le groupe. Appuie pour arrêter',
  next: 'L’entrée suivante arrive. Appuie pour arrêter',

  // ── The chip over the stage ──
  entryOf: plural({
    one: 'Entrée {index} sur\u00a0{n}',
    many: 'Entrée {index} sur\u00a0{n}',
    other: 'Entrée {index} sur\u00a0{n}',
  }),
  yourTurn: 'À\u00a0toi',
  onTheNote: 'Sur la note',
  cameInLow: 'Entrée trop\u00a0basse',
  cameInHigh: 'Entrée trop\u00a0haute',
  firstNote: 'Première note\u00a0: {note}',
  itWas: 'C’était un\u00a0{note}',

  // ── What a screen reader hears, from the room's one live region ──
  bandSaid: plural({
    one: 'Entrée {index} sur {n}\u00a0: «\u00a0{title}\u00a0». Écoute le groupe.',
    many: 'Entrée {index} sur {n}\u00a0: «\u00a0{title}\u00a0». Écoute le groupe.',
    other:
      'Entrée {index} sur {n}\u00a0: «\u00a0{title}\u00a0». Écoute le groupe.',
  }),
  bandSaidWords: plural({
    one: 'Entrée {index} sur {n}\u00a0: «\u00a0{title}\u00a0». Écoute le groupe. Ta phrase\u00a0: {words}',
    many: 'Entrée {index} sur {n}\u00a0: «\u00a0{title}\u00a0». Écoute le groupe. Ta phrase\u00a0: {words}',
    other:
      'Entrée {index} sur {n}\u00a0: «\u00a0{title}\u00a0». Écoute le groupe. Ta phrase\u00a0: {words}',
  }),
  singSaid: 'Chante la première note.',

  // ── The stage ──
  yourLine: 'Ta phrase',
  changeSongs: 'Changer de\u00a0chansons',
  hearAgain: 'Réécouter le\u00a0groupe',
  singOnInKaraoke: 'Continuer en\u00a0Karaoke',

  // ── The result ──
  onNoteOf: plural({
    one: '{onNote} sur {n}',
    many: '{onNote} sur {n}',
    other: '{onNote} sur {n}',
  }),
  onNoteDetail: 'Entrées sur la\u00a0note',
  // The Warm-up's path shows this one in a narrow slot, so its figures take
  // the glossary's short form there (its section 4.6). It stays in one piece:
  // on the Warm-up's card a row breaks before it.
  onNoteLine: plural({
    one: 'Sur\u00a0la\u00a0note\u00a0: {onNote}/{n}',
    many: 'Sur\u00a0la\u00a0note\u00a0: {onNote}/{n}',
    other: 'Sur\u00a0la\u00a0note\u00a0: {onNote}/{n}',
  }),
  onNoteSaid: plural({
    one: 'Entrées sur la note\u00a0: {onNote} sur {n}',
    many: 'Entrées sur la note\u00a0: {onNote} sur {n}',
    other: 'Entrées sur la note\u00a0: {onNote} sur {n}',
  }),
  allFound: plural({
    one: 'Trouvée\u00a0: {n} sur\u00a0{n}',
    many: 'Toutes trouvées\u00a0: {n} sur\u00a0{n}',
    other: 'Toutes trouvées\u00a0: {n} sur\u00a0{n}',
  }),
  allFoundAt: plural({
    one: 'Trouvée\u00a0: {n} sur\u00a0{n}, niveau\u00a0{level}',
    many: 'Toutes trouvées\u00a0: {n} sur\u00a0{n}, niveau\u00a0{level}',
    other: 'Toutes trouvées\u00a0: {n} sur\u00a0{n}, niveau\u00a0{level}',
  }),
  someFound: plural({
    one: 'Trouvées\u00a0: {found} sur\u00a0{n}',
    many: 'Trouvées\u00a0: {found} sur\u00a0{n}',
    other: 'Trouvées\u00a0: {found} sur\u00a0{n}',
  }),
  someFoundAt: plural({
    one: 'Trouvées\u00a0: {found} sur\u00a0{n}, niveau\u00a0{level}',
    many: 'Trouvées\u00a0: {found} sur\u00a0{n}, niveau\u00a0{level}',
    other: 'Trouvées\u00a0: {found} sur\u00a0{n}, niveau\u00a0{level}',
  }),
  bySong: 'Par chanson',
  singOn: 'Chanter',
  // It opens with the word on the button, so voice control can say it.
  singOnLabel:
    'Chanter «\u00a0{title}\u00a0» en Karaoke, à partir de mon entrée',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Dès le début, la ligne te montre où est la note. Entre et glisse jusqu’à elle, avec de la marge\u00a0autour.',
  levelSinger:
    'Entre à l’oreille. La ligne apparaît ensuite, pour que tu puisses trouver la\u00a0note.',
  levelProfessional:
    'Pas de ligne tant que tu n’es pas sur la note, et moins de marge\u00a0autour.',

  airPlay:
    'Par AirPlay, cette salle reste muette. La recopie de l’écran transmet le son\u00a0: ouvre le centre de contrôle, appuie sur «\u00a0Recopie de l’écran\u00a0», puis choisis ta\u00a0télé.',
} satisfies Translation<FirstNoteMessages>)
