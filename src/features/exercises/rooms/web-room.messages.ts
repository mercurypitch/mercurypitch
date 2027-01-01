// ============================================================
// The website's rooms with Merc, the messages
// ============================================================
//
// TRANSLATOR NOTE. Eight exercises of the website are rooms: full-screen
// places, each with a painted world of its own, where Merc, the website's
// mascot, sings first and the world lights up as the singer joins in. A strip
// of cards at the top of the Exercises page opens them. Each card has a
// picture, the room's name (src/stores/exercise-names.messages.ts), a line
// about it (src/features/premium-exercises/exercises.messages.ts), and the
// singer's best there. Merc's name stays.

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  // ── Over the cards ──
  heading: 'Sing with Merc',
  // "It" is the place the exercise is.
  lead: 'Each exercise is a place of its own. Merc shows you how, and it lights up as you sing.',

  // ── The Warm-up's card ──
  // The website's Warm-up is a path through four rooms and ends on a song.
  // The phone app's has five, and a line of its own (`warmUpLine` in
  // exercises.messages.ts): say the two alike.
  warmUpLine: 'Four stops, about three minutes, then a song.',

  // ── In a room ──
  // In its bar, should the room have no name.
  exercise: 'Exercise',
} as const

export type WebRoomMessages = typeof EN

/**
 * `exercise` stands where the rooms' names do, in the bar beside the level's
 * pill and "?", and has their limit (src/stores/exercise-names.messages.ts).
 */
const BUDGETS = {
  exercise: 13,
} as const

export const WEB_ROOM = /* @__PURE__ */ defineCopy(
  'i18n:web-room',
  EN,
  {},
  { budgets: BUDGETS },
)
