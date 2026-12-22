// ============================================================
// The karaoke playlists, the messages: the list, and one opened to edit
// ============================================================
//
// TRANSLATOR NOTE. Over the songs in the karaoke studio stand the singer's
// playlists: songs lined up in an order, each with the name of whoever sings
// it. A playlist is a card with small buttons for it, and one of them opens
// its editor under the card.
//
//   a playlist   songs and whole groups in the order they are sung. Deleting
//                one deletes no song
//   a group      a named set of songs, made in the studio. In a playlist it
//                stands as one entry, and every song in it is sung
//   the singer   who sings an entry, typed by hand: a friend at a karaoke
//                night, not the user of the app alone
//   pills        the songs and groups as small round buttons, a tap each;
//                `dropdowns` shows the same as two lists to pick from
//
// Karaoke is the room's name and stays as it is. The app writes each
// placeholder, so it stays as it is: `{playlist}` and `{group}` are names as
// the singer wrote them, and `{n}` a count.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── The list ──
  // Its heading, with a small count after it, and the button beside it that
  // makes one more, with its tip.
  title: 'Karaoke Playlists',
  add: 'New',
  addTip: 'Create another playlist',
  // With none yet: a heading, a line on what one is for, and a button.
  none: 'No playlists yet',
  noneText: 'Create a playlist to line up songs for a karaoke set.',
  create: 'Create playlist',
  // The name a new one starts with, ready to be typed over. It is saved with
  // the playlist, so it stays in the language of that day.
  newName: 'New Playlist',

  // ── One playlist's card ──
  // Under its name: how many songs it has, its groups' songs counted.
  songs: plural({ one: '{n} song', other: '{n} songs' }),
  // The tips of its buttons, which are pictures: the one that starts it, then
  // the ones that open its editor, rename it and delete it.
  startTip: "Sing this playlist's first song in the Karaoke room",
  edit: 'Edit songs & groups',
  rename: 'Rename',
  delete: 'Delete playlist',
  // While it is renamed, two buttons stand in their place.
  save: 'Save',
  cancel: 'Cancel',

  // ── Deleting one ──
  // The question: the title, and what goes and what stays, with the name in
  // bold.
  deleteTitle: 'Delete Playlist',
  deleteText:
    'Delete {playlist}? This only removes the playlist. Your songs and recordings stay in the library.',

  // ── The editor: what is in the playlist ──
  // Two small notes and a button on one line. There is no Save button.
  autoSave: 'Changes save automatically',
  inPlaylist: 'In playlist ({n})',
  // The button shows more or less of each entry, and says what a tap gives.
  // Its tips say what comes or goes: the arrows that move an entry.
  detailed: 'Detailed',
  detailedTip: 'Show reorder controls',
  compact: 'Compact',
  compactTip: 'Compact list (hide reorder)',
  // With nothing in it.
  empty: 'Add groups or songs below to build this playlist.',
  // What an entry is, a small tag in capitals before its name, and the name of
  // a group that is no longer there.
  songTag: 'SONG',
  groupTag: 'GROUP',
  unknownGroup: 'Unknown group',
  // The tips of an entry's buttons.
  moveUp: 'Move up',
  moveDown: 'Move down',
  remove: 'Remove',
  // In the empty field for who sings it: a whole group's, or one song's.
  groupSinger: 'Singer for whole group…',
  singer: 'Singer…',
  // A tap on a group's name picks it, and then a tap on a song further down
  // puts that song in the group. The tip before the tap, and after it.
  pickGroup: 'Select this group, then click songs below to add them into it',
  groupPicked:
    'Selected. Clicking a song below adds it here. Click to deselect.',

  // ── The editor: what can be added ──
  // The heading over it, which opens and closes it.
  addTitle: 'Add songs & groups',
  // The button beside it says what a tap gives, with its tip.
  dropdowns: 'Dropdowns',
  dropdownsTip: 'Switch to dropdown view',
  pills: 'Pills',
  pillsTip: 'Switch to pill view',
  // As pills: the headings over the groups and over the songs.
  groupsHeading: 'Groups',
  songsHeading: 'Songs',
  // Beside the second, in small print: what picking a group is for, and which
  // one is picked.
  pickHint: 'tip: click a group above to add songs into it',
  addingInto: 'adding into: {group}',
  noSongs: 'No songs available yet.',
  // As dropdowns: what each says while closed.
  addGroup: '+ Add group…',
  addSong: '+ Add song…',
  // A notice: the song did not go in, or did not come out.
  groupNotUpdated: 'Could not update the group.',

  // ── Starting it ──
  // The button at the foot of the editor. It sings the first song and no more.
  start: 'Sing the first song in the Karaoke room',
  // A notice as a playlist plays: its next song is no longer there.
  songGone: 'Karaoke: song unavailable, skipping…',
} as const

export type KaraokePlaylistsMessages = typeof EN

export const KARAOKE_PLAYLISTS = /* @__PURE__ */ defineCopy(
  'i18n:karaoke-playlists',
  EN,
)
