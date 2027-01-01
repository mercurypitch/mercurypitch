// ============================================================
// The plus on the karaoke stage, the messages
// ============================================================
//
// TRANSLATOR NOTE. While a song plays in Karaoke Night, a plus stands at the
// foot of a phone's screen. It opens a sheet with two lists: the songs on the
// phone, to add one, and what comes next tonight, each with who sings it. It
// is read at arm's length with a song running, by somebody who may not be the
// one singing: short, and nothing explained. Nobody who sings has a gender
// here. "The list" is tonight's order of songs.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // The plus itself, said and not drawn, and what it is once it's open.
  add: 'Add a song',
  close: 'Close',
  // The open sheet, said and not drawn.
  sheet: 'Add a song and run the night',

  // ── The two lists ──
  // Their names, side by side. The second has the number of songs behind it.
  addTab: 'Add a song',
  nextTab: 'Up next',

  // ── The songs on the phone ──
  // In the empty field that looks for one, and when it finds none.
  find: 'Find a song',
  noMatch: 'No song by that name',
  // A song that was deleted while it was being added.
  gone: 'That song is no longer here',
  // With none on the phone at all.
  noSongs: 'No songs here yet. Go back to add one.',
  // Over the saved playlists, below the songs.
  playlists: 'Your playlists',
  // A song's sign, said and not drawn: it waits in the list, or it is on.
  inList: 'In the list',
  onStage: 'On stage',

  // ── What comes next ──
  empty: 'Nothing after this one yet',
  // The button that goes to the next song at once.
  next: 'Next song',

  // ── One song ──
  back: 'Back',
  // Over the field for a name, and in it while it's empty.
  who: 'Who sings?',
  name: 'Name',
  // The button that adds it, a playlist's songs too.
  addToList: 'Add to the list',
  // In place of the song that is on.
  singNow: 'Sing it now',
  // For one that waits.
  moveUp: 'Move up',
  takeOff: 'Take it off the list',

  // ── After the last one ──
  // The heading over who sang what, and the button that ends the list.
  lastSong: 'That was the last song',
  endList: 'End the list',

  // ── Leaving while songs wait ──
  // A question, how many songs the list still has, and the button that goes
  // on with it. The other button is "End the list", above.
  leaveTitle: 'End the list?',
  stillWaiting: plural({
    one: '{n} song is still waiting.',
    other: '{n} songs are still waiting.',
  }),
  stay: 'Keep singing',
} as const

export type TonightMessages = typeof EN

/** On a 320 px phone: half the sheet for a list's name, and what the close
 *  button leaves of its foot for the rest. */
const BUDGETS = {
  addTab: 16,
  nextTab: 13,
  find: 21,
  addToList: 23,
  next: 20,
} as const

export const TONIGHT_COPY = /* @__PURE__ */ defineCopy(
  'i18n:tonight',
  EN,
  {
    es: () => import('./tonight.messages.es'),
    de: () => import('./tonight.messages.de'),
    fr: () => import('./tonight.messages.fr'),
    it: () => import('./tonight.messages.it'),
    hr: () => import('./tonight.messages.hr'),
  },
  { budgets: BUDGETS },
)
