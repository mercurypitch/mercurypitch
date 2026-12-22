// ============================================================
// Unlock copy: what the native app says when a badge or goal is earned
// ============================================================
//
// One place for the words, because three surfaces say them: the chip under a
// room's result (room-kit/UnlockChip.tsx), the pill, the native shell's and
// a room's on the web (src/components/notice-pill/NoticePill.tsx) and, on
// the web, a drill's stage (src/features/exercises/stage/stage-notice.ts). The web's toasts
// keep their own wording, "Badge unlocked: X", which the grant engine still
// writes.
//
// A single unlock names itself. Two or more say how many, and the names go
// on a second line (the pill, the stage) or in a list behind a tap (the
// chip), because three names in one sentence do not fit a phone's header.
//
// An item keeps the name it was granted under, the server's, and each
// function here reads its words as it is called: in a memo or in JSX they
// follow the app's language, and the name with them (mark-words.ts).

import { formatList } from '@/lib/i18n/format'
import { markName } from './mark-words'
import type { UnlockItem } from './unlock-summary'
import { unlockSummary } from './unlock-summary'
import { UNLOCKS } from './unlocks.messages'

export type { UnlockItem } from './unlock-summary'
export { unlockSummary } from './unlock-summary'

/**
 * The first line of a notice whose second line is the names
 * (`unlockNames`), as a drill's stage draws one: what was earned, and how
 * many.
 *
 *   one badge                 New badge
 *   one achievement           New achievement
 *   two or more               as `unlockSummary`: 2 new achievements
 */
export function unlockHeading(items: readonly UnlockItem[]): string {
  if (items.length !== 1) return unlockSummary(items)
  return UNLOCKS.heading(items[0]!.kind)
}

/** The names of a set, in the order they were earned, for a second line. */
export function unlockNames(items: readonly UnlockItem[]): string {
  // `unit` writes a list with a comma between and no word before the last:
  // "Night Owl, On Fire, Solid Start".
  return formatList(
    items.map((item) => markName(item.name)),
    { type: 'unit' },
  )
}
