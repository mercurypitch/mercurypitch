// ============================================================
// The control bar, the messages: its loop buttons, its grip and steppers
// ============================================================
//
// TRANSLATOR NOTE. The control bar floats over the Sing, Piano and Compose
// pages with the controls of what is playing. Its buttons show symbols:
// these words are their names to a screen reader, and on a computer the
// tip that shows when the pointer rests on one.
//
//   a loop        a stretch of the song played over and over
//   A and B       the loop's start and end points, by their letters on the
//                 buttons; keep the letters as they are
//   the bar       the control bar itself, which the singer can drag and
//                 dock at the top or the bottom of the screen

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── The loop buttons ──
  setLoopStart: 'Set loop start (A)',
  setLoopEnd: 'Set loop end (B)',
  // The one button that turns the loop on and off: what it does next.
  disableLoop: 'Disable loop',
  enableLoop: 'Enable loop',
  clearLoop: 'Clear loop points',

  // ── The bar's grip, and its hide and show buttons ──
  // The grip's name, also on the bar of the Guitar room's 3D view, which has
  // a tip of its own (guitar-3d.messages.ts).
  moveBar: 'Move control bar',
  // The grip's tip: a drag moves the bar, a click docks it at the other
  // edge.
  moveBarHow: 'Drag to move · click to flip top / bottom',
  hideControls: 'Hide controls',
  showControls: 'Show controls',

  // ── A number's up and down buttons ──
  increase: 'Increase',
  decrease: 'Decrease',
} as const

export type ControlBarMessages = typeof EN

export const CONTROL_BAR = /* @__PURE__ */ defineCopy('i18n:control-bar', EN, {
  es: () => import('./control-bar.messages.es'),
  de: () => import('./control-bar.messages.de'),
  fr: () => import('./control-bar.messages.fr'),
  it: () => import('./control-bar.messages.it'),
  hr: () => import('./control-bar.messages.hr'),
})
