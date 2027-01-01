// ============================================================
// The onboarding around the card that turns: made ahead, and alone on screen
// ============================================================
//
// TwinReveal.dom.test.tsx has the reveal's own beat. Here, the run that leads
// to it, on the stand-in capture of the layer's own suite: the card is printed
// as the range locks, so it is there when its beat comes, and while it is up
// the layer's row and Merc are out of its way.

import { createRoot } from 'solid-js'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'
import type * as Speech from '@/components/room-kit/merc-speech'
import type * as Capture from '@/components/room-kit/useExerciseCapture'
import type { ExerciseCapture } from '@/components/room-kit/useExerciseCapture'
import type * as Loader from '@/components/twin-reveal/reveal-loader'
import type * as Funnel from '@/features/onboarding/funnel'
import type * as MicSentinel from '@/lib/mic-sentinel'
import { fakeWorld, pretendCanvas, resetReveals, reveals, } from '@/lib/twin-reveal/fake-reveal.test-fixtures'
import { resetRoomArrivalHolds } from '@/stores/native-shell-store'
import type { RenderedShell } from '../shell/render-for-test'
import { renderShell } from '../shell/render-for-test'
import { resetRunShell, setOnboardingShown } from '../shell/run-shell-store'
import { forgetAccountOffer } from '../shell/settings/account-offer'
import { AccountOfferSheet } from '../shell/settings/AccountOffer'
import { resetSignIn } from '../shell/settings/sign-in-state'
import { resetVoiceprintAsk } from '../shell/settings/voiceprint-ask'
import { MOMENT_MS, RANGE_MOMENT_MS } from './moment'
import { NativeOnboarding } from './NativeOnboarding'
import rowStyles from './NativeOnboarding.module.css'
import { flushFrame, noteTake, settle, stand, stubFrames, } from './onboarding-capture.test-fixtures'
import { resetOnboardingFlagForTests, settleOnboarding, } from './onboarding-flag'
import { installNativeOnboarding, LEAVE_MS, openOnboarding, } from './onboarding-layer'
import { slideWindow } from './range-frames.test-fixtures'

vi.mock(
  '@/lib/twin-reveal/twin-reveal',
  async () => import('@/lib/twin-reveal/fake-reveal.test-fixtures'),
)

vi.mock('@/lib/haptics', () => ({
  haptics: {
    tapLight: () => undefined,
    success: () => undefined,
    warning: () => undefined,
  },
}))

/** How often the card's code was asked for before there was a range. */
const loader = vi.hoisted(() => ({ fetches: 0 }))
vi.mock('@/components/twin-reveal/reveal-loader', async (importOriginal) => {
  const real = await importOriginal<typeof Loader>()
  return {
    ...real,
    createRevealAhead: (
      ...args: Parameters<typeof real.createRevealAhead>
    ): ReturnType<typeof real.createRevealAhead> => {
      const ahead = real.createRevealAhead(...args)
      const fetch = (): void => {
        loader.fetches += 1
        ahead.fetch()
      }
      return { ...ahead, fetch }
    },
  }
})

/** Whether Merc's stage was last told to stop drawing. */
const merc = vi.hoisted(() => ({ paused: false }))
vi.mock('@/lib/merc/stage', () => ({
  mountMercStage: () => ({
    ok: true,
    setState: () => undefined,
    setVoice: () => undefined,
    setPaused: (paused: boolean) => {
      merc.paused = paused
    },
    setStill: () => undefined,
    destroy: () => undefined,
  }),
}))

vi.mock('@/features/onboarding/funnel', async (importOriginal) => ({
  ...(await importOriginal<typeof Funnel>()),
  trackNativeOnboarding: () => undefined,
}))

vi.mock('@/lib/mic-sentinel', async (importOriginal) => ({
  ...(await importOriginal<typeof MicSentinel>()),
  registerMicIndicator: () => () => undefined,
}))

vi.mock('@/components/room-kit/merc-speech', async (importOriginal) => {
  const { heardSpeech } = await import('./merc-spoken.test-fixtures')
  return {
    ...(await importOriginal<typeof Speech>()),
    createMercSpeech: () => heardSpeech().speech,
  }
})

const bench = vi.hoisted(() => ({ capture: null as ExerciseCapture | null }))

vi.mock('@/components/room-kit/useExerciseCapture', async (importOriginal) => {
  const actual = await importOriginal<typeof Capture>()
  return {
    ...actual,
    useExerciseCapture: (
      ...args: Parameters<typeof actual.useExerciseCapture>
    ) => bench.capture ?? actual.useExerciseCapture(...args),
  }
})

let view: RenderedShell | null = null
let shell: (() => void) | null = null

const q = (id: string): HTMLElement | null =>
  view?.container.querySelector(`[data-testid="${id}"]`) ?? null
const beat = (): string | null =>
  q('native-onboarding')?.getAttribute('data-beat') ?? null
const rowAway = (): boolean =>
  q('native-onboarding')?.firstElementChild?.classList.contains(
    rowStyles.away,
  ) === true

/** One note and both slides, E2 to G4: the range has locked. */
async function singRange(onRange?: () => void): Promise<void> {
  const s = stand()
  bench.capture = s.capture
  createRoot((dispose) => {
    shell = dispose
    installNativeOnboarding()
  })
  openOnboarding()
  view = renderShell(() => (
    <>
      <NativeOnboarding />
      <AccountOfferSheet />
    </>
  ))
  await vi.dynamicImportSettled()
  q('onboarding-mic')?.click()
  await settle()
  s.frames = noteTake(220)
  flushFrame()
  vi.advanceTimersByTime(MOMENT_MS)
  await settle()
  expect(beat()).toBe('range')
  onRange?.()
  s.frames = slideWindow(52, 40)
  flushFrame()
  s.frames = slideWindow(45, 67)
  flushFrame()
}

/** The range's moment is over: the reveal. */
async function onToReveal(): Promise<void> {
  vi.advanceTimersByTime(RANGE_MOMENT_MS)
  await settle()
  expect(beat()).toBe('reveal')
}

// Compiled on the first ask, which can take longer than a case waits.
beforeAll(async () => {
  await import('@/components/twin-reveal/TwinReveal')
})

beforeEach(() => {
  vi.useFakeTimers({
    toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'],
  })
  pretendCanvas()
  resetReveals()
  merc.paused = false
  loader.fetches = 0
  stubFrames()
  localStorage.clear()
  window.location.hash = ''
  resetOnboardingFlagForTests()
  settleOnboarding(false)
})

afterEach(() => {
  view?.unmount()
  view = null
  resetRunShell()
  shell?.()
  shell = null
  bench.capture = null
  vi.advanceTimersByTime(LEAVE_MS)
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.useRealTimers()
  setOnboardingShown(false)
  resetRoomArrivalHolds()
  forgetAccountOffer()
  resetSignIn()
  resetVoiceprintAsk()
  localStorage.clear()
  resetOnboardingFlagForTests()
})

describe('the card that turns, in the first run', () => {
  it('has its code with the range, is printed as that locks, and is the one that comes up', async () => {
    await singRange(() => {
      expect(loader.fetches).toBe(1)
      expect(reveals).toHaveLength(0)
    })
    await vi.waitFor(() => expect(reveals).toHaveLength(1))
    expect(reveals[0].stage).toBeNull()

    await onToReveal()

    await vi.waitFor(() => expect(reveals[0].stage).not.toBeNull())
    expect(reveals).toHaveLength(1)
  })

  it('has the row out of its way while it turns, and Merc, who would draw behind it, until it is left', async () => {
    await singRange()
    expect(rowAway()).toBe(false)
    expect(merc.paused).toBe(false)

    await onToReveal()
    await vi.waitFor(() => expect(reveals[0].stage).not.toBeNull())
    expect(rowAway()).toBe(true)
    expect(merc.paused).toBe(true)

    reveals[0].land()
    expect(rowAway()).toBe(false)
    expect(merc.paused).toBe(true)

    q('onboarding-find-range')?.click()
    await settle()
    expect(beat()).toBe('range')
    expect(merc.paused).toBe(false)
  })

  it('gives both back at once where no card comes', async () => {
    fakeWorld.kind = 'none'
    await singRange()
    await onToReveal()
    await vi.waitFor(() => expect(q('onboarding-card')).not.toBeNull())
    expect(rowAway()).toBe(false)
    expect(merc.paused).toBe(false)
  })
})
