// ============================================================
// useFirstLight — opens First Light whenever it is due
// ============================================================
//
// App's first-run decision, kept here so it can be tested against the real
// stores. `showWelcome` means "this visitor has not been offered the flow
// yet", and the answer is to open it. The welcome door that used to stand in
// front of it was beat 1 twice: the same greeting, the same two choices, one
// screen earlier, and its "Show me around" named a tour of the interface
// rather than what actually happens, which is that we listen to you sing and
// hand back a voiceprint.
//
// A visitor a lesson's practise link sent (`?lesson=NN`) never finds the flow
// due: index.tsx steps it aside before App mounts (stepAsideForLesson in
// onboarding-store.ts). Nor does one on a room's own document, where it stays
// shut (lib/first-light-landing.ts): the gate notes that the device has been
// here, so its next visit is not taken for a first one (ui-store.ts).

import type { Accessor } from 'solid-js'
import { createEffect, createSignal } from 'solid-js'
import { currentBeat, flowOpen, openBeat, startOrResumeOnboarding, } from '@/stores/onboarding-store'
import { noteFirstLightDeferred, showWelcome } from '@/stores/ui-store'

export interface FirstLightGate {
  /** True while the flow is open as a replay of its Map (#/map). */
  readonly replay: Accessor<boolean>
  /** Open the Map on its own, as the #/map replay does. */
  readonly openMap: () => void
}

type OnboardingQueryMode = 'museum' | 'voice' | 'one-song' | null

/** What `?onboarding=` may say, and what each opens. */
const QUERY_MODES: Readonly<Record<string, OnboardingQueryMode>> = {
  museum: 'museum',
  voice: 'voice',
  now: 'voice',
  true: 'voice',
  'one-song': 'one-song',
}

function onboardingQueryMode(): OnboardingQueryMode {
  if (typeof window === 'undefined') return null
  const param = new URL(window.location.href).searchParams.get('onboarding')
  return param !== null && Object.hasOwn(QUERY_MODES, param)
    ? QUERY_MODES[param]
    : null
}

/**
 * The address asks for the first visit, or a part of it. Asked before
 * `useFirstLight`, which takes the question out of the address.
 */
export const arrivesForFirstLight = (): boolean =>
  onboardingQueryMode() !== null

function consumeOnboardingQueryMode(): OnboardingQueryMode {
  const mode = onboardingQueryMode()
  if (mode !== null) {
    // Strip the one-shot launch param so reloads and OAuth returns never loop
    // back into the intro after the visitor has finished or moved onward.
    const url = new URL(window.location.href)
    url.searchParams.delete('onboarding')
    const clean = `${url.pathname}${url.search}${url.hash}`
    window.history.replaceState(window.history.state, '', clean)
  }
  return mode
}

/**
 * Open the flow whenever it is due and nothing holds it back. `held` is a
 * surface that owns the screen meanwhile (the route-backed constellation);
 * the flow opens once it closes.
 */
export function useFirstLight(held: Accessor<boolean>): FirstLightGate {
  // A replay (#/map) reopens the Map without re-running the first-run
  // bookkeeping, so closing it can't rewind anyone's seen-flag.
  const [replay, setReplay] = createSignal(false)
  noteFirstLightDeferred()

  const queryMode = consumeOnboardingQueryMode()
  let queryConsumed = false

  createEffect(() => {
    if (queryMode !== null && !queryConsumed && !flowOpen() && !held()) {
      queryConsumed = true
      if (queryMode === 'voice') {
        // Ad / direct vocal-onboarding link: honor any pending OAuth resume
        // beat first; otherwise bypass Beat 1's museum selector and open Beat 2.
        setReplay(!showWelcome())
        startOrResumeOnboarding()
        if (currentBeat() === 'sky') openBeat('first-light')
        return
      }
      setReplay(!showWelcome())
      startOrResumeOnboarding()
      if (queryMode === 'one-song') openBeat('one-song')
      return
    }
    if (!showWelcome() || flowOpen() || held()) return
    setReplay(false)
    // Not plain startOnboarding: a Google sign-in mid-flow is a full-page
    // redirect, and this reopens the flow where it left (the map with the
    // measured voiceprint) instead of restarting the visitor at beat one.
    startOrResumeOnboarding()
  })

  const openMap = () => {
    setReplay(true)
    openBeat('map')
  }

  return { replay, openMap }
}
