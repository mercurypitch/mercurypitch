// ============================================================
// The Ear Lab room's settings, the messages: the room, the sound, the
// pace, and why there is no percent
// ============================================================
//
// TRANSLATOR NOTE. The Ear Lab's drills run in a room: a photograph
// behind the bench, seen through a scrim. These are the room's settings,
// in the panel that slides in over a drill and on Merc's "?" sheet: how
// much of the photograph shows (the room's visibility), how loud the
// drills play on top of the app's own volume, how a run paces itself
// between trials, and which click The Grid plays. "The Grid" is a drill's
// name, kept as the app names its drills, and "Calibration" the sealed
// run's, a coined name the glossary decides. "Ear Lab" stays in English
// and takes no ending.
//
//   a trial     one question of a drill: it sounds, the singer answers,
//               and a verdict says whether the answer was right
//   the bench   the room's workbench, where the drills are; its tones are
//               every sound a drill plays
//   the glass   a drill's record of sealed readings, drawn as marks etched
//               on a measuring glass; practice draws a fainter line above
//               them
//
// `{stop}` is one of the room's visibility steps, from `glass`; `{percent}`
// is the share of the room that shows, written by code ("55%").

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── The panel's head ──
  roomKicker: 'Room',
  roomTitle: 'Choose the room',
  // The button that closes the panel, by its name to a screen reader.
  close: 'Close',
  roomNote:
    'The room is visual only. It never changes a sound or a reading, and your choice stays on this device.',

  // ── How much of the room shows ──
  glassName: 'Room visibility',
  // Its tooltip.
  glassTitle: 'How much of the room shows',
  // Its steps, from the most hidden to the most open.
  glass: select({
    focused: 'Focused',
    soft: 'Soft',
    clear: 'Clear',
    open: 'Open',
  }),
  // The slider's value, to a screen reader: the step, and the share.
  glassValue: '{stop} · {percent} room visibility',

  // ── How loud the drills play ──
  volumeName: 'Stage volume',
  volumeTitle: "How loud the bench is, on top of the app's volume",

  // ── The pace between trials ──
  pace: 'Between trials',
  holdName: 'Hold after the verdict',
  holdTitle: 'How long the verdict holds before the next trial sounds',
  // "Next" is the pad a parked verdict waits on, as the drills write it.
  paceNote:
    'On, the next trial follows the verdict after the hold; off, every drill parks on its verdict until Next. The switch in each stage bar is this one.',

  // ── The click The Grid plays ──
  gridClick: "The Grid's click",
  // Each click's name, and what it sounds like.
  click: select({ wood: 'Wood', tick: 'Tick', soft: 'Soft' }),
  clickNote: select({
    wood: 'a round woodblock, kind to earbuds',
    tick: 'bright and sharp',
    soft: 'low and gentle',
  }),
  clicksNote:
    "Every tone on the bench and the Grid's clicks follow the stage volume, on top of the app's own. Choosing a click plays it once.",

  // ── Why there is no percent here ──
  // Why the Ear Lab reports no score. "Thresholds in real units" are the
  // readings of its threshold drills; "ratings" are its naming drills'.
  rulersScore:
    'Adaptive drills hold everyone near 75% correct forever, so a score can never show growth. The Ear Lab reports thresholds in real units (cents, milliseconds) that keep falling, and ratings against items of frozen difficulty that keep rising.',
  rulersSeal:
    'Calibration re-measures you on a sealed protocol. The marks on the glass are earned, not estimated; practice only ever draws the fainter line above them.',
} as const

export type EarRoomMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: the slot's width over the wider of an English and
 * a Spanish sample's average character, in the slot's font.
 *
 *   click         a click's name on a drill's "?" sheet, one of three
 *                 buttons side by side: 84.6 px of Inter 600 at 15 px (7.53
 *                 px a character). What it sounds like wraps under it.
 *
 * The panel itself (the rest of this file but the rulers) opens only from
 * The Grid's console at rest, and every way into The Grid's room starts its
 * run, so no build draws it to measure: its slots take a budget once one
 * does.
 */
const BUDGETS = {
  click: 11,
} as const

export const EAR_ROOM = /* @__PURE__ */ defineCopy(
  'i18n:ear-room',
  EN,
  {
    es: () => import('./ear-room.messages.es'),
    de: () => import('./ear-room.messages.de'),
    fr: () => import('./ear-room.messages.fr'),
    it: () => import('./ear-room.messages.it'),
    hr: () => import('./ear-room.messages.hr'),
  },
  { budgets: BUDGETS },
)
