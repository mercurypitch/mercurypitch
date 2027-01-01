// ============================================================
// One song, in German (de-DE)
// ============================================================
//
// The rooms' names stay English, as everywhere (docs/i18n/glossary-de.md,
// section 2). The song's singer is `die Stimme`, and a note in tune is one
// that was hit (`getroffen`).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { OneSongMessages } from './one-song.messages'

export const MESSAGES = registerCatalog('i18n:one-song.de', {
  label: 'Ein Song, Raum für Raum',

  // ── The bar at the top ──
  soundOn: 'Ton einschalten',
  soundOff: 'Ton ausschalten',
  rooms: 'Räume',
  tab: select({
    sing: 'Singen',
    karaoke: 'Karaoke',
    piano: 'Klavier',
    guitar: 'Gitarre',
    drums: 'Drums',
    party: 'Party',
  }),

  // ── A room ──
  room: select({
    sing: 'Singen',
    karaoke: 'Karaoke Night',
    piano: 'Piano Night',
    guitar: 'Guitar Night',
    drums: 'Drum Night',
    party: 'Karaoke Party',
  }),
  free: 'Kostenlos',
  title: select({
    sing: 'Ein Wort zum Singen: oh.',
    karaoke: 'Nimm die Stimme raus.',
    piano: 'Tipp und spiel mit.',
    guitar: 'In\u00a0die Saiten!',
    drums: 'Trommel mit.',
    party: 'Und jetzt alle.',
  }),
  karaokeDone: 'Jetzt ist es deine Bühne.',
  instruments: 'Was du spielst',
  toInstruments: 'Klavier, Gitarre oder Drums',
  toHome: 'Zur Startseite',
  afterCookies: 'Beantworte die Frage zu den Cookies, dann beginnt der Song.',

  // ── Sing ──
  turnOn: 'Mikrofon einschalten',
  opening: 'Warte auf das Mikrofon',
  listening: 'Sing. Merc hört zu.',
  turnOff: 'Mikrofon ausschalten',
  off: 'Ausschalten',
  example: 'Beispiel anhören',
  endExample: 'Beispiel beenden',
  exampleNote: 'Eine Beispielstimme.',
  micRefused: 'Das Mikrofon blieb aus. Hör dir das Beispiel an.',
  micTaken: 'Ein anderer Tab hat das Mikrofon. Schließ ihn zuerst.',
  micSilent: 'Dein Mikrofon gibt keinen Ton. Ist es stummgeschaltet?',
  heard: 'Merc hört dich',
  notes: plural({
    one: '{n}\u00a0Ton getroffen',
    other: '{n}\u00a0Töne getroffen',
  }),
  ringSwitch: 'Kein Ton? Schalte den Stummmodus aus.',

  // ── Karaoke Night ──
  singer: 'Stimme',
  singerVolume: 'Lautstärke der Stimme',

  // ── Piano, guitar, drums ──
  surface: select({
    piano: 'Den nächsten Ton spielen',
    guitar: 'Den Akkord anschlagen',
    drums: 'Die Bassdrum schlagen',
  }),
  timing: select({
    on: 'Im Takt',
    bitEarly: 'Etwas zu früh',
    early: 'Zu früh',
    bitLate: 'Etwas zu spät',
    late: 'Zu spät',
  }),

  // ── Karaoke Party ──
  song: 'Ein Wort',
  scan: 'So kommen andere dazu',
  guests: 'Beispielgäste',
  cheer: '{name} jubelt',
} satisfies Translation<OneSongMessages>)
