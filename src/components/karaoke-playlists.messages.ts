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
  title: 'Karaoke playlists',
  add: 'New',
  addTip: 'Create another playlist',
  // With none yet: a heading, a line on what one is for, and a button.
  none: 'No playlists yet',
  noneText: 'Create a playlist to line up songs for a karaoke set.',
  create: 'Create playlist',
  // The name a new one starts with, ready to be typed over. It is saved with
  // the playlist, so it stays in the language of that day.
  newName: 'New playlist',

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
  deleteTitle: 'Delete playlist?',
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
  // What an entry is, a small tag in capitals before its name, and in the
  // name's place for a song or a group that has been deleted.
  songTag: 'SONG',
  groupTag: 'GROUP',
  unknownSong: 'Unknown song',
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
  pickGroup: 'Pick this group, then the songs below that go in it',
  groupPicked:
    'Picked. A song you pick below goes in it. Pick the group again to stop.',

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
  pickHint: 'Pick a group above to add songs to it',
  addingInto: 'Adding to: {group}',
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

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and a
 * Spanish sample's average character, in the slot's font, and one less where
 * a sample that long broke the slot. Two slots that share a row split it.
 *
 *   title, add    the heading with its count and its arrow, and the button
 *                 beside it: 269 px for the two, of Inter 600 at 15.2 px
 *                 (7.63 px a character) and Inter 700 at 10.88 px (5.62)
 *   none          320 px of Inter 700 at 16.8 px (8.5)
 *   create        a button of its own: 264.6 px of Inter 600 at 14 px (7.03)
 *   newName       a playlist's name on its card, cut short with "…" after
 *                 203 px of Inter 600 at 14.08 px (7.07)
 *   songs         under it, before the singers' names, which are cut short:
 *                 at 16 characters of Inter 400 at 11.52 px (5.69) they keep
 *                 half of the line
 *   deleteTitle   the question on one line: 295.8 px of Inter 700 at 16 px
 *                 (8.1)
 *   autoSave      a line of its own: 340.6 px of Inter 400 at 10.56 px (5.21)
 *   inPlaylist, and `detailed` or `compact`
 *                 the label and the button on one line: 317 px for the two,
 *                 of Inter 600 at 11.52 px in capitals, 0.46 px apart (7.5),
 *                 and Inter 400 at 11.2 px (5.53). In a longer pair the
 *                 button goes under the label
 *   songTag, groupTag
 *                 each character takes 5.34 px from the name after it, which
 *                 wraps: Inter 700 at 9.6 px
 *   groupSinger, singer
 *                 the empty field, which cuts it short without a sign: Inter
 *                 400 at 12.8 px (6.32), 158 px on a phone 320 px wide
 *   addTitle, and `dropdowns` or `pills`
 *                 the heading and the button beside it: 298 px for the two,
 *                 in the fonts of `inPlaylist` and its button
 *   groupsHeading
 *                 a line of its own: 339 px of Inter 400 at 10.88 px (5.37)
 *   songsHeading, and `pickHint` or `addingInto`
 *                 on one line: 336.8 px for the two, in the same font and,
 *                 for `addingInto`, Inter 600 at 11.2 px (5.62). Its budget
 *                 leaves a group's name 25 characters
 *   addGroup, addSong
 *                 a closed list: 325 px of Inter 500 at 13.12 px (6.53)
 *   start         286.8 px of Inter 600 at 14.72 px (7.39), 38 characters.
 *                 The English is 39 and fits, so it is the budget
 *
 * The question, the notices and the lines that say there is nothing yet wrap.
 * A button's name to a screen reader and a tip have no slot on a phone.
 */
const BUDGETS = {
  title: 27,
  add: 9,
  none: 37,
  create: 37,
  newName: 28,
  songs: 16,
  deleteTitle: 36,
  autoSave: 65,
  inPlaylist: 30,
  detailed: 16,
  compact: 16,
  songTag: 8,
  groupTag: 8,
  groupSinger: 25,
  singer: 25,
  addTitle: 27,
  dropdowns: 15,
  pills: 15,
  groupsHeading: 63,
  songsHeading: 12,
  pickHint: 50,
  addingInto: 30,
  addGroup: 49,
  addSong: 49,
  start: 39,
} as const

export const KARAOKE_PLAYLISTS = /* @__PURE__ */ defineCopy(
  'i18n:karaoke-playlists',
  EN,
  {
    es: () => import('./karaoke-playlists.messages.es'),
    de: () => import('./karaoke-playlists.messages.de'),
    fr: () => import('./karaoke-playlists.messages.fr'),
    it: () => import('./karaoke-playlists.messages.it'),
    hr: () => import('./karaoke-playlists.messages.hr'),
  },
  { budgets: BUDGETS },
)
