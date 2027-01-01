// ============================================================
// First Light: One song's place in it, and what it leaves behind
// ============================================================
//
// Who it comes up for and after which beat, that it comes up once, and where
// its two ways out lead. The rooms themselves are BeatOneSong.test.tsx's: here
// the beat is a stand-in with both ways out.

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./StarField', async () =>
  (await import('./FirstLight.fixture')).fake.watchedStarField(),
)
vi.mock('@/features/mirror/voiceprint-share', async () =>
  (await import('./FirstLight.fixture')).fake.voiceprintCard(),
)
vi.mock('@/features/onboarding/funnel', async (importOriginal) =>
  (await import('./FirstLight.fixture')).fake.funnel(importOriginal),
)
vi.mock('@/stores/promo-store', async () =>
  (await import('./FirstLight.fixture')).fake.promoStore(),
)
vi.mock('@/stores/launch-gift-store', async () =>
  (await import('./FirstLight.fixture')).fake.giftStore(),
)
vi.mock('@/lib/merc/gpu-gate', async (importOriginal) =>
  (await import('./FirstLight.fixture')).fake.gpuGate(importOriginal),
)
vi.mock('./one-song/newcomer', async () =>
  (await import('./FirstLight.fixture')).fake.newcomer(),
)
const account = vi.hoisted(() => ({ signIn: (_old: boolean | null) => {} }))
vi.mock('@/db/services/auth-service', async (importOriginal) => {
  const { createSignal } = await import('solid-js')
  /** Whether the account held was there before; null without one. */
  const [old, setOld] = createSignal<boolean | null>(null)
  account.signIn = setOld
  return {
    ...(await importOriginal<object>()),
    accountHeld: () => old() !== null,
    hasUpgradedAccount: () => old() !== null,
    accountMadeHere: () => old() === false,
    storedTokenProvider: () => (old() === null ? null : 'password'),
  }
})
const leaving = vi.hoisted(() => ({ to: [] as string[] }))
vi.mock('@/lib/page-leave', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  leaveFor: (href: string) => leaving.to.push(href),
}))
vi.mock('./beats/BeatOneSong', () => ({
  BeatOneSong: (props: BeatOneSongProps) => (
    <section data-beat="one-song" data-start={props.startRoom}>
      <h1>One song</h1>
      <button onClick={() => props.onLeave('later', 'karaoke')}>Later</button>
      <button onClick={() => props.onLeave('over')}>Go to Home</button>
      <button onClick={() => props.onOpenPage('/karaoke-night')}>Add</button>
      <button onClick={() => props.onSplitBand()}>Band</button>
      <button onClick={() => props.onBuyPack('pack-30')}>Buy</button>
    </section>
  ),
}))

import { PLAN_RECORD_KEY } from '@/features/plan/plan-keys'
import { planRecord } from '@/features/plan/plan-store'
import { takeChosenPack } from '@/lib/launch-offer'
import { applyPersistedValue } from '@/lib/storage'
import { armOnboardingResume, currentBeat, flowOpen, isFirstRun, markMicDenied, openBeat, openOneSong, recordVoiceprint, resetOnboarding, startOrResumeOnboarding, } from '@/stores/onboarding-store'
import { keepOneSong, ONE_SONG_KEY, oneSongRecord, oneSongWaits, } from '@/stores/one-song-store'
import { activeTab, authModalMode, closeAuthModal, settingsSection, } from '@/stores/ui-store'
import type { BeatOneSongProps } from './beats/BeatOneSong'
import { FirstLight } from './FirstLight'
import { mocks, skipAnyway, VOICEPRINT } from './FirstLight.fixture'
import type { Beat } from './flow'

const forget = (): void => {
  applyPersistedValue(PLAN_RECORD_KEY, 'null', { persist: false })
  applyPersistedValue(ONE_SONG_KEY, 'null', { persist: false })
}

const tracked = (): string[] =>
  mocks.trackOnboarding.mock.calls.map(([event]) => String(event))

async function at(name: Beat, replay = false): Promise<void> {
  render(() => <FirstLight replay={replay} />)
  openBeat(name)
  await waitFor(() =>
    expect(document.querySelector(`[data-beat="${name}"]`)).not.toBeNull(),
  )
}

const click = (name: string): void => {
  fireEvent.click(screen.getByRole('button', { name }))
}
const notNow = (): void => click('Not now')
/** The room One song begins in; null where it says none, which is Sing. */
const startsIn = async (): Promise<string | null> =>
  (await screen.findByText('One song')).parentElement?.getAttribute(
    'data-start',
  ) ?? null

beforeEach(() => {
  vi.clearAllMocks()
  localStorage.clear()
  forget()
  resetOnboarding()
  mocks.isNew = true
  mocks.hasSongs = false
  leaving.to = []
  account.signIn(null)
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
})

afterEach(() => {
  cleanup()
  closeAuthModal()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  forget()
  resetOnboarding()
  mocks.isNew = false
  mocks.hasSongs = false
  account.signIn(null)
})

describe('One song comes up', () => {
  it('after Keep was turned down, before any question', async () => {
    recordVoiceprint(VOICEPRINT)
    await at('keep')
    notNow()
    expect(currentBeat()).toBe('one-song')
    expect(tracked()).toContain('onboarding_one_song')
    // They sang: it begins in the room where one sings.
    expect(await startsIn()).toBeNull()
  })

  it('after "Not now" on the way to a voiceprint', async () => {
    await at('fork')
    notNow()
    skipAnyway()
    expect(currentBeat()).toBe('one-song')
    // Who has just turned down singing is not asked to sing.
    expect(await startsIn()).toBe('karaoke')
  })

  it.each(['first-light', 'voiceprint'] as const)(
    'after "Not now" at %s, in the room where nobody has to sing',
    async (beat) => {
      await at(beat)
      notNow()
      skipAnyway()
      expect(await startsIn()).toBe('karaoke')
    },
  )

  it('after "Not now" with a voiceprint made, in the room where one sings', async () => {
    recordVoiceprint(VOICEPRINT)
    await at('voiceprint')
    notNow()
    expect(await startsIn()).toBeNull()
  })

  it('for somebody who refused the microphone', async () => {
    await at('fork')
    markMicDenied()
    notNow()
    expect(currentBeat()).toBe('one-song')
  })

  it('after "Continue without the mic", in the room where nobody has to sing', async () => {
    vi.stubGlobal('navigator', {
      ...navigator,
      permissions: { query: () => Promise.resolve({ state: 'denied' }) },
    })
    await at('first-light')
    const goOn = { name: 'Continue without the mic' }
    fireEvent.click(await screen.findByRole('button', goOn))
    expect(currentBeat()).toBe('one-song')
    expect(await startsIn()).toBe('karaoke')
  })

  it('not for somebody who knows the place, who gets the questions', async () => {
    mocks.isNew = false
    await at('fork')
    notNow()
    skipAnyway()
    expect(currentBeat()).toBe('questions')
  })

  it('not for somebody with a song of their own', async () => {
    mocks.hasSongs = true
    await at('fork')
    notNow()
    skipAnyway()
    expect(currentBeat()).toBe('questions')
  })

  it('not in a replay', async () => {
    await at('fork', true)
    notNow()
    expect(currentBeat()).toBe('questions')
  })

  it.each(['shown', 'later', 'over'] as const)(
    'once: not again after it was %s',
    async (end) => {
      keepOneSong(end)
      await at('fork')
      notNow()
      skipAnyway()
      expect(currentBeat()).toBe('questions')
    },
  )

  it('is kept as shown at once, for somebody who closes the page on it', async () => {
    await at('one-song')
    expect(oneSongRecord()).toEqual({ end: 'shown' })
  })

  /** Keep's button: the sign-up opens, and One song waits under it. */
  async function signUp(): Promise<void> {
    recordVoiceprint(VOICEPRINT)
    await at('keep')
    click('Create my free account')
    await Promise.resolve()
    expect(authModalMode()).toBe('register')
    expect(currentBeat()).toBe('one-song')
    expect(document.querySelector('[data-beat="one-song"]')).toBeNull()
  }

  it('waits for the sign-up opened from Keep, and has not come up before', async () => {
    await signUp()
    expect(oneSongRecord()).toBeNull()
    expect(tracked()).not.toContain('onboarding_one_song')
    closeAuthModal()
    expect(await screen.findByText('One song')).toBeTruthy()
    expect(document.querySelector('[data-beat="one-song"]')).not.toBeNull()
    expect(oneSongRecord()).toEqual({ end: 'shown' })
    expect(tracked()).toContain('onboarding_one_song')
  })

  it('for an account made there', async () => {
    await signUp()
    account.signIn(false)
    closeAuthModal()
    expect(await screen.findByText('One song')).toBeTruthy()
  })

  it('not for an account that was there before, signed in to there', async () => {
    await signUp()
    account.signIn(true)
    expect(currentBeat()).toBe('questions')
    closeAuthModal()
    expect(screen.queryByText('One song')).toBeNull()
    expect(oneSongRecord()).toBeNull()
    expect(tracked()).not.toContain('onboarding_one_song')
  })

  it('and stays, where an account is signed in to once it is up', async () => {
    await at('one-song')
    account.signIn(true)
    expect(currentBeat()).toBe('one-song')
  })

  it.each([
    { account: 'made', old: false, next: 'one-song' },
    { account: 'that was there before', old: true, next: 'questions' },
  ])(
    'or not, after Google comes back with an account $account',
    ({ old, next }) => {
      openBeat('one-song')
      armOnboardingResume()
      resetFlowOnly()
      // A new page: the account is held as First Light opens.
      mocks.isNew = false
      account.signIn(old)
      startOrResumeOnboarding()
      render(() => <FirstLight />)
      expect(currentBeat()).toBe(next)
    },
  )

  it('is where a sign-in with Google comes back to', () => {
    openBeat('one-song')
    armOnboardingResume()
    resetFlowOnly()
    startOrResumeOnboarding()
    expect(currentBeat()).toBe('one-song')
  })
})

/** A reload: the live state is gone, what is stored stays. */
function resetFlowOnly(): void {
  openBeat('sky')
}

describe('leaving One song', () => {
  it('by "Not now" leads Home, keeps the way back and lets Home ask the plan', async () => {
    await at('one-song')
    click('Later')
    expect(flowOpen()).toBe(false)
    expect(isFirstRun()).toBe(false)
    expect(oneSongRecord()).toEqual({ end: 'later', room: 'karaoke' })
    expect(oneSongWaits()).toBe(true)
    expect(planRecord()?.status).toBe('shown')
    expect(tracked()).not.toContain('onboarding_one_song_done')
  })

  it('from its last room leads Home too, and leaves no way back', async () => {
    await at('one-song')
    click('Go to Home')
    expect(flowOpen()).toBe(false)
    expect(oneSongWaits()).toBe(false)
    expect(planRecord()?.status).toBe('shown')
    expect(tracked()).toContain('onboarding_one_song_done')
  })

  it('to add a song goes to Karaoke Night, with the visit over', async () => {
    await at('one-song')
    click('Add')
    expect(leaving.to).toEqual(['/karaoke-night'])
    // The page is still there until the next one is: a second press leaves
    // again, and is counted once.
    click('Add')
    for (const event of ['onboarding_one_song_own', 'onboarding_one_song_done'])
      expect(tracked().filter((one) => one === event)).toHaveLength(1)
    expect(isFirstRun()).toBe(false)
    expect(oneSongWaits()).toBe(false)
    expect(planRecord()?.status).toBe('shown')
    expect(tracked()).toContain('onboarding_one_song_own')
  })

  it('to split the whole band goes to the Karaoke tab, with the visit over', async () => {
    await at('one-song')
    click('Band')
    expect(activeTab()).toBe('karaoke')
    expect(oneSongRecord()?.end).toBe('over')
    expect(flowOpen()).toBe(false)
    expect(leaving.to).toEqual([])
  })

  it('to buy a pack goes to the packs in Settings, with that one chosen', async () => {
    await at('one-song')
    click('Buy')
    expect(flowOpen()).toBe(false)
    expect(activeTab()).toBe('settings')
    expect(settingsSection()).toBe('credits')
    expect(leaving.to).toEqual([])
    expect(planRecord()?.status).toBe('shown')
    expect(tracked()).toContain('onboarding_one_song_packs')
    expect(takeChosenPack()).toBe('pack-30')
  })

  it('by the way back on Home opens where it was left, and changes no plan', async () => {
    keepOneSong('later', 'karaoke')
    openOneSong()
    render(() => <FirstLight />)
    await screen.findByText('One song')
    const beat = document.querySelector<HTMLElement>('[data-beat="one-song"]')
    expect(beat?.dataset.start).toBe('karaoke')
    expect(tracked()).toContain('onboarding_one_song_back')
    click('Go to Home')
    expect(flowOpen()).toBe(false)
    expect(oneSongWaits()).toBe(false)
    expect(planRecord()).toBeNull()
  })

  it('by its address is nobody’s way back', async () => {
    openOneSong()
    render(() => <FirstLight />)
    await screen.findByText('One song')
    expect(tracked()).toContain('onboarding_one_song')
    expect(tracked()).not.toContain('onboarding_one_song_back')
  })
})
