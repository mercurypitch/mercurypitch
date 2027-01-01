// ============================================================
// The layer's last beats: the sung line (8), the Cloud offer (9), the doors
// ============================================================
//
// The layer as the shell mounts it, on a stand-in capture and a clock that
// stands at zero, with Merc's call reduced to when its notes fall. The
// Cloud offer is its store (cloud-offer-store.ts): the shell draws the
// sheet, and the layer only answers to whether it is up. The server and
// the singer's identity are stood in for, so the asks before the offer
// can be counted. Every way past the line comes to the last beat, whose
// three doors are where the onboarding lands (NextView.dom.test.tsx has
// what each door says).

import type { JSX } from 'solid-js'
import { createRoot } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Speech from '@/components/room-kit/merc-speech'
import type * as Capture from '@/components/room-kit/useExerciseCapture'
import type { ExerciseCapture } from '@/components/room-kit/useExerciseCapture'
import { CaptureError } from '@/components/room-kit/useExerciseCapture'
import { setAuthToken } from '@/db/services/user-service'
import type { CallVoice } from '@/features/echo/merc-call'
import type * as Songs from '@/features/karaoke-room/karaoke-songs'
import type { KaraokeSongs } from '@/features/karaoke-room/karaoke-songs'
import type * as Funnel from '@/features/onboarding/funnel'
import type * as Analytics from '@/lib/analytics'
import type * as MicSentinel from '@/lib/mic-sentinel'
import type { PitchFrame } from '@/lib/pitch-f0-stream'
import { RESPONSE_GATE_SECONDS } from '@/lib/sequence/sequence-engine'
import type { KaraokeSubscriptionApi } from '@/stores/native-shell-store'
import { registerShellApi, resetRoomArrivalHolds, } from '@/stores/native-shell-store'
import type * as Wiring from '../shell/premium-exercise-wiring'
import type { RenderedShell } from '../shell/render-for-test'
import { renderShell } from '../shell/render-for-test'
import { onboardingShown, pushed, resetRunShell, setOnboardingShown, } from '../shell/run-shell-store'
import { KEEP } from '../shell/settings/account-copy'
import { forgetAccountOffer, keepArrival, offerOpen, openKeep, } from '../shell/settings/account-offer'
import { AccountOfferSheet } from '../shell/settings/AccountOffer'
import { resetSignIn, signInOpen } from '../shell/settings/sign-in-state'
import { resetVoiceprintAsk } from '../shell/settings/voiceprint-ask'
import { performBack } from '../shell/shell-navigation'
import { COUNT_IN_SEC, COUNT_LEAD_SEC } from './line-count'
import type { HeardSpeech } from './merc-spoken.test-fixtures'
import { RECORDED } from './merc-spoken.test-fixtures'
import { MOMENT_MS, RANGE_MOMENT_MS } from './moment'
import { NativeOnboarding, SKIP_BEAT_MS } from './NativeOnboarding'
import type { Stand } from './onboarding-capture.test-fixtures'
import { flushFrame, noteTake, settle, stand, stubFrames, tapSkip, } from './onboarding-capture.test-fixtures'
import { lineScoreText, ONBOARDING_COPY } from './onboarding-copy'
import { ONBOARDING_KEY, resetOnboardingFlagForTests, settleOnboarding, } from './onboarding-flag'
import { installNativeOnboarding, LEAVE_MS, onboardingExit, openOnboarding, } from './onboarding-layer'
import { OFFER_GROUP_KEY, OFFER_SHOWN_KEY, resetOnboardingOfferForTests, } from './onboarding-offer'
import { slideWindow } from './range-frames.test-fixtures'
import type { TimedNote } from './sung-line'
import { LINE, lineNotes } from './sung-line'
import { TURN_TAIL_SEC } from './useLine'

vi.mock('@/lib/merc/stage', () => ({
  mountMercStage: () => ({
    ok: false,
    setState: () => undefined,
    setVoice: () => undefined,
    setPaused: () => undefined,
    setStill: () => undefined,
    destroy: () => undefined,
  }),
}))

// The landing's push, without the art its tap starts loading (the wiring's
// own test has that).
vi.mock('../shell/premium-exercise-wiring', async (importOriginal) => {
  const { pushScreen } = await import('../shell/run-shell-store')
  return {
    ...(await importOriginal<typeof Wiring>()),
    openPremiumExercise: () => pushScreen('warm-up'),
  }
})

// The counts (S7b §7), heard on their way: the onboarding's own, and the
// app's, which the Cloud offer's are.
const funnel = vi.hoisted(() => ({ sent: [] as string[], app: [] as string[] }))

vi.mock('@/features/onboarding/funnel', async (importOriginal) => ({
  ...(await importOriginal<typeof Funnel>()),
  trackNativeOnboarding: (event: string) => funnel.sent.push(event),
}))

vi.mock('@/lib/analytics', async (importOriginal) => ({
  ...(await importOriginal<typeof Analytics>()),
  trackEvent: (event: string) => funnel.app.push(event),
}))

vi.mock('@/lib/mic-sentinel', async (importOriginal) => ({
  ...(await importOriginal<typeof MicSentinel>()),
  registerMicIndicator: () => () => undefined,
}))

/** What he was asked to say aloud, and what he is saying: nothing sounds. */
const aloud = vi.hoisted(() => ({ heard: null as HeardSpeech | null }))

vi.mock('@/components/room-kit/merc-speech', async (importOriginal) => {
  const { heardSpeech } = await import('./merc-spoken.test-fixtures')
  return {
    ...(await importOriginal<typeof Speech>()),
    createMercSpeech: () => {
      const heard = heardSpeech()
      aloud.heard = heard
      return heard.speech
    },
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

/** Merc's call, minus the sound: the notes he sang, and when they fall. */
const voice = vi.hoisted(() => ({ sung: [] as number[][] }))

vi.mock('@/features/echo/merc-sampler', async (importOriginal) => {
  const { callTimes } = await import('@/features/echo/merc-call')
  const call: CallVoice = {
    sing: (_ctx, notes, startAt) => {
      voice.sung.push(notes.map((note) => note.midi))
      return { ...callTimes(notes, startAt), stop: () => undefined }
    },
  }
  return {
    ...(await importOriginal<Record<string, unknown>>()),
    MERC_CALL: call,
    preloadMercVoice: async () => Promise.resolve(null),
  }
})

// A build with Cloud, as the store build is, until a case turns it off
// (MERCURYPITCH_OFF=KARAOKE_IMPORT, Cloud's fallback).
const build = vi.hoisted(() => ({ cloud: true }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  // The Warm-up's door, on the last beat.
  PREMIUM_EXERCISES: true,
  get KARAOKE_IMPORT() {
    return build.cloud
  },
}))

/** The singer's identity, made before the offer asks the server. */
const identity = vi.hoisted(() => ({
  made: 0,
  hold: null as Promise<void> | null,
}))
vi.mock('@/db/services/singer-identity', () => ({
  ensureSingerIdentity: vi.fn(async () => {
    identity.made += 1
    if (identity.hold !== null) await identity.hold
    return true
  }),
}))

/** What the server says of the singer's songs when it is asked. */
const server = vi.hoisted(() => ({ next: null as KaraokeSongs | null }))
vi.mock('@/features/karaoke-room/karaoke-songs', async (importOriginal) => {
  const actual = await importOriginal<typeof Songs>()
  return {
    ...actual,
    refreshKaraokeSongs: vi.fn(async () => {
      if (server.next !== null) actual.resetKaraokeSongsForTests(server.next)
      return Promise.resolve(actual.karaokeSongs())
    }),
  }
})

import { BEFORE_OFFER_MS, closeCloudOffer, cloudOffer, cloudOfferGuest, cloudOfferOpen, resetCloudOfferForTests, returnToCloudOffer, setCloudOfferAside, } from '@/features/karaoke-room/cloud-offer-store'
import { resetKaraokeSongsForTests } from '@/features/karaoke-room/karaoke-songs'
import { notePlan } from '@/features/karaoke-room/plan-note'

const free: KaraokeSongs = {
  left: 0,
  subscribed: false,
  renewsAt: null,
  perPeriod: 20,
}

/** A clock that stands at zero, with no output latency. */
const CLOCK = {
  currentTime: 0,
  outputLatency: 0,
  baseLatency: 0,
} as unknown as AudioContext

/** The Rooms home, the alley, as the hash router names it. */
const ALLEY = '#/home'

/** Merc's call starts this far in: Echo's lead. */
const LEAD = 0.35
/** Merc's call is over, and the gate after it. */
const TURN_AT = LEAD + LINE.seconds + RESPONSE_GATE_SECONDS
/** And the singer counted in. */
const FIRST_NOTE = TURN_AT + COUNT_LEAD_SEC + COUNT_IN_SEC

let view: RenderedShell | null = null
let shell: (() => void) | null = null
let unregisterStore: (() => void) | null = null

/** jsdom's own: none, so a swap cuts unless a case stands one in. */
const ANIMATE = Element.prototype.animate

/**
 * A WebView with View Transitions: element.animate, and a transition whose
 * update waits for the frame the case draws with the returned call.
 */
function standInViewTransitions(): () => void {
  const updates: (() => void)[] = []
  const never = new Promise<void>(() => undefined)
  Element.prototype.animate = function animate(): Animation {
    return { finished: never, cancel: () => undefined } as unknown as Animation
  }
  Object.defineProperty(document, 'startViewTransition', {
    configurable: true,
    value: (update: () => void) => {
      updates.push(update)
      return {
        ready: Promise.resolve(),
        updateCallbackDone: Promise.resolve(),
        finished: never,
      }
    },
  })
  return () => {
    for (const update of updates.splice(0)) update()
  }
}

/** A store here, with the month's plan to sell at its own price. */
function store(
  overrides: Partial<KaraokeSubscriptionApi> = {},
): KaraokeSubscriptionApi {
  return {
    subscribe: async () => Promise.resolve('cancelled' as const),
    restore: async () => Promise.resolve('nothing' as const),
    offer: async () =>
      Promise.resolve({
        priceText: '\u20ac4.99',
        title: 'Mercury Pitch Cloud',
      }),
    ...overrides,
  }
}

/** The shell's API, with `api` as its store (or none at all). */
function withStore(api: KaraokeSubscriptionApi | null): void {
  unregisterStore?.()
  unregisterStore =
    api === null
      ? null
      : registerShellApi({ pushSettings: vi.fn(), karaokeSubscription: api })
}

/** The onboarding up, on a stand-in capture with a clock, Keep beside it. */
function mount(): Stand {
  const s = stand()
  s.capture.audio = async () => Promise.resolve(CLOCK)
  bench.capture = s.capture
  createRoot((dispose) => {
    shell = dispose
    installNativeOnboarding()
  })
  openOnboarding()
  view = renderShell(
    (): JSX.Element => (
      <>
        <NativeOnboarding />
        <AccountOfferSheet />
      </>
    ),
  )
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
  resetOnboardingOfferForTests()
  resetCloudOfferForTests()
  resetKaraokeSongsForTests(free)
  // The nine installs in ten that are offered beat 9; a walk seeds it so.
  localStorage.setItem(OFFER_GROUP_KEY, 'offer')
  voice.sung.length = 0
  identity.made = 0
  identity.hold = null
  server.next = null
  funnel.sent = []
  funnel.app = []
  // A store with the plan priced, as beat 9 needs; a case may take it away.
  withStore(store())
})

afterEach(() => {
  build.cloud = true
  withStore(null)
  Element.prototype.animate = ANIMATE
  Reflect.deleteProperty(document, 'startViewTransition')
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
  setAuthToken(null)
  resetCloudOfferForTests()
  resetOnboardingOfferForTests()
  localStorage.clear()
  resetOnboardingFlagForTests()
})

const layer = (): HTMLElement | null =>
  view?.container.querySelector('[data-testid="native-onboarding"]') ?? null
const q = (id: string): HTMLElement | null =>
  view?.container.querySelector(`[data-testid="${id}"]`) ?? null
/** Keep is portalled to the document, as the shell's sheets are. */
const k = (id: string): HTMLElement | null =>
  document.querySelector<HTMLElement>(`[data-testid="${id}"]`)
const said = (): string | null => q('onboarding-said')?.textContent ?? null
const beat = (): string | null => layer()?.getAttribute('data-beat') ?? null

/** Inert, or inside something inert (Solid sets the property only). */
function outOfReach(element: HTMLElement | null): boolean {
  for (let at = element; at !== null; at = at.parentElement) {
    if (at.inert) return true
  }
  return false
}

/** A token for an account of `provider`'s, signed in on this phone. */
function token(provider: string): string {
  const body = btoa(
    JSON.stringify({
      sub: 'user-1',
      provider,
      exp: Math.floor(Date.now() / 1000) + 3600,
    }),
  )
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
  return `header.${body}.signature`
}

/** Back, as the phone's own button and swipe send it. */
const back = (): string =>
  performBack({
    canGoBack: false,
    back: () => undefined,
    minimize: () => undefined,
  })

/**
 * Back, then Yes, skip: the onboarding's Not now from any beat, and the
 * question it asks first while the voiceprint is still to come, answered.
 */
function notNowAndSkip(): void {
  back()
  expect(document.querySelector('[role="alertdialog"]')).not.toBeNull()
  k('confirm-delete')?.click()
}

/** One note sung and named, its moment still to pass. */
async function nameNote(s: Stand): Promise<void> {
  q('onboarding-mic')?.click()
  await settle()
  s.frames = noteTake(220)
  flushFrame()
  expect(q('onboarding-note')).not.toBeNull()
}

/** One note, and its moment: the range, listening. */
async function toRange(s: Stand): Promise<void> {
  await nameNote(s)
  vi.advanceTimersByTime(MOMENT_MS)
  await settle()
  expect(beat()).toBe('range')
}

/** Both slides: a range is measured, E2 to G4, and its moment: the reveal. */
async function slideBoth(s: Stand): Promise<void> {
  await settle()
  s.frames = slideWindow(52, 40)
  flushFrame()
  s.frames = slideWindow(45, 67)
  flushFrame()
  vi.advanceTimersByTime(RANGE_MOMENT_MS)
  await settle()
  expect(beat()).toBe('reveal')
}

/** One note, the range skipped, and Merc's word: the line. */
async function skipRange(s: Stand): Promise<void> {
  await toRange(s)
  tapSkip()
  vi.advanceTimersByTime(SKIP_BEAT_MS)
  await settle()
}

/** One note, the range (E2 to G4), the reveal, and its button. */
async function measureRange(s: Stand): Promise<void> {
  await toRange(s)
  await slideBoth(s)
  q('onboarding-continue')?.click()
  await settle()
}

const hz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12)

/** The mic's frames to `until`, 100 a second: `notes` sung on pitch. */
function take(until: number, notes: readonly TimedNote[]): PitchFrame[] {
  const frames: PitchFrame[] = []
  for (let i = 0; i / 100 <= until; i++) {
    const t = i / 100
    const on = notes.find((note) => t >= note.from && t < note.to)
    frames.push(
      on === undefined
        ? { t, f0: 0, conf: 0, rms: 0.002 }
        : { t, f0: hz(on.midi), conf: 0.95, rms: 0.1 },
    )
  }
  return frames
}

/** Promises a few hops deep answered: the price, then the asks before the offer. */
async function settleAll(): Promise<void> {
  for (let i = 0; i < 10; i++) await settle()
}

/**
 * The line from `tonic`: the mic tapped, Merc's call through, then the
 * singer's turn sung on pitch to `until` on the line's clock (its end by
 * default), a screen frame drawn at each.
 */
async function singLine(
  s: Stand,
  tonic = 60,
  until = Number.POSITIVE_INFINITY,
): Promise<void> {
  q('onboarding-mic')?.click()
  // The mic's answer, then the clock's.
  await settle()
  await settle()
  const turn = lineNotes(tonic, FIRST_NOTE)
  const end = turn[turn.length - 1].to + TURN_TAIL_SEC
  const frames = take(end, turn)
  s.frames = frames.filter((frame) => frame.t <= TURN_AT)
  flushFrame()
  s.frames = frames.filter((frame) => frame.t <= until)
  flushFrame()
  await settle()
}

/** The rest of the singer's turn, to its end, after singLine stopped short. */
async function finishLine(s: Stand, tonic = 60): Promise<void> {
  const turn = lineNotes(tonic, FIRST_NOTE)
  s.frames = take(turn[turn.length - 1].to + TURN_TAIL_SEC, turn)
  flushFrame()
  await settle()
}

/** Continue on the line, and the asks before the offer answered. */
async function continueLine(): Promise<void> {
  q('onboarding-continue')?.click()
  await settleAll()
}

/** How often the onboarding was counted done. */
const doneCount = (): number =>
  funnel.sent.filter((event) => event === 'native_onboarding_done').length

/** And how often as a Not now. */
const notNowCount = (): number =>
  funnel.sent.filter((event) => event === 'native_onboarding_not_now').length

/** The end counted once: done with the line sung, a Not now with it skipped. */
function expectCounted(line: 'sung' | 'unsung'): void {
  expect({ done: doneCount(), notNow: notNowCount() }).toEqual(
    line === 'sung' ? { done: 1, notNow: 0 } : { done: 0, notNow: 1 },
  )
}

/**
 * The last beat is up: the onboarding over for good and counted once, by
 * whether the line was sung, the layer still here, and nothing over it.
 */
function expectNext(line: 'sung' | 'unsung' = 'sung'): void {
  expect(beat()).toBe('next')
  expect(onboardingShown()).toBe(true)
  expect(localStorage.getItem(ONBOARDING_KEY)).toBe('done')
  expectCounted(line)
  expect(offerOpen()).toBe(false)
  expect(cloudOfferOpen()).toBe(false)
  expect(pushed()).toBeNull()
}

describe('beat 8, the sung line', () => {
  it("comes straight after Merc's word on a skipped range, sung from C4", async () => {
    const s = mount()
    await skipRange(s)
    // Keep waits until after the line: an account asked for after one
    // note sung is asked for too early.
    expect(offerOpen()).toBe(false)

    expect(beat()).toBe('line')
    expect(layer()?.getAttribute('aria-label')).toBe(ONBOARDING_COPY.lineTitle)
    expect(said()).toBe(ONBOARDING_COPY.lineAsk)
    await singLine(s)
    expect(voice.sung).toEqual([[60, 62, 64, 67, 65, 64, 62, 64, 62, 60]])
    expect(q('onboarding-sung-score')?.textContent).toBe(lineScoreText(10, 10))
  })

  it('is sung in the key of the range the reveal showed', async () => {
    setAuthToken(token('google'))
    const s = mount()
    await measureRange(s)
    expect(beat()).toBe('line')

    // A little under the middle of E2 to G4 as the exercises read it
    // (practiceRange: F#2 to F#4): D3.
    await singLine(s, 50)

    expect(voice.sung[0][0]).toBe(50)
    expect(q('onboarding-sung-score')?.textContent).toBe(lineScoreText(10, 10))
  })

  it('asks nothing of the server until its score shows', async () => {
    setAuthToken(token('apple'))
    const s = mount()
    await skipRange(s)

    // Merc's call, and the singer half way through the line.
    await singLine(s, 60, FIRST_NOTE + 3)
    const duringTheLine = identity.made
    await finishLine(s)
    await settleAll()

    expect(duringTheLine).toBe(0)
    expect(q('onboarding-sung-score')?.getAttribute('data-shown')).toBe('on')
    expect(identity.made).toBe(1)
  })

  it("shuts its mic in the tap when Skip is tapped mid-line, then the end's offer comes, and no Keep", async () => {
    const s = mount()
    await skipRange(s)
    await singLine(s, 60, FIRST_NOTE + 2)
    const singing = q('onboarding-mic')?.getAttribute('data-state')
    const released = s.calls.release

    tapSkip()
    const shut = s.calls.release
    await settleAll()

    // Shut in the tap; the offer comes once the asks have answered. A line
    // left unsung is past, not a way out: nothing asks for an account on it.
    expect(singing).toBe('sing')
    expect(shut).toBeGreaterThan(released)
    expect(offerOpen()).toBe(false)
    expect(cloudOffer()?.source).toBe('onboarding')
    // Counted in the tap: an app closed on the offer never comes back to it.
    expectCounted('unsung')
    closeCloudOffer('not-now')
    await settle()
    expectNext('unsung')
  })

  it('counts a line sung once as finished, though Skip cuts the next go short', async () => {
    localStorage.setItem(OFFER_GROUP_KEY, 'holdout')
    setAuthToken(token('google'))
    const s = mount()
    await skipRange(s)
    await singLine(s)
    q('onboarding-sung-again')?.click()
    await settle()
    await settle()
    expect(q('onboarding-sung-score')).toBeNull()

    tapSkip()
    await settleAll()

    expectNext('sung')
  })

  it('goes straight on to the last beat from Skip where there is no offer to make', async () => {
    localStorage.setItem(OFFER_GROUP_KEY, 'holdout')
    const s = mount()
    await skipRange(s)

    tapSkip()

    // In the tap: no word of "are you sure", no wait on a server.
    expect(document.querySelector('[role="alertdialog"]')).toBeNull()
    expectNext('unsung')
    await settleAll()
    expectNext('unsung')
    expect(identity.made).toBe(0)
  })

  it('goes on as Continue does from Skip on a line that has been sung: Keep first', async () => {
    const s = mount()
    await skipRange(s)
    await singLine(s)

    tapSkip()
    await settleAll()

    expect(beat()).toBe('keep')
    expect(k('account-offer')?.dataset.variant).toBe('progress')
  })

  it('goes on the same way from Skip in another go at it: its mic shut, Keep, then the offer', async () => {
    const s = mount()
    let answer = (): void => undefined
    identity.hold = new Promise<void>((resolve) => {
      answer = resolve
    })
    await skipRange(s)
    await singLine(s)
    q('onboarding-sung-again')?.click()
    await settle()
    await settle()
    const released = s.calls.release

    tapSkip()
    const shut = s.calls.release
    await settleAll()

    expect(shut).toBeGreaterThan(released)
    expect(beat()).toBe('keep')
    expect(k('account-offer')?.dataset.variant).toBe('progress')
    k('keep-not-now')?.click()
    await settleAll()
    // Left in that go, the line has a mic to tap and no Continue to show
    // working: out of reach while the asks are out, and nothing read.
    expect(beat()).toBe('line')
    expect(outOfReach(q('onboarding-mic'))).toBe(true)
    expect(said()).toBe('')
    answer()
    await settleAll()
    expect(cloudOffer()?.source).toBe('onboarding')
    closeCloudOffer('not-now')
    await settle()
    expectNext('sung')
  })

  it('still asks for the account after a go at it the mic was refused for, and makes no offer', async () => {
    const s = mount()
    await skipRange(s)
    await singLine(s)
    s.answer = async () => Promise.reject(new CaptureError('denied'))
    q('onboarding-sung-again')?.click()
    await settle()
    expect(q('onboarding-retry')).not.toBeNull()

    tapSkip()
    await settleAll()
    expect(beat()).toBe('keep')
    k('keep-not-now')?.click()
    await settleAll()

    expectNext('sung')
  })

  it('is finished from Continue without the mic too, once the line has been sung', async () => {
    const s = mount()
    await skipRange(s)
    await singLine(s)
    s.answer = async () => Promise.reject(new CaptureError('denied'))
    q('onboarding-sung-again')?.click()
    await settle()

    q('onboarding-without-mic')?.click()
    await settle()

    expect(onboardingExit()).toBe('without-mic')
    expect(window.location.hash).toBe(ALLEY)
    expectCounted('sung')
  })

  it.each([
    ['its offer once the mic has opened on the line', true],
    ['none while it has not', false],
  ])(
    'makes %s, after a second range the mic was refused for',
    async (_, opens) => {
      const s = mount()
      await toRange(s)
      await slideBoth(s)
      s.answer = async () => Promise.reject(new CaptureError('unavailable'))
      q('onboarding-find-range')?.click()
      await settle()
      expect(q('onboarding-retry')).not.toBeNull()
      // Back to the range they had, and on to the line.
      tapSkip()
      expect(beat()).toBe('reveal')
      tapSkip()
      await settle()
      expect(beat()).toBe('line')
      if (opens) {
        s.answer = async () => Promise.resolve()
        await singLine(s, 60, FIRST_NOTE + 2)
      }

      tapSkip()
      await settleAll()

      expect(cloudOffer()?.source ?? null).toBe(opens ? 'onboarding' : null)
      expectCounted('unsung')
    },
  )

  it('is a finish on Back from its score too, never a Not now', async () => {
    const s = mount()
    await skipRange(s)
    await singLine(s)

    back()
    await settleAll()

    // The way out asks for no account: the end's offer, then the last beat.
    expect(cloudOffer()?.source).toBe('onboarding')
    closeCloudOffer('not-now')
    await settle()
    expectNext('sung')
  })

  it('makes no offer from Skip after the mic was refused on the line (S7b E5)', async () => {
    const s = mount()
    await skipRange(s)
    s.answer = async () => Promise.reject(new CaptureError('denied'))
    q('onboarding-mic')?.click()
    await settle()
    expect(q('onboarding-retry')).not.toBeNull()

    tapSkip()
    await settleAll()

    expect(cloudOfferOpen()).toBe(false)
    expect(identity.made).toBe(0)
    expectNext('unsung')
  })
})

describe('Not now: the Cloud offer when it is due, then the alley (owner, 20 Oct)', () => {
  /** The first note's mic tapped, and refused or failed. */
  async function refuse(
    s: Stand,
    why: 'denied' | 'unavailable',
  ): Promise<void> {
    s.answer = async () => Promise.reject(new CaptureError(why))
    q('onboarding-mic')?.click()
    await settle()
    expect(q('onboarding-retry')).not.toBeNull()
  }

  it('opens the offer from the first note, the layer up under it and Merc by its art', async () => {
    const s = mount()
    await nameNote(s)
    const released = s.calls.release

    notNowAndSkip()
    const shut = s.calls.release
    await settleAll()

    expect(cloudOffer()).toEqual({ source: 'onboarding-exit', view: 'offer' })
    expect(beat()).toBe('offer')
    expect(onboardingShown()).toBe(true)
    // The mic shut in the tap; the offer marked shown; Not now said for good.
    expect(shut).toBeGreaterThan(released)
    expect(localStorage.getItem(OFFER_SHOWN_KEY)).toBe('shown')
    expect(localStorage.getItem(ONBOARDING_KEY)).toBe('done')
    // The sheet's Not now is the way out now, and the sheet says it all.
    expect(outOfReach(q('onboarding-skip'))).toBe(true)
    expect(said()).toBe('')
    expect(layer()?.getAttribute('aria-label')).toBe(ONBOARDING_COPY.title)
    expect((cloudOfferGuest() as HTMLElement | null)?.dataset.testid).toBe(
      'onboarding-merc',
    )
    expect(window.location.hash).toBe('')
  })

  it('closes onto the alley by its own Not now, the onboarding left as Not now, nothing pushed', async () => {
    const s = mount()
    await nameNote(s)
    notNowAndSkip()
    await settleAll()

    closeCloudOffer('not-now')
    await settle()

    expect(onboardingShown()).toBe(false)
    expect(onboardingExit()).toBe('not-now')
    expect(window.location.hash).toBe(ALLEY)
    expect(pushed()).toBeNull()
    expect(cloudOfferGuest()).toBeNull()
  })

  it("takes Back as Not now, its question answered, then Back as the offer's Not now, onto the alley", async () => {
    const s = mount()
    await nameNote(s)

    const first = back()
    await settle()
    const askedFirst = document.querySelector('[role="alertdialog"]') !== null
    k('confirm-delete')?.click()
    await settleAll()
    const offered = cloudOffer()?.source
    const second = back()
    await settle()

    expect(first).toBe('onboarding')
    expect(askedFirst).toBe(true)
    expect(offered).toBe('onboarding-exit')
    expect(second).toBe('sheet')
    expect(cloudOfferOpen()).toBe(false)
    expect(onboardingShown()).toBe(false)
    expect(onboardingExit()).toBe('not-now')
    expect(window.location.hash).toBe(ALLEY)
  })

  it('counts its offer apart from the one at the end, and Not now once', async () => {
    const s = mount()
    await nameNote(s)
    notNowAndSkip()
    await settleAll()
    closeCloudOffer('not-now')
    await settle()

    expect(funnel.app).toEqual(['cloud_view_onboarding_exit'])
    expect(
      funnel.sent.filter((event) => event === 'native_onboarding_not_now'),
    ).toHaveLength(1)
    expect(funnel.sent).not.toContain('native_onboarding_done')
  })

  it('goes straight to the alley for an install held out of it, asking nothing', async () => {
    localStorage.setItem(OFFER_GROUP_KEY, 'holdout')
    const s = mount()
    await nameNote(s)

    notNowAndSkip()

    expect(onboardingShown()).toBe(false)
    expect(window.location.hash).toBe(ALLEY)
    await settleAll()
    expect(cloudOfferOpen()).toBe(false)
    expect(identity.made).toBe(0)
  })

  it('goes straight to the alley where nothing can be bought, asking nothing', async () => {
    withStore(null)
    const s = mount()
    await nameNote(s)

    notNowAndSkip()

    expect(onboardingShown()).toBe(false)
    expect(window.location.hash).toBe(ALLEY)
    await settleAll()
    expect(cloudOfferOpen()).toBe(false)
    expect(identity.made).toBe(0)
  })

  it('goes to the alley without it when the store has no price for the plan', async () => {
    withStore(store({ offer: async () => Promise.resolve(null) }))
    const s = mount()
    await nameNote(s)

    notNowAndSkip()
    await settleAll()

    expect(cloudOfferOpen()).toBe(false)
    expect(onboardingShown()).toBe(false)
    expect(onboardingExit()).toBe('not-now')
    expect(window.location.hash).toBe(ALLEY)
    expect(identity.made).toBe(0)
  })

  it('goes straight to the alley once the offer has been shown on this install', async () => {
    localStorage.setItem(OFFER_SHOWN_KEY, 'shown')
    const s = mount()
    await nameNote(s)

    notNowAndSkip()
    await settleAll()

    expect(cloudOfferOpen()).toBe(false)
    expect(onboardingShown()).toBe(false)
    expect(window.location.hash).toBe(ALLEY)
  })

  it('goes on to the alley without it for a subscriber, once the asks have answered', async () => {
    server.next = { ...free, subscribed: true, left: 20 }
    const s = mount()
    await nameNote(s)

    notNowAndSkip()
    await settleAll()

    expect(identity.made).toBe(1)
    expect(cloudOfferOpen()).toBe(false)
    expect(onboardingShown()).toBe(false)
    expect(onboardingExit()).toBe('not-now')
    expect(window.location.hash).toBe(ALLEY)
  })

  it('never comes after a refused mic (S7b E5)', async () => {
    const s = mount()
    await refuse(s, 'denied')

    tapSkip()
    await settleAll()

    expect(cloudOfferOpen()).toBe(false)
    expect(onboardingShown()).toBe(false)
    expect(window.location.hash).toBe(ALLEY)
    expect(identity.made).toBe(0)
  })

  it('never comes after a mic that would not open (S7b E5)', async () => {
    const s = mount()
    await refuse(s, 'unavailable')

    tapSkip()
    await settleAll()

    expect(cloudOfferOpen()).toBe(false)
    expect(onboardingShown()).toBe(false)
    expect(window.location.hash).toBe(ALLEY)
  })

  it('comes once the mic has been granted after a refusal', async () => {
    const s = mount()
    await refuse(s, 'denied')
    s.answer = async () => Promise.resolve()
    q('onboarding-retry')?.click()
    await settle()
    s.frames = noteTake(220)
    flushFrame()
    expect(q('onboarding-note')).not.toBeNull()

    notNowAndSkip()
    await settleAll()

    expect(cloudOffer()?.source).toBe('onboarding-exit')
  })

  it('leaves at once on a second Not now while the asks are out, and offers nothing after', async () => {
    let answer = (): void => undefined
    identity.hold = new Promise<void>((resolve) => {
      answer = resolve
    })
    const s = mount()
    await nameNote(s)

    notNowAndSkip()
    await settle()
    const busy = q('onboarding-skip')?.getAttribute('aria-busy')
    const beats = q('onboarding-beats')
    const stillUp = onboardingShown()
    // Nothing read out over the way out while its asks are out, and the
    // range does not come over it by itself.
    const quiet = said()
    vi.advanceTimersByTime(MOMENT_MS)
    const stayed = beat()
    tapSkip()
    answer()
    await settleAll()

    expect(busy).toBe('true')
    expect(quiet).toBe('')
    expect(stayed).toBe('first-note')
    expect(outOfReach(beats)).toBe(true)
    expect(stillUp).toBe(true)
    expect(onboardingShown()).toBe(false)
    expect(onboardingExit()).toBe('not-now')
    expect(cloudOfferOpen()).toBe(false)
    expect(window.location.hash).toBe(ALLEY)
  })

  it("brings no Keep after Merc's word on a skip", async () => {
    const s = mount()
    await toRange(s)
    tapSkip()

    back()
    await settleAll()
    vi.advanceTimersByTime(SKIP_BEAT_MS)
    await settle()

    expect(cloudOffer()?.source).toBe('onboarding-exit')
    expect(offerOpen()).toBe(false)
    expect(beat()).toBe('offer')
  })

  it('has the offer back after its free account handed over to Keep, and closes onto the alley with it', async () => {
    const s = mount()
    await nameNote(s)
    notNowAndSkip()
    await settleAll()

    // The offer's "Sign up and confirm your email": it is set aside, and
    // Keep opens in the same tap (ShellCloudOffer.tsx).
    setCloudOfferAside(null)
    openKeep()
    await settle()
    const stayed = onboardingShown()
    k('keep-not-now')?.click()
    await settle()
    // Keep has closed, and the offer is on its way back: the layer waits.
    const waited = onboardingShown()
    await returnToCloudOffer(false)
    await settle()
    const back = cloudOffer()?.source
    closeCloudOffer('not-now')
    await settle()

    expect(stayed).toBe(true)
    expect(waited).toBe(true)
    expect(back).toBe('onboarding-exit')
    expect(onboardingShown()).toBe(false)
    expect(onboardingExit()).toBe('not-now')
    expect(window.location.hash).toBe(ALLEY)
    expect(pushed()).toBeNull()
  })

  it("finishes with the end's offer when Skip comes while Continue waits on the asks", async () => {
    // The line's Continue has finished the onboarding: Skip on it changes
    // nothing about how it ends.
    setAuthToken(token('google'))
    const s = mount()
    await skipRange(s)
    let answer = (): void => undefined
    identity.hold = new Promise<void>((resolve) => {
      answer = resolve
    })
    await singLine(s)
    await continueLine()

    tapSkip()
    await settle()
    const busy = q('onboarding-skip')?.getAttribute('aria-busy')
    answer()
    await settleAll()

    expect(busy).toBe('true')
    expect(cloudOffer()?.source).toBe('onboarding')
    expect(funnel.app).toEqual(['cloud_view_onboarding'])
    closeCloudOffer('not-now')
    await settle()
    expectNext()
  })

  it('waits three seconds in all on a store slow to price the plan, not three for the price and three more', async () => {
    withStore(
      store({
        offer: async () =>
          new Promise((resolve) => {
            setTimeout(() => {
              resolve({ priceText: '\u20ac4.99', title: 'Mercury Pitch Cloud' })
            }, BEFORE_OFFER_MS - 100)
          }),
      }),
    )
    // The server never answers.
    identity.hold = new Promise<void>(() => undefined)
    const s = mount()
    await nameNote(s)

    notNowAndSkip()
    await settleAll()
    vi.advanceTimersByTime(BEFORE_OFFER_MS - 1)
    await settleAll()
    const waiting = cloudOfferOpen()
    vi.advanceTimersByTime(1)
    await settleAll()

    expect(waiting).toBe(false)
    expect(cloudOffer()?.source).toBe('onboarding-exit')
  })

  it("leaves Keep's own Not now going on to the line, after a reveal", async () => {
    const s = mount()
    await measureRange(s)
    expect(beat()).toBe('keep')

    k('keep-not-now')?.click()
    await settle()

    expect(beat()).toBe('line')
    expect(cloudOfferOpen()).toBe(false)
    expect(onboardingShown()).toBe(true)
  })
})

describe("beat 9's price, asked as the onboarding opens", () => {
  it('asks the store for the plan and its price at once, and makes no identity for it', async () => {
    const offer = vi.fn(async () =>
      Promise.resolve({
        priceText: '\u20ac4.99',
        title: 'Mercury Pitch Cloud',
      }),
    )
    withStore(store({ offer }))

    mount()
    await settleAll()

    expect(offer).toHaveBeenCalledTimes(1)
    expect(identity.made).toBe(0)
  })

  it('asks nothing for an install held out of beat 9', async () => {
    localStorage.setItem(OFFER_GROUP_KEY, 'holdout')
    const offer = vi.fn(async () =>
      Promise.resolve({
        priceText: '\u20ac4.99',
        title: 'Mercury Pitch Cloud',
      }),
    )
    withStore(store({ offer }))

    mount()
    await settleAll()

    expect(offer).not.toHaveBeenCalled()
  })
})

describe("after the line's Continue: the onboarding finished, whatever comes after it", () => {
  /** Skip, sing, Continue: Keep after the line is up. */
  async function sungThenKeep(s: Stand): Promise<void> {
    await skipRange(s)
    await singLine(s)
    await continueLine()
    expect(beat()).toBe('keep')
  }

  it('goes back to the line as Keep closes, its Continue working while beat 9 is decided', async () => {
    const s = mount()
    let answer = (): void => undefined
    identity.hold = new Promise<void>((resolve) => {
      answer = resolve
    })
    await sungThenKeep(s)

    k('keep-not-now')?.click()
    await settleAll()

    // The line as it was left, not the empty stage under Keep, its Skip
    // out of reach and nothing read, for as long as the asks were out.
    expect(beat()).toBe('line')
    expect(q('onboarding-continue')?.getAttribute('aria-busy')).toBe('true')
    expect(outOfReach(q('onboarding-skip'))).toBe(false)
    expect(said()).not.toBe('')
    answer()
    await settleAll()
    expect(beat()).toBe('offer')
    expect(cloudOffer()?.source).toBe('onboarding')
  })

  it("finishes on Back from the range Keep's Find your range first runs: counted done, the end's offer, the last beat", async () => {
    const s = mount()
    await sungThenKeep(s)
    k('keep-find-range')?.click()
    await settle()
    expect(beat()).toBe('range')
    const released = s.calls.release

    back()
    const shut = s.calls.release
    await settleAll()

    expect(shut).toBeGreaterThan(released)
    expect(cloudOffer()?.source).toBe('onboarding')
    closeCloudOffer('not-now')
    await settle()
    expectNext()
  })

  it.each(['range', 'reveal'] as const)(
    'takes Back on the %s it brings as finishing too',
    async (where) => {
      const s = mount()
      await sungThenKeep(s)
      k('keep-find-range')?.click()
      await settle()
      if (where === 'reveal') await slideBoth(s)
      expect(beat()).toBe(where)

      back()
      await settleAll()

      expect(cloudOffer()?.source).toBe('onboarding')
      closeCloudOffer('not-now')
      await settle()
      expectNext()
    },
  )

  it('goes on at once, finished, on Skip while the asks are out', async () => {
    const s = mount()
    identity.hold = new Promise<void>(() => undefined)
    await sungThenKeep(s)
    k('keep-find-range')?.click()
    await settle()

    back()
    await settle()
    const stillUp = onboardingShown()
    tapSkip()
    await settleAll()

    expect(stillUp).toBe(true)
    expectNext()
    // The asks have been given up on: whatever they answer, no offer comes
    // over the doors, which are within reach.
    expect(outOfReach(q('onboarding-door-warm-up'))).toBe(false)
  })
})

describe('the last beat: past pitch, and where to go next', () => {
  /** Skip on the range, then on the line or its Continue: the doors, no offer. */
  async function toNext(
    s: Stand,
    line: 'sung' | 'unsung' = 'unsung',
  ): Promise<void> {
    localStorage.setItem(OFFER_GROUP_KEY, 'holdout')
    await skipRange(s)
    if (line === 'sung') {
      setAuthToken(token('google'))
      await singLine(s)
      await continueLine()
    } else {
      tapSkip()
      await settle()
    }
    expectNext(line)
  }

  it('is named, says that pitch is one part, and has no Skip: there is nothing after it', async () => {
    const s = mount()
    await toNext(s)

    expect(layer()?.getAttribute('aria-label')).toBe(ONBOARDING_COPY.nextTitle)
    expect(q('onboarding-title')?.textContent).toBe(ONBOARDING_COPY.nextTitle)
    expect(said()).toBe(ONBOARDING_COPY.nextSays)
    expect(q('onboarding-line')?.textContent).toBe(ONBOARDING_COPY.nextSays)
    expect(outOfReach(q('onboarding-skip'))).toBe(true)
    // The four steps are behind it, and he points the way with no mic open.
    expect(q('onboarding-steps')?.dataset.step).toBe('4')
    expect(q('onboarding-merc')?.dataset.mercState).toBe('point')
    expect(s.capture.held()).toBe(false)
  })

  it('goes where the door says: the Warm-up over the Sing room', async () => {
    const s = mount()
    await toNext(s, 'sung')

    q('onboarding-door-warm-up')?.click()

    expect(onboardingShown()).toBe(false)
    expect(onboardingExit()).toBe('finished')
    expect(pushed()).toBe('warm-up')
    expectCounted('sung')
    expect(funnel.sent.slice(-2)).toEqual([
      'native_onboarding_done',
      'native_onboarding_path_view',
    ])
  })

  it('goes there after a skipped line too, which was never a finish', async () => {
    const s = mount()
    await toNext(s, 'unsung')

    q('onboarding-door-warm-up')?.click()

    expect(onboardingShown()).toBe(false)
    expect(pushed()).toBe('warm-up')
    expectCounted('unsung')
  })

  it.each([
    ['onboarding-door-ear-lab', '#/ear-lab'],
    ['onboarding-door-karaoke', '#/karaoke'],
    ['onboarding-all-rooms', ALLEY],
  ])('goes where the door says: %s to %s', async (door, address) => {
    const s = mount()
    await toNext(s)

    q(door)?.click()

    expect(onboardingShown()).toBe(false)
    expect(onboardingExit()).toBe('finished')
    expect(window.location.hash).toBe(address)
    expect(pushed()).toBeNull()
    expectCounted('unsung')
  })

  it('takes Back to the alley, finished: no question, and never a Not now', async () => {
    const s = mount()
    await toNext(s, 'sung')

    expect(back()).toBe('onboarding')
    await settle()

    expect(document.querySelector('[role="alertdialog"]')).toBeNull()
    expect(onboardingShown()).toBe(false)
    expect(onboardingExit()).toBe('finished')
    expect(window.location.hash).toBe(ALLEY)
    expect(funnel.sent).not.toContain('native_onboarding_not_now')
  })

  it('takes the first door tapped, and no second', async () => {
    const s = mount()
    await toNext(s)

    q('onboarding-door-karaoke')?.click()
    q('onboarding-door-warm-up')?.click()

    expect(window.location.hash).toBe('#/karaoke')
    expect(pushed()).toBeNull()
  })
})

describe('Merc between the beats (beat-swap.ts)', () => {
  it('goes by a View Transition from beat to beat, and by a fade under a sheet', async () => {
    // A phone with an account: the reveal goes straight on to the line.
    setAuthToken(token('google'))
    const draw = standInViewTransitions()
    const s = mount()
    const swap = (): string | null => layer()?.getAttribute('data-swap') ?? null
    await nameNote(s)

    vi.advanceTimersByTime(MOMENT_MS)
    draw()
    await settle()
    const toTheRange = [beat(), swap()]
    s.frames = slideWindow(52, 40)
    flushFrame()
    s.frames = slideWindow(45, 67)
    flushFrame()
    vi.advanceTimersByTime(RANGE_MOMENT_MS)
    draw()
    await settle()
    const toTheReveal = [beat(), swap()]
    // The ladder has become the card: it does not come in a second time.
    const morphed = q('onboarding-card')?.dataset.morphed
    q('onboarding-continue')?.click()
    draw()
    await settle()
    const toTheLine = [beat(), swap()]
    await singLine(s)
    await continueLine()

    expect(toTheRange).toEqual(['range', 'view'])
    expect(toTheReveal).toEqual(['reveal', 'view'])
    expect(morphed).toBe('on')
    expect(toTheLine).toEqual(['line', 'view'])
    expect([beat(), swap()]).toEqual(['offer', 'fade'])
    // From under the offer's sheet, by a fade again: Merc was with it.
    closeCloudOffer('not-now')
    await settle()
    draw()
    await settle()
    expect([beat(), swap()]).toEqual(['next', 'fade'])
    expect(
      q('onboarding-next')?.querySelector('[data-testid="onboarding-merc"]'),
    ).not.toBeNull()
  })
})

describe('Keep after the line, once a range was skipped (beat 7)', () => {
  /** A skipped range, the line sung, and its Continue: Keep. */
  async function keepAfterLine(s: Stand): Promise<void> {
    await skipRange(s)
    await singLine(s)
    await continueLine()
  }

  it("comes on the line's Continue: Save your progress, with Find your range first and no card", async () => {
    const s = mount()
    await keepAfterLine(s)

    expect(beat()).toBe('keep')
    expect(offerOpen()).toBe(true)
    expect(k('account-offer')?.dataset.variant).toBe('progress')
    expect(k('keep-voiceprint')).toBeNull()
    expect(k('keep-find-range')?.textContent).toBe(KEEP.findRange)
    // Done for good at the line's Continue, Keep or no Keep.
    expect(localStorage.getItem(ONBOARDING_KEY)).toBe('done')
    expect(layer()?.getAttribute('aria-label')).toBe(ONBOARDING_COPY.lineTitle)
    expect(said()).toBe('')
    expect(cloudOfferOpen()).toBe(false)
  })

  it('runs the range here from its Find your range first, the mic opened in that tap, then Keep again, then the offer', async () => {
    const s = mount()
    await keepAfterLine(s)
    const acquired = s.calls.acquire

    k('keep-find-range')?.click()

    expect(beat()).toBe('range')
    expect(s.calls.acquire).toBe(acquired + 1)
    expect(said()).toBe(ONBOARDING_COPY.slideDown)
    await slideBoth(s)
    q('onboarding-continue')?.click()
    await settle()
    expect(beat()).toBe('keep')
    expect(k('account-offer')?.dataset.variant).toBe('voiceprint')
    expect(keepArrival()).toBe('reveal')

    k('keep-not-now')?.click()
    await settleAll()

    // Not a second line: the line was sung; on to beat 9.
    expect(beat()).toBe('offer')
    expect(voice.sung).toHaveLength(1)
  })

  it('runs the range from its Find your range first where a View Transition draws it a frame later, and nothing else', async () => {
    const s = mount()
    await keepAfterLine(s)
    const acquired = s.calls.acquire
    const draw = standInViewTransitions()

    k('keep-find-range')?.click()
    // Keep's close is checked once its tap is over, before the frame that
    // draws the range: it must see the range coming, not the end.
    await settleAll()
    draw()
    await settle()

    expect(beat()).toBe('range')
    expect(cloudOfferOpen()).toBe(false)
    expect(onboardingShown()).toBe(true)
    expect(s.calls.acquire).toBe(acquired + 1)
    expect(said()).toBe(ONBOARDING_COPY.slideDown)
  })

  it("brings Keep back from the range's Skip, when Keep ran it", async () => {
    const s = mount()
    await keepAfterLine(s)
    k('keep-find-range')?.click()
    await settle()

    tapSkip()
    // Keep, with its Find your range first, is what comes back.
    expect(said()).toBe(ONBOARDING_COPY.skippedToKeep)
    vi.advanceTimersByTime(SKIP_BEAT_MS)
    await settle()

    expect(beat()).toBe('keep')
    expect(offerOpen()).toBe(true)
    expect(k('account-offer')?.dataset.variant).toBe('progress')
    expect(voice.sung).toHaveLength(1)
  })

  it('stays on Keep while it hands over to the sign-in sheet, and goes on to the end when that closes', async () => {
    const s = mount()
    await keepAfterLine(s)

    k('keep-email')?.click()
    await settle()
    const handedOver = signInOpen()
    const stayed = beat()
    resetSignIn()
    await settleAll()

    expect(handedOver).toBe(true)
    expect(stayed).toBe('keep')
    expect(beat()).toBe('offer')
    expect(voice.sung).toHaveLength(1)
  })

  it('is not asked for on a phone with an account: the line goes on to the end', async () => {
    setAuthToken(token('google'))
    const s = mount()
    await keepAfterLine(s)

    expect(offerOpen()).toBe(false)
    expect(beat()).toBe('offer')
  })

  // maff's iPhone, 1 Jan 2027: signed out and subscribed, a replay offered
  // neither the account nor the plan.
  it('comes on a phone signed out of its account, and no offer after it where the account has the plan', async () => {
    localStorage.setItem('mp:requiresLogin', '1')
    notePlan({ subscribed: true, renewsAt: '2099-01-01T00:00:00.000Z' })
    const s = mount()
    await keepAfterLine(s)
    expect(offerOpen()).toBe(true)

    k('keep-not-now')?.click()
    await settleAll()

    expect(cloudOffer()).toBeNull()
    expect(beat()).toBe('next')
  })

  it('comes on a phone signed out of an account without the plan, then the offer', async () => {
    localStorage.setItem('mp:requiresLogin', '1')
    const s = mount()
    await keepAfterLine(s)
    expect(offerOpen()).toBe(true)

    k('keep-not-now')?.click()
    await settleAll()

    expect(cloudOffer()?.source).toBe('onboarding')
  })
})

describe('beat 9, the Cloud offer', () => {
  it('opens on Continue, a skipped range and all, over the layer, once Keep after the line has closed', async () => {
    const s = mount()
    await skipRange(s)
    await singLine(s)

    await continueLine()
    expect(beat()).toBe('keep')
    k('keep-not-now')?.click()
    await settleAll()

    expect(beat()).toBe('offer')
    expect(cloudOffer()?.source).toBe('onboarding')
    expect(localStorage.getItem(OFFER_SHOWN_KEY)).toBe('shown')
    // The sheet's Not now is the way out, and the sheet says it all.
    expect(outOfReach(q('onboarding-skip'))).toBe(true)
    expect(q('onboarding-offer')).not.toBeNull()
    expect(said()).toBe('')
    expect(onboardingShown()).toBe(true)
    // Merc goes with the offer, small by its art (S7b beat 9): handed to
    // the sheet, and not left on the stage under it.
    expect((cloudOfferGuest() as HTMLElement | null)?.dataset.testid).toBe(
      'onboarding-merc',
    )
    expect(
      q('onboarding-offer')?.querySelector('[data-testid="onboarding-merc"]'),
    ).toBeNull()
  })

  it("goes on to the last beat once the offer's Not now closes it, the onboarding done and Merc back", async () => {
    setAuthToken(token('google'))
    const s = mount()
    await skipRange(s)
    await singLine(s)
    await continueLine()
    expect(beat()).toBe('offer')
    // Done already, and counted: an app closed on the offer never opens the
    // onboarding again, nor comes back to count it.
    expect(localStorage.getItem(ONBOARDING_KEY)).toBe('done')
    expect(doneCount()).toBe(1)

    closeCloudOffer('not-now')
    await settle()

    expectNext()
    expect(cloudOfferGuest()).toBeNull()
    expect(
      q('onboarding-next')?.querySelector('[data-testid="onboarding-merc"]'),
    ).not.toBeNull()
  })

  it("takes Back as the offer's Not now, then goes on to the last beat", async () => {
    setAuthToken(token('google'))
    const s = mount()
    await skipRange(s)
    await singLine(s)
    await continueLine()

    const outcome = back()
    await settle()

    expect(outcome).toBe('sheet')
    expectNext()
  })

  it('stays up while its free account hands over to Keep, then goes on to the last beat', async () => {
    const s = mount()
    await skipRange(s)
    await singLine(s)
    await continueLine()
    k('keep-not-now')?.click()
    await settleAll()

    // The offer's "Sign up and confirm your email": it closes, and Keep
    // opens in the same tap (ShellCloudOffer.tsx).
    closeCloudOffer('done')
    openKeep()
    await settle()
    const stayed = beat()
    k('keep-not-now')?.click()
    await settle()

    expect(stayed).toBe('offer')
    expectNext()
    expect(voice.sung).toHaveLength(1)
  })

  it("runs the range from that Keep's Find your range first, then goes on to the last beat, not to a second line", async () => {
    const s = mount()
    await skipRange(s)
    await singLine(s)
    await continueLine()
    k('keep-not-now')?.click()
    await settleAll()
    closeCloudOffer('done')
    openKeep()
    await settle()

    k('keep-find-range')?.click()
    expect(beat()).toBe('range')
    await slideBoth(s)
    q('onboarding-continue')?.click()
    await settle()
    expect(beat()).toBe('keep')
    k('keep-not-now')?.click()
    await settle()

    expectNext()
    expect(voice.sung).toHaveLength(1)
  })

  it('holds Continue while the asks are out, then opens', async () => {
    setAuthToken(token('google'))
    const s = mount()
    await skipRange(s)
    let answer = (): void => undefined
    identity.hold = new Promise<void>((resolve) => {
      answer = resolve
    })
    await singLine(s)

    await continueLine()
    const busy = q('onboarding-continue')?.getAttribute('aria-busy')
    const before = cloudOfferOpen()
    answer()
    await settleAll()

    expect(busy).toBe('true')
    expect(before).toBe(false)
    expect(beat()).toBe('offer')
  })

  it('is not opened for the install held out: on to the last beat, nothing asked', async () => {
    localStorage.setItem(OFFER_GROUP_KEY, 'holdout')
    setAuthToken(token('google'))
    const s = mount()
    await skipRange(s)
    await singLine(s)

    q('onboarding-continue')?.click()

    // In the tap: with nothing to ask, no button that shows it working.
    expectNext()
    await settleAll()
    expectNext()
    expect(identity.made).toBe(0)
  })

  it('is not opened for a subscriber, once the server has said so: on to the last beat', async () => {
    server.next = { ...free, subscribed: true, left: 20 }
    setAuthToken(token('google'))
    const s = mount()
    await skipRange(s)
    await singLine(s)

    await continueLine()

    expectNext()
    expect(identity.made).toBe(1)
  })

  it('is not opened where nothing can be bought: on to the last beat, nothing asked', async () => {
    withStore(null)
    setAuthToken(token('google'))
    const s = mount()
    await skipRange(s)
    await singLine(s)

    q('onboarding-continue')?.click()

    // In the tap: with nothing to ask, no button that shows it working.
    expectNext()
    await settleAll()
    expectNext()
    expect(identity.made).toBe(0)
  })

  it('is not opened when the store has no price for the plan: on to the last beat', async () => {
    withStore(store({ offer: async () => Promise.resolve(null) }))
    setAuthToken(token('google'))
    const s = mount()
    await skipRange(s)
    await singLine(s)

    await continueLine()

    expectNext()
    expect(identity.made).toBe(0)
  })

  it('is not opened twice on one install: on to the last beat, nothing asked', async () => {
    localStorage.setItem(OFFER_SHOWN_KEY, 'shown')
    setAuthToken(token('google'))
    const s = mount()
    await skipRange(s)
    await singLine(s)

    await continueLine()

    expectNext()
    expect(identity.made).toBe(0)
  })

  it('draws the install its group as the onboarding opens', () => {
    localStorage.removeItem(OFFER_GROUP_KEY)

    mount()

    expect(['offer', 'holdout']).toContain(
      localStorage.getItem(OFFER_GROUP_KEY),
    )
  })
})

describe('what he says aloud from the line on', () => {
  /** The line he is saying, in the words of its recording, or null. */
  const saying = (): string | null => {
    const now = aloud.heard?.now ?? null
    return now === null ? null : RECORDED[now as keyof typeof RECORDED]
  }

  it('is how it went, then nothing under Keep, then the last step', async () => {
    build.cloud = false
    const s = mount()
    await skipRange(s)
    expect(beat()).toBe('line')
    expect(saying()).toBeNull()

    // The singer's turn is theirs: he is silent from the tap to its score.
    await singLine(s, 60, FIRST_NOTE + 3)
    expect(saying()).toBeNull()
    await finishLine(s)
    expect(said()).toBe('All ten. Clean.')
    expect(saying()).toBe(said())

    await continueLine()
    expect(beat()).toBe('keep')
    expect(saying()).toBeNull()
    k('keep-not-now')?.click()
    await settleAll()

    // The headline is his first sentence there, and the bubble the rest.
    expectNext()
    expect(saying()).toBe(
      `${ONBOARDING_COPY.nextTitle}. ${ONBOARDING_COPY.nextSays}`,
    )
    expect(saying()).toContain(said() ?? 'nothing')
  })

  it('is said on a line reached past a skipped range, whose own word he keeps to his bubble', async () => {
    const s = mount()
    await toRange(s)
    tapSkip()
    expect(said()).toBe(ONBOARDING_COPY.skipped)
    expect(saying()).toBeNull()
    vi.advanceTimersByTime(SKIP_BEAT_MS)
    await settle()

    // Nobody sang in the turn: he says so.
    q('onboarding-mic')?.click()
    await settle()
    await settle()
    const silent = lineNotes(60, FIRST_NOTE)
    const end = silent[silent.length - 1].to + TURN_TAIL_SEC
    s.frames = take(TURN_AT, [])
    flushFrame()
    s.frames = take(end, [])
    flushFrame()
    await settle()

    expect(said()).toBe(ONBOARDING_COPY.lineUnheard)
    expect(saying()).toBe(said())
  })
})

describe('beat 9 in a build without Cloud', () => {
  beforeEach(() => {
    build.cloud = false
    localStorage.removeItem(OFFER_GROUP_KEY)
  })

  it('draws no group and asks no price as the onboarding opens', async () => {
    const offer = vi.fn(async () =>
      Promise.resolve({
        priceText: '\u20ac4.99',
        title: 'Mercury Pitch Cloud',
      }),
    )
    withStore(store({ offer }))

    mount()
    await settleAll()

    expect(localStorage.getItem(OFFER_GROUP_KEY)).toBeNull()
    expect(
      funnel.sent.filter((event) =>
        event.startsWith('native_onboarding_group'),
      ),
    ).toEqual([])
    expect(offer).not.toHaveBeenCalled()
  })

  it("goes from the line's Continue to the last beat, nothing offered or asked", async () => {
    setAuthToken(token('google'))
    const s = mount()
    await skipRange(s)
    await singLine(s)

    await continueLine()

    expectNext()
    expect(identity.made).toBe(0)
    expect(funnel.app).toEqual([])
    expect(localStorage.getItem(OFFER_SHOWN_KEY)).toBeNull()
  })

  it('goes from Not now straight to the alley, nothing offered or asked', async () => {
    const s = mount()
    await nameNote(s)

    notNowAndSkip()

    expect(onboardingShown()).toBe(false)
    expect(window.location.hash).toBe(ALLEY)
    await settleAll()
    expect(cloudOfferOpen()).toBe(false)
    expect(identity.made).toBe(0)
    expect(funnel.app).toEqual([])
  })
})

describe('beats 8 and 9, counted (S7b §7)', () => {
  it('counts the line as it shows, once scored, and its band, then Keep, the offer it opens and the end', async () => {
    const s = mount()
    await skipRange(s)
    await singLine(s)
    await continueLine()
    expect(beat()).toBe('keep')
    k('keep-not-now')?.click()
    await settleAll()
    expect(beat()).toBe('offer')
    // Keep after the line is Save your progress, counted on its beat 7.
    expect(funnel.sent).toContain('native_onboarding_keep_view_progress')
    expect(funnel.sent).toContain('native_onboarding_keep_not_now')

    closeCloudOffer('not-now')
    await settle()

    expect(
      funnel.sent.filter((event) => event.startsWith('native_onboarding_line')),
    ).toEqual([
      'native_onboarding_line_view',
      'native_onboarding_line_complete',
      'native_onboarding_line_sung_all',
    ])
    expect(funnel.app).toEqual(['cloud_view_onboarding'])
    expect(funnel.sent.at(-1)).toBe('native_onboarding_done')
  })

  it('counts a line half sung in its band', async () => {
    const s = mount()
    await skipRange(s)
    q('onboarding-mic')?.click()
    await settle()
    await settle()
    // The first five notes on pitch, then nothing to the turn's end.
    const turn = lineNotes(60, FIRST_NOTE)
    const frames = take(
      turn[turn.length - 1].to + TURN_TAIL_SEC,
      turn.slice(0, 5),
    )
    s.frames = frames.filter((frame) => frame.t <= TURN_AT)
    flushFrame()
    s.frames = frames
    flushFrame()
    await settle()
    expect(q('onboarding-sung-score')?.textContent).toBe(lineScoreText(5, 10))

    expect(
      funnel.sent.filter((event) =>
        event.startsWith('native_onboarding_line_sung'),
      ),
    ).toEqual(['native_onboarding_line_sung_4_6'])
  })
})
