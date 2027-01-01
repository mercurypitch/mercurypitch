// ============================================================
// First Light's twin: the reveal has the screen, and gives it back
// ============================================================
//
// The reveal itself has its tests in src/components/twin-reveal. Here: what the
// flow does around it. The bar with Not now steps aside while the card turns
// and is back as it rests, the star field stops behind it, the button says
// what it does, and a visitor whose browser cannot draw it reads the twin.

import { cleanup, fireEvent, render, screen, waitFor, } from '@solidjs/testing-library'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi, } from 'vitest'

vi.mock(
  '@/lib/twin-reveal/twin-reveal',
  async () => import('@/lib/twin-reveal/fake-reveal.test-fixtures'),
)
vi.mock('@/lib/jam/media-errors', async () =>
  (await import('./FirstLight.fixture')).fake.micPermission(),
)
vi.mock('@/lib/voice-session', async () =>
  (await import('./FirstLight.fixture')).fake.voiceSession(),
)
vi.mock('./StarField', async () =>
  (await import('./FirstLight.fixture')).fake.watchedStarField(),
)
vi.mock('@/features/mirror/TaskDemo', async () =>
  (await import('./FirstLight.fixture')).fake.taskDemo(),
)
vi.mock('@/features/mirror/LiveViz', async () =>
  (await import('./FirstLight.fixture')).fake.liveViz(),
)
vi.mock('@/features/mirror/voiceprint-share', () => ({
  shareVoiceprintRecord: () => Promise.resolve('downloaded-link-copied'),
}))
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

import type { MirrorResult } from '@/lib/mirror/metrics'
import { pretendCanvas, reveals, } from '@/lib/twin-reveal/fake-reveal.test-fixtures'
import { comingBeat, currentBeat, openBeat, recordVoiceprint, resetOnboarding, } from '@/stores/onboarding-store'
import { FirstLight } from './FirstLight'
import { mocks, VOICEPRINT } from './FirstLight.fixture'
import styles from './onboarding.module.css'

/** A run that named a voice type, and so a twin. */
const SUNG: MirrorResult = {
  ...VOICEPRINT,
  range: VOICEPRINT.range && { ...VOICEPRINT.range, voiceHint: 'Baritone' },
}

const notNow = (): HTMLElement =>
  screen.getByRole('button', { name: 'Not now' })
const bar = (): HTMLElement =>
  notNow().closest<HTMLElement>(`.${styles.rail}`) as HTMLElement

/** On the twin, the card turning. */
async function atTheTwin(result: MirrorResult = SUNG): Promise<void> {
  render(() => <FirstLight />)
  recordVoiceprint(result)
  openBeat('twin')
  await waitFor(() =>
    expect(document.querySelector('[data-beat="twin"]')).not.toBeNull(),
  )
}

const stage = (): Promise<HTMLElement> => screen.findByTestId('twin-reveal')

// The reveal is its own file on a page. Here it is compiled on the first ask,
// which can take longer than a test waits for an element.
beforeAll(async () => {
  await import('@/components/twin-reveal/TwinReveal')
})

beforeEach(() => {
  vi.clearAllMocks()
  localStorage.clear()
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
  reveals.length = 0
  pretendCanvas()
  resetOnboarding()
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
  resetOnboarding()
})

describe('the twin beat as a reveal', () => {
  it('has the screen to itself while the card turns, and gives the way out back at rest', async () => {
    await atTheTwin()
    await stage()
    expect(bar()).toHaveClass(styles.railAway)
    expect(mocks.starFieldPaused).toBe(true)

    reveals[0].land()

    expect(bar()).not.toHaveClass(styles.railAway)
    expect(
      screen.getByRole('heading', {
        name: /^You and .+\sshare\s\d+\s.+\snotes$/u,
      }),
    ).toHaveFocus()
  })

  it('names the next step on its button, and goes there', async () => {
    await atTheTwin()
    await stage()
    reveals[0].land()
    const keeps = comingBeat() === 'keep'
    const go = screen.getByTestId('twin-reveal-go')
    expect(go).toHaveTextContent(keeps ? 'Keep my voiceprint' : 'Continue')

    const next = comingBeat()
    fireEvent.click(go)

    expect(currentBeat()).toBe(next)
    await waitFor(() => expect(reveals[0].disposed).toBe(true))
    // The flow is as it was before the twin: its bar, its sky.
    expect(bar()).not.toHaveClass(styles.railAway)
  })

  it('shares from the card, and says how that went', async () => {
    await atTheTwin()
    await stage()
    reveals[0].land()
    fireEvent.click(screen.getByTestId('twin-reveal-share'))
    await waitFor(() =>
      expect(screen.getByTestId('twin-reveal-note')).not.toBeEmptyDOMElement(),
    )
  })

  it('tells the twin in words for a run that read no clean range', async () => {
    await atTheTwin({ ...VOICEPRINT, range: null })
    expect(screen.queryByTestId('twin-reveal')).toBeNull()
    expect(screen.getByText("Here's what Merc heard")).toBeInTheDocument()
    expect(bar()).not.toHaveClass(styles.railAway)
  })

  it('tells it in words, numbers and all, where there is no canvas', async () => {
    vi.unstubAllGlobals()
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
    }))
    await atTheTwin()
    expect(screen.queryByTestId('twin-reveal')).toBeNull()
    expect(screen.getByRole('button', { name: 'Share now' })).toBeVisible()
    expect(reveals).toHaveLength(0)
  })
})
