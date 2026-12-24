// ============================================================
// The Karaoke room, in German (de-DE): its sheets, and its notices
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).
// A row that Settings has too says what it says there
// (karaoke-settings.messages.de.ts).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeRoomMessages } from './karaoke-room.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-room.de', {
  // ── The options: the sheet behind the gear ──
  options: 'Karaoke-Optionen',

  lyrics: 'Songtext',
  // The heading over it says whose size.
  textSize: 'Größe',
  showNotes: 'Noten über dem Text anzeigen',
  hasNotes: 'Die Noten für diesen Song sind schon da',
  readsNotes: 'Beim Einschalten analysiert die App dafür den Gesang',

  playing: 'Wiedergabe',
  playNext: 'Automatisch weiterspielen',
  keyHint:
    'Damit passt du den Song an deine Stimme an. Tippe auf die Zahl, um zur Originaltonart zurückzukehren.',
  musicLevelHint:
    'Beim Singen stellst du sie mit dem Musikknopf auf der Bühne ein',
  resetMusic: 'Lautstärke der Musik auf 100\u00a0% zurücksetzen',
  reset: 'Zurücksetzen',

  besideGear: 'Neben dem Zahnrad',
  besideGearHint: 'Eine Option, direkt erreichbar',
  pinned: select({
    none: 'Nichts',
    'lyrics-size': 'Textgröße',
    notes: 'Noten über dem Text',
    'play-next': 'Automatisch weiter',
  }),
  textSizeShown: 'Textgröße: {size}',
  songsLeft: '{label}: {value}',
  manageSongs: 'Songs verwalten',
  manageSongsHint: 'Das Studio: deine Gruppen, Playlists und Songtexte',
  allSettings: 'Alle Einstellungen',
  openAllSettings: 'Alle Einstellungen öffnen',
  open: 'Öffnen',

  // ── The songs: the sheet the song's title opens ──
  findBySinging: 'Durch Singen finden',
  findBySingingHint:
    'Sing ein Stück aus einem Song, und er läuft ab dieser Stelle',
  examples: 'Beispiele',
  examplesNote: select({
    phone: 'Teil der App: Die Songs laufen auch, wenn dein Handy offline ist.',
    iPad: 'Teil der App: Die Songs laufen auch, wenn dein iPad offline ist.',
    tablet:
      'Teil der App: Die Songs laufen auch, wenn dein Tablet offline ist.',
  }),
  moreFor: 'Weitere Optionen für „{title}“',
  removeFrom: select({
    phone: 'Von diesem Handy löschen',
    iPad: 'Von diesem iPad löschen',
    tablet: 'Von diesem Tablet löschen',
  }),
  untitledSong: 'Ohne Titel',

  // ── The room's pictures: the sheet the room's name opens ──
  pickerSheet: 'Wähle deinen Karaoke-Raum',
  yourRoom: 'Dein Raum',
  pickerCaption: select({
    phone:
      'Der Raum ist das Bild hinter deinen Songs. Deine Wahl bleibt auf diesem Handy.',
    iPad: 'Der Raum ist das Bild hinter deinen Songs. Deine Wahl bleibt auf diesem iPad.',
    tablet:
      'Der Raum ist das Bild hinter deinen Songs. Deine Wahl bleibt auf diesem Tablet.',
  }),
  picked: '{room} gewählt.',

  // ── A song that cannot come on the stage ──
  gone: select({
    phone: '„{title}“ ist nicht mehr auf diesem Handy.',
    iPad: '„{title}“ ist nicht mehr auf diesem iPad.',
    tablet: '„{title}“ ist nicht mehr auf diesem Tablet.',
  }),
  remove: 'Entfernen',
  unreadable: select({
    phone:
      '„{title}“ konnte auf diesem Handy nicht gelesen werden. Versuch es in einem Moment noch mal.',
    iPad: '„{title}“ konnte auf diesem iPad nicht gelesen werden. Versuch es in einem Moment noch mal.',
    tablet:
      '„{title}“ konnte auf diesem Tablet nicht gelesen werden. Versuch es in einem Moment noch mal.',
  }),

  // ── A song that stopped by itself ──
  stopped: 'Der Ton wurde unterbrochen.',
  stoppedOnAirPlay: 'Der Ton lief über AirPlay und wurde unterbrochen.',
  stoppedOn: 'Der Ton lief über AirPlay auf {receiver} und wurde unterbrochen.',
  hearItHere: select({
    phone:
      'Um den Song hier zu hören, wähle im Kontrollzentrum unter AirPlay dieses Handy.',
    iPad: 'Um den Song hier zu hören, wähle im Kontrollzentrum unter AirPlay dieses iPad.',
    tablet:
      'Um den Song hier zu hören, wähle im Kontrollzentrum unter AirPlay dieses Tablet.',
  }),
  playAgain: 'Noch mal abspielen',

  // ── A song that plays over AirPlay ──
  playingOnAirPlay: 'Der Song läuft über AirPlay.',
  playingOn: 'Der Song läuft über AirPlay auf {receiver}.',
  lyricsStay: select({
    phone: 'Der Songtext bleibt auf diesem Handy.',
    iPad: 'Der Songtext bleibt auf diesem iPad.',
    tablet: 'Der Songtext bleibt auf diesem Tablet.',
  }),
  mirroring:
    'Mit der Bildschirm\u00adsynchronisierung kommt die Bühne auf den Fernseher: Öffne das Kontrollzentrum, tippe auf „Bildschirm\u00adsynchronisierung“ und wähle deinen Fernseher.',

  // ── The lock screen ──
  unknownArtist: 'Interpret unbekannt',
} satisfies Translation<KaraokeRoomMessages>)
