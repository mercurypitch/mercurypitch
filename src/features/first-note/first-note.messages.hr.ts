// ============================================================
// First note, in Croatian (hr-HR): the room, its chips and its result
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// The singer on the recording is `vokal`, and `ulazak` is a noun: it says
// nothing of who sings.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { FirstNoteMessages } from './first-note.messages'

export const MESSAGES = registerCatalog('i18n:first-note.hr', {
  // ── The mic, by its name to a screen reader ──
  start: 'Kreni: slušaj bend, onda uđi na prvi ton vokala',
  opening: 'Uključivanje mikrofona',
  band: 'Slušaj bend. Dodirni za kraj',
  next: 'Stiže sljedeći ulazak. Dodirni za kraj',

  // ── The chip over the stage ──
  entryOf: plural({
    one: 'Ulazak {index}\u00a0od\u00a0{n}',
    few: 'Ulazak {index}\u00a0od\u00a0{n}',
    other: 'Ulazak {index}\u00a0od\u00a0{n}',
  }),
  yourTurn: 'Ti si na\u00a0redu',
  onTheNote: 'Na tonu',
  cameInLow: 'Ulazak ispod\u00a0tona',
  cameInHigh: 'Ulazak iznad\u00a0tona',
  firstNote: 'Prvi ton:\u00a0{note}',
  itWas: 'Prvi ton je bio\u00a0{note}',

  // ── What a screen reader hears, from the room's one live region ──
  bandSaid: plural({
    one: 'Ulazak {index} od {n}, „{title}”. Slušaj bend.',
    few: 'Ulazak {index} od {n}, „{title}”. Slušaj bend.',
    other: 'Ulazak {index} od {n}, „{title}”. Slušaj bend.',
  }),
  bandSaidWords: plural({
    one: 'Ulazak {index} od {n}, „{title}”. Slušaj bend. Tvoj redak: {words}',
    few: 'Ulazak {index} od {n}, „{title}”. Slušaj bend. Tvoj redak: {words}',
    other: 'Ulazak {index} od {n}, „{title}”. Slušaj bend. Tvoj redak: {words}',
  }),
  singSaid: 'Otpjevaj prvi ton.',

  // ── The stage ──
  // A line of the song's words, so `redak`, never `linija`.
  yourLine: 'Tvoj redak',
  changeSongs: 'Odaberi druge\u00a0pjesme',
  hearAgain: 'Poslušaj bend\u00a0opet',
  singOnInKaraoke: 'Nastavi u\u00a0sobi\u00a0Karaoke',

  // ── The result ──
  onNoteOf: plural({
    one: '{onNote}\u00a0od\u00a0{n}',
    few: '{onNote}\u00a0od\u00a0{n}',
    other: '{onNote}\u00a0od\u00a0{n}',
  }),
  onNoteDetail: 'Ulasci na\u00a0tonu',
  // The Warm-up's path shows this one in a narrow slot, without its noun
  // (the glossary's section 4.6).
  onNoteLine: plural({
    one: 'Na\u00a0tonu:\u00a0{onNote}\u00a0od\u00a0{n}',
    few: 'Na\u00a0tonu:\u00a0{onNote}\u00a0od\u00a0{n}',
    other: 'Na\u00a0tonu:\u00a0{onNote}\u00a0od\u00a0{n}',
  }),
  onNoteSaid: plural({
    one: 'Ulasci na tonu: {onNote} od {n}',
    few: 'Ulasci na tonu: {onNote} od {n}',
    other: 'Ulasci na tonu: {onNote} od {n}',
  }),
  allFound: plural({
    one: 'Sve pronađeno:\u00a0{n}\u00a0od\u00a0{n}',
    few: 'Sve pronađeno:\u00a0{n}\u00a0od\u00a0{n}',
    other: 'Sve pronađeno:\u00a0{n}\u00a0od\u00a0{n}',
  }),
  allFoundAt: plural({
    one: 'Sve pronađeno:\u00a0{n}\u00a0od\u00a0{n}, razina\u00a0{level}',
    few: 'Sve pronađeno:\u00a0{n}\u00a0od\u00a0{n}, razina\u00a0{level}',
    other: 'Sve pronađeno:\u00a0{n}\u00a0od\u00a0{n}, razina\u00a0{level}',
  }),
  someFound: plural({
    one: 'Pronađeno:\u00a0{found}\u00a0od\u00a0{n}',
    few: 'Pronađeno:\u00a0{found}\u00a0od\u00a0{n}',
    other: 'Pronađeno:\u00a0{found}\u00a0od\u00a0{n}',
  }),
  someFoundAt: plural({
    one: 'Pronađeno:\u00a0{found}\u00a0od\u00a0{n}, razina\u00a0{level}',
    few: 'Pronađeno:\u00a0{found}\u00a0od\u00a0{n}, razina\u00a0{level}',
    other: 'Pronađeno:\u00a0{found}\u00a0od\u00a0{n}, razina\u00a0{level}',
  }),
  bySong: 'Po pjesmi',
  singOn: 'Pjevaj dalje',
  // It opens with the words on the button, so voice control can say it, and
  // it speaks for the singer (`mog`).
  singOnLabel: 'Pjevaj dalje „{title}” u sobi Karaoke, od svog ulaska',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Linija od početka pokazuje gdje je ton. Uđi pa klizi glasom do njega: oko tona imaš više\u00a0prostora.',
  levelSinger:
    'Uđi po sluhu. Linija se pojavi čim uđeš, pa možeš pronaći\u00a0ton.',
  levelProfessional:
    'Linije nema dok ne uhvatiš ton, a oko tona je manje\u00a0prostora.',

  // `Zrcaljenje zaslona` and `Kontrolni centar` are the names Apple's own
  // devices show in Croatian.
  airPlay:
    'Preko značajke AirPlay ova soba ne pušta zvuk. Prenosi ga „Zrcaljenje zaslona”: otvori Kontrolni centar, dodirni „Zrcaljenje zaslona”, a zatim odaberi svoj\u00a0televizor.',
} satisfies Translation<FirstNoteMessages>)
