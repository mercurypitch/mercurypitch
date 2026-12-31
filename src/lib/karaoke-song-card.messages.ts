// ============================================================
// A song's card in the karaoke studio, the messages
// ============================================================
//
// TRANSLATOR NOTE. The studio ("Manage songs") draws each song as a card: the
// song's name, how far the app has got with it, when it came and how much
// room it takes, and its sound files. "Show more" opens the rest: its group,
// and ways to put a sound file in by hand.
//
//   stems        a song taken apart into its voice and its instruments, one
//                sound file for each
//   Vocal        the stem with the recorded singer's voice
//   Inst         short for "Instrumental", the stem with the rest of the
//                song: a small button, so an abbreviation if your word is long
//   MIDI         the melody as notes, worked out from the vocal: a format's
//                name, kept as it is
//   index        to read through a song's vocal, so that Mercury Sing can
//                find the song when the singer sings or hums a bit of it
//   the room     the Karaoke room, where a song plays and is sung
//
// Mercury Sing and Karaoke are names and stay as they are. The app writes
// each placeholder, so it stays as it is: `{percent}` is a percentage with
// its sign ("43%"), and `{size}` a file's size ("3.2 MB").
//
// The words for a song that can be processed again, or looked for, are
// Cloud's (karaoke-studio.cloud.messages.ts).

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── Where the song is from ──
  // A small mark on the card, and on a song Mercury Sing found: a song that
  // came with the app, or one of the singer's own.
  example: 'Example',
  yourSong: 'Your song',
  // And one on a song that another of the singer's devices sent here, with
  // its tip: a smaller file, made to be sent. "Travel quality" is that.
  compactCopy: 'Compact copy',
  compactCopyTip:
    'Received from another device at travel quality. The full-quality original stays on the device that separated it.',

  // ── How far the app has got with it ──
  // The card's one line under the name. In order: the song waits, it is taken
  // apart, that is nearly done, its stems are stored, it is ready to sing.
  // The room's queue says the first of the same song (`waitingTurn`,
  // karaoke-queue.cloud.messages.ts): give the two the same words.
  waiting: 'Waiting to be sent',
  processing: 'Processing… {percent}',
  finishing: 'Finishing up… {percent}, still working',
  saving: 'Saving stems…',
  completed: 'Completed',
  // It did not get there: something went wrong, the singer stopped it, or the
  // app was closed while it worked.
  failed: 'Processing failed',
  cancelled: 'Canceled before completion',
  interrupted: 'Interrupted before completion',
  // In a box under a song left like that, where nothing can finish it: a
  // short heading, and what is left to do.
  notFinished: 'Not finished',
  deleteCard: 'Delete this card.',

  // ── When it came, and its size ──
  // Two small labels, each over a value: a date and a time, and a size.
  created: 'Created',
  onDevice: 'On this device',
  // On the size's tip, what it is made of, in one line with " · " between
  // them: the stems, the file the singer brought, and a third where the size
  // of some part is not known.
  stemsSize: 'Stems {size}',
  originalSize: 'original {size}',
  sizeUnknown: 'some parts unmeasured',

  // ── Its group ──
  // A group is a named set of songs, and a song is in one at most. The label,
  // and beside it a button with the group's name, or this where it has none.
  group: 'Group',
  noGroup: 'No group',
  // The button's tip. It opens a list of the groups, with the way out of the
  // one it is in, and an empty field and a button that make a new one.
  chooseGroup: 'Assign to group',
  leaveGroup: 'Remove from group',
  newGroup: 'New group name',
  makeGroup: 'Create & assign',
  // Notices: it did not work.
  groupNotChanged: 'Could not change the group.',
  groupNotMade: 'Could not create and assign the group.',
  groupNotLeft: 'Could not remove the song from its group.',

  // ── Its stems ──
  // The heading over a row of small buttons, one for each stem.
  stems: 'Available stems',
  vocal: 'Vocal',
  instrumental: 'Inst',
  midi: 'MIDI',
  // What a tap on one does, on its tip: it picks the stem for `mix`, and lets
  // it go again.
  pickStem: select({
    vocal: 'Select Vocal for Mix',
    instrumental: 'Select Instrumental for Mix',
    'vocal-midi': 'Select MIDI for Mix',
  }),
  dropStem: select({
    vocal: 'Deselect Vocal',
    instrumental: 'Deselect Instrumental',
    'vocal-midi': 'Deselect MIDI',
  }),
  // A mark on the vocal's button once the song is indexed, and its tip. Then
  // the tip of the arrow that indexes it, again and for the first time. The
  // mark is the feature's name, which heads the views it finds a song in.
  mercurySing: 'Mercury Sing',
  indexed: 'Mercury Sing can find this song',
  indexAgain: 'Re-index for Mercury Sing',
  index: 'Index for Mercury Sing',
  // The tips of two buttons that take a sound file of the singer's own for a
  // stem: in place of the one there is, or where there is none.
  replaceStem: select({
    vocal: 'Replace vocal stem',
    instrumental: 'Replace instrumental stem',
  }),
  addStem: select({
    vocal: 'Add a vocal stem',
    instrumental: 'Add an instrumental stem',
  }),
  // Notices, once that is done or has failed.
  stemReplaced: select({
    vocal: 'Vocal replaced',
    instrumental: 'Instrumental replaced',
  }),
  stemAdded: select({
    vocal: 'Vocal added',
    instrumental: 'Instrumental added',
  }),
  stemFailed: select({
    vocal: 'Failed to update vocal',
    instrumental: 'Failed to update instrumental',
  }),

  // ── What to do with it ──
  // The way to the room with the song: the button most taps are for.
  singInRoom: 'Sing in the Karaoke room',
  // Once a stem is picked: opens the song with the stems that are.
  mix: 'Mix',
  // For a song that failed, and for one that was stopped.
  retry: 'Retry',
  processAgain: 'Process again',
  // At the foot of the card.
  showMore: 'Show more',
  showLess: 'Show less',

  // ── Deleting it ──
  // The trash can on the card, to a screen reader.
  deleteSong: 'Delete this song',
  // The question it asks: the title, what goes, and the two answers.
  deleteTitle: 'Delete this song?',
  deleteText: select({
    phone:
      'It leaves this phone, with everything made from it. This cannot be undone.',
    iPad: 'It leaves this iPad, with everything made from it. This cannot be undone.',
    tablet:
      'It leaves this tablet, with everything made from it. This cannot be undone.',
  }),
  cancel: 'Cancel',
  delete: 'Delete',
  // Two notices: it is gone, and some of it is still there.
  deleted: 'Song deleted',
  notFullyDeleted:
    'This song did not fully delete: it can come back after a reload. Delete it again.',
} as const

export type KaraokeSongCardMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and a
 * Spanish sample's average character, in the slot's font, and one less where
 * a sample that long broke the slot. Two slots that share a row split it.
 *
 *   example, yourSong, and the lines from `waiting` to `interrupted`
 *                 the card's bar: 260 px for the line, of Inter 500 at
 *                 12.48 px (6.21 px a character), and the mark after it, of
 *                 Inter 600 at 11 px (5.53). `{percent}` draws 4 characters
 *                 at the most ("100%") and counts 9 as written, so
 *                 `processing` and `finishing` get 5 back. After `completed`
 *                 stand the seconds it took ("184s"), so it has 5 fewer.
 *                 Italian's "La tua canzone", of 14, is 80.5 px: 149.2 px
 *                 with "Completata" beside it
 *   compactCopy   a second mark in that bar, behind `completed` and
 *                 `yourSong`: 222 px for the three words, so 92 px beside
 *                 "Completada" and "Tu canción", of Inter 600 at 11 px (6.21
 *                 px a character of the longer word). At 320 px both marks
 *                 stand in two lines, in English too
 *   notFinished   the box's heading on one line: 275 px of Inter 700 at
 *                 11.52 px (5.83)
 *   created, onDevice
 *                 the two labels side by side, each 133 px of Inter 400 at
 *                 10.4 px (5.13)
 *   group, noGroup
 *                 the label, and the button that takes what it leaves and cuts
 *                 its words short: 287.6 px for the two, of Inter 400 at
 *                 10.4 px (5.13) and at 11.52 px (5.69)
 *   leaveGroup, newGroup, makeGroup
 *                 the list it opens, each on a line of its own: 262 px, and
 *                 255 px in the field, of Inter 400 at 11.52 px (5.69), and
 *                 256.6 px of Inter 500 at 11.2 px (5.57)
 *   stems         the heading over the pills: 327 px of Inter 700 at 12.48 px
 *                 (6.31)
 *   vocal, instrumental, midi
 *                 three pills in a row, two of them with a time after the
 *                 word: 119.4 px of Inter 500 at 11.52 px (5.74) for the
 *                 three words. Longer ones send the last pill to a second row
 *   singInRoom, mix
 *                 two buttons side by side: 243 px of Inter 500 at 13.6 px
 *                 (6.77) for the two. In a longer pair the second goes under
 *                 the first
 *   retry, processAgain
 *                 a button as wide as the card: 303.7 px in the same font
 *   showMore, showLess
 *                 301.6 px of Inter 400 at 11.52 px (5.69)
 *   deleteTitle   the question on one line: 295.8 px of Inter 700 at 16 px
 *                 (8.1)
 *   cancel, delete
 *                 its two answers, 8 px apart: 207 px of Inter 400 and 500 at
 *                 13.6 px (6.77) for the two
 *
 * The question, the notices and the box's line wrap. `mercurySing` is a name.
 * A button's name to a screen reader and a tip have no slot on a phone.
 */
const BUDGETS = {
  example: 10,
  yourSong: 14,
  compactCopy: 14,
  waiting: 33,
  processing: 38,
  finishing: 38,
  saving: 33,
  completed: 28,
  failed: 33,
  cancelled: 33,
  interrupted: 33,
  notFinished: 47,
  created: 25,
  onDevice: 25,
  group: 12,
  noGroup: 39,
  leaveGroup: 46,
  newGroup: 44,
  makeGroup: 46,
  stems: 51,
  vocal: 8,
  instrumental: 8,
  midi: 4,
  singInRoom: 26,
  mix: 8,
  retry: 44,
  processAgain: 44,
  showMore: 53,
  showLess: 53,
  deleteTitle: 36,
  cancel: 10,
  delete: 20,
} as const

export const KARAOKE_SONG_CARD = /* @__PURE__ */ defineCopy(
  'i18n:karaoke-song-card',
  EN,
  {
    es: () => import('./karaoke-song-card.messages.es'),
    de: () => import('./karaoke-song-card.messages.de'),
    fr: () => import('./karaoke-song-card.messages.fr'),
    it: () => import('./karaoke-song-card.messages.it'),
    hr: () => import('./karaoke-song-card.messages.hr'),
  },
  { budgets: BUDGETS },
)
