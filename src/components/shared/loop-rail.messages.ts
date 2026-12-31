// ============================================================
// The loop rails, the messages: a song's timeline and its A-B loop
// ============================================================
//
// TRANSLATOR NOTE. Under a song in the Piano, Guitar and Drums rooms is a
// rail: the song's timeline, with a loop marked on it by two points, A
// where the loop starts and B where it ends. The singer drags A and B, or
// taps the rail to move through the song. A button opens a close-up of the
// loop, to place A and B finely, and closes it again.
//
//   A and B       the loop's two points, by their letters on the markers;
//                 keep the letters as they are
//   a beat        the song's count, a quarter note in most songs
//
// The rail shows no words but the close-up's small heading (`lensLabel`):
// the rest are names to a screen reader and, on a computer, the tip that
// shows when the pointer rests on a marker or a button.

import { defineCopy, plural } from '@/lib/i18n/copy'

const EN = {
  // ── The loop's two markers ──
  loopStart: 'Loop start marker',
  loopEnd: 'Loop end marker',
  // Where a marker sits: `{n}` is a number of beats written to two
  // places, "6.50".
  markerValue: plural({ other: '{n} beats' }),
  // A marker's tip.
  dragStart: 'Drag to move loop start (A)',
  dragEnd: 'Drag to move loop end (B)',

  // ── The timeline ──
  // The rail's tip: a tap moves through the song.
  seek: 'Seek',
  // The timeline's slider, to a screen reader.
  position: 'Timeline position',

  // ── The close-up of the loop ──
  lens: 'Focused A B loop editor',
  // The close-up's heading, drawn small in capitals.
  lensLabel: 'A-B detail',
  // The button that opens the close-up, its name and its tip.
  focus: 'Focus the A B loop',
  focusTitle: 'Focus A-B',
  // The same button once it is open: it shows the whole song again.
  unfocus: 'Close the focused loop editor',
  unfocusTitle: 'Full score',
} as const

export type LoopRailMessages = typeof EN

export const LOOP_RAIL = /* @__PURE__ */ defineCopy('i18n:loop-rail', EN, {
  es: () => import('./loop-rail.messages.es'),
  de: () => import('./loop-rail.messages.de'),
  fr: () => import('./loop-rail.messages.fr'),
  it: () => import('./loop-rail.messages.it'),
  hr: () => import('./loop-rail.messages.hr'),
})
