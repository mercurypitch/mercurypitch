// ============================================================
// The karaoke studio, in Croatian (hr-HR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-hr.md).
// `viewSing` is the room's own „Pronađi pjevanjem” (karaoke-room.messages.hr.ts),
// since `Pjevanje` is another room; it also stands bare in the guide's
// "U studiju se zove …" (karaoke-guide.messages.hr.ts). With no group chosen
// one sees `Sve pjesme`, in the bar as in the list.

import type { Translation } from '@/lib/i18n/copy'
import { plural, registerCatalog, select } from '@/lib/i18n/copy'
import type { KaraokeStudioMessages } from './karaoke-studio.messages'

export const MESSAGES = registerCatalog('i18n:karaoke-studio.hr', {
  // ── The bar at the top ──
  group: 'Grupa',
  allSongs: 'Sve pjesme',
  groupShown: 'Grupa: {group}',

  // ── The options ──
  options: 'Opcije studija',
  view: 'Prikaz',
  show: 'Prikaži',
  viewSing: 'Pronađi pjevanjem',
  viewSongs: 'Pjesme',
  more: 'Više',
  guide: 'Upute',
  settings: 'Postavke',

  // ── The songs ──
  yourSongs: 'Tvoje pjesme',
  collapse: 'Sažmi',
  expand: 'Proširi',
  noSongs: 'Još nema pjesama',
  noSongsInGroup: 'U ovoj grupi još nema pjesama',
  noSongsInGroupText:
    'Da dodaš pjesmu, dodirni „Prikaži više” na njezinoj kartici i odaberi ovu\u00a0grupu.',
  searchHint: 'Traži pjesmu po naslovu…',
  found: plural({
    one: '{n}\u00a0pjesma',
    few: '{n}\u00a0pjesme',
    other: '{n}\u00a0pjesama',
  }),
  clearSearch: 'Izbriši upisano',
  cannotSing:
    'Ovoj pjesmi nedostaje vokal ili matrica, pa je soba ne može\u00a0pustiti.',

  // ── Deleting every song ──
  deleteAllTip: 'Izbriši sve pjesme',
  deleteAllTitle: 'Izbrisati sve pjesme?',
  deleteAllText: select({
    phone:
      'S ovog telefona izbrisat će se sve što je uvezeno. Ogledne pjesme ostaju u sobi Karaoke. Ovo se ne može\u00a0poništiti.',
    iPad: 'S ovog iPada izbrisat će se sve što je uvezeno. Ogledne pjesme ostaju u sobi Karaoke. Ovo se ne može\u00a0poništiti.',
    tablet:
      'S ovog tableta izbrisat će se sve što je uvezeno. Ogledne pjesme ostaju u sobi Karaoke. Ovo se ne može\u00a0poništiti.',
  }),
  cancel: 'Odustani',
  deleteAll: 'Izbriši sve',
  allDeleted: 'Sve pjesme su\u00a0izbrisane',

  // ── The groups ──
  all: 'Sve pjesme',
  newGroup: 'Nova grupa',
  groupName: 'Naziv',
  saveGroup: 'Spremi',
  rename: 'Preimenuj',
  deleteGroupAndSongs: 'Izbriši grupu i njezine pjesme',

  // ── Deleting a group ──
  deleteGroup: 'Izbriši grupu',
  deleteGroupTitle: 'Izbrisati grupu „{group}”?',
  emptyGroupGoes: 'Prazna grupa će se\u00a0izbrisati.',
  groupSongsGo: plural({
    one: '{n}\u00a0pjesma i njezine spremljene trake trajno će se\u00a0izbrisati.',
    few: '{n}\u00a0pjesme i njihove spremljene trake trajno će se\u00a0izbrisati.',
    other:
      '{n}\u00a0pjesama i njihove spremljene trake trajno će se\u00a0izbrisati.',
  }),
  cannotUndo: 'Ovo se ne može poništiti.',
  deletingGroup: 'Brisanje…',
  groupNotDeleted:
    'Grupa nije izbrisana. Tvoje pjesme su i\u00a0dalje\u00a0ovdje.',

  // ── The songs on the other devices ──
  elsewhere: plural({
    one: '{n}\u00a0pjesma na tvojim drugim\u00a0uređajima',
    few: '{n}\u00a0pjesme na tvojim drugim\u00a0uređajima',
    other: '{n}\u00a0pjesama na tvojim drugim\u00a0uređajima',
  }),
  elsewhereText: select({
    phone:
      'Njihov zvuk nije na ovom telefonu, pa sviraju samo ondje gdje su\u00a0razdvojene.',
    iPad: 'Njihov zvuk nije na ovom iPadu, pa sviraju samo ondje gdje su\u00a0razdvojene.',
    tablet:
      'Njihov zvuk nije na ovom tabletu, pa sviraju samo ondje gdje su\u00a0razdvojene.',
  }),
  hasLyrics: 'tekst',
  standardCopy: 'kopija standardne kvalitete',
  highCopy: 'kopija visoke kvalitete',
} satisfies Translation<KaraokeStudioMessages>)
