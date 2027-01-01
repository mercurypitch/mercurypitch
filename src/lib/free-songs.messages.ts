// ============================================================
// Free songs: what an account with credits and no song yet is told
// ============================================================
//
// TRANSLATOR NOTE. The same heading stands on the app's Home page and on
// Karaoke Night, where the file is chosen.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // The keys are the number: the English writes one to ten in words.
  waiting: select({
    '1': 'One free song is waiting',
    '2': 'Two free songs are waiting',
    '3': 'Three free songs are waiting',
    '4': 'Four free songs are waiting',
    '5': 'Five free songs are waiting',
    '6': 'Six free songs are waiting',
    '7': 'Seven free songs are waiting',
    '8': 'Eight free songs are waiting',
    '9': 'Nine free songs are waiting',
    '10': 'Ten free songs are waiting',
  }),
  waitingMany: plural({
    other: '{n} free songs are waiting',
  }),
  // On Home, for somebody who has no song yet and no free ones waiting.
  ownSongs: 'Sing your own songs',
  // On Home: it leads to Karaoke Night.
  addSong: 'Add a song',
  // Puts the heading away for good.
  noThanks: 'No thanks',
} as const

export type FreeSongsMessages = typeof EN

export const FREE_SONGS = /* @__PURE__ */ defineCopy('i18n:free-songs', EN, {
  es: () => import('./free-songs.messages.es'),
  de: () => import('./free-songs.messages.de'),
  fr: () => import('./free-songs.messages.fr'),
  it: () => import('./free-songs.messages.it'),
  hr: () => import('./free-songs.messages.hr'),
})
