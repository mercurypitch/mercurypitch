// ============================================================
// Mercury Sing in the Karaoke room, in German (de-DE)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { KaraokeFindMessages } from './karaoke-find.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-find.de', {
  // ── What the sheet is doing, under its title ──
  starting: 'Das Mikrofon wird vorbereitet.',
  listening: 'Sing ein Stück aus einem Song in der Liste, egal welche Stelle.',
  quiet: 'Du singst gerade nicht, deshalb hört die App nicht mehr zu.',
  listenAgain: 'Noch mal singen',
  micDenied: 'Merc braucht das Mikrofon, um dich zu hören.',
  noSongs: 'Es gibt noch keine Songs, die sich finden lassen.',
  joining: 'Der Song setzt da ein, wo du gerade bist.',

  // ── The songs it listens for ──
  listeningFor: 'Gesucht wird unter diesen Songs',
  fromTheTop: 'Tippe auf einen Song, und er läuft von vorn.',

  // ── A song in that list it cannot find yet: a line under its title ──
  readying: 'Wird zum Finden vorbereitet, {percent}',
  willReady: 'Wird zum Finden vorbereitet',
  readyAfterSinging: 'Wird vorbereitet, sobald du nicht mehr singst',
  readyAfterMic: 'Wird vorbereitet, sobald das Mikrofon frei ist',
  // Another song than the row's: the one on the stage.
  readyAfterSong: 'Wird vorbereitet, sobald der laufende Song pausiert',
  looking: 'Seine Noten werden gesucht',
  readyNext: 'Bereit, sobald du noch mal singst',
  tooLong: 'Zu lang, um ihn durch Singen zu finden',
  noSinging: 'Kein Gesang gefunden, an dem er sich erkennen lässt',
  unreadable: 'Konnte nicht gelesen werden',
  turnNotesOn: 'Schalte einmal seine Noten ein, um ihn durch Singen zu finden',

  // ── The songs that come closest ──
  closest: 'Die besten Treffer',
  fromWhereYouAre:
    'Tippe auf deinen Song, und er läuft ab der Stelle, an der du gerade bist.',
  play: 'Abspielen',
  thisOne: 'Dieser hier?',

  // ── A notice ──
  songGone: 'Dieser Song ist nicht mehr im Raum.',
} satisfies Translation<KaraokeFindMessages>)
