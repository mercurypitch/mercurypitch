// ============================================================
// The earlier-practice notice waits for the shell
// ============================================================
//
// "Your earlier practice stayed here" (LocalProgressNotice.tsx) is owed from
// the moment a sign-in lands on an account made elsewhere. On the phone that
// moment is always inside something else: the sign-in sheet has just gone,
// the voiceprint ask is about to rise, the Cloud offer comes back, the
// onboarding goes on. And a slow sign-in can land much later, over whatever
// the singer went on to. The notice waits for every sheet, for the onboarding
// and for a run, and then a beat more, so it never lands between two sheets
// or under a thumb that was on its way to one (progress-notice-state.ts).
//
// A run is told by the rail: it is out of the way exactly while one is on
// screen, a held note or a full-bleed room among them (run-shell-store.ts
// railVisible). Piano and Guitar keep their runs to themselves, so the notice
// waits for those two rooms to be left. The shell knows its own sheets; a
// room's are its own business (the Ear Lab's, Progress's, the Legend room's),
// so the page is looked at for an open dialog before the notice comes up.

import { createEffect, createMemo, createRoot, createSignal, onCleanup, } from 'solid-js'
import { authVersion, getUserId } from '@/db/services/user-service'
import { holdProgressNotice } from '@/features/account/progress-notice-state'
import { cloudOfferHeld } from '@/features/karaoke-room/cloud-offer-store'
import { TAB_GUITAR, TAB_PIANO } from '@/features/tabs/constants'
import { KARAOKE_IMPORT } from '@/lib/native-build'
import { countingIn, currentTab, railVisible, runState, } from './run-shell-store'
import { voiceprintAskAsking } from './settings/voiceprint-ask'
import { shellOverlayOpen } from './shell-navigation'
import { updateScreenUp } from './update/update-block'

/** How long the shell has to have been clear before the notice comes up. */
export const NOTICE_BEAT_MS = 600

/** Something the singer is in the middle of. Reactive. */
function shellBusy(): boolean {
  const run = runState()
  const room = currentTab()
  return (
    !railVisible() ||
    shellOverlayOpen() ||
    voiceprintAskAsking() ||
    (KARAOKE_IMPORT ? cloudOfferHeld() : false) ||
    run === 'active' ||
    run === 'paused' ||
    countingIn() ||
    room === TAB_PIANO ||
    room === TAB_GUITAR ||
    updateScreenUp()
  )
}

/** Whether a sheet or a dialog is open, whoever opened it. Not reactive. */
const modalOpen = (): boolean =>
  document.querySelector('[aria-modal="true"]') !== null

/** Hold the notice back from here on; returns the release. */
export function installProgressNoticeHold(): () => void {
  return createRoot((dispose) => {
    // Whoever is on the phone: the notice is owed from a sign-in on, so each
    // one waits for a clear beat of its own. A session renewed is no new one.
    const who = createMemo(() => {
      authVersion()
      return getUserId()
    })
    /** Who the phone was last clear for, or null. */
    const [clearFor, setClearFor] = createSignal<string | null>(null)
    let beat: ReturnType<typeof setTimeout> | undefined
    createEffect(() => {
      clearTimeout(beat)
      const id = who()
      if (shellBusy()) {
        setClearFor(null)
        return
      }
      const look = (): void => {
        if (modalOpen()) beat = setTimeout(look, NOTICE_BEAT_MS)
        else setClearFor(id)
      }
      beat = setTimeout(look, NOTICE_BEAT_MS)
    })
    onCleanup(() => {
      clearTimeout(beat)
    })
    // eslint-disable-next-line solid/reactivity -- progressNoticeUp reads it where the notice is drawn
    onCleanup(holdProgressNotice(() => clearFor() !== who() || shellBusy()))
    return dispose
  })
}
