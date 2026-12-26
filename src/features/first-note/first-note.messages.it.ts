// ============================================================
// First note, in Italian (it-IT): the room, its chips and its result
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-it.md).
// The singer on the recording is `il canto`, and `Entrata` is a noun: it
// says nothing of who sings.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { FirstNoteMessages } from './first-note.messages'

export const MESSAGES = registerCatalog('i18n:first-note.it', {
  // ── The mic, by its name to a screen reader ──
  start: 'Inizia: ascolta la band, poi entra sulla prima nota del canto',
  opening: 'Accensione del microfono',
  band: 'Ascolta la band. Tocca per interrompere',
  next: 'Arriva la prossima entrata. Tocca per interrompere',

  // ── The chip over the stage ──
  entryOf: plural({
    one: 'Entrata {index} di\u00a0{n}',
    many: 'Entrata {index} di\u00a0{n}',
    other: 'Entrata {index} di\u00a0{n}',
  }),
  yourTurn: 'Tocca a\u00a0te',
  onTheNote: 'Sulla nota',
  // The chip stays while the voice slides onto the note, so it names the
  // entry: `Sotto la nota` alone would say where the voice is now.
  cameInLow: 'Entrata sotto la\u00a0nota',
  cameInHigh: 'Entrata sopra la\u00a0nota',
  firstNote: 'Prima nota:\u00a0{note}',
  itWas: 'Era\u00a0{note}',

  // ── What a screen reader hears, from the room's one live region ──
  bandSaid: plural({
    one: 'Entrata {index} di {n}: “{title}”. Ascolta la band.',
    many: 'Entrata {index} di {n}: “{title}”. Ascolta la band.',
    other: 'Entrata {index} di {n}: “{title}”. Ascolta la band.',
  }),
  bandSaidWords: plural({
    one: 'Entrata {index} di {n}: “{title}”. Ascolta la band. La tua frase: {words}',
    many: 'Entrata {index} di {n}: “{title}”. Ascolta la band. La tua frase: {words}',
    other:
      'Entrata {index} di {n}: “{title}”. Ascolta la band. La tua frase: {words}',
  }),
  singSaid: 'Canta la prima nota.',

  // ── The stage ──
  yourLine: 'La tua frase',
  changeSongs: 'Cambia le\u00a0canzoni',
  hearAgain: 'Riascolta la\u00a0band',
  singOnInKaraoke: 'Continua in\u00a0Karaoke',

  // ── The result ──
  onNoteOf: plural({
    one: '{onNote}\u00a0su\u00a0{n}',
    many: '{onNote}\u00a0su\u00a0{n}',
    other: '{onNote}\u00a0su\u00a0{n}',
  }),
  onNoteDetail: 'Entrate sulla\u00a0nota',
  // The Warm-up's path shows this one in a narrow slot, without its noun
  // (the glossary's section 4.6). It stays in one piece: on the Warm-up's
  // card a row breaks before it.
  onNoteLine: plural({
    one: 'Sulla\u00a0nota:\u00a0{onNote}\u00a0su\u00a0{n}',
    many: 'Sulla\u00a0nota:\u00a0{onNote}\u00a0su\u00a0{n}',
    other: 'Sulla\u00a0nota:\u00a0{onNote}\u00a0su\u00a0{n}',
  }),
  onNoteSaid: plural({
    one: 'Entrate sulla nota: {onNote} su {n}',
    many: 'Entrate sulla nota: {onNote} su {n}',
    other: 'Entrate sulla nota: {onNote} su {n}',
  }),
  allFound: plural({
    one: 'Trovata:\u00a0{n}\u00a0su\u00a0{n}',
    many: 'Tutte trovate:\u00a0{n}\u00a0su\u00a0{n}',
    other: 'Tutte trovate:\u00a0{n}\u00a0su\u00a0{n}',
  }),
  allFoundAt: plural({
    one: 'Trovata:\u00a0{n}\u00a0su\u00a0{n}, livello\u00a0{level}',
    many: 'Tutte trovate:\u00a0{n}\u00a0su\u00a0{n}, livello\u00a0{level}',
    other: 'Tutte trovate:\u00a0{n}\u00a0su\u00a0{n}, livello\u00a0{level}',
  }),
  someFound: plural({
    one: 'Trovate:\u00a0{found}\u00a0su\u00a0{n}',
    many: 'Trovate:\u00a0{found}\u00a0su\u00a0{n}',
    other: 'Trovate:\u00a0{found}\u00a0su\u00a0{n}',
  }),
  someFoundAt: plural({
    one: 'Trovate:\u00a0{found}\u00a0su\u00a0{n}, livello\u00a0{level}',
    many: 'Trovate:\u00a0{found}\u00a0su\u00a0{n}, livello\u00a0{level}',
    other: 'Trovate:\u00a0{found}\u00a0su\u00a0{n}, livello\u00a0{level}',
  }),
  bySong: 'Per canzone',
  singOn: 'Canta il\u00a0resto',
  // It opens with the words on the button, so voice control can say it.
  singOnLabel: 'Canta il resto di “{title}” in Karaoke, dalla mia entrata',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Fin dall’inizio la linea mostra dov’è la nota. Entra e fai scivolare la voce fin lì: hai del margine intorno alla\u00a0nota.',
  levelSinger:
    'Entra a orecchio. La linea appare appena entri, così puoi trovare\u00a0la\u00a0nota.',
  levelProfessional:
    'Nessuna linea finché non trovi la nota, e meno margine\u00a0intorno.',

  // `Duplica schermo` and `Centro di Controllo` are the names Apple's own
  // devices show in Italian.
  airPlay:
    'Con AirPlay questa stanza resta muta. “Duplica schermo” trasmette anche il suono: apri Centro di Controllo, tocca “Duplica\u00a0schermo”, poi scegli la\u00a0tua\u00a0TV.',
} satisfies Translation<FirstNoteMessages>)
