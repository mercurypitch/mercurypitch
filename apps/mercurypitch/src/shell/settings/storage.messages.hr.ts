// ============================================================
// Storage, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). A
// take is a `snimka` here: it is the sound of it that takes the room.
// Clear and Remove are one act, so both are `Izbriši`, on the row, in the
// question and to a screen reader.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { StorageMessages } from './storage.messages'

export const MESSAGES = registerCatalog('i18n:storage.hr', {
  // ── The total ──
  kept: select({
    phone: 'Toliko Mercury Pitch čuva na\u00a0ovom\u00a0telefonu',
    iPad: 'Toliko Mercury Pitch čuva na\u00a0ovom\u00a0iPadu',
    tablet: 'Toliko Mercury Pitch čuva na\u00a0ovom\u00a0tabletu',
  }),
  barTakes: 'Snimke {size}',
  barTakesUnread: 'Snimke se ne mogu pročitati',
  barVoiceprints: 'otisci glasa {size}',
  barModels: 'modeli {size}',
  barSongs: 'uvezene pjesme {size}',
  barSongsUnsized: 'uvezene pjesme nepoznate veličine',
  barRooms: 'preuzete sobe {size}',
  barRoomsNone: 'nijedna preuzeta soba',

  // ── Takes ──
  takes: 'Snimke',
  takesUnread: 'Snimke se trenutačno ne mogu pročitati',
  clearTakesLabel: 'Izbriši snimke',
  clearTakes: plural({
    one: 'Izbrisati {n}\u00a0snimku?',
    few: 'Izbrisati {n}\u00a0snimke?',
    other: 'Izbrisati {n}\u00a0snimki?',
  }),
  clearTakesFailed: 'Snimke nisu izbrisane. Sve su i\u00a0dalje\u00a0ovdje.',

  // ── Voiceprints ──
  voiceprints: 'Otisci glasa',
  voiceprintCount: plural({
    one: '{n}\u00a0otisak glasa',
    few: '{n}\u00a0otiska glasa',
    other: '{n}\u00a0otisaka glasa',
  }),
  clearVoiceprintsLabel: 'Izbriši otiske glasa',
  clearVoiceprints: plural({
    one: 'Izbrisati {n}\u00a0otisak\u00a0glasa?',
    few: 'Izbrisati {n}\u00a0otiska\u00a0glasa?',
    other: 'Izbrisati {n}\u00a0otisaka\u00a0glasa?',
  }),

  // ── Models ──
  models: 'Modeli',
  modelsLine:
    'Model za analizu visine tona i njegovo izvršno okruženje, dio\u00a0aplikacije',

  // ── Imported songs ──
  importedSongs: 'Uve\u00adzene pjesme',
  songsNone: select({
    phone: 'Nema ih na ovom\u00a0telefonu',
    iPad: 'Nema ih na ovom\u00a0iPadu',
    tablet: 'Nema ih na ovom\u00a0tabletu',
  }),
  songsLine: plural({
    one: '{n}\u00a0pjesma. Izvornik je i\u00a0dalje u\u00a0aplikaciji „Datoteke”.',
    few: '{n}\u00a0pjesme. Izvornici su i\u00a0dalje u\u00a0aplikaciji „Datoteke”.',
    other:
      '{n}\u00a0pjesama. Izvornici su i\u00a0dalje u\u00a0aplikaciji „Datoteke”.',
  }),
  removeSongsLabel: 'Izbriši uvezene pjesme',
  removeSongs: plural({
    one: 'Izbrisati {n}\u00a0uvezenu\u00a0pjesmu?',
    few: 'Izbrisati {n}\u00a0uvezene\u00a0pjesme?',
    other: 'Izbrisati {n}\u00a0uvezenih\u00a0pjesama?',
  }),
  // The question over it counts from 1, so the text reads right with one
  // song and with many.
  removeSongsText: select({
    phone:
      'S ovog telefona izbrisat će se vokal i matrica svake uvezene pjesme. Izvornik je i dalje u aplikaciji „Datoteke”, a ogledne pjesme\u00a0ostaju.',
    iPad: 'S ovog iPada izbrisat će se vokal i matrica svake uvezene pjesme. Izvornik je i dalje u aplikaciji „Datoteke”, a ogledne pjesme\u00a0ostaju.',
    tablet:
      'S ovog tableta izbrisat će se vokal i matrica svake uvezene pjesme. Izvornik je i dalje u aplikaciji „Datoteke”, a ogledne pjesme\u00a0ostaju.',
  }),
  songsStuckPhone: plural({
    one: '{n}\u00a0pjesma nije izbrisana. I dalje je na ovom\u00a0telefonu.',
    few: '{n}\u00a0pjesme nisu izbrisane. I dalje su na ovom\u00a0telefonu.',
    other: '{n}\u00a0pjesama nije izbrisano. I dalje su na ovom\u00a0telefonu.',
  }),
  songsStuckIPad: plural({
    one: '{n}\u00a0pjesma nije izbrisana. I dalje je na ovom\u00a0iPadu.',
    few: '{n}\u00a0pjesme nisu izbrisane. I dalje su na ovom\u00a0iPadu.',
    other: '{n}\u00a0pjesama nije izbrisano. I dalje su na ovom\u00a0iPadu.',
  }),
  songsStuckTablet: plural({
    one: '{n}\u00a0pjesma nije izbrisana. I dalje je na ovom\u00a0tabletu.',
    few: '{n}\u00a0pjesme nisu izbrisane. I dalje su na ovom\u00a0tabletu.',
    other: '{n}\u00a0pjesama nije izbrisano. I dalje su na ovom\u00a0tabletu.',
  }),
  examplesNote:
    'Ogledne pjesme ovdje nisu uračunate: dio su aplikacije, kao i slike\u00a0soba.',

  // ── Cached rooms ──
  cachedRooms: 'Pre\u00aduzete sobe',
  cachedRoomsLine: 'Još nijedna: sve sobe dolaze s\u00a0aplikacijom',
  clearCachedRoomsLabel: 'Izbriši preuzete sobe',

  // ── The buttons ──
  clear: 'Izbriši',
  remove: 'Izbriši',

  // ── Start fresh ──
  startFresh: 'Kreni ispočetka',
  startFreshLine: select({
    phone: 'Novi identifikator za ovaj\u00a0telefon',
    iPad: 'Novi identifikator za ovaj\u00a0iPad',
    tablet: 'Novi identifikator za ovaj\u00a0tablet',
  }),
  startFreshTitle: select({
    phone: 'Krenuti ispočetka na ovom\u00a0telefonu?',
    iPad: 'Krenuti ispočetka na ovom\u00a0iPadu?',
    tablet: 'Krenuti ispočetka na ovom\u00a0tabletu?',
  }),
  startFreshText: select({
    phone:
      'Ovaj telefon dobit će novi identifikator. Povijest vezana uz stari više se neće moći otvoriti s\u00a0ovog\u00a0telefona.',
    iPad: 'Ovaj iPad dobit će novi identifikator. Povijest vezana uz stari više se neće moći otvoriti s\u00a0ovog\u00a0iPada.',
    tablet:
      'Ovaj tablet dobit će novi identifikator. Povijest vezana uz stari više se neće moći otvoriti s\u00a0ovog\u00a0tableta.',
  }),
  startFreshYes: 'Kreni ispočetka',
} satisfies Translation<StorageMessages>)
