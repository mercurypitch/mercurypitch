// ============================================================
// A song of the singer's own, in Croatian (hr-HR): Cloud's, in the Karaoke
// room, its studio and the studio's guide
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// The buttons named in the guide are quoted as they stand on the screen.
// What the guide says of the vocals, the band and the score, it says in the
// words of the build without Cloud (karaoke-guide.messages.hr.ts).

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { KaraokeRoomCloudMessages } from './karaoke-room.cloud.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-room-cloud.hr', {
  // ── The room ──
  // It counts the songs that are still being sent as well, and stands beside
  // the song's title, which needs the room.
  separating: plural({
    one: '{n}\u00a0na\u00a0putu',
    few: '{n}\u00a0na\u00a0putu',
    other: '{n}\u00a0na\u00a0putu',
  }),
  importsAppear: 'Ovdje se pojavljuju pjesme koje\u00a0uvezeš.',

  // ── A song that is no longer on the device ──
  // Behind `Pjesma „…” više nije na ovom telefonu.`, so `je` is the song.
  onServer:
    'Još je na našem poslužitelju. Ako je ponovo preuzmeš, nećeš iskoristiti nijednu\u00a0pjesmu.',
  downloadAgain: 'Preuzmi ponovo',
  importAgain:
    'Ukloni je pa je ponovo uvezi iz datoteka. Ako je ponovo razdvojiš, iskoristit ćeš još 1\u00a0pjesmu.',

  // ── The studio's Sing view ──
  importInstead: 'Ili uvezi pjesmu',

  // ── The guide's first step: what the Karaoke tab does ──
  turnsSong:
    'U sobi Karaoke pjevaš {song}. Vokal i matrica se razdvajaju na dvije trake, pa možeš isključiti izvorni vokal i zadržati bend. Aplikacija uspoređuje tvoje tonove s pravom melodijom i daje ti\u00a0rezultat.',
  songFile: 'pjesmu iz vlastite datoteke',
  // In a card 79 px wide: only the short last word is tied.
  bringYourOwn: 'Donesi svoj MP3, M4A, WAV ili\u00a0FLAC',
  nothingStreamed:
    'Mercury Pitch ne pušta glazbu s interneta niti je preuzima za\u00a0tebe.',
  youSupply: 'Pjesme donosiš ti, a naš poslužitelj ih\u00a0razdvaja.',

  // ── Its second step: how a song is added ──
  addSong: 'Dodaj pjesmu',
  importSong: 'Uvezi pjesmu',
  tapImport: 'Dodirni „Uvezi\u00a0pjesmu”',
  tapImportText:
    'Gumb je iznad pjesama, ovdje i na popisu „Pjesme” u sobi\u00a0Karaoke.',
  pickFromFiles: 'Odaberi pjesme iz\u00a0datoteka',
  pickFromFilesText:
    'MP3, M4A, WAV ili FLAC, svaka do 12\u00a0minuta. Prvo vidiš koliko ćeš pjesama iskoristiti, a ništa se ne šalje dok ne dodirneš\u00a0„Razdvoji”.',
  tapSeparate: 'Dodirni „Razdvoji”',
  tapSeparateText:
    'Naš poslužitelj razdvaja svaku pjesmu na vokal i matricu. Dokle je koja stigla, vidiš na popisu „Tvoje pjesme” u sobi\u00a0Karaoke.',

  // ── Its last step: finding a song by singing it ──
  findsYourSong:
    '{name} pronalazi tvoju pjesmu kad je pjevaš ili pjevušiš. U studiju se zove {sing}, pod „Prikaz” u opcijama koje otvara zupčanik. Poznaje svaku pjesmu koju razdvojiš u studiju, osim ako u postavkama isključiš „Pripremi pjesme za Mercury Sing”. Dok je Mercury Sing otvoren u sobi Karaoke, uči prepoznavati i svaku pjesmu čije su note\u00a0spremne.',
} satisfies Translation<KaraokeRoomCloudMessages>)
