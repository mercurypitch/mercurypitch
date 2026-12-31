// ============================================================
// The shell's chrome, the messages: the tab bar, the bars, the transport
// ============================================================
//
// TRANSLATOR NOTE. The shell is what stays on screen around every room: the
// tab bar at the bottom (the rail), the corner chip that stands in for it
// during a run, the bar at the top of a room or a pushed screen, the
// transport that holds a run's controls, the pill of a run left paused in
// another room, and the one question a run asks as it stops.
//
// Words that would translate badly here:
//
//   Sing          the Sing room's name on its tab, never the verb; the
//                 room is a place, like Piano and Guitar beside it
//   Rooms         the tab that opens the alley of rooms, never one room
//   More          the tab that opens the sheet with everything else
//   Practice      a run with no room's name to show: what the singer is
//                 doing, a noun
//   paused        the state of a run left in another room, not a command
//   Keep          to store the take on the device, as in "keep it"; never
//                 to hold or to continue
//
// Kept in English in every language (sameAsEnglish): `earLab`, the Ear
// Lab's name.
//
// The tab labels, Stop, Pause and the rest are short on purpose: each sits
// in a slot a phone gives a few characters (the budgets below).

import { defineCopy, select } from '@/lib/i18n/copy'

const EN = {
  // ── The tab bar ──
  // The tab bar's name to a screen reader, and the corner chip's during a
  // run, which opens the same tabs as a column.
  tabs: 'Tabs',
  // The five tabs. The second is the room the singer practices in: Sing,
  // Piano or Guitar.
  rooms: 'Rooms',
  sing: 'Sing',
  piano: 'Piano',
  guitar: 'Guitar',
  earLab: 'Ear Lab',
  progress: 'Progress',
  more: 'More',

  // ── The bar at the top ──
  // A pushed screen's and a room's way back.
  back: 'Back',
  // The room chip's name to a screen reader: `{room}` is the room's venue,
  // "Retro Analog Studio", and a tap offers the other rooms.
  roomChip: '{room}. Tap to choose the room',
  // The gear's name, for a room that names it nothing else.
  practiceOptions: 'Practice options',

  // ── The transport, while a run goes ──
  // Its buttons show symbols; these are their names to a screen reader.
  stop: 'Stop',
  pause: 'Pause',
  play: 'Play',
  // The play button while the bars before the first note count down.
  countingIn: 'Counting in, beat {beat}',
  lockControls: 'Lock controls',
  // Said once, as a run starts and the tab bar goes away.
  tabsHidden: 'Tabs hidden while you practice',

  // ── A run left in another room ──
  // The pill's name when the room gave none.
  practice: 'Practice',
  // The pill shows `{room}` and then this state, after a separator.
  pillState: '· paused',
  // The pill's name to a screen reader: it opens with the words on the
  // pill, `{room} {state}` exactly, so voice control can say what it sees.
  pillName: '{room} {state}. Parked and silent. Return to it',

  // ── The one question a run asks ──
  keepTitle: 'Keep this take?',
  // Where Keep stores the take: the device in hand.
  keepWhere: select({
    phone: 'Keep stores it on this phone.',
    iPad: 'Keep stores it on this iPad.',
    tablet: 'Keep stores it on this tablet.',
  }),
  discard: 'Discard',
  keep: 'Keep',
} as const

export type ShellMessages = typeof EN

/**
 * The longest text each tight slot holds at 390 px, measured in a
 * store-contents build: a slot's width over the wider of an English and a
 * Spanish sample's average advance in its font.
 *
 *   a tab label   71 px of Inter 500 at 13 px (6.48 px a character), and more
 *                 where the other three need less: the bar shares its width
 *                 by need. German's "Fortschritt", 64.1 px, is whole at
 *                 320 px too, where a quarter of the bar is 56.5
 *   More          spoken on the rail, which shows a circle; written in the
 *                 tab column during a run, 286 px of Inter 500 at 14 px
 *                 (6.97), worked out from the column's CSS
 *   the state     the paused pill's words are 266 px of Inter 500 at 14 px
 *                 (6.97); the state may take what the longest room name,
 *                 "Retro Analog Studio" (132.8 px), and a space leave it
 *   Discard, Keep each half of the 280 px alert, 139 and 138 px of Inter
 *                 500 and 600 at 17 px (8.47 and 8.54)
 */
const BUDGETS = {
  rooms: 10,
  sing: 10,
  piano: 10,
  guitar: 10,
  earLab: 10,
  progress: 11,
  more: 41,
  pillState: 18,
  discard: 16,
  keep: 16,
} as const

export const SHELL = /* @__PURE__ */ defineCopy(
  'i18n:shell',
  EN,
  {
    es: () => import('./shell.messages.es'),
    de: () => import('./shell.messages.de'),
    fr: () => import('./shell.messages.fr'),
    it: () => import('./shell.messages.it'),
    hr: () => import('./shell.messages.hr'),
  },
  { budgets: BUDGETS },
)
