// ============================================================
// Beat 1 (Sky) — quiet room-picker escape under "Sing one note"
// ============================================================

import { cleanup, fireEvent, render, within } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../StarField', async () =>
  (await import('../FirstLight.fixture')).fake.starField(),
)
vi.mock('@/features/onboarding/funnel', async (importOriginal) =>
  (await import('../FirstLight.fixture')).fake.funnel(importOriginal),
)
vi.mock('@/stores/promo-store', async () =>
  (await import('../FirstLight.fixture')).fake.promoStore(),
)
vi.mock('@/stores/launch-gift-store', async () =>
  (await import('../FirstLight.fixture')).fake.giftStore(),
)
vi.mock('@/lib/merc/gpu-gate', async (importOriginal) =>
  (await import('../FirstLight.fixture')).fake.gpuGate(importOriginal),
)
vi.mock('@/stores/app-store', async (importOriginal) =>
  (await import('../FirstLight.fixture')).fake.appStore(importOriginal),
)

import { PLAN_OPENED_KEY, PLAN_RECORD_KEY } from '@/features/plan/plan-keys'
import { planRecord } from '@/features/plan/plan-store'
import { connectTabExperiments, TAB_EAR_LAB, TAB_JAM, TAB_STUDIO_NIGHT, } from '@/features/tabs/constants'
import { forgetLeaving, isLeaving } from '@/lib/page-leave'
import { applyPersistedValue } from '@/lib/storage'
import { flowOpen, isFirstRun, openBeat, resetOnboarding, } from '@/stores/onboarding-store'
import { activeTab, setActiveTab, setShowWelcome, setWelcomeSeen, showWelcome, welcomeSeen, } from '@/stores/ui-store'
import { SKY_OTHER_ROOMS_LINK, SKY_OTHER_ROOMS_PROMPT } from '../copy'
import { FirstLight } from '../FirstLight'
import { mocks } from '../FirstLight.fixture'
import type { RoomTarget } from '../rooms'
import { BeatSky } from './BeatSky'

function forgetThePlan(): void {
  applyPersistedValue(PLAN_RECORD_KEY, 'null', { persist: false })
  applyPersistedValue(PLAN_OPENED_KEY, '[]', { persist: false })
}

beforeEach(() => {
  vi.clearAllMocks()
  localStorage.clear()
  forgetThePlan()
  setWelcomeSeen('')
  forgetLeaving()
  resetOnboarding()
  setActiveTab('home')
  setShowWelcome(true)
  connectTabExperiments({ on: () => false, pending: () => false })
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  forgetThePlan()
  setWelcomeSeen('')
  forgetLeaving()
  resetOnboarding()
})

describe('BeatSky quiet room-picker escape', () => {
  it('starts collapsed and expands the room pills on click', () => {
    const onEnterRoom = vi.fn<(target: RoomTarget) => void>()
    const { container, getByRole } = render(() => (
      <BeatSky onContinue={() => undefined} onEnterRoom={onEnterRoom} />
    ))

    expect(container.textContent).toContain(SKY_OTHER_ROOMS_PROMPT)
    const toggle = getByRole('button', { name: SKY_OTHER_ROOMS_LINK })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(container.querySelector('[data-sky-rooms]')).toBeNull()

    fireEvent.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    const drawer = container.querySelector<HTMLElement>('[data-sky-rooms]')
    expect(drawer).not.toBeNull()
    const labels = [...drawer!.querySelectorAll('button')].map((b) =>
      b.textContent?.trim(),
    )
    expect(labels).toEqual([
      'Piano',
      'Guitar',
      'Drums',
      'Karaoke',
      'Ear Lab',
      'Jam Rooms',
      'Free Lessons',
    ])

    fireEvent.click(within(drawer!).getByRole('button', { name: 'Drums' }))
    expect(onEnterRoom).toHaveBeenCalledExactlyOnceWith({
      kind: 'page',
      href: '/drum-night',
    })
  })

  it('includes Studio when the Studio experiment is enabled', () => {
    connectTabExperiments({
      on: (feature) => feature === 'studio',
      pending: () => false,
    })
    const onEnterRoom = vi.fn<(target: RoomTarget) => void>()
    const { container, getByRole } = render(() => (
      <BeatSky onContinue={() => undefined} onEnterRoom={onEnterRoom} />
    ))

    fireEvent.click(getByRole('button', { name: SKY_OTHER_ROOMS_LINK }))

    const drawer = container.querySelector<HTMLElement>('[data-sky-rooms]')
    fireEvent.click(within(drawer!).getByRole('button', { name: 'Studio' }))
    expect(onEnterRoom).toHaveBeenCalledExactlyOnceWith({
      kind: 'tab',
      tab: TAB_STUDIO_NIGHT,
    })
  })

  it('enters a tab room from FirstLight, defers onboarding for this visit, and keeps intro unspent', async () => {
    vi.useFakeTimers()
    render(() => <FirstLight />)
    openBeat('sky')
    const sky = document.querySelector<HTMLElement>('[data-beat="sky"]')!

    fireEvent.click(
      within(sky).getByRole('button', {
        name: 'Ear Lab, Chronometer Workshop',
      }),
    )
    fireEvent.click(within(sky).getByRole('button', { name: 'Open Ear Lab' }))
    vi.advanceTimersByTime(260)
    vi.useRealTimers()

    expect(activeTab()).toBe(TAB_EAR_LAB)
    expect(flowOpen()).toBe(false)
    expect(showWelcome()).toBe(false)
    expect(isFirstRun()).toBe(true)
    expect(welcomeSeen()).toBe('')
    expect(planRecord()).toBeNull()
    expect(mocks.trackOnboarding).toHaveBeenCalledWith('onboarding_map_room')
  })

  it('opens Jam Rooms directly when picked from the museum dock', () => {
    vi.useFakeTimers()
    render(() => <FirstLight />)
    openBeat('sky')
    const sky = document.querySelector<HTMLElement>('[data-beat="sky"]')!

    fireEvent.click(within(sky).getByRole('button', { name: 'Jam Rooms' }))
    fireEvent.click(within(sky).getByRole('button', { name: 'Open Jam Rooms' }))
    vi.advanceTimersByTime(260)
    vi.useRealTimers()

    expect(activeTab()).toBe(TAB_JAM)
    expect(flowOpen()).toBe(false)
  })

  it('navigates cleanly to a standalone Night page without spending first run or plan', () => {
    vi.useFakeTimers()
    const browser = {
      href: '',
      assign: (to: string) => void (browser.href = to),
    }
    vi.stubGlobal('location', browser)
    render(() => <FirstLight />)
    openBeat('sky')
    const sky = document.querySelector<HTMLElement>('[data-beat="sky"]')!

    fireEvent.click(
      within(sky).getByRole('button', { name: 'Guitar, Rehearsal Hall' }),
    )
    fireEvent.click(
      within(sky).getByRole('button', { name: 'Enter Guitar Night' }),
    )
    vi.advanceTimersByTime(260)

    expect(browser.href).toBe('/guitar-night')
    expect(isLeaving()).toBe(true)
    expect(flowOpen()).toBe(true)
    expect(isFirstRun()).toBe(true)
    expect(welcomeSeen()).toBe('')
    expect(planRecord()).toBeNull()
    vi.useRealTimers()
  })

  it('does not spend first-run or plan flags when opened as a replay', () => {
    vi.useFakeTimers()
    const browser = {
      href: '',
      assign: (to: string) => void (browser.href = to),
    }
    vi.stubGlobal('location', browser)
    render(() => <FirstLight replay />)
    openBeat('sky')
    const sky = document.querySelector<HTMLElement>('[data-beat="sky"]')!

    fireEvent.click(
      within(sky).getByRole('button', { name: 'Piano, Afterglow Studio' }),
    )
    fireEvent.click(
      within(sky).getByRole('button', { name: 'Enter Piano Night' }),
    )
    vi.advanceTimersByTime(260)
    vi.useRealTimers()

    expect(browser.href).toBe('/piano-night')
    expect(showWelcome()).toBe(true)
    expect(planRecord()).toBeNull()
  })
})
