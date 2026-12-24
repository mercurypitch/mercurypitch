// ============================================================
// The onboarding on a phone that cannot draw Merc: his still in every beat
// ============================================================
//
// A phone that fails the graphics check (gpu-gate.ts) has a stage that says
// so as it mounts, as the real one does (stage.ts onFailure). Every beat
// that has Merc then shows his still in his place, with his line beside or
// over it, and never an empty spotlight. The beats run on the stand-in
// capture (onboarding-capture.test-fixtures), as in the layer's own suite.

import { createRoot } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Speech from '@/components/room-kit/merc-speech'
import type * as Capture from '@/components/room-kit/useExerciseCapture'
import type { ExerciseCapture } from '@/components/room-kit/useExerciseCapture'
import type * as Funnel from '@/features/onboarding/funnel'
import type { MercState } from '@/lib/merc/constants'
import type * as MicSentinel from '@/lib/mic-sentinel'
import { resetRoomArrivalHolds } from '@/stores/native-shell-store'
import { legendStill } from '../shell/legend/legend-stills'
import type * as Wiring from '../shell/premium-exercise-wiring'
import type { RenderedShell } from '../shell/render-for-test'
import { renderShell } from '../shell/render-for-test'
import { resetRunShell, setOnboardingShown } from '../shell/run-shell-store'
import { forgetAccountOffer } from '../shell/settings/account-offer'
import { AccountOfferSheet } from '../shell/settings/AccountOffer'
import { resetSignIn } from '../shell/settings/sign-in-state'
import { resetVoiceprintAsk } from '../shell/settings/voiceprint-ask'
import { MOMENT_MS, RANGE_MOMENT_MS } from './moment'
import { NativeOnboarding, SKIP_BEAT_MS } from './NativeOnboarding'
import type { Stand } from './onboarding-capture.test-fixtures'
import { flushFrame, noteTake, settle, stand, stubFrames, tapSkip, } from './onboarding-capture.test-fixtures'
import { ONBOARDING_COPY } from './onboarding-copy'
import { resetOnboardingFlagForTests, settleOnboarding, } from './onboarding-flag'
import { installNativeOnboarding, LEAVE_MS, openOnboarding, } from './onboarding-layer'
import { slideWindow } from './range-frames.test-fixtures'
import { GREET_MS } from './useFirstNote'

vi.mock('@/lib/haptics', () => ({
  haptics: {
    tapLight: () => undefined,
    tapMedium: () => undefined,
    tapHeavy: () => undefined,
    success: () => undefined,
    warning: () => undefined,
    error: () => undefined,
    selection: () => undefined,
  },
}))

// No WebGL2 here: the stage says so as it mounts, and draws nothing.
vi.mock('@/lib/merc/stage', () => ({
  mountMercStage: (
    _host: HTMLElement,
    options: { onFailure?: (reason: string) => void },
  ) => {
    options.onFailure?.('WebGL2 is drawn on the CPU here')
    return {
      ok: false,
      setState: () => undefined,
      setVoice: () => undefined,
      setPaused: () => undefined,
      setStill: () => undefined,
      destroy: () => undefined,
    }
  },
}))

vi.mock('../shell/premium-exercise-wiring', async (importOriginal) => {
  const { pushScreen } = await import('../shell/run-shell-store')
  return {
    ...(await importOriginal<typeof Wiring>()),
    openPremiumExercise: () => pushScreen('warm-up'),
  }
})

vi.mock('@/features/onboarding/funnel', async (importOriginal) => ({
  ...(await importOriginal<typeof Funnel>()),
  trackNativeOnboarding: () => undefined,
}))

vi.mock('@/lib/mic-sentinel', async (importOriginal) => ({
  ...(await importOriginal<typeof MicSentinel>()),
  registerMicIndicator: () => () => undefined,
}))

// Nothing of his sounds here.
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

function mount(): Stand {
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
  return s
}

beforeEach(() => {
  vi.useFakeTimers({
    toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'],
  })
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
  vi.useRealTimers()
  setOnboardingShown(false)
  resetRoomArrivalHolds()
  forgetAccountOffer()
  resetSignIn()
  resetVoiceprintAsk()
  localStorage.clear()
  resetOnboardingFlagForTests()
})

const q = (id: string): HTMLElement | null =>
  view?.container.querySelector(`[data-testid="${id}"]`) ?? null
const beat = (): string | null =>
  q('native-onboarding')?.getAttribute('data-beat') ?? null

/**
 * Merc as the beat on screen shows him: his still, for the pose he is in,
 * inside the beat's own place for him, and his line on screen with him.
 */
function stillWithLine(line: string): void {
  const box = q('onboarding-merc')
  expect(box?.getAttribute('data-presence')).toBe('still')
  const pose = box?.getAttribute('data-merc-state') as MercState
  expect(q('onboarding-merc-still')?.getAttribute('src')).toBe(
    legendStill(pose),
  )
  // In the beat drawn, not left behind in an old one.
  expect(q('native-onboarding')?.contains(box ?? null)).toBe(true)
  expect(q('onboarding-line')?.textContent).toBe(line)
}

describe('the onboarding where Merc cannot be drawn', () => {
  it('shows his still with his line on the first note, the range and the reveal', async () => {
    const s = mount()
    // His stage's chunk in, and its word that it cannot draw him.
    await vi.dynamicImportSettled()
    vi.advanceTimersByTime(GREET_MS)
    expect(beat()).toBe('first-note')
    stillWithLine(ONBOARDING_COPY.ask)

    q('onboarding-mic')?.click()
    await settle()
    s.frames = noteTake(220)
    flushFrame()
    expect(q('onboarding-note')).not.toBeNull()
    stillWithLine(q('onboarding-said')?.textContent ?? '')

    vi.advanceTimersByTime(MOMENT_MS)
    await settle()
    expect(beat()).toBe('range')
    stillWithLine(ONBOARDING_COPY.slideDown)

    s.frames = slideWindow(52, 40)
    flushFrame()
    s.frames = slideWindow(45, 67)
    flushFrame()
    vi.advanceTimersByTime(RANGE_MOMENT_MS)
    await settle()
    expect(beat()).toBe('reveal')
    stillWithLine(ONBOARDING_COPY.voiceprint)
  })

  it('shows his still with his line on the sung line and the last beat', async () => {
    const s = mount()
    await vi.dynamicImportSettled()
    q('onboarding-mic')?.click()
    await settle()
    s.frames = noteTake(220)
    flushFrame()
    vi.advanceTimersByTime(MOMENT_MS)
    await settle()
    tapSkip()
    vi.advanceTimersByTime(SKIP_BEAT_MS)
    await settle()

    expect(beat()).toBe('line')
    const line = q('onboarding-line')?.textContent ?? ''
    expect(line).not.toBe('')
    stillWithLine(line)

    tapSkip()
    await settle()
    expect(beat()).toBe('next')
    stillWithLine(ONBOARDING_COPY.nextSays)
  })
})
