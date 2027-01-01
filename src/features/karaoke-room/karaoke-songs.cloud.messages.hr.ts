// ============================================================
// The month's songs, in Croatian (hr-HR): how many are left, what one costs,
// and how the subscription stands
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
//
// A song that is counted is `iskorištena`, here and in the queue's notices:
// all of them promise money, so all of them say it alike. A row says how the
// subscription stands, never the singer, who has no gender. A purchase is
// `obnovljena`, and the subscription never: that would be the next charge.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeSongsMessages } from './karaoke-songs.cloud.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-songs-cloud.hr', {
  // MONEY.
  perMonth: plural({
    one: '{n}\u00a0pjesma mjesečno',
    few: '{n}\u00a0pjesme mjesečno',
    other: '{n}\u00a0pjesama mjesečno',
  }),

  // ── On the import row, "Import a song" ──
  // `{total}` is 20, so its noun is in the form of 20 whatever `{n}` is.
  chipOfMonth: plural({
    one: 'Još {n} od {total}\u00a0pjesama',
    few: 'Još {n} od {total}\u00a0pjesama',
    other: 'Još {n} od {total}\u00a0pjesama',
  }),
  // Not `Još 3 pjesme`, which may also be three more.
  chip: plural({
    one: 'Ostala je {n}\u00a0pjesma',
    few: 'Ostale su {n}\u00a0pjesme',
    other: 'Ostalo je {n}\u00a0pjesama',
  }),
  // MONEY. `Besplatna pjesma mjeseca` would be a song that we picked.
  chipFree: '1\u00a0besplatna pjesma ovaj\u00a0mjesec',
  importWithCloud: select({
    phone:
      'Bilo koja pjesma iz datoteka. Naš poslužitelj razdvaja vokal i matricu, a pjesma zatim ostaje na ovom telefonu. Uključeno u\u00a0pretplatu.',
    iPad: 'Bilo koja pjesma iz datoteka. Naš poslužitelj razdvaja vokal i matricu, a pjesma zatim ostaje na ovom iPadu. Uključeno u\u00a0pretplatu.',
    tablet:
      'Bilo koja pjesma iz datoteka. Naš poslužitelj razdvaja vokal i matricu, a pjesma zatim ostaje na ovom tabletu. Uključeno u\u00a0pretplatu.',
  }),
  importFiles: 'Pjesme iz datoteka: MP3, M4A, WAV ili FLAC, do 12\u00a0minuta.',

  // ── The sheet that asks before a song is used ──
  // MONEY.
  usesOfMonth: plural({
    one: 'Iskoristit ćeš {n} od {total}\u00a0pjesama za ovaj\u00a0mjesec.',
    few: 'Iskoristit ćeš {n} od {total}\u00a0pjesama za ovaj\u00a0mjesec.',
    other: 'Iskoristit ćeš {n} od {total}\u00a0pjesama za ovaj\u00a0mjesec.',
  }),
  uses: plural({
    one: 'Iskoristit ćeš {n} od svojih\u00a0pjesama.',
    few: 'Iskoristit ćeš {n} od svojih\u00a0pjesama.',
    other: 'Iskoristit ćeš {n} od svojih\u00a0pjesama.',
  }),
  leftAfter: plural({
    one: 'Nakon toga ostaje {n}\u00a0pjesma.',
    few: 'Nakon toga ostaju {n}\u00a0pjesme.',
    other: 'Nakon toga ostaje {n}\u00a0pjesama.',
  }),
  // A day, never more.
  collectOne: select({
    phone:
      'Otvori Mercury Pitch u roku od 24\u00a0sata da se pjesma preuzme na ovaj\u00a0telefon.',
    iPad: 'Otvori Mercury Pitch u roku od 24\u00a0sata da se pjesma preuzme na ovaj\u00a0iPad.',
    tablet:
      'Otvori Mercury Pitch u roku od 24\u00a0sata da se pjesma preuzme na ovaj\u00a0tablet.',
  }),
  collectMore: select({
    phone:
      'Otvori Mercury Pitch u roku od 24\u00a0sata da se pjesme preuzmu na ovaj\u00a0telefon.',
    iPad: 'Otvori Mercury Pitch u roku od 24\u00a0sata da se pjesme preuzmu na ovaj\u00a0iPad.',
    tablet:
      'Otvori Mercury Pitch u roku od 24\u00a0sata da se pjesme preuzmu na ovaj\u00a0tablet.',
  }),

  // ── A row that says how many are left ──
  rowOfMonth: 'Ovaj mjesec',
  rowOfMonthLeft: plural({
    one: 'Još {n} od {total}\u00a0pjesama',
    few: 'Još {n} od {total}\u00a0pjesama',
    other: 'Još {n} od {total}\u00a0pjesama',
  }),
  // The answer beside `Pjesme`, and agreeing with it.
  row: 'Pjesme',
  rowLeft: plural({
    one: 'Ostala je\u00a0{n}',
    few: 'Ostale su\u00a0{n}',
    other: 'Ostalo je\u00a0{n}',
  }),
  rowNone: 'Nema više pjesama',

  // ── When the next ones come ──
  // MONEY. What the next month brings, and not so many more.
  usedUp: plural({
    one: 'Sve pjesme za ovaj mjesec su iskorištene. Sljedeći mjesec stiže {n}\u00a0nova.',
    few: 'Sve pjesme za ovaj mjesec su iskorištene. Sljedeći mjesec stižu {n}\u00a0nove.',
    other:
      'Sve pjesme za ovaj mjesec su iskorištene. Sljedeći mjesec stiže {n}\u00a0novih.',
  }),
  usedUpUntil: plural({
    one: 'Sve pjesme za ovaj mjesec su iskorištene. {day} stiže {n}\u00a0nova.',
    few: 'Sve pjesme za ovaj mjesec su iskorištene. {day} stižu {n}\u00a0nove.',
    other:
      'Sve pjesme za ovaj mjesec su iskorištene. {day} stiže {n}\u00a0novih.',
  }),
  usedUpEnds:
    'Sve pjesme za ovaj mjesec su iskorištene. Pretplata traje do {day}.',
  // MONEY.
  nextFree: 'Sljedeća besplatna pjesma stiže\u00a0{day}.',
  // MONEY.
  confirmEmail:
    'Potvrdi adresu e-\u2060pošte za 1\u00a0besplatnu pjesmu\u00a0mjesečno.',

  // ── How the subscription stands, in Settings ──
  notSubscribed: 'Bez pretplate',
  notChecked: 'Još nije provjereno',
  subscribed: 'Pretplata je aktivna',
  // A subscription that renews is active: with both words the row is too
  // long.
  renews: 'Pretplata se obnavlja {day}',
  runsUntil: 'Pretplata traje do {day}',

  // ── What the store answered to "Restore purchase" ──
  restored:
    'Kupnje su obnovljene i tvoja pretplata Mercury\u00a0Pitch\u00a0Cloud je\u00a0aktivna.',
  nothingToRestore:
    'Nije pronađena nijedna pretplata Mercury\u00a0Pitch\u00a0Cloud.',
  purchasesUnavailable: 'Kupnja još nije dostupna.',
  restoreFailed:
    'Trgovina nije obnovila kupnje. Pokušaj ponovo za koji\u00a0trenutak.',
  restoreNoServer:
    'Naši poslužitelji nisu dostupni pa ništa nije obnovljeno. Pokušaj ponovo za koji\u00a0trenutak.',
  carried:
    'Tvoja pretplata Mercury\u00a0Pitch\u00a0Cloud sad je na ovom\u00a0računu.',
} satisfies Translation<KaraokeSongsMessages>)
