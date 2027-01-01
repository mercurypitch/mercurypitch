// ============================================================
// A daily routine's name, as a screen shows it
// ============================================================
//
// A routine keeps its name in English, and that text is data: it is stored
// with the day's routine and goes along with a shared link. So it is the same
// in every language, and never changes.
//
// What a screen draws is another matter: a routine the website has ready goes
// by its name in the page's language, and any other, such as one that came by
// a link, by the name it was given. Read a name through this where it is
// drawn, and never where one is stored or handed on.

import { dailyRoutines } from '@/data/routine-templates'
import type { NamedRoutine } from './routine-names.messages'
import { ROUTINE_NAMES } from './routine-names.messages'

/** The routines the website has ready, by the name each is stored under. The
 *  first is made afresh each day (`buildDailySession`). */
const READY = new Map<string, NamedRoutine>([
  ["Today's Session", 'daily-session'],
  ...dailyRoutines.map(({ id, name }) => [name, id as NamedRoutine] as const),
])

/** A routine's name as a screen shows it. */
export function shownRoutineName(stored: string): string {
  const ready = READY.get(stored)
  return ready === undefined ? stored : ROUTINE_NAMES.name(ready)
}
