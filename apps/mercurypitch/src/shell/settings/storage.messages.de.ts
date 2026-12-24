// ============================================================
// The Storage screen, in German (de-DE): what the app keeps
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// Clear and Remove are both `Löschen` here: what goes is gone from the
// device. A take has its sound here, so it is `die Aufnahme`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { StorageMessages } from './storage.messages'

export const MESSAGES = registerCatalog('i18n:storage.de', {
  // ── The total ──
  kept: select({
    phone: 'Von Mercury Pitch auf diesem Handy gespeichert',
    iPad: 'Von Mercury Pitch auf diesem iPad gespeichert',
    tablet: 'Von Mercury Pitch auf diesem Tablet gespeichert',
  }),
  barTakes: 'Aufnahmen {size}',
  barTakesUnread: 'Aufnahmen nicht lesbar',
  barVoiceprints: 'Stimmabdrücke {size}',
  barModels: 'Modelle {size}',
  barSongs: 'importierte Songs {size}',
  barSongsUnsized: 'importierte Songs unbekannter Größe',
  barRooms: 'geladene Räume {size}',
  barRoomsNone: 'keine geladenen Räume',

  // ── Takes ──
  takes: 'Aufnahmen',
  takesUnread: 'Die Aufnahmen konnten gerade nicht gelesen werden',
  clearTakesLabel: 'Aufnahmen löschen',
  clearTakes: plural({
    one: '{n} Aufnahme löschen?',
    other: '{n} Aufnahmen löschen?',
  }),
  clearTakesFailed:
    'Die Aufnahmen konnten nicht gelöscht werden. Es sind noch alle hier.',

  // ── Voiceprints ──
  voiceprints: 'Stimm\u00adabdrücke',
  voiceprintCount: plural({
    one: '{n} Stimm\u00adabdruck',
    other: '{n} Stimm\u00adabdrücke',
  }),
  clearVoiceprintsLabel: 'Stimmabdrücke löschen',
  clearVoiceprints: plural({
    one: '{n} Stimmabdruck löschen?',
    other: '{n} Stimmabdrücke löschen?',
  }),

  // ── Models ──
  models: 'Modelle',
  modelsLine: 'Das Tonhöhenmodell und seine Laufzeitumgebung, Teil der App',

  // ── Imported songs ──
  importedSongs: 'Importierte Songs',
  songsNone: select({
    phone: 'Keine auf diesem Handy',
    iPad: 'Keine auf diesem iPad',
    tablet: 'Keine auf diesem Tablet',
  }),
  songsLine: plural({
    one: '{n} Song. Das Original liegt noch in „Dateien“.',
    other: '{n} Songs. Die Originale liegen noch in „Dateien“.',
  }),
  removeSongsLabel: 'Importierte Songs löschen',
  removeSongs: plural({
    one: '{n} importierten Song löschen?',
    other: '{n} importierte Songs löschen?',
  }),
  removeSongsText: select({
    phone:
      'Gesang und Musik werden von diesem Handy gelöscht. Die Originale liegen noch in „Dateien“, und die Beispielsongs bleiben.',
    iPad: 'Gesang und Musik werden von diesem iPad gelöscht. Die Originale liegen noch in „Dateien“, und die Beispielsongs bleiben.',
    tablet:
      'Gesang und Musik werden von diesem Tablet gelöscht. Die Originale liegen noch in „Dateien“, und die Beispielsongs bleiben.',
  }),
  songsStuckPhone: plural({
    one: '{n} Song konnte nicht gelöscht werden und ist noch auf diesem Handy.',
    other:
      '{n} Songs konnten nicht gelöscht werden und sind noch auf diesem Handy.',
  }),
  songsStuckIPad: plural({
    one: '{n} Song konnte nicht gelöscht werden und ist noch auf diesem iPad.',
    other:
      '{n} Songs konnten nicht gelöscht werden und sind noch auf diesem iPad.',
  }),
  songsStuckTablet: plural({
    one: '{n} Song konnte nicht gelöscht werden und ist noch auf diesem Tablet.',
    other:
      '{n} Songs konnten nicht gelöscht werden und sind noch auf diesem Tablet.',
  }),
  examplesNote:
    'Die Beispielsongs zählen hier nicht mit: Wie die Bilder der Räume gehören sie zur App.',

  // ── Cached rooms ──
  cachedRooms: 'Geladene Räume',
  cachedRoomsLine: 'Noch keine: Alle Räume kommen mit der App',
  clearCachedRoomsLabel: 'Geladene Räume löschen',

  // ── The buttons ──
  clear: 'Löschen',
  remove: 'Löschen',

  // ── Start fresh ──
  startFresh: 'Neu anfangen',
  startFreshLine: select({
    phone: 'Eine neue Kennung für dieses Handy',
    iPad: 'Eine neue Kennung für dieses iPad',
    tablet: 'Eine neue Kennung für dieses Tablet',
  }),
  startFreshTitle: select({
    phone: 'Auf diesem Handy neu anfangen?',
    iPad: 'Auf diesem iPad neu anfangen?',
    tablet: 'Auf diesem Tablet neu anfangen?',
  }),
  startFreshText: select({
    phone:
      'Dieses Handy bekommt eine neue Kennung. Den Verlauf unter der alten kannst du von diesem Handy aus nicht mehr erreichen.',
    iPad: 'Dieses iPad bekommt eine neue Kennung. Den Verlauf unter der alten kannst du von diesem iPad aus nicht mehr erreichen.',
    tablet:
      'Dieses Tablet bekommt eine neue Kennung. Den Verlauf unter der alten kannst du von diesem Tablet aus nicht mehr erreichen.',
  }),
  startFreshYes: 'Neu anfangen',
} satisfies Translation<StorageMessages>)
