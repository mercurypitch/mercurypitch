// ============================================================
// One song: its part in First Light
// ============================================================
//
// Whether it comes up in this run, that it comes up once, and where it leads.
// First Light only asks. Leaving it, either way, leads Home: on a first run
// the plan is then marked as shown, so Home's "Your plan" card asks the four
// questions and no takeover does on the next visit.

import { createEffect, onCleanup, untrack } from 'solid-js'
import { oldAccountKnown } from '@/db/services/account-known'
import { currentBeat, setOneSongDue, voiceprint, } from '@/stores/onboarding-store'
import { keepOneSong, oneSongRecord } from '@/stores/one-song-store'
import type { NextPart } from '../flow'
import { trackOnboarding } from '../funnel'
import { hasNoSongs, knowsThePlace } from './newcomer'

export interface OneSongPart {
  /** It is still to come in this run. */
  due: () => boolean
  /** What this visitor comes to after the voiceprint and the account. */
  next: () => NextPart
  /** "Not now" was the answer to singing, or the microphone was refused. */
  turnSingingDown: () => void
  /** The room somebody left it in before. Who has just turned down singing,
   *  and sang no voiceprint in this run, is not asked to sing again: they
   *  begin at the singer's slider. */
  startRoom: () => string | undefined
  /** Left by "Not now" (`later`), or from the last room (`over`). */
  handleLeave: (end: 'later' | 'over', room?: string) => void
}

export function createOneSongPart(host: {
  replay: () => boolean
  /** The four questions are still to come in this run. */
  planDue: boolean
  /** The sign-up opened from Keep lies over it. */
  held: () => boolean
  /** On to what comes after it. */
  passBy: () => void
  /** The plan counts as shown: Home's card asks, and no takeover. */
  settlePlan: () => void
  /** Close First Light. */
  leave: () => void
}): OneSongPart {
  // Read as First Light opens: a first note, a voiceprint and an account made
  // on the way do not take One song from them. An account they had before and
  // signed in to on the way does: "Create account" leads there, too.
  const before = untrack(oneSongRecord)
  const isNew = untrack(
    () => !host.replay() && before === null && !knowsThePlace(),
  )
  const due = (): boolean => isNew && !oldAccountKnown() && hasNoSongs()
  createEffect(() => setOneSongDue(due()))
  onCleanup(() => setOneSongDue(false))

  // Once it has come up it never comes up by itself again, even where the
  // page is closed on it. Under the sign-up it has not come up yet, and for
  // an account that was there before it doesn't, also where Google's sign-in
  // comes back to it. Once it is up, nothing takes it from anybody.
  let isUp = false
  createEffect(() => {
    if (currentBeat() !== 'one-song') {
      isUp = false
      return
    }
    if (isUp) return
    const byThemselves = untrack(host.replay)
    if (!byThemselves && oldAccountKnown()) return untrack(host.passBy)
    if (host.held()) return
    isUp = true
    if (untrack(oneSongRecord) === null) keepOneSong('shown')
    trackOnboarding('onboarding_one_song')
    // By its address it opens the same way, and that is nobody's way back.
    if (byThemselves && before?.end === 'later')
      trackOnboarding('onboarding_one_song_back')
  })

  let hasTurnedDown = false

  return {
    due,
    next() {
      if (due()) return 'song'
      return host.planDue ? 'plan' : 'map'
    },
    turnSingingDown() {
      hasTurnedDown = true
    },
    startRoom() {
      const isSinger = !hasTurnedDown || voiceprint() !== null
      return before?.room ?? (isSinger ? undefined : 'karaoke')
    },
    handleLeave(end, room) {
      keepOneSong(end, room)
      if (end === 'over') trackOnboarding('onboarding_one_song_done')
      if (!host.replay()) host.settlePlan()
      host.leave()
    },
  }
}
