// ============================================================
// A karaoke playlist on its way to Google Drive, the messages
// ============================================================
//
// TRANSLATOR NOTE. Karaoke Party is a page of its own, mercurypitch.com/party:
// a phone or a TV in the living room plays a playlist there. It takes the
// playlist from the singer's Google Drive, so this window puts it there: the
// songs that are not in Drive yet, then the playlist itself, as a small file
// that ends in ".mpplay". Before it starts, the window says which of the songs
// are ready for an evening and what the others lack.
//
// To sync is the same as in Settings (settings-sync.messages.ts), and a song
// that goes to Drive is called a track here. A set is the songs of one
// evening in their order, and another word for the playlist.
//
// Google Drive, Drive, Karaoke Party, TV and ".mpplay" stay as they are, and
// so does "/party", an address. That page speaks English and Croatian only,
// so call it nothing but its name. The app writes each placeholder:
// {playlist} is the name its singer gave it, {n} and {total} are counts.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The head ──
  // Small, over the title, and the title, before the sync and during it.
  kicker: 'Party TV Playlist',
  title: 'Sync “{playlist}” to Drive',
  titleGoing: 'Syncing “{playlist}”',
  // Under it, before the sync: what it does. While the connection to Drive is
  // looked at, when it cannot be, and without one, this stands there instead.
  text: 'Uploads missing tracks to Drive so you can load this set on TV.',
  textChecking: 'Checking your Google Drive connection…',
  textUnknown:
    'Could not verify your Google Drive connection. Retry below, or save a .mpplay file locally.',
  textDisconnected:
    'Connect Google Drive to sync this set, or save a .mpplay file locally.',
  // The name a screen reader says for the cross in the corner.
  close: 'Close',

  // ── What is ready ──
  // While the songs are looked at. Stems are a song's two halves, the voice
  // and the music, a pitch guide is the notes to sing, and timed lyrics are
  // words that light up as they are sung.
  looking: 'Checking stems, pitch guides and lyrics…',
  // In bold over a bar: every song is ready, or only some, and beside the
  // second how many are not.
  allReady: plural({ one: 'All {n} song ready', other: 'All {n} songs ready' }),
  someReady: plural({ other: '{n} of {total} ready' }),
  toCheck: plural({ other: '{n} to check' }),
  // The party takes 40 songs at a time, and {n} came after those.
  tooMany: plural({
    one: 'Party queues hold up to 40 songs. The extra {n} song is left out of this sync.',
    other:
      'Party queues hold up to 40 songs. The extra {n} songs are left out of this sync.',
  }),
  // Under a song that is not ready, in small print, what it lacks. A song can
  // lack more than one: a dot stands between them. The last is no lack: the
  // song has a key of its own here, and the TV plays it as it was recorded.
  lacks: select({
    missing_stems: 'Stems missing',
    missing_pitch: 'No pitch guide',
    missing_lyrics: 'No lyrics',
    untimed_lyrics: 'Lyrics untimed',
    unassigned_singer: 'No singer',
    key_shift_note: 'Key shift ignored on TV',
  }),
  // The button beside it, which leaves the window for the song.
  openSong: 'Open song',
  // A line that opens the list of the songs that are ready.
  readySongs: plural({
    one: '{n} song ready with stems, pitch guide and timed lyrics',
    other: '{n} songs ready with stems, pitch guide and timed lyrics',
  }),

  // ── The buttons ──
  // At the left: keeps the small file on this device and sends nothing.
  save: 'Save .mpplay',
  // At the right: what starts the sync, by what comes first. `syncAnyway` is
  // for a playlist with songs that are not ready.
  sync: 'Sync to Drive',
  syncAnyway: 'Sync anyway',
  connect: 'Connect Google Drive',
  connecting: 'Connecting…',
  checking: 'Checking Drive…',
  checkAgain: 'Retry Drive check',
  // While it goes on there is this one alone.
  cancelSync: 'Cancel sync',

  // ── While it goes on ──
  // In bold over a bar, what it is doing now.
  lookingForFolder: 'Checking Google Drive folder…',
  uploading: 'Uploading missing track {n} of {total}',
  savingList: 'Saving playlist manifest to Drive',
  // Under the bar, its two steps: the songs, and the small file.
  stepTracks: '1. Tracks to Drive',
  stepList: '2. Save playlist manifest',

  // ── Afterwards ──
  // The line over the bar as it ends, and then the title of what came of it,
  // with the songs that are there now. Behind them, in brackets, those that
  // are not.
  synced: 'Synced to Google Drive',
  tracksReady: plural({
    one: '{n} track ready for Karaoke Party. Open /party on your phone to load this set on TV.',
    other:
      '{n} tracks ready for Karaoke Party. Open /party on your phone to load this set on TV.',
  }),
  tracksFailed: plural({
    other: '({n} failed to upload and were skipped.)',
  }),
  openParty: 'Open Karaoke Party',
  done: 'Done',

  // ── When it did not work ──
  // In red, where nothing more exact is known (those lines are in
  // drive-trouble.messages.ts): the sync stopped, the same once its button was
  // pressed again and the connection is not known either, and the songs could
  // not be looked at.
  notSynced: 'Could not sync this playlist.',
  notSyncedToDrive: 'Could not sync this playlist to Drive.',
  notLooked: 'Could not inspect this playlist.',
} as const

export type PlaylistSyncMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, drawn in place in a
 * browser, as over the budgets in settings-sync.messages.ts.
 *
 *   kicker        a line with the cross beside it: 264 px of Inter 700 at
 *                 10.88 px in capitals, 0.87 px apart (7.5 px a character)
 *   title, titleGoing
 *                 one line, cut short with "…": 264 px of Inter 700 at 17.6
 *                 px (9) beside the cross, 306 px without it. A name of ten
 *                 characters stands whole in it
 *   allReady      a line of its own: 310 px of Inter 700 at 13.44 px (6.9)
 *   someReady, and toCheck
 *                 on one line: 298 px for the two, in that font and of Inter
 *                 600 at 12.8 px (6.5). The counts are shorter than their
 *                 placeholders
 *   openSong      a button that leaves a song's name half of its row: 98 px
 *                 of Inter 600 at 12.16 px (6.1)
 *   save, and sync, syncAnyway, connect, connecting, checking or checkAgain
 *                 on a computer one row with "Cancel" between them, which has
 *                 up to ten characters (`cancel` in
 *                 confirm-dialog.messages.ts): 256 px for the two, of Inter
 *                 600 at 13 px (6.5) and 700 at 13.44 px (6.9). On a phone
 *                 the first has a row of its own, and the second no more room
 *   cancelSync    a button of its own: 284 px, in the font of `save`
 *   lookingForFolder, uploading, savingList
 *                 one line, cut short with "…", with "93%" beside it: 232 px
 *                 in that font. The two counts of `uploading` are six
 *                 characters shorter than their placeholders
 *   stepTracks, stepList
 *                 on one line: 276 px for the two, of Inter 400 at 11.84 px,
 *                 and 600 for the step it is at (6.1)
 *   synced        a line of its own: 231 px of Inter 600 at 14.4 px (7.2)
 *   openParty, and done
 *                 the two buttons of one row: 243 px for the two, in the
 *                 fonts of `save` and of `sync`
 *
 * All the other lines wrap.
 */
const BUDGETS = {
  kicker: 34,
  title: 29,
  titleGoing: 33,
  allReady: 44,
  someReady: 26,
  toCheck: 18,
  openSong: 16,
  save: 16,
  sync: 22,
  syncAnyway: 22,
  connect: 22,
  connecting: 22,
  checking: 22,
  checkAgain: 22,
  cancelSync: 44,
  lookingForFolder: 33,
  uploading: 39,
  savingList: 33,
  stepTracks: 20,
  stepList: 25,
  synced: 32,
  openParty: 26,
  done: 10,
} as const

export const PLAYLIST_SYNC = /* @__PURE__ */ defineCopy(
  'i18n:playlist-sync',
  EN,
  {},
  { budgets: BUDGETS },
)
