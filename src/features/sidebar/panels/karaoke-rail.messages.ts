// ============================================================
// The side panel beside Karaoke, the messages
// ============================================================
//
// TRANSLATOR NOTE. Beside the Karaoke page the side panel lists the singer's
// songs and setlists, to open one from there. While a setlist is being sung,
// a small card over them says which song it is at.
//
//   a song      one the singer uploaded. The website takes the voice out of
//               it first, and the song can be sung once that is done
//   a group     a named set of songs, made by the singer
//   a setlist   songs and groups lined up to be sung one after another. The
//               page beside the panel calls the same thing a playlist
//               (karaoke-playlists.messages.ts)
//   the stage   the page a song is sung on, also called the studio
//
// `{song}`, `{group}` and `{setlist}` are names as the singer wrote them.

import { defineCopy, plural, select } from '@/lib/i18n/copy'

const EN = {
  // ── The songs ──
  // The heading over the list. The mixer has a button called Songs, so this
  // says a little more.
  songs: 'Song library',
  // In place of the list: with no song at all, and in a group that has none.
  noSongs: 'No songs yet. Upload one to get started.',
  noSongsIn: 'Nothing in {group} yet.',
  // The tip of a song, ready and not. `{state}` is one of the words below.
  openTip: 'Open "{song}" on the stage',
  waitingTip: '{song}: {state}, not ready to sing yet',
  // Where a song is on its way to being ready: a small word before its name,
  // in capitals, and in the tip above as it stands here.
  state: select({
    idle: 'idle',
    uploading: 'uploading',
    processing: 'processing',
    finalizing: 'finalizing',
    error: 'error',
    cancelled: 'canceled',
    interrupted: 'interrupted',
  }),

  // ── The setlists ──
  setlists: 'Setlists',
  // After a setlist's name: how many songs and groups are in it.
  items: plural({ one: '{n} item', other: '{n} items' }),
  // The round button that starts it: its tip, and its name for a screen
  // reader.
  startTip: 'Start "{setlist}" in the studio',
  start: 'Start playlist {setlist}',

  // ── The setlist being sung ──
  // Over the card, for one that has no name.
  setlist: 'Setlist',
  // The song after this one. The dot stands for a colon.
  next: 'Next · {song}',
} as const

export type KaraokeRailMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web app, in a
 * phone's drawer, 241 px wide inside. A song's or a setlist's name gives way
 * to what stands beside it, so each of these leaves the name half the row:
 *
 *   state      105 px of Inter 400 at 10.4 px in capitals (7.5 px a letter)
 *   items      68 px of Inter 400 at 10.9 px (5.7)
 *   next       90 px before the song, of Inter 400 at 11.84 px (6.6)
 *   a heading  one line beside its arrow, 181 px of Inter 600 at 11.2 px in
 *              capitals (7.9)
 */
const BUDGETS = {
  songs: 23,
  state: 14,
  setlists: 23,
  items: 14,
  next: 20,
} as const

export const KARAOKE_RAIL = /* @__PURE__ */ defineCopy(
  'i18n:karaoke-rail',
  EN,
  {
    es: () => import('./karaoke-rail.messages.es'),
    de: () => import('./karaoke-rail.messages.de'),
    fr: () => import('./karaoke-rail.messages.fr'),
    it: () => import('./karaoke-rail.messages.it'),
    hr: () => import('./karaoke-rail.messages.hr'),
  },
  { budgets: BUDGETS },
)
