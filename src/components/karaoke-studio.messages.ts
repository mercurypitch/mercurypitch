// ============================================================
// The karaoke studio, the messages: the songs, their groups, the options
// ============================================================
//
// TRANSLATOR NOTE. "Manage songs", in the Karaoke room's options, opens the
// studio: a screen for looking after the songs on the device, not for singing
// them. A bar at the top says which group the songs are from and has a gear
// for the studio's options. Under it come the playlists, the songs, each on a
// card, and last the songs that only the singer's other devices hold. The
// words on a card and the playlists' are in files of their own
// (karaoke-song-card.messages.ts in src/lib, karaoke-playlists.messages.ts).
//
//   a group     a named set of songs, which the singer makes and names
//               ("Duets"). The studio can show one group alone, and a song is
//               in one group at most. Not a playlist, which has an order
//   the room    the Karaoke room, where a song plays and is sung
//   stems       a song taken apart into its voice and its instruments, one
//               sound file for each
//
// Karaoke is the room's name and stays as it is. The app writes each
// placeholder, so it stays as it is: `{group}` is a group's name, as the
// singer wrote it, or `allSongs` where none is chosen, and `{n}` a count.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The bar at the top ──
  // The row that opens the groups: its label, and after it the group's name.
  // The label is the heading of the list it opens too.
  group: 'Group',
  // In place of a group's name while the songs are not narrowed to one.
  allSongs: 'All songs',
  // The whole row, to a screen reader.
  groupShown: 'Group: {group}',

  // ── The options ──
  // The gear, to a screen reader, and the heading of the sheet it opens.
  options: 'Studio options',
  // Over a pair of buttons side by side, and their name to a screen reader:
  // what the studio shows. "Sing" finds a song from a bit the singer sings or
  // hums; "Songs" is the list, and the heading of the room's own.
  view: 'View',
  show: 'Show',
  viewSing: 'Sing',
  viewSongs: 'Songs',
  // Over the rows under them, and over the last rows of the room's options.
  more: 'More',
  // A short guide to the studio: the row that opens it, and its heading.
  guide: 'Guide',
  settings: 'Settings',

  // ── The songs ──
  // The heading over the list. It closes the list and opens it again: what a
  // tap does is on its tip. It is over the singer's songs in the room too.
  yourSongs: 'Your songs',
  collapse: 'Collapse',
  expand: 'Expand',
  // Under it with no song on the device.
  noSongs: 'No songs yet',
  // Under it with one group chosen that has no song: a heading, and how a song
  // gets into it. "Show more" is the button at the foot of a song's card
  // (karaoke-song-card.messages.ts).
  noSongsInGroup: 'No songs in this group yet',
  noSongsInGroupText:
    "To put a song in it, open Show more on the song's card and choose this group.",
  // The search over the list: in its empty field, then after what was typed
  // how many songs have it in their name, and the button that empties it.
  searchHint: 'Search songs by name…',
  found: plural({ other: '{n} found' }),
  clearSearch: 'Clear search',
  // A notice: a song chosen to sing is not whole, so it does not open.
  cannotSing:
    'This song is missing its vocal or its music, so the room cannot play it.',

  // ── Deleting every song ──
  // The trash can beside the heading, on its tip.
  deleteAllTip: 'Delete all songs',
  // The question it asks: the title, what goes and what stays, and the two
  // answers. The example songs come with the app.
  deleteAllTitle: 'Delete all songs?',
  deleteAllText: select({
    phone:
      'Everything you imported leaves this phone. The example songs stay in the Karaoke room. This cannot be undone.',
    iPad: 'Everything you imported leaves this iPad. The example songs stay in the Karaoke room. This cannot be undone.',
    tablet:
      'Everything you imported leaves this tablet. The example songs stay in the Karaoke room. This cannot be undone.',
  }),
  cancel: 'Cancel',
  deleteAll: 'Delete all',
  // A notice, once they are gone.
  allDeleted: 'All songs deleted',

  // ── The groups ──
  // The list's first row: the songs of every group and of none.
  all: 'All',
  // The button that makes a group, which is the list's last row, and in the
  // empty field that names it.
  newGroup: 'Create new group',
  groupName: 'Group name',
  // The two buttons beside that field: this one keeps the name, and `cancel`
  // leaves it.
  saveGroup: 'Save',
  // The pencil on a group's row, to a screen reader. A held press on a group
  // opens it too, with a second choice. "Sessions" are its songs.
  rename: 'Rename',
  deleteGroupAndSongs: 'Delete group and its songs',

  // ── Deleting a group ──
  // The trash can on a group's row, to a screen reader, and the answer that
  // deletes it.
  deleteGroup: 'Delete group',
  // The question it asks. A group with no songs goes alone; with songs, they
  // go with it, and `cannotUndo` follows either line.
  deleteGroupTitle: 'Delete "{group}"?',
  emptyGroupGoes: 'The empty group will be removed.',
  groupSongsGo: plural({
    one: '{n} song and its saved stems will be permanently deleted.',
    other: '{n} songs and their saved stems will be permanently deleted.',
  }),
  cannotUndo: 'This cannot be undone.',
  // On the answer while it works.
  deletingGroup: 'Deleting…',
  // A notice: nothing was deleted.
  groupNotDeleted:
    'Could not delete the group. Your songs are still available.',

  // ── The songs on the other devices ──
  // Over a list of names, with what the account knows of each. They cannot be
  // played here.
  elsewhere: plural({
    one: '{n} song on your other devices',
    other: '{n} songs on your other devices',
  }),
  elsewhereText: select({
    phone:
      'Their audio is not on this phone, so they play only where they were separated.',
    iPad: 'Their audio is not on this iPad, so they play only where they were separated.',
    tablet:
      'Their audio is not on this tablet, so they play only where they were separated.',
  }),
  // Small marks beside a name: its lyrics came with it, and what kind of copy
  // it is, a smaller file than the original.
  hasLyrics: 'lyrics',
  standardCopy: 'synced copy, standard quality',
  highCopy: 'synced copy, high quality',
} as const

export type KaraokeStudioMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and a
 * Spanish sample's average character, in the slot's font, and one less where
 * a sample that long broke the slot. Two slots that share a row split it.
 *
 *   group, allSongs
 *                 the bar's label and what follows it: 238 px for the two, of
 *                 Inter 400 at 13 px (6.42 px a character) and Inter 600 at
 *                 15 px (7.53). The label takes what it needs, and the
 *                 second is cut short with "…". `group` is the sheet's
 *                 heading too, which has more room
 *   options       the sheet's heading on one line: 348 px of Inter 600 at
 *                 20 px (9.85)
 *   view, more    the headings over its rows: 341 px of Inter 600 at 11.2 px
 *                 in capitals, 1.57 px apart (8.41)
 *   viewSing, viewSongs
 *                 the pair of buttons side by side: 314 px of Inter 500 at
 *                 13 px (6.48) for the two
 *   guide         its row, 341 px of Inter 400 at 15 px (7.41), and its
 *                 heading beside a cross, 314.6 px of Inter 700 at 16 px
 *                 (8.1), the smaller of the two
 *   settings      its row
 *   yourSongs     the list's heading, beside the arrow and the trash can:
 *                 284.6 px of Inter 700 at 17.6 px (8.91)
 *   noSongs, noSongsInGroup
 *                 320 px of Inter 700 at 16.8 px (8.5)
 *   searchHint    the empty field, which cuts it short: 320.8 px of Inter 400
 *                 at 13.6 px (6.71)
 *   found         after what is typed: every character takes 5.69 px from
 *                 the field, and at 17 the field keeps half of the row
 *   deleteAllTitle
 *                 the question on one line: 295.8 px of Inter 700 at 16 px
 *                 (8.1)
 *   cancel, deleteAll
 *                 the question's two answers, 8 px apart: 207 px of Inter 400
 *                 and 500 at 13.6 px (6.77) for the two
 *   all, newGroup rows of the groups' list: 335 px of Inter 500 at 15 px
 *                 (7.47), and 307 px after the sign of the second
 *   groupName     in the empty field, which is 87 px wide and cuts it short:
 *                 Inter 500 at 12 px (5.98)
 *   rename, deleteGroupAndSongs
 *                 the held group's two choices, which never wrap: 338 px of
 *                 Inter 400 at 12.48 px (6.16)
 *   deleteGroup, deletingGroup
 *                 the second answer on a group's question: 207 px of Inter
 *                 400 and 500 at 13.6 px for the two, and the dialog's own
 *                 `cancel` has 10 characters of them
 *                 (confirm-dialog.messages.ts)
 *   hasLyrics, standardCopy, highCopy
 *                 the marks beside a song of another device, after its time
 *                 and its size: 217 px of Inter 400 at 12 px (5.9) for the
 *                 lyrics' mark and the copy's. French's are 42.0 px and
 *                 143.2 at most
 *
 * The questions, the notices and the heading over the other devices' songs
 * wrap. A button's name to a screen reader and a tip have no slot on a phone.
 */
const BUDGETS = {
  group: 8,
  allSongs: 23,
  options: 35,
  view: 40,
  viewSing: 22,
  viewSongs: 22,
  more: 40,
  guide: 38,
  settings: 46,
  yourSongs: 31,
  noSongs: 37,
  noSongsInGroup: 37,
  searchHint: 47,
  found: 17,
  deleteAllTitle: 36,
  cancel: 10,
  deleteAll: 20,
  all: 44,
  newGroup: 41,
  groupName: 13,
  rename: 54,
  deleteGroupAndSongs: 54,
  deleteGroup: 20,
  deletingGroup: 20,
  hasLyrics: 7,
  standardCopy: 29,
  highCopy: 29,
} as const

export const KARAOKE_STUDIO = /* @__PURE__ */ defineCopy(
  'i18n:karaoke-studio',
  EN,
  {
    es: () => import('./karaoke-studio.messages.es'),
    de: () => import('./karaoke-studio.messages.de'),
    fr: () => import('./karaoke-studio.messages.fr'),
    it: () => import('./karaoke-studio.messages.it'),
    hr: () => import('./karaoke-studio.messages.hr'),
  },
  { budgets: BUDGETS },
)
