// ============================================================
// New here: Home for somebody who has not practiced yet
// ============================================================
//
// A streak of 0, two freezes and a weak spot say nothing to somebody who has
// never practiced. Until the first practice the streak card stands back, and a
// song of their own comes first (SongsWaiting.tsx). Whoever has a song, or has
// practiced, keeps the Home they know.
//
// The answer needs the streak and the songs, which are read after Home is
// drawn. So the last one is kept: nobody sees a card come and go.

import type { Accessor } from 'solid-js'
import { createEffect, createMemo, createSignal } from 'solid-js'
import type { StreakState } from '@/db/services/streak-service'
import type { DailyGoalProgress } from '@/features/home/daily-goal'
import { exerciseHistory } from '@/stores/exercise-history-store'

const KEY = 'pitchperfect_home_new_here'

const readKept = (): boolean => {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

const [newHere, setSignal] = createSignal(readKept())

/** No practice and no song of their own, as far as this browser knows. */
export { newHere }

export function setNewHere(is: boolean): void {
  setSignal(is)
  try {
    if (is) localStorage.setItem(KEY, '1')
    else localStorage.removeItem(KEY)
  } catch {
    // Without storage it holds for this page.
  }
}

/**
 * True once there is any practice, however short, here or on the account, or a
 * session that waits to be sung.
 */
export function createPracticed(
  streak: Accessor<StreakState | undefined>,
  goal: Accessor<DailyGoalProgress>,
  runs: Accessor<readonly unknown[] | undefined>,
  session: Accessor<object | null>,
): Accessor<boolean> {
  const practiced = createMemo(
    () =>
      (streak()?.longestStreak ?? 0) > 0 ||
      goal().minutes > 0 ||
      (runs()?.length ?? 0) > 0 ||
      exerciseHistory().length > 0 ||
      session() !== null,
  )
  createEffect(() => {
    if (practiced()) setNewHere(false)
  })
  return practiced
}
