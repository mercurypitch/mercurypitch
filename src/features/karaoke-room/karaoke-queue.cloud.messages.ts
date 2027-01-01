// ============================================================
// Songs on their way in, the messages: why one is refused, what each waits
// for in the queue, and what can be done about it
// ============================================================
//
// TRANSLATOR NOTE. In the Karaoke room a singer imports songs of their own,
// with Mercury Pitch Cloud: sound files, which our server splits into their
// voice and their music, to sing over. How that is asked for is in
// karaoke-import.cloud.messages.ts. Each file is checked on the device
// first, and one our server would turn away is refused there. The rest stand
// in a queue at the head of the singer's songs until they are ready, a row
// each: the song's title, one line on how far it has got, and buttons where
// there is something to do. A line marked MONEY promises what its note says,
// no more and no less, and the owner reads its translation before it ships.
//
//   import      to bring a song of the singer's own into the app: say it as
//               the button that does it, "Import a song"
//   separate    to split a song into its voice and its music: say it as the
//               button that starts it, "Separate"
//   use a song  the subscription gives a number of songs every month, and
//               each one that is separated uses one of them. "Nothing was
//               used" says that none was: write it alike wherever it stands
//   the studio  here the machines on our server that separate the songs, a
//               few at a time. It is not the Karaoke studio of the rest of
//               the app, where a singer keeps songs in groups
//   Files       the device's own Files app, as Apple names it in the
//               language
//
// `{title}` is a song by its file's name, and `{percent}` a percentage as the
// app writes one in the language, "45%".
//
// Read only where KARAOKE_IMPORT is on: the checks (karaoke-import-checks.ts),
// the queue (karaoke-import-queue.ts) and its rows
// (KaraokeLibraryImports.tsx). A build without Cloud carries none of these
// words, in any language.

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── Why a song cannot be sent ──
  // Each is a small sheet: a title and one paragraph. The title also stands
  // inside a line of the sheet that asks before a song is sent ("Left out:
  // Moonlight. This song is too big.", `leftOut` in
  // karaoke-import.cloud.messages.ts), which is why it has no full stop.
  // MONEY. Each paragraph ends by saying that none of the month's songs was
  // used.
  // A file with nothing in it, which a download that broke off leaves behind.
  empty: 'This file is empty',
  emptyText: 'Choose {title} again from Files. Nothing was used.',
  // A file of another kind. The four are the names of formats.
  notASong: 'This file cannot be separated',
  notASongText:
    'Songs can be MP3, M4A, WAV or FLAC. {title} is not one of them. Nothing was used.',
  // `{mb}` is the size of this one, "61".
  tooBig: 'This song is too big',
  tooBigText:
    'Songs up to 50 MB can be separated. {title} is {mb} MB. Nothing was used.',
  // `{length}` is how long this one is, in minutes and seconds: "14:05".
  tooLong: 'This song is too long',
  tooLongText:
    'Songs up to 12 minutes can be separated. {title} is {length}. Nothing was used.',
  // The device is full. `{mb}` is what the song needs there, "28"; the second
  // paragraph stands where that is not known.
  noRoom: select({
    phone: 'Not enough space on this phone',
    iPad: 'Not enough space on this iPad',
    tablet: 'Not enough space on this tablet',
  }),
  noRoomText: 'Free up about {mb} MB and try again. Nothing was used.',
  noRoomForCopyText: 'Free up some space and try again. Nothing was used.',
  // The same file was picked before: it is in the queue, or it is one of the
  // singer's songs already.
  onItsWay: '{title} is already on its way',
  onItsWayText: 'It is in your songs as soon as it is ready. Nothing was used.',
  alreadyYours: '{title} is already in your songs',
  alreadyYoursText: 'Nothing was used.',
  // As many wait as can.
  queueFull: 'The queue is full',
  queueFullText:
    'Up to 15 songs can wait at once. Import this one when some are ready. Nothing was used.',

  // ── A row of the queue: how far its song has got ──
  // The line under the song's title, in the order a song meets them. The
  // songs are sent one at a time, so the others wait. The studio's card says
  // the first of the same song (`waiting`, src/lib/karaoke-song-card.messages.ts):
  // give the two the same words.
  waitingTurn: 'Waiting to be sent',
  // The device is offline.
  waitingNetwork: select({
    phone:
      'Waiting for a connection. It is sent when the phone is back online.',
    iPad: 'Waiting for a connection. It is sent when the iPad is back online.',
    tablet:
      'Waiting for a connection. It is sent when the tablet is back online.',
  }),
  // The singer has no songs left. To a subscriber: the next month brings
  // them. Then to anyone else, beside the button `subscribe`.
  waitingSongs: 'Waiting for your songs to come back',
  waitingSubscribe: 'Waiting: subscribe to continue',
  // It is on its way to our server, over a bar that fills.
  sending: 'Sending · {percent}',
  // From the start once more, after the connection was lost.
  sendingAgain: 'Sending again · {percent}',
  // The same, after the app was closed while it was sent.
  sendingAgainClosed:
    'Sending again · {percent}. The app closed before it finished.',
  // Our server has too much to do. The app asks again by itself.
  busy: 'The studio is busy. Trying again in a minute.',
  // Our server has it, and it waits there until a machine is free.
  queued: 'Waiting for a studio slot',
  // It is being split, over the same bar.
  separating: 'Separating · {percent}',
  // Its voice and its music are coming back to the device.
  saving: select({
    phone: 'Saving to this phone',
    iPad: 'Saving to this iPad',
    tablet: 'Saving to this tablet',
  }),

  // ── A row whose song did not get there ──
  // The same line, and it stays until the singer does something about it.
  // MONEY. Our server could not split it. "It" in the second sentence is the
  // one of the month's songs that it had used, which the singer has again.
  notSeparated: 'This song could not be separated. It was given back.',
  // MONEY. One of its two parts never got there, and the song counts as used.
  onlyPart: 'Our server has only part of this song.',
  // It was split, and nobody opened the app for a day, after which our server
  // deletes it. `againUses` stands under it.
  expired: select({
    phone: 'This song expired on the server before it reached your phone.',
    iPad: 'This song expired on the server before it reached your iPad.',
    tablet: 'This song expired on the server before it reached your tablet.',
  }),
  // It was split, and there is no room for it. `againFree` stands under it.
  storageFull: select({
    phone: 'Not enough space on this phone. Free up about 20 MB.',
    iPad: 'Not enough space on this iPad. Free up about 20 MB.',
    tablet: 'Not enough space on this tablet. Free up about 20 MB.',
  }),
  // It was split, and something else went wrong as it was stored. `againFree`
  // stands under this one too.
  notSaved: select({
    phone: 'The song could not be saved to this phone.',
    iPad: 'The song could not be saved to this iPad.',
    tablet: 'The song could not be saved to this tablet.',
  }),
  // MONEY. It never reached our server.
  notSent: 'This song could not be sent. Nothing was used.',
  // Before it was sent, the file the app had kept of it was lost.
  copyGone: select({
    phone:
      'The copy of this song on this phone is gone. Choose it again from Files.',
    iPad: 'The copy of this song on this iPad is gone. Choose it again from Files.',
    tablet:
      'The copy of this song on this tablet is gone. Choose it again from Files.',
  }),

  // ── What can be done about it ──
  // MONEY. A second line on the row of a song that expired: to have it after
  // all takes one more of the month's songs. The room says so too, of a song
  // that is gone from the device (`importAgain`,
  // src/components/karaoke-room.cloud.messages.ts): write the two alike.
  againUses: 'Separating it again uses a song.',
  // MONEY. The second line on the row of a song that was split and is not on
  // the device: `tryAgain` fetches it from our server, and none of the month's
  // songs is used. "About a day" is a promise: no more than a day may be
  // promised. The room says the same of a song that is gone from the device
  // (`onServer`, there): write the two alike.
  againFree:
    'The server keeps it for about a day, and trying again uses no song.',
  // The buttons under the line, small and side by side: these two and
  // `remove` on that row. The first does it over, and the second opens the
  // contact form on our website.
  separateAgain: 'Separate again',
  askSupport: 'Ask support',
  // On the rows of the other songs that did not get there.
  tryAgain: 'Try again',
  // Where the singer has no songs left and no subscription: it opens the
  // offer.
  subscribe: 'Subscribe',
  // Takes the song out of the queue and off the device.
  remove: 'Remove',

  // ── While a song is sent ──
  // Over the singer's songs: closed, or left for another app, the app may
  // stop sending.
  keepOpen: 'Keep Mercury Pitch open until {title} is sent.',

  // ── Once it is ready ──
  // A notice over whatever is on the screen, and its button, which opens the
  // song in the Karaoke room.
  ready: '{title} is ready to sing.',
  open: 'Open',
  // A dot beside the title of a song that has not been sung yet. Only a
  // screen reader says the word, right after the title.
  newSong: 'New',

  // ── A song whose file has no name ──
  // It stands for `{title}` in every line here. Once the song is ready the
  // room's list names it (`untitledSong`, karaoke-room.messages.ts): give the
  // two the same words.
  untitled: 'Untitled song',
} as const

export type KaraokeQueueMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: a slot's width over the wider of an English and a
 * Spanish sample's average character, in the slot's font, and shorter where
 * a sample that long broke the slot. Each was drawn at its full length there.
 *
 *   the line of a song on its way, from waitingTurn to saving
 *                  284 px of Inter 400 at 13 px (6.42 px a character). It
 *                  changes as the singer looks on, so on one line the rows
 *                  under it stay where they are. `{percent}` draws 5
 *                  characters at most ("100 %") and counts 9 as written, so
 *                  the three that have it get 4 back
 *   the buttons    side by side in a row of 284 px, each with 13 px at each
 *                  side and 8 px between them: 224 px of Inter 500 at 14 px
 *                  (6.97) for the words of two. tryAgain and subscribe share
 *                  it with remove, and separateAgain with askSupport, with
 *                  remove under them. Of a longer pair the second goes under
 *                  the first. French's "Séparer à nouveau" is 126.0 px, and
 *                  its "Nous écrire" 77.5
 *   open           120 px of Inter 650 at 14 px (7.06) beside the notice's
 *                  words
 *
 * The other lines are sentences that wrap. So does a sheet's title, beside
 * its cross: one line is 29 characters of Inter 600 at 20 px, and `noRoom`
 * takes two on a phone in English.
 */
const BUDGETS = {
  waitingTurn: 43,
  waitingSongs: 43,
  waitingSubscribe: 43,
  sending: 47,
  sendingAgain: 47,
  queued: 43,
  separating: 47,
  saving: 43,
  separateAgain: 17,
  askSupport: 14,
  tryAgain: 15,
  subscribe: 15,
  remove: 15,
  open: 16,
} as const

export const KARAOKE_QUEUE = /* @__PURE__ */ defineCopy(
  'i18n:karaoke-queue-cloud',
  EN,
  {
    es: () => import('./karaoke-queue.cloud.messages.es'),
    de: () => import('./karaoke-queue.cloud.messages.de'),
    fr: () => import('./karaoke-queue.cloud.messages.fr'),
    it: () => import('./karaoke-queue.cloud.messages.it'),
    hr: () => import('./karaoke-queue.cloud.messages.hr'),
  },
  { budgets: BUDGETS },
)
