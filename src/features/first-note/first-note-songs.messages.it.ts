// ============================================================
// First note's songs, in Italian (it-IT): the pill over the mic and its sheet
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// Under "Why a song sits out" the counts are of `frasi`, so every verb and
// participle there agrees with a feminine noun the line before names.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { FirstNoteSongsMessages } from './first-note-songs.messages'

export const MESSAGES = registerCatalog('i18n:first-note-songs.it', {
  // ── The three choices, by name, on the pill and in the sheet ──
  examples: 'Esempi',
  yours: 'Le tue canzoni',
  mix: 'Entrambe',
  examplesLine: plural({
    one: '{n}\u00a0canzone inclusa nell’app',
    many: '{n}\u00a0di canzoni incluse nell’app',
    other: '{n}\u00a0canzoni incluse nell’app',
  }),
  mixLine: 'Gli esempi e le tue canzoni,\u00a0insieme',
  readingYours: 'Analisi delle tue canzoni:\u00a0{progress}%',
  ready: plural({
    one: '{n}\u00a0canzone pronta',
    many: '{n}\u00a0di canzoni pronte',
    other: '{n}\u00a0canzoni pronte',
  }),

  // ── The pill over the mic, to a screen reader ──
  pill: 'Canzoni: {source}',
  pillWords: 'Canzoni: {source}. Il testo è visibile',
  pillReading: 'Canzoni: {source}. Analisi di “{title}”, {progress}%',
  pillWordsReading:
    'Canzoni: {source}. Il testo è visibile. Analisi di “{title}”, {progress}%',
  pillWordsMark: 'Testo',
  progress: '{progress}%',

  // ── The sheet ──
  title: 'Canzoni',
  lead: 'Le canzoni che la band suona fino alla tua entrata. Al massimo sei entrate per\u00a0sessione.',
  close: 'Chiudi',
  sources: 'Scelta delle canzoni',
  yourSongs: 'Le tue canzoni',
  split: plural({
    one: '{n}\u00a0separata in voce e\u00a0base',
    many: '{n}\u00a0separate in voce e\u00a0base',
    other: '{n}\u00a0separate in voce e\u00a0base',
  }),
  whileYouSing: 'Mentre canti',
  showWords: 'Mostra il testo',
  showWordsLine: 'Il testo da cantare quando la musica si\u00a0ferma.',

  // ── A song of the singer's own, on its row ──
  notRead: 'Non ancora analizzata',
  reading: 'Analisi della canzone…',
  readingTitle: 'Analisi di “{title}”',
  entries: plural({
    one: '{n}\u00a0entrata',
    many: '{n}\u00a0di entrate',
    other: '{n}\u00a0entrate',
  }),
  noClearEntries: 'Esclusa: nessuna entrata\u00a0netta',
  fewEntries: plural({
    one: 'Esclusa: solo {n}\u00a0entrata netta, ne\u00a0servono\u00a0{min}',
    many: 'Esclusa: solo {n}\u00a0di entrate nette, ne\u00a0servono\u00a0{min}',
    other: 'Esclusa: solo {n}\u00a0entrate nette, ne\u00a0servono\u00a0{min}',
  }),
  tooLong: select({
    phone: 'Esclusa: troppo lunga da analizzare su questo\u00a0telefono',
    iPad: 'Esclusa: troppo lunga da analizzare su questo\u00a0iPad',
    tablet: 'Esclusa: troppo lunga da analizzare su questo\u00a0tablet',
  }),
  noVoice: 'Esclusa: nessuna voce da\u00a0analizzare',
  unreadable: 'L’analisi non è\u00a0riuscita',
  why: 'Perché “{title}” resta fuori',
  readAgain: 'Analizza di nuovo “{title}”',

  // ── Why a song sits out, under its row ──
  whyTip:
    'Funzionano meglio le canzoni con una pausa prima delle frasi e una nota netta all’inizio di\u00a0ognuna.',
  whyNoNotes:
    'Nella voce della canzone non abbiamo trovato note da\u00a0analizzare.',
  lines: plural({
    one: '{n}\u00a0frase',
    many: '{n}\u00a0di frasi',
    other: '{n}\u00a0frasi',
  }),
  whyNone:
    'Su {lines}, nessuna ha un’entrata netta. A una canzone ne servono almeno\u00a0{min}.',
  whySome: plural({
    one: 'Su {lines}, solo {n}\u00a0ha un’entrata netta. A una canzone ne servono almeno\u00a0{min}.',
    many: 'Su {lines}, solo {n}\u00a0hanno un’entrata netta. A una canzone ne servono almeno\u00a0{min}.',
    other:
      'Su {lines}, solo {n}\u00a0hanno un’entrata netta. A una canzone ne servono almeno\u00a0{min}.',
  }),
  breathless: plural({
    one: '{n}\u00a0arriva subito dopo la frase precedente, senza una pausa in cui la band suoni da\u00a0sola.',
    many: '{n}\u00a0arrivano subito dopo la frase precedente, senza una pausa in cui la band suoni da\u00a0sola.',
    other:
      '{n}\u00a0arrivano subito dopo la frase precedente, senza una pausa in cui la band suoni da\u00a0sola.',
  }),
  unsteady: plural({
    one: '{n}\u00a0inizia senza una nota netta: la voce della canzone scivola, graffia o trema prima di\u00a0arrivarci.',
    many: '{n}\u00a0iniziano senza una nota netta: la voce della canzone scivola, graffia o trema prima di\u00a0arrivarci.',
    other:
      '{n}\u00a0iniziano senza una nota netta: la voce della canzone scivola, graffia o trema prima di\u00a0arrivarci.',
  }),
  late: plural({
    one: '{n}\u00a0trova la sua nota troppo tardi dopo l’entrata del\u00a0canto.',
    many: '{n}\u00a0trovano la loro nota troppo tardi dopo l’entrata del\u00a0canto.',
    other:
      '{n}\u00a0trovano la loro nota troppo tardi dopo l’entrata del\u00a0canto.',
  }),
  disagree: plural({
    one: '{n}\u00a0ha una prima nota che resta incerta: due modi di ascoltarla danno note\u00a0diverse.',
    many: '{n}\u00a0hanno una prima nota che resta incerta: due modi di ascoltarla danno note\u00a0diverse.',
    other:
      '{n}\u00a0hanno una prima nota che resta incerta: due modi di ascoltarla danno note\u00a0diverse.',
  }),
  offKey: plural({
    one: '{n}\u00a0non è del tutto\u00a0intonata.',
    many: '{n}\u00a0non sono del tutto\u00a0intonate.',
    other: '{n}\u00a0non sono del tutto\u00a0intonate.',
  }),
  farOff: plural({
    one: '{n}\u00a0inizia lontano dalle altre note della\u00a0canzone.',
    many: '{n}\u00a0iniziano lontano dalle altre note della\u00a0canzone.',
    other: '{n}\u00a0iniziano lontano dalle altre note della\u00a0canzone.',
  }),
} satisfies Translation<FirstNoteSongsMessages>)
