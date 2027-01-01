// ============================================================
// The first song of one's own on Karaoke Night, the messages
// ============================================================
//
// TRANSLATOR NOTE. To sing a song here, it is first split into the voice and
// the band. That happens on the visitor's own device, which is free and takes
// minutes, or on our servers, which costs one credit. One card at the top of
// the page goes with somebody's first song: songs are waiting, the song is
// being split, it was broken off. {name} is the name of their file.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  kicker: 'Your song',
  chooseSong: 'Choose a song',
  costs: 'What a song costs',
  createAccount: 'Create my free account',
  // Beside the button that makes an account, for somebody who is signed out.
  serverGift: plural({
    one: '{n} song free on our servers, in studio quality.',
    other: 'Up to {n} songs free on our servers, in studio quality.',
  }),
  // Beside "Choose a song", for somebody who splits on their own device.
  // {size} is a size in megabytes: 71 MB.
  freeHere:
    'Free on this device. It loads {size} once, then a song takes about {from} to {to} minutes.',
  // The same place on an iPhone or iPad, where our servers do it for credits.
  // "It" is the song.
  onOurServers: 'Our servers separate it, in studio quality.',

  // While a song is being split on the device.
  loading: 'Loading {size} first',
  // Under the line above: what the time goes into.
  then: 'Then the voice comes out of the music: about {from} to {to} minutes.',
  // Under the time that is left, while the song is being split.
  working: 'Taking the voice out of the music.',
  // Before the first part is done: an estimate, in minutes.
  expected: 'About {from} to {to} minutes',
  left: plural({
    one: 'About {n} minute left',
    other: 'About {n} minutes left',
  }),
  saving: 'Saving your song',
  keepOpen: 'Keep this page open.',
  // While it is being split on our servers, which go on without the page.
  starting: 'Your song starts in a moment',
  percent: '{percent} done',
  mayLeave: 'You can leave this page. Your song will be here.',

  cancel: 'Cancel',

  // The connection went while the 71 MB were loading.
  downloadStopped:
    'The download stopped. Check your connection, then try again.',
  // The 71 MB could not be had, and the connection is not the reason.
  downloadUnavailable:
    "The download isn't available right now. Try again in a few minutes.",
  // This browser cannot split a song, or not now.
  notSplitHere:
    "The song couldn't be split in this browser. Reload the page and try again, or open it in another browser.",
  // The connection went before the page had all its parts. Trying again does
  // not help in every browser, a reload does.
  pageIncomplete:
    "Part of this page didn't load. Check your connection, then reload the page.",

  // A reload, or a closed page, ended the work on the device.
  notFinished: "This song wasn't finished.",
  startAgain: 'Start again',
  // Puts a song away that a reload broke off.
  removeIt: 'Remove it',

  // The small mark where the card is out of sight, {n} minutes: 9 min.
  markMinutes: plural({ other: '{n} min' }),
  // What the mark says to a screen reader.
  markLabel: '{name}: {state}. Show it.',
} as const

export type OwnSongMessages = typeof EN

export const OWN_SONG = /* @__PURE__ */ defineCopy('i18n:own-song', EN, {
  es: () => import('./own-song.messages.es'),
  de: () => import('./own-song.messages.de'),
  fr: () => import('./own-song.messages.fr'),
  it: () => import('./own-song.messages.it'),
  hr: () => import('./own-song.messages.hr'),
})
