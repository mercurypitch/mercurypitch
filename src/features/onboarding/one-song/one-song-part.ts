// ============================================================
// One song: its part in First Light
// ============================================================
//
// Whether it comes up in this run, that it comes up once, and where it leads.
// First Light only asks. Leaving it, either way, leads Home: on a first run
// the plan is then marked as shown, so Home's "Your plan" card asks the four
// questions and no takeover does on the next visit.

import { createEffect, onCleanup, untrack } from 'solid-js'
import { currentBeat, setOneSongDue } from '@/stores/onboarding-store'
import { keepOneSong, oneSongRecord } from '@/stores/one-song-store'
import { trackOnboarding } from '../funnel'
import { hasNoSongs, knowsThePlace } from './newcomer'

export interface OneSongPart {
  /** It is still to come in this run. */
  due: () => boolean
  /** The room somebody left it in before. */
  startRoom: string | undefined
  /** Left by "Not now" (`later`), or from the last room (`over`). */
  handleLeave: (end: 'later' | 'over', room?: string) => void
}

export function createOneSongPart(host: {
  replay: () => boolean
  /** The plan counts as shown: Home's card asks, and no takeover. */
  settlePlan: () => void
  /** Close First Light. */
  leave: () => void
}): OneSongPart {
  // Read as First Light opens: a first note, a voiceprint and an account made
  // on the way do not take One song from them.
  const before = untrack(oneSongRecord)
  const isNew = untrack(
    () => !host.replay() && before === null && !knowsThePlace(),
  )
  const due = (): boolean => isNew && hasNoSongs()
  createEffect(() => setOneSongDue(due()))
  onCleanup(() => setOneSongDue(false))

  // Once it has come up it never comes up by itself again, even where the
  // page is closed on it.
  createEffect(() => {
    if (currentBeat() !== 'one-song') return
    if (untrack(oneSongRecord) === null) keepOneSong('shown')
    if (untrack(host.replay)) trackOnboarding('onboarding_one_song_back')
  })

  return {
    due,
    startRoom: before?.room,
    handleLeave(end, room) {
      keepOneSong(end, room)
      if (end === 'over') trackOnboarding('onboarding_one_song_done')
      if (!host.replay()) host.settlePlan()
      host.leave()
    },
  }
}
