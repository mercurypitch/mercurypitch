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
  // A small mark on the card: a song that came with the app, or one of the
  // singer's own.
  example: 'Example',
  yourSong: 'Your song',

  // ── How far the app has got with it ──
  // The card's one line under the name. In order: the song waits, it is taken
  // apart, that is nearly done, its stems are stored, it is ready to sing.
  waiting: 'Waiting to be sent',
  processing: 'Processing... {percent}',
  finishing: 'Finishing up… {percent}, still working',
  saving: 'Saving stems…',
  completed: 'Completed',
  // It did not get there: something went wrong, the singer stopped it, or the
  // app was closed while it worked.
  failed: 'Processing failed',
  cancelled: 'Cancelled before completion',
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
  stems: 'Available Stems',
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
  // the tip of the arrow that indexes it, again and for the first time.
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
  // A notice: some of it is still there.
  notFullyDeleted:
    'This song did not fully delete: it can come back after a reload. Delete it again.',
} as const

export type KaraokeSongCardMessages = typeof EN

export const KARAOKE_SONG_CARD = /* @__PURE__ */ defineCopy(
  'i18n:karaoke-song-card',
  EN,
)
