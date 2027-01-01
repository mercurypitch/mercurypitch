// ============================================================
// Controls that hide while somebody sings: the app's one hider
// ============================================================
//
// One timer serves the Sing and the Karaoke room, and the shell's own header,
// transport and corner button with them, so everything leaves and returns in
// the same moment. The rules are the website's (src/lib/stage-controls-hider.ts);
// here is when a run in the app lets them work. Every other room keeps its
// controls: a lesson, an exercise, Guitar and Piano say what to do next.
//
// The rooms can't import the shell. They read `nativeControlsHidden` and hold
// the controls through `holdNativeControls` (native-shell-store.ts).

import { createEffect, createRoot } from 'solid-js'
import type { ActiveTab } from '@/features/tabs/constants'
import { TAB_KARAOKE, TAB_SINGING } from '@/features/tabs/constants'
import { isTvDevice } from '@/lib/device-tier'
import { createStageControlsHider } from '@/lib/stage-controls-hider'
import { nativeRunControls, registerNativeControlsHold, setNativeControlsHidden, } from '@/stores/native-shell-store'
import { notifications } from '@/stores/notifications-store'
import { hideControlsWhileSinging } from '@/stores/settings-store'
import { currentTab, fullBleedOnTop, onboardingShown, parked, runState, shellCovered, } from './run-shell-store'
import { shellOverlayOpen } from './shell-navigation'

const ROOMS: ReadonlySet<ActiveTab> = new Set([TAB_SINGING, TAB_KARAOKE])

/** A run in one of the two rooms, with the singer in front of it. */
const singing = (): boolean =>
  runState() === 'active' &&
  !parked() &&
  !fullBleedOnTop() &&
  ROOMS.has(nativeRunControls()?.tab ?? currentTab())

/** Something of the shell's is over the room: a sheet, an alert, the TV's
    question, a pushed screen or the onboarding. */
const covered = (): boolean =>
  shellOverlayOpen() || shellCovered() || onboardingShown()

const hider = createRoot(() => {
  const made = createStageControlsHider({
    enabled: hideControlsWhileSinging,
    playing: singing,
    tv: isTvDevice,
    sheetOpen: () =>
      covered() || nativeRunControls()?.isRoomOverlayOpen?.() === true,
    loading: () => nativeRunControls()?.isLoading?.() === true,
    errorOrNotice: () =>
      notifications().length > 0 || nativeRunControls()?.hasError?.() === true,
  })
  registerNativeControlsHold(made.hold)
  createEffect(() => {
    setNativeControlsHidden(made.hidden())
  })
  return made
})

/** The controls are away. */
export const controlsHidden = hider.hidden

/** Listens on the whole page, while one of the two rooms has a run: a touch
    that brings the controls back can land on the shell or on the room. */
export const bindControlsHider = (): (() => void) =>
  hider.bindStage(document.body, { active: () => singing() && !covered() })
