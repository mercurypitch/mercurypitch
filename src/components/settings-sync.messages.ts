// ============================================================
// Settings, Sync: what this device keeps, and the backup to Google Drive
// ============================================================
//
// TRANSLATOR NOTE. One page of Settings with three blocks under headings of
// their own.
//
//   the storage   the songs live in the browser of this one device, and a
//                 browser may clear what it keeps. The block says how much
//                 there is, and offers to ask the browser to keep it
//   the library   how many songs are on this device and in the account. The
//                 account holds the list of them alone, never the sound
//   Google Drive  a folder in the singer's own Drive. Songs are backed up to
//                 it from here, and restored from it to this device. Under
//                 them stand the karaoke playlists, which are kept there too
//
// "Here" is this device everywhere on the page. To sync is to bring both
// sides to the same, as in "Sync with another device" (`title` in
// sync-devices.messages.ts). Google Drive, and Drive for short, Karaoke,
// Karaoke Party and Mercury Pitch are names and stay as they are, and so does
// ".mpplay", a file's ending.
//
// The app writes each placeholder, so it stays as it is: a count, a size
// with its unit ("1.5 MB"), a percentage with its sign, or a song's own name.
// What is drawn in bold or as a link is a placeholder as well, and may stand
// wherever your language wants it.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── Storage on this device ──
  // The heading, and the line under it: first while the page looks, then
  // what it found, or that the browser does not tell.
  storage: 'Storage on this device',
  checking: 'Checking…',
  storageUnknown: 'This browser will not say how much storage it has given us.',
  // {used} and {quota} are sizes, in bold, and {share} is how much of the one
  // the other is: "12.5%". The first is for a browser that gives no size.
  storageUsed: 'Using {used} of {quota}',
  storageShare: 'Using {used} of {quota} ({share})',
  storageText:
    'Songs, stems, lyrics and analysis all live here. A browser can clear this if the device runs short, so a library that only exists on one device is a library that can be lost.',
  // Whether the browser has promised to keep the library, if it says so.
  kept: 'Your library is protected from being cleared.',
  notKept: 'Your library is not protected from being cleared.',
  keptUnknown: 'This browser will not say whether your library is protected.',
  // The button that asks for that promise, and while it asks. Under it: what
  // asking does, and afterwards, where the browser did not promise, that it
  // did not.
  keep: 'Keep my library on this device',
  asking: 'Asking…',
  keepText:
    'Asks the browser for persistent storage. Some grant it silently, some show a prompt, and some decide for themselves from how often you use the app.',
  keepRefused:
    'The browser said no for now. Most grant this once the app has been used a few times, or once it is installed to the home screen, so it is worth asking again later.',
  // Over the button that installs the website as an app: in general, and on
  // an iPhone or iPad, whose browser is Safari. "Browser chrome" is the
  // address bar and the buttons around a page.
  install:
    'Installing the app makes browsers far more willing to keep your library, and it opens without browser chrome, so there is more room for the words.',
  installOnApple:
    'On an iPhone or iPad, adding Mercury Pitch to the Home Screen is what lets Safari keep your library. It also opens without the browser chrome, so there is more room for the words. Until there is a native app, this is the way to do it.',

  // ── Your library ──
  // The heading, and the name and the tip of the round arrow beside it, which
  // counts once more.
  library: 'Your library',
  checkAgain: 'Check again',
  // One line under it: the songs here, then, after a dot each and only where
  // there are some, those in the account and those of them not on this
  // device. {n} is in bold.
  songsHere: plural({
    one: '{n} song on this device',
    other: '{n} songs on this device',
  }),
  songsInAccount: plural({ other: '{n} in your account' }),
  songsElsewhere: plural({ other: '{n} not here yet' }),
  // {list} is the next message, a word the sentence leans on.
  libraryText:
    'Signing in shares the {list} of your songs between devices: titles and sizes, never the audio. To move the audio itself, back it up to your Google Drive below, or send it straight to another device from the Karaoke tab.',
  libraryList: 'list',

  // ── Google Drive: the connection ──
  // The heading, and the name and the tip of the arrow beside it.
  drive: 'Google Drive',
  checkDrive: 'Check Drive again',
  // In the place of everything else, for somebody who is not signed in.
  signInFirst:
    'Sign in to back your library up to your own Google Drive. The songs go to your Drive, not to us, but the connection belongs to an account, so there has to be one.',
  // While the page asks whether there is a connection.
  checkingConnection: 'Checking your Google Drive…',
  // Without one: what it is for, and the button, which sends the singer to a
  // page of Google's. The second is the button's while it gets ready.
  driveText:
    'Back your songs up to a folder in your own Google Drive, and get them back on any device you sign in on. The audio goes from this browser straight to Google. It never passes through our servers, and we only ever see the folder we created. You can pick any Google account here; it does not have to be the one you signed in with, and choosing one will not change who you are signed in as.',
  connect: 'Connect Google Drive',
  starting: 'Starting…',
  // With one, and with the address of the Google account where it is known.
  connected: 'Connected',
  connectedAs: 'Connected as {email}',
  // The name a screen reader says for the bar that runs while the folder in
  // Drive is read.
  checkingDrive: 'Checking your Drive',
  disconnect: 'Disconnect',

  // ── Google Drive: the songs ──
  // One line: the songs in Drive, then, after a dot each, those on this
  // device alone and those in Drive alone, or that there are neither. {n} is
  // in bold.
  songsInDrive: plural({
    one: '{n} song in Drive',
    other: '{n} songs in Drive',
  }),
  onlyHere: plural({ other: '{n} here not backed up' }),
  onlyInDrive: plural({ other: '{n} in Drive not here' }),
  bothTheSame: 'everything matches',
  // The songs in Drive alone, to choose which to restore: the name of the
  // list for a screen reader, then its first line, which chooses them all,
  // with how many are chosen beside it.
  toRestore: 'Songs in Drive to restore',
  allToRestore: 'In Drive, not here',
  chosen: plural({ other: '{n} of {total} chosen' }),
  // The two buttons, each with how many songs it would move.
  backUp: plural({ one: 'Back up {n} song', other: 'Back up {n} songs' }),
  restore: plural({ one: 'Restore {n} song', other: 'Restore {n} songs' }),
  // While songs are on their way, over a bar: which way, and the song's name
  // as soon as there is one. At the line's right end the songs so far, and
  // behind a dot how much of this one has moved.
  backingUp: 'Backing up',
  backingUpSong: 'Backing up “{title}”',
  restoring: 'Restoring',
  restoringSong: 'Restoring “{title}”',
  moved: '{moved} of {total}',
  // Under the bar: songs that failed so far, and what to do meanwhile.
  failedSoFar: plural({
    one: '{n} song could not be moved; the rest are still going.',
    other: '{n} songs could not be moved; the rest are still going.',
  }),
  keepOpen:
    'Keep the app open. Packing and moving songs pause while it is in the background.',
  // The button that ends it, and after the press: the song on its way is let
  // go first.
  stop: 'Stop',
  stopping: 'Stopping…',
  // Afterwards: a line over the songs that failed, and a line for each, its
  // name and a whole sentence that says why.
  failed: plural({
    one: 'One song did not make it:',
    other: 'These songs did not make it:',
  }),
  failedSong: '{title}: {reason}',
  // A link to the folder, on a page of Google's.
  openDrive: 'Open in Drive',
  // The last line of the block. MercuryPitch is the folder's name, as Drive
  // shows it, and stays one word. The portable quality is a smaller copy of
  // each song's sound.
  folderText:
    'Songs are stored in a MercuryPitch folder in your Drive: one file each, at the portable quality, with the lyrics and analysis alongside.',

  // ── Google Drive: the karaoke playlists ──
  // One line: the playlists in Drive, then, after a dot, how many of this
  // device's own are there. {n} is in bold, and so is {count}, the next
  // message: "2 of 3 from this device synced". `checking` stands at its end
  // while the list is read.
  playlists: plural({
    one: '{n} playlist in Drive',
    other: '{n} playlists in Drive',
  }),
  playlistsSynced: '{count} from this device synced',
  playlistsCount: plural({ other: '{n} of {total}' }),
  // With none on either side. {karaoke} is a link, the next message. The card
  // is the playlist's own, in the Karaoke tab. A set is the songs of one
  // evening, in their order.
  noPlaylists:
    'No Karaoke Party playlists (.mpplay) yet. Create one in the {karaoke} and sync it here or from its card to load full sets on TV.',
  karaokeTab: 'Karaoke tab',
  // The list's name for a screen reader.
  playlistsInDrive: 'Karaoke playlists in Google Drive',
  // In the place of the name of a playlist in Drive that has none.
  unnamedPlaylist: 'Karaoke playlist',
  // Behind a playlist's songs ("3 songs · Synced"): it is the same in Drive,
  // changed on this device since, not there, or there and not on this device.
  playlistIs: select({
    synced: 'Synced',
    stale: 'Updated locally',
    unsynced: 'Not synced',
    remote: 'In Drive only',
  }),
  // The button beside it, for the first three of those.
  syncPlaylist: select({
    synced: 'Re-sync',
    stale: 'Update',
    unsynced: 'Sync',
  }),
} as const

export type SettingsSyncMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, drawn in place in a
 * browser: runs of English, Spanish and German words of every length, until
 * one took another line, was cut or left its box. Two slots that share a row
 * split it, and were drawn together at the length of both.
 *
 *   storage       a heading on one line: 349 px of Inter 600 at 14.4 px in
 *                 capitals, 0.86 px apart (9.7 px a character)
 *   library, drive
 *                 the same with the arrow beside it: 305 px
 *   keep, asking, connect, starting, disconnect, stop, stopping, backUp,
 *   restore, openDrive
 *                 a button of its own: 313 px of Inter 600 at 13.6 px (6.8),
 *                 22 px less where a sign stands before the words. A button
 *                 with no room beside another goes under it
 *   allToRestore, and chosen
 *                 on one line, where the first is cut short with "…": 291 px
 *                 for the two, of Inter 600 at 13.6 px and at 12.48 px (6.2).
 *                 The counts are shorter than their placeholders
 *   backingUpSong, restoringSong, and moved
 *                 on one line, where the song's name is cut short with "…":
 *                 338 px for the two, of Inter 400 at 12.8 px (6.3). Beside
 *                 "1 / 3 · 4.3 MB of 11 MB" ten characters of it stand whole
 *   playlistIs, and syncPlaylist
 *                 behind a playlist's songs, which have up to 16 characters
 *                 (`songs` in karaoke-playlists.messages.ts), and a dot: 217
 *                 px for the three, of Inter 400 at 12.48 px (6.1), and 70
 *                 px for the button beside them, of Inter 600 (6.2). The line
 *                 never wraps: on a phone 320 px wide a state and its button
 *                 of more than 21 characters together run into each other
 *
 * All the other lines wrap. What a screen reader says, and a tip, have no
 * slot on a phone.
 */
const BUDGETS = {
  storage: 35,
  library: 30,
  drive: 30,
  keep: 45,
  asking: 45,
  connect: 45,
  starting: 45,
  disconnect: 45,
  stop: 45,
  stopping: 45,
  backUp: 45,
  restore: 45,
  openDrive: 42,
  allToRestore: 23,
  chosen: 24,
  backingUpSong: 28,
  restoringSong: 28,
  moved: 20,
  playlistIs: 16,
  syncPlaylist: 11,
} as const

export const SETTINGS_SYNC = /* @__PURE__ */ defineCopy(
  'i18n:settings-sync',
  EN,
  {},
  { budgets: BUDGETS },
)
