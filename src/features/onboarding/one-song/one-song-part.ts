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
import { TAB_KARAOKE } from '@/features/tabs/constants'
import { askForPacks } from '@/lib/launch-offer'
import { currentBeat, setOneSongDue } from '@/stores/onboarding-store'
import { keepOneSong, oneSongRecord } from '@/stores/one-song-store'
import { openSettingsSection, setActiveTab } from '@/stores/ui-store'
import { trackOnboarding } from '../funnel'
import { hasNoSongs, knowsThePlace } from './newcomer'

export interface OneSongPart {
  /** It is still to come in this run. */
  due: () => boolean
  /** The room somebody left it in before. Who has just turned down singing
   *  is not asked to sing again: they begin at the singer's slider. */
  startRoom: () => string | undefined
  /** Left by "Not now" on the way (`later`), or in the last room (`over`). */
  handleLeave: (end: 'later' | 'over', room?: string) => void
  /** Left from the last room for a page of ours. */
  handleOpenPage: (href: string) => void
  /** Left from the last room for the app's Karaoke tab. */
  handleSplitBand: () => void
  /** Left from the last room to buy this pack of credits. */
  handleBuyPack: (id: string) => void
}

export function createOneSongPart(host: {
  replay: () => boolean
  /** "Not now" was the answer to singing in this run, or the microphone was
   *  refused. */
  turnedSingingDown: () => boolean
  /** The sign-up opened from Keep lies over it. */
  held: () => boolean
  /** On to what comes after it. */
  passBy: () => void
  /** The plan counts as shown: Home's card asks, and no takeover. */
  settlePlan: () => void
  /** Close First Light. */
  leave: () => void
  /** Close it, and go to another page. */
  leaveForPage: (href: string) => void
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

  // A second press while the next page is on its way counts nothing again.
  let isSettled = false
  const settle = (end: 'later' | 'over', room?: string): void => {
    if (isSettled) return
    isSettled = true
    keepOneSong(end, room)
    if (end === 'over') trackOnboarding('onboarding_one_song_done')
    if (!host.replay()) host.settlePlan()
  }

  return {
    due,
    startRoom: () =>
      before?.room ?? (host.turnedSingingDown() ? 'karaoke' : undefined),
    handleLeave(end, room) {
      settle(end, room)
      host.leave()
    },
    handleOpenPage(href) {
      if (!isSettled) trackOnboarding('onboarding_one_song_own')
      settle('over')
      host.leaveForPage(href)
    },
    handleSplitBand() {
      settle('over')
      trackOnboarding('onboarding_one_song_own')
      setActiveTab(TAB_KARAOKE)
      host.leave()
    },
    handleBuyPack(id) {
      settle('over')
      trackOnboarding('onboarding_one_song_packs')
      askForPacks(id)
      openSettingsSection('credits')
      host.leave()
    },
  }
}
