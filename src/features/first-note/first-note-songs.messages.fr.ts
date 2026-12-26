// ============================================================
// First note's songs, in French (fr-FR): the pill and its sheet
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).
// A song that sits out `reste de côté`. The app reads a song: `analyser`.
// Every count under "Why a song sits out" is of `phrases`, a feminine noun.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { FirstNoteSongsMessages } from './first-note-songs.messages'

export const MESSAGES = registerCatalog('i18n:first-note-songs.fr', {
  // ── The three choices, by name, on the pill and in the sheet ──
  examples: 'Exemples',
  yours: 'Tes chansons',
  mix: 'Les deux',
  examplesLine: plural({
    one: '{n}\u00a0chanson incluse dans\u00a0l’app',
    many: '{n}\u00a0de chansons incluses dans\u00a0l’app',
    other: '{n}\u00a0chansons incluses dans\u00a0l’app',
  }),
  mixLine: 'Les exemples avec tes\u00a0chansons',
  readingYours: 'Analyse de tes chansons\u00a0: {progress}\u00a0%',
  ready: plural({
    one: '{n}\u00a0chanson prête',
    many: '{n}\u00a0de chansons prêtes',
    other: '{n}\u00a0chansons prêtes',
  }),

  // ── The pill over the mic, to a screen reader ──
  pill: 'Chansons\u00a0: {source}',
  pillWords: 'Chansons\u00a0: {source}. Paroles affichées',
  pillReading:
    'Chansons\u00a0: {source}. Analyse\u00a0: «\u00a0{title}\u00a0», {progress}\u00a0%',
  pillWordsReading:
    'Chansons\u00a0: {source}. Paroles affichées. Analyse\u00a0: «\u00a0{title}\u00a0», {progress}\u00a0%',
  pillWordsMark: 'Paroles',
  progress: '{progress}\u00a0%',

  // ── The sheet ──
  title: 'Chansons',
  lead: 'Les chansons où le groupe t’amène à ton entrée. Jusqu’à six entrées par\u00a0séance.',
  close: 'Fermer',
  sources: 'Choix des chansons',
  yourSongs: 'Tes chansons',
  split: plural({
    one: '{n} séparée',
    many: '{n} séparées',
    other: '{n} séparées',
  }),
  whileYouSing: 'Pendant que tu chantes',
  showWords: 'Afficher les paroles',
  showWordsLine: 'Les paroles que tu chantes quand la musique\u00a0s’arrête.',

  // ── A song of the singer's own, on its row ──
  notRead: 'Pas encore analysée',
  reading: 'Analyse de la chanson…',
  readingTitle: 'Analyse\u00a0: «\u00a0{title}\u00a0»',
  entries: plural({
    one: '{n}\u00a0entrée',
    many: '{n}\u00a0d’entrées',
    other: '{n}\u00a0entrées',
  }),
  noClearEntries: 'De côté\u00a0: aucune entrée\u00a0nette',
  fewEntries: plural({
    one: 'De côté\u00a0: seulement {n}\u00a0entrée nette, il en faut\u00a0{min}',
    many: 'De côté\u00a0: seulement {n}\u00a0d’entrées nettes, il en faut\u00a0{min}',
    other:
      'De côté\u00a0: seulement {n}\u00a0entrées nettes, il en faut\u00a0{min}',
  }),
  tooLong: select({
    phone: 'De côté\u00a0: trop longue à analyser sur ce\u00a0téléphone',
    iPad: 'De côté\u00a0: trop longue à analyser sur cet\u00a0iPad',
    tablet: 'De côté\u00a0: trop longue à analyser sur cette\u00a0tablette',
  }),
  noVoice: 'De côté\u00a0: pas de voix à\u00a0analyser',
  unreadable: 'Cette chanson n’a pas pu être\u00a0analysée',
  why: 'Pourquoi «\u00a0{title}\u00a0» reste de côté',
  readAgain: 'Analyser à nouveau «\u00a0{title}\u00a0»',

  // ── Why a song sits out, under its row ──
  whyTip:
    'Ce qui marche le mieux\u00a0: des chansons avec une pause avant chaque phrase, et une note nette pour la\u00a0commencer.',
  whyNoNotes: 'Nous n’avons trouvé aucune note à analyser dans la\u00a0voix.',
  lines: plural({
    one: '{n}\u00a0phrase',
    many: '{n}\u00a0de phrases',
    other: '{n}\u00a0phrases',
  }),
  whyNone:
    'Sur {lines}, aucune n’offre une entrée nette. Il en faut au moins {min} dans une\u00a0chanson.',
  whySome: plural({
    one: 'Sur {lines}, {n} seule offre une entrée nette. Il en faut au moins {min} dans une\u00a0chanson.',
    many: 'Sur {lines}, seulement {n} offrent une entrée nette. Il en faut au moins {min} dans une\u00a0chanson.',
    other:
      'Sur {lines}, seulement {n} offrent une entrée nette. Il en faut au moins {min} dans une\u00a0chanson.',
  }),
  breathless: plural({
    one: '{n} arrive juste après la phrase d’avant, sans pause où le groupe joue\u00a0seul.',
    many: '{n} arrivent juste après la phrase d’avant, sans pause où le groupe joue\u00a0seul.',
    other:
      '{n} arrivent juste après la phrase d’avant, sans pause où le groupe joue\u00a0seul.',
  }),
  unsteady: plural({
    one: '{n} commence sans note nette\u00a0: la voix glisse, s’éraille ou tremble avant de se\u00a0poser.',
    many: '{n} commencent sans note nette\u00a0: la voix glisse, s’éraille ou tremble avant de se\u00a0poser.',
    other:
      '{n} commencent sans note nette\u00a0: la voix glisse, s’éraille ou tremble avant de se\u00a0poser.',
  }),
  late: plural({
    one: '{n} se pose sur sa note trop tard après l’entrée de la\u00a0voix.',
    many: '{n} se posent sur leur note trop tard après l’entrée de la\u00a0voix.',
    other:
      '{n} se posent sur leur note trop tard après l’entrée de la\u00a0voix.',
  }),
  disagree: plural({
    one: '{n} a une première note que nous n’avons pas pu déterminer\u00a0: deux façons de l’écouter ne donnent pas la\u00a0même.',
    many: '{n} ont une première note que nous n’avons pas pu déterminer\u00a0: deux façons de l’écouter ne donnent pas la\u00a0même.',
    other:
      '{n} ont une première note que nous n’avons pas pu déterminer\u00a0: deux façons de l’écouter ne donnent pas la\u00a0même.',
  }),
  offKey: plural({
    one: '{n} n’est pas chantée tout à fait\u00a0juste.',
    many: '{n} ne sont pas chantées tout à fait\u00a0juste.',
    other: '{n} ne sont pas chantées tout à fait\u00a0juste.',
  }),
  farOff: plural({
    one: '{n} commence loin des autres notes de la\u00a0chanson.',
    many: '{n} commencent loin des autres notes de la\u00a0chanson.',
    other: '{n} commencent loin des autres notes de la\u00a0chanson.',
  }),
} satisfies Translation<FirstNoteSongsMessages>)
