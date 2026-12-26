// ============================================================
// First note, in German (de-DE): the room, its result and its levels
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { FirstNoteMessages } from './first-note.messages'

export const MESSAGES = registerCatalog('i18n:first-note.de', {
  // ── The mic, by its name to a screen reader ──
  start:
    'Starten: Hör der Band zu und setz dann auf dem ersten Ton des Gesangs ein',
  opening: 'Mikrofon wird geöffnet',
  band: 'Hör der Band zu. Zum Stoppen tippen',
  next: 'Gleich kommt der nächste Einsatz. Zum Stoppen tippen',

  // ── The chip over the stage ──
  entryOf: plural({
    one: 'Einsatz {index} von {n}',
    other: 'Einsatz {index} von {n}',
  }),
  yourTurn: 'Du bist dran',
  onTheNote: 'Auf dem Ton',
  cameInLow: 'Zu tief eingesetzt',
  cameInHigh: 'Zu hoch eingesetzt',
  firstNote: 'Erster Ton: {note}',
  itWas: 'Es war {note}',

  // ── What a screen reader hears, from the room's one live region ──
  bandSaid: plural({
    one: 'Einsatz {index} von {n}: {title}. Hör der Band zu.',
    other: 'Einsatz {index} von {n}: {title}. Hör der Band zu.',
  }),
  bandSaidWords: plural({
    one: 'Einsatz {index} von {n}: {title}. Hör der Band zu. Deine Zeile: {words}',
    other:
      'Einsatz {index} von {n}: {title}. Hör der Band zu. Deine Zeile: {words}',
  }),
  singSaid: 'Sing den ersten Ton.',

  // ── The stage ──
  yourLine: 'Deine Zeile',
  changeSongs: 'Andere Songs wählen',
  hearAgain: 'Die Band noch mal hören',
  singOnInKaraoke: 'In Karaoke weitersingen',

  // ── The result ──
  onNoteOf: plural({
    one: '{onNote} von {n}',
    other: '{onNote} von {n}',
  }),
  onNoteDetail: 'Einsätze auf dem Ton',
  // The Warm-up's path shows this one, in a narrow slot (the glossary's
  // section 4.6).
  onNoteLine: plural({
    one: '{onNote} von {n} sauber',
    other: '{onNote} von {n} sauber',
  }),
  onNoteSaid: plural({
    one: '{onNote} von {n} Einsatz auf dem Ton',
    other: '{onNote} von {n} Einsätzen auf dem Ton',
  }),
  allFound: plural({
    one: '{n} gefunden',
    other: 'Alle {n} gefunden',
  }),
  allFoundAt: plural({
    one: '{n} gefunden auf Level {level}',
    other: 'Alle {n} gefunden auf Level {level}',
  }),
  someFound: plural({
    one: '{found} von {n} gefunden',
    other: '{found} von {n} gefunden',
  }),
  someFoundAt: plural({
    one: '{found} von {n} gefunden auf Level {level}',
    other: '{found} von {n} gefunden auf Level {level}',
  }),
  bySong: 'Songs der Runde',
  singOn: 'Singen',
  // It opens with the word on the button, so voice control can say it.
  singOnLabel: 'Singen: {title} in Karaoke, ab deinem Einsatz',

  // ── The level, as the level control's sheet says each ──
  levelLearning:
    'Die Linie zeigt dir von Anfang an, wo der Ton liegt. Setz ein und gleite auf den Ton, mit Spielraum um ihn herum.',
  levelSinger:
    'Setz nach Gehör ein. Dann erscheint die Linie, damit du den Ton finden kannst.',
  levelProfessional:
    'Keine Linie, bis du den Ton triffst, und weniger Spielraum um ihn herum.',

  airPlay:
    'Über AirPlay gibt dieser Raum keinen Ton aus. Die Bildschirmsynchronisierung überträgt ihn: Öffne das Kontrollzentrum, tippe auf „Bildschirmsynchronisierung“ und wähle deinen Fernseher.',
} satisfies Translation<FirstNoteMessages>)
