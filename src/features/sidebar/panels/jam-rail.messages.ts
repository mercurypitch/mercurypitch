// ============================================================
// The side panel beside Jam, the messages
// ============================================================
//
// TRANSLATOR NOTE. Jam is a room where singers on different computers sing
// together. While one is open, the side panel has these sections about it.
// One singer is the host, who picks what is sung; the others are guests.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── The room ──
  // The heading over the room's code and the singers in it.
  room: 'Room',
  // How many other singers' computers are connected to this one ("peers"),
  // after a green dot, and beside it a word while one's own microphone is
  // switched off.
  connected: plural({
    one: '{n} peer connected',
    other: '{n} peers connected',
  }),
  muted: '(muted)',

  // ── More headings ──
  // Over the choice of what the others hear: the microphone, or an
  // instrument.
  sound: 'Your sound',
  // Over figures about the connection, for someone who looks into a problem.
  network: 'Network diagnostics',

  // ── What the room sings ──
  // The heading. The host has the list of songs and drills under it, and a
  // guest two sentences in its place, one after the other.
  songs: 'Songs and drills',
  nothingLoaded: 'Nothing is loaded yet.',
  // `{song}` is its title, in bold.
  nowSinging: 'Now in the room: {song}.',
  hostPicks: 'The host picks what the room sings.',
} as const

export type JamRailMessages = typeof EN

/**
 * The longest text each tight slot holds, measured in the web app, in a
 * phone's drawer, 241 px wide inside:
 *
 *   connected, muted   share a line after the dot, 221 px of Inter 400 at 12
 *              px (5.8 px a character). `{n}` is one figure, so the limit
 *              gives back the two characters it is written longer
 *   a heading  one line beside its arrow, 181 px of Inter 600 at 11.2 px in
 *              capitals (7.9)
 */
const BUDGETS = {
  room: 23,
  connected: 26,
  muted: 10,
  sound: 23,
  network: 23,
  songs: 23,
} as const

export const JAM_RAIL = /* @__PURE__ */ defineCopy(
  'i18n:jam-rail',
  EN,
  {
    es: () => import('./jam-rail.messages.es'),
    de: () => import('./jam-rail.messages.de'),
    fr: () => import('./jam-rail.messages.fr'),
    it: () => import('./jam-rail.messages.it'),
    hr: () => import('./jam-rail.messages.hr'),
  },
  { budgets: BUDGETS },
)
