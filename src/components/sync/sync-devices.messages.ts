// ============================================================
// The sync dialog, the messages: songs from one device to another
// ============================================================
//
// TRANSLATOR NOTE. A singer's songs (a song file with its vocal and
// instrumental tracks) go from one of their own devices to another, over
// the Wi-Fi both are on: a phone to a TV, a laptop to a tablet. One device
// receives and shows a code; the other sends and types the code in. Then
// the sender ticks songs and sends them, one at a time.
//
// "Karaoke" is the room's name and stays as it is. "Send songs" and
// "Receive songs" in the hints name the two big buttons the dialog opens
// with ("Send songs from this device", "Receive songs on this device"):
// translate them as those buttons begin. A device's name ({device}) is one
// of device-label.messages.ts ("iPhone", "Computer"), or `anotherDevice` or
// `thatDevice` when it reports none. Sizes ({free}, {quota}, {size}) come
// written with their unit ("500.0 MB"), as do a time ({time}, "4.8 s") and a
// speed ({speed}, "2.3 MB/s"); {pct} is a whole number of percent.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // The dialog's title, and its name for a screen reader.
  title: 'Sync with another device',
  // A button in the title bar: ends the pairing of the two devices.
  disconnect: 'Disconnect',
  // The name of the title bar's × button, which hides the dialog.
  close: 'Close',
  // A build for testing, with no server to pair the devices through.
  previewBuild:
    'This is a preview build without the room server, so devices cannot find each other here. Device sync works on the real app, where both devices are on the same Wi-Fi.',

  // The dialog's two big buttons, each a name and a line under it.
  receiveName: 'Receive songs on this device',
  receiveLine: 'Shows a code to enter on the device that has the songs.',
  sendName: 'Send songs from this device',
  sendLine: 'Enter the code shown on the device that should get them.',
  // Under the two buttons.
  sameWifi: 'Both devices need to be on the same Wi-Fi.',

  // The receiving device, while it shows its code.
  waiting: 'Waiting for your other device to enter the code…',
  notOpen: 'The sync session is not open.',
  opening: 'Opening a sync session…',
  tryAgain: 'Try again',
  // The name of the code's QR picture, for a screen reader.
  scanName: 'Scan to send songs to this device',
  // Under the QR picture.
  scanHint: 'or scan this with your phone',
  receiveHint:
    'On the device with your songs, open Karaoke, press the sync button, choose “Send songs”, and enter this code.',
  // The receiving device's own room for songs: what is free on it, then
  // (when it says) the most it allows the app.
  ownRoom: 'This device has {free} free for songs.',
  ownRoomOf: 'This device has {free} free for songs (out of {quota}).',
  // After the line above, when little is free.
  ownRoomLow: 'That is not much: most songs need 5-15 MB, and a long one more.',

  // The sending device, before it is connected. The field's hint, and its
  // button.
  codeHint: 'Code from the other device',
  connect: 'Connect',
  connecting: 'Connecting…',
  sendHint:
    'On the device that should receive the songs, open Karaoke, press the sync button and choose “Receive songs”. It shows the code to enter here.',
  connectingOther: 'Connecting to the other device…',

  // Connected, on either device: the other one by its name.
  connected: 'Connected: {device}',
  // Connected, on the sending device, with what is free over there.
  connectedFree: 'Connected: {device}, {free} free',
  // Fill {device} where the other device gave no name.
  anotherDevice: 'another device',
  thatDevice: 'that device',
  nearlyFull:
    'That device is nearly full. Songs it cannot hold are marked below.',
  // A chip before the song groups' chips: every song, in no group.
  allSongs: 'All songs',
  // A tick box over the song list. `selectAll` ticks every song; where
  // some are on the other device already, `selectMissing` ticks the rest.
  selectAll: 'Select all',
  selectMissing: 'Select missing',
  // The same box while the list shows one group: {select} is `selectAll`
  // or `selectMissing`.
  selectInGroup: '{select} in this group',

  // A song's tick box, for a screen reader: {song} is the song's file name,
  // or `thisSong`.
  sendSong: 'Send {song}',
  thisSong: 'this song',
  // A song with no file name.
  untitled: 'Untitled song',
  // Under a song's name in its row, in a color of their own. Each may take
  // several lines.
  tooBig: 'About {size}, too big for that device',
  // The other device has it already.
  alreadyThere: 'Already on that device',
  // For a song saved before songs carried the fingerprint other devices know
  // them by. `gettingReady`: this device is reading the song's audio to make
  // one, and the row can be sent in a moment. `noAudio`: there is no audio on
  // this device to make one from.
  gettingReady: 'Getting it ready to send…',
  noAudio: 'Its audio is not on this device, so it cannot be sent',
  // In place of the song list when this device has no songs of its own.
  nothingToSend:
    'No songs to send yet. New songs show up here once they are ready.',
  // Each song's own button, after an icon.
  send: 'Send',
  // The button under the list, after an icon: the songs ticked and their
  // size together. English never shows 0.
  sendSongs: plural({
    one: 'Send {n} song ({size})',
    other: 'Send {n} songs ({size})',
  }),
  // Under that button when the songs ticked would not fit over there.
  tooMuch:
    'That is more than {device} has room for. Untick a few and try again.',
  // Songs sent one after another: how many wait behind the one going now.
  // 1 or more.
  queued: plural({ other: '{n} more waiting to be sent' }),
  // Beside that count: stops the queue once the song going now is done.
  stopAfter: 'Stop after this one',

  // Over the list of songs sent and received: takes the finished ones off.
  clearFinished: 'Clear finished',
  // Where each song is, beside its name in that list. Short: the name
  // takes the rest of the line.
  packing: 'Packing {pct}%',
  preparing: 'Being prepared. This can take a minute',
  // {state} is `sending` or `receiving`, and {pct} how far along it is.
  transferring: '{state} {pct}%',
  sending: 'Sending',
  receiving: 'Receiving',
  sent: 'Sent',
  received: 'In your library',
  alreadyOut: 'Already on that device',
  alreadyIn: 'Already in this library',
  failed: 'Did not finish',
  // Under a song sent or received: its size, the time it took and its
  // speed, each written with its unit.
  numbers: '{size} in {time}, {speed}',
  // While a song is on its way: what closing the dialog does.
  closing:
    'Closing this window stops nothing: the transfer keeps going behind a small chip in the corner, and the devices stay connected.',
} as const

export type SyncDevicesMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build with the dialog drawn from its own classes: a
 * slot's width over the wider of an English and a Spanish sample's average
 * advance in its font. The dialog is 358.8 px wide there, 320.8 px inside
 * its padding.
 *
 *   Disconnect      Inter 400 at 12 px (5.93 px a character): half the
 *                   title bar beside the title, less the close button, a
 *                   gap and its own padding and border, 122.5 px
 *   Connect         Inter 600 at 14.08 px (7.07): the code row less a gap
 *                   and the field's least width for an eight-character
 *                   code, less its padding and border, 164.4 px
 *   a song's Send   Inter 400 at 12.8 px (6.32): half of what a row leaves
 *                   its name and its button, less padding, border and the
 *                   icon, 88.7 px
 *   the count       Inter 600 at 14.08 px (7.07): the button across the
 *                   dialog less padding, border and the icon, 268.6 px. It
 *                   never wraps, so a longer text runs out of the dialog
 *   Stop after      Inter 400 at 12 px (5.93): half the queue's bar beside
 *                   its count, less padding and border, 137.4 px
 *   a transfer      Inter 400 at 12.48 px (6.13): half its line beside the
 *                   song's name, 144.4 px. `preparing` takes the whole
 *                   line, 298.8 px, in English already. `sending` and
 *                   `receiving` fill `transferring` with " 100%" after
 *                   them, so five characters are kept for it. French's
 *                   `alreadyOut` is 138.4 px, and Italian's 26
 *                   characters are 138.5
 *
 * `{n}`, `{size}` and `{pct}` are counted as written.
 */
const BUDGETS = {
  disconnect: 20,
  connect: 23,
  connecting: 23,
  send: 14,
  sendSongs: 37,
  stopAfter: 23,
  packing: 23,
  preparing: 48,
  transferring: 23,
  sending: 18,
  receiving: 18,
  sent: 23,
  received: 23,
  alreadyOut: 26,
  alreadyIn: 23,
  failed: 23,
} as const

export const SYNC_DEVICES = /* @__PURE__ */ defineCopy(
  'i18n:sync-devices',
  EN,
  {
    es: () => import('./sync-devices.messages.es'),
    de: () => import('./sync-devices.messages.de'),
    fr: () => import('./sync-devices.messages.fr'),
    it: () => import('./sync-devices.messages.it'),
    hr: () => import('./sync-devices.messages.hr'),
  },
  { budgets: BUDGETS },
)
