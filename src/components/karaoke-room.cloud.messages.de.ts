// ============================================================
// A song of the singer's own, in German (de-DE): Cloud's lines, in the
// Karaoke room, its studio and the studio's guide
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-de.md).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { KaraokeRoomCloudMessages } from './karaoke-room.cloud.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-room-cloud.de', {
  // ── The room ──
  separating: plural({
    one: '{n} wird getrennt',
    other: '{n} werden getrennt',
  }),
  importsAppear: 'Hier erscheinen die Songs, die du importierst.',

  // ── A song that is no longer on the device ──
  onServer:
    'Unser Server hat den Song noch. Noch mal laden verbraucht keinen Song.',
  downloadAgain: 'Noch mal laden',
  // It names the notice's own button, "Entfernen" (`remove`,
  // karaoke-room.messages.de.ts): the song is gone, and its row goes too.
  importAgain:
    'Entferne den Song und importiere ihn noch mal aus „Dateien“. Noch mal trennen verbraucht einen Song.',

  // ── The studio's Sing view ──
  importInstead: 'Lieber einen Song importieren',

  // ── The guide's first step: what the Karaoke tab does ──
  turnsSong:
    'Hier wird aus {song} Karaoke: Gesang und Musik werden in eigene Spuren getrennt. So kannst du den Originalgesang stummschalten und die Band behalten, und die App wertet deine Tonhöhe anhand der echten Melodie.',
  songFile: 'deiner eigenen Songdatei',
  bringYourOwn: 'Eigene Dateien: MP3, M4A, WAV oder FLAC',
  nothingStreamed: 'Es wird nichts für dich gestreamt oder heruntergeladen.',
  youSupply: 'Du bringst das Audio mit, und unser Server trennt es.',

  // ── Its second step: how a song is added ──
  addSong: 'Füge einen Song hinzu',
  importSong: 'Song importieren',
  tapImport: 'Tippe auf „Song importieren“',
  tapImportText:
    'Der Knopf steht hier über den Songs und im Karaoke-Raum in der Liste „Songs“.',
  pickFromFiles: 'Wähle Songs aus „Dateien“',
  pickFromFilesText:
    'MP3, M4A, WAV oder FLAC, jeweils bis zu 12 Minuten. Du siehst vorher, wie viele Songs das verbraucht, und gesendet wird erst, wenn du auf „Trennen“ tippst.',
  tapSeparate: 'Tippe auf „Trennen“',
  tapSeparateText:
    'Unser Server trennt jeden Song in Gesang und Musik. Im Karaoke-Raum zeigt seine Zeile unter „Deine Songs“, wie weit er ist.',

  // ── Its last step: finding a song by singing it ──
  findsYourSong:
    '{name} findet einen deiner Songs, wenn du ihn singst oder summst. Im Studio heißt es {sing} und steht hinter dem Zahnrad unter „Ansicht“. Es kennt jeden Song, den du im Studio trennst, es sei denn, du schaltest das in den Einstellungen aus. Außerdem lernt es jeden Song mit Noten kennen, solange Mercury Sing im Karaoke-Raum geöffnet ist.',
} satisfies Translation<KaraokeRoomCloudMessages>)
