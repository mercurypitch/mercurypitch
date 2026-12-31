// ============================================================
// The karaoke playlists, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md). What
// is in a list of its own is `na playlisti`; `popis` is the room's list of
// songs. `Detaljan` and `Sažet` speak of the `prikaz`.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog } from '@/lib/i18n/copy'
import type { KaraokePlaylistsMessages } from './karaoke-playlists.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-playlists.hr', {
  // ── The list ──
  title: 'Playliste za karaoke',
  add: 'Nova',
  addTip: 'Izradi još jednu playlistu',
  none: 'Još nema playlista',
  noneText: 'Izradi playlistu i složi pjesme za karaoke\u00a0večer.',
  create: 'Izradi playlistu',
  newName: 'Nova playlista',

  // ── One playlist’s card ──
  songs: plural({
    one: '{n}\u00a0pjesma',
    few: '{n}\u00a0pjesme',
    other: '{n}\u00a0pjesama',
  }),
  startTip: 'Otpjevaj prvu pjesmu s ove playliste u sobi Karaoke',
  edit: 'Uredi pjesme i grupe',
  rename: 'Preimenuj',
  delete: 'Izbriši playlistu',
  save: 'Spremi',
  cancel: 'Odustani',

  // ── Deleting one ──
  deleteTitle: 'Izbrisati playlistu?',
  deleteText:
    'Izbrisati „{playlist}”? Izbrisat će se samo playlista. Tvoje pjesme i snimke ostaju u\u00a0zbirci.',

  // ── The editor: what is in the playlist ──
  autoSave: 'Izmjene se spremaju automatski',
  inPlaylist: 'Na playlisti ({n})',
  detailed: 'Detaljan',
  detailedTip: 'Prikaži strelice za promjenu redoslijeda',
  compact: 'Sažet',
  compactTip: 'Sažet prikaz (bez strelica za promjenu redoslijeda)',
  empty: 'Dolje dodaj grupe ili pjesme i\u00a0složi ovu\u00a0playlistu.',
  songTag: 'PJESMA',
  groupTag: 'GRUPA',
  unknownSong: 'Nepoznata pjesma',
  unknownGroup: 'Nepoznata grupa',
  moveUp: 'Pomakni gore',
  moveDown: 'Pomakni dolje',
  remove: 'Ukloni',
  groupSinger: 'Tko pjeva sve?',
  singer: 'Tko pjeva?',
  pickGroup: 'Odaberi ovu grupu, a zatim dolje pjesme koje idu u\u00a0nju',
  groupPicked:
    'Grupa je odabrana. Pjesma koju dolje odabereš ide u nju. Za kraj odaberi grupu još\u00a0jednom.',

  // ── The editor: what can be added ──
  addTitle: 'Dodaj pjesme i grupe',
  dropdowns: 'Izbornici',
  dropdownsTip: 'Prijeđi na izbornike',
  pills: 'Gumbi',
  pillsTip: 'Prijeđi na gumbe',
  groupsHeading: 'Grupe',
  songsHeading: 'Pjesme',
  pickHint: 'Gore odaberi grupu i dodaj joj pjesme',
  addingInto: 'Dodaješ u grupu: {group}',
  noSongs: 'Još nema dostupnih\u00a0pjesama.',
  addGroup: '+ Dodaj grupu…',
  addSong: '+ Dodaj pjesmu…',
  groupNotUpdated: 'Grupa nije\u00a0promijenjena.',

  // ── Starting it ──
  start: 'Otpjevaj prvu pjesmu u sobi Karaoke',
  songGone: 'Karaoke: pjesma nije dostupna, kreće\u00a0sljedeća…',
} satisfies Translation<KaraokePlaylistsMessages>)
