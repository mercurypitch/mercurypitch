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
  // hums; "Songs" is the list.
  view: 'View',
  show: 'Show',
  viewSing: 'Sing',
  viewSongs: 'Songs',
  // Over the rows under them.
  more: 'More',
  // A short guide to the studio: the row that opens it, and its heading.
  guide: 'Guide',
  settings: 'Settings',

  // ── The songs ──
  // The heading over the list. It closes the list and opens it again: what a
  // tap does is on its tip.
  yourSongs: 'Your songs',
  collapse: 'Collapse',
  expand: 'Expand',
  // Under it with no song on the device.
  noSongs: 'No songs yet',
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
  // The button that makes a group, on its tip, and in the empty field that
  // names it.
  newGroup: 'Create new group',
  groupName: 'Group name',
  // A held press on a group opens two choices. "Sessions" are its songs.
  rename: 'Rename',
  deleteGroupAndSongs: 'Delete group & sessions',

  // ── Deleting a group ──
  // The small cross on a group, on its tip, and the answer that deletes it.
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

export const KARAOKE_STUDIO = /* @__PURE__ */ defineCopy(
  'i18n:karaoke-studio',
  EN,
)
