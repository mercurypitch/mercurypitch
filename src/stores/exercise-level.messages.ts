// ============================================================
// The exercise levels' names, the messages: Learning, Singer, Professional
// ============================================================
//
// TRANSLATOR NOTE. How strictly Merc's exercises hear a voice, in three
// steps, easiest first. Each name says who the singer is at that step:
// someone still learning, a singer, a professional. So `learning` is a
// person or their stage, never the act of learning a song.
//
// A name stands alone on the level's pill at the top of a room, in the
// sheet the pill opens, and on an exercise's card beside its title. It also
// fills `{level}` in other messages: "Level: Singer", "Leaps landed at
// Singer", "New best at Singer: 5 of 6.". Write it with the capital it has
// on the pill.
//
// The same three steps are the Accuracy Tier in the web's Settings, three
// buttons that read these names (src/components/TierSelector.tsx).

import { defineCopy } from '@/lib/i18n/copy'

const EN = {
  learning: 'Learning',
  singer: 'Singer',
  professional: 'Professional',
  // Professional again, where the level's pill shares a room's bar with
  // another pill (Harmony, beside "Together"): the whole word left no room
  // for the room's own name.
  professionalShort: 'Pro',
} as const

export type ExerciseLevelMessages = typeof EN

/**
 * The longest name the pill holds: the English's widest, "Professional",
 * beside which the rooms' titles were measured at 390 px
 * (screen-titles.messages.ts, ROOM_BAR). A longer name would cut them
 * short. The messages with a `{level}` count the same 12. The short word
 * keeps the pill at its narrowest, 44 px.
 */
const BUDGETS = {
  learning: 12,
  singer: 12,
  professional: 12,
  professionalShort: 5,
} as const

export const EXERCISE_LEVEL = /* @__PURE__ */ defineCopy(
  'i18n:exercise-level',
  EN,
  {
    es: () => import('./exercise-level.messages.es'),
    de: () => import('./exercise-level.messages.de'),
    fr: () => import('./exercise-level.messages.fr'),
    it: () => import('./exercise-level.messages.it'),
    hr: () => import('./exercise-level.messages.hr'),
  },
  { budgets: BUDGETS },
)
