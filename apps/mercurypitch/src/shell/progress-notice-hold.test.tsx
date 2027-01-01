// ============================================================
// The earlier-practice notice, and everything it waits for
// ============================================================
//
// The owner's phone, 27 Dec 2026: signed in from the onboarding to an account
// made elsewhere, and the notice came up over the onboarding, which had made
// the page under it inert. It was in plain sight and no tap reached it. The
// real notice and the real hold, over the shell's own signals.

import { cleanup, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const ids = vi.hoisted(() => ({
  device: 'device-a',
  account: 'account-b',
  version: (() => 0) as () => number,
}))
vi.mock('@/db/services/user-service', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getDeviceId: () => ids.device,
  getUserId: () => ids.account,
  authVersion: () => ids.version(),
}))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  KARAOKE_IMPORT: true,
}))

const session = vi.hoisted(() => ({ held: false }))
vi.mock('@/db/services/auth-service', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  accountHeld: () => session.held,
}))
const takes = vi.hoisted(() => ({ list: [] as unknown[], due: false }))
vi.mock('@/db/services/voiceprint-service', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  listAdoptableVoiceprints: () => takes.list,
  adoptionNoticeDue: () => takes.due,
}))

import { createSignal, Show } from 'solid-js'
import { LocalProgressNotice } from '@/components/account/LocalProgressNotice'
import { Sheet } from '@/components/mobile/Sheet'
import { resetProgressNoticeForTests } from '@/features/account/progress-notice-state'
import { closeCloudOffer, openCloudOffer, resetCloudOfferForTests, setCloudOfferAside, } from '@/features/karaoke-room/cloud-offer-store'
import { TAB_HOME, TAB_PIANO } from '@/features/tabs/constants'
import { setExerciseFocus } from '@/stores/native-shell-store'
import { setSessionResults } from '@/stores/practice-session-store'
import { setActiveTab } from '@/stores/ui-store'
import { installProgressNoticeHold, NOTICE_BEAT_MS, } from './progress-notice-hold'
import type { RenderedShell } from './render-for-test'
import { renderShell } from './render-for-test'
import { setOnboardingShown } from './run-shell-store'
import { closeSignIn, openSignIn, resetSignIn } from './settings/sign-in-state'
import { ASK_BEAT_MS, askAfterSignIn, resetVoiceprintAsk, voiceprintAskAsking, } from './settings/voiceprint-ask'
import { performBack } from './shell-navigation'

let view: RenderedShell | null = null
let release: () => void = () => undefined

const up = (): boolean => screen.queryByTestId('local-progress-notice') !== null
const wait = (ms: number): void => {
  vi.advanceTimersByTime(ms)
}

/** A phone with practice of its own, signed in to an account made elsewhere. */
function app(): void {
  release = installProgressNoticeHold()
  view = renderShell(() => <LocalProgressNotice />)
}

beforeEach(() => {
  vi.useFakeTimers()
  localStorage.clear()
  setSessionResults([
    {
      name: 'Warm-up',
      sessionName: 'Warm-up',
      score: 80,
      practiceItemResult: [],
      itemsCompleted: 1,
      completedAt: 1,
    },
  ])
  resetProgressNoticeForTests()
  resetCloudOfferForTests()
  resetSignIn()
  resetVoiceprintAsk()
  setOnboardingShown(false)
  setExerciseFocus(false)
  setActiveTab(TAB_HOME)
  session.held = false
  takes.list = []
  takes.due = false
  ids.account = 'account-b'
  ids.version = () => 0
})

afterEach(() => {
  view?.unmount()
  view = null
  release()
  release = () => undefined
  setOnboardingShown(false)
  resetCloudOfferForTests()
  resetSignIn()
  resetVoiceprintAsk()
  resetProgressNoticeForTests()
  setSessionResults([])
  cleanup()
  vi.useRealTimers()
})

describe('the earlier-practice notice in the app', () => {
  it('waits for the onboarding, then comes up', () => {
    setOnboardingShown(true)
    app()
    wait(10 * NOTICE_BEAT_MS)
    expect(up()).toBe(false)

    setOnboardingShown(false)
    expect(up()).toBe(false)
    wait(NOTICE_BEAT_MS)

    expect(up()).toBe(true)
  })

  it('waits for the sign-in sheet, and for the voiceprint ask after it', () => {
    openSignIn()
    app()
    wait(10 * NOTICE_BEAT_MS)
    expect(up()).toBe(false)

    closeSignIn()
    askAfterSignIn('account-b')
    wait(ASK_BEAT_MS)
    expect(up()).toBe(false)
    wait(NOTICE_BEAT_MS)

    expect(up()).toBe(true)
  })

  it('waits for the Cloud offer, and for one that is coming back', () => {
    openCloudOffer('settings')
    app()
    setCloudOfferAside(null)
    wait(10 * NOTICE_BEAT_MS)
    expect(up()).toBe(false)

    openCloudOffer('settings')
    wait(10 * NOTICE_BEAT_MS)
    expect(up()).toBe(false)
    closeCloudOffer('done')
    wait(NOTICE_BEAT_MS)

    expect(up()).toBe(true)
  })

  it('waits for a sheet of a room, and for a held note', () => {
    const [share, setShare] = createSignal(true)
    release = installProgressNoticeHold()
    view = renderShell(() => (
      <>
        <LocalProgressNotice />
        <Sheet isOpen={share()} close={() => setShare(false)} ariaLabel="Share">
          <p>A moment</p>
        </Sheet>
      </>
    ))
    wait(10 * NOTICE_BEAT_MS)
    expect(up()).toBe(false)

    setExerciseFocus(true)
    setShare(false)
    wait(10 * NOTICE_BEAT_MS)
    expect(up()).toBe(false)

    setExerciseFocus(false)
    wait(NOTICE_BEAT_MS)
    expect(up()).toBe(true)
  })

  it('waits for a dialog of the Ear Lab that was open as a slow sign-in landed', () => {
    const [version, setVersion] = createSignal(0)
    ids.version = version
    ids.account = ids.device
    const [station, setStation] = createSignal(false)
    release = installProgressNoticeHold()
    view = renderShell(() => (
      <>
        <LocalProgressNotice />
        <Show when={station()}>
          <section role="dialog" aria-modal="true" aria-label="Station" />
        </Show>
      </>
    ))
    wait(10 * NOTICE_BEAT_MS)
    setStation(true)
    ids.account = 'account-b'
    setVersion(1)
    wait(10 * NOTICE_BEAT_MS)
    expect(up()).toBe(false)

    setStation(false)
    wait(NOTICE_BEAT_MS)
    expect(up()).toBe(true)

    // The same account's session renewed under it: it stays where it is.
    setVersion(2)
    expect(up()).toBe(true)
  })

  it('waits until Piano is left, whose runs the shell never hears of', () => {
    setActiveTab(TAB_PIANO)
    app()
    wait(10 * NOTICE_BEAT_MS)
    expect(up()).toBe(false)

    setActiveTab(TAB_HOME)
    wait(NOTICE_BEAT_MS)

    expect(up()).toBe(true)
  })

  it('is not kept waiting by an ask its session left behind', () => {
    app()
    takes.list = [{}]
    takes.due = true
    session.held = true
    askAfterSignIn('account-b')
    wait(ASK_BEAT_MS)
    expect(voiceprintAskAsking()).toBe(true)

    // The session ends under the ask; another account has nothing to add.
    session.held = false
    takes.list = []
    takes.due = false
    askAfterSignIn('account-b')
    wait(ASK_BEAT_MS)
    session.held = true
    wait(NOTICE_BEAT_MS)

    expect(voiceprintAskAsking()).toBe(false)
    expect(up()).toBe(true)
  })

  it('is closed by Back before anything under it moves', () => {
    app()
    wait(NOTICE_BEAT_MS)
    expect(up()).toBe(true)
    const back = vi.fn()

    expect(performBack({ canGoBack: true, back, minimize: vi.fn() })).toBe(
      'alert',
    )

    expect(up()).toBe(false)
    expect(back).not.toHaveBeenCalled()
  })
})
