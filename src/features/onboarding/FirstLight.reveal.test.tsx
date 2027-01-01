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
const sharing = vi.hoisted(() => ({ under: Promise.resolve() }))
vi.mock('@/features/mirror/voiceprint-share', () => ({
  shareVoiceprintRecord: () =>
    sharing.under.then(() => 'downloaded-link-copied'),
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

const loader = vi.hoisted(() => ({ fetches: 0 }))
vi.mock('@/components/twin-reveal/reveal-loader', async (importOriginal) => {
  const real = await importOriginal<typeof LoaderModule>()
  return {
    ...real,
    createRevealAhead: (
      artOf: Parameters<typeof real.createRevealAhead>[0],
    ) => {
      const ahead = real.createRevealAhead(artOf)
      const fetch = (): void => {
        loader.fetches += 1
        ahead.fetch()
      }
      return { ...ahead, fetch }
    },
  }
})
// The run itself has its tests in beats/BeatVoiceprint.test.tsx.
vi.mock('./beats/BeatVoiceprint', () => ({
  BeatVoiceprint: (props: {
    onRange?: (range: RangeResult) => void
    onComplete: (result: MirrorResult, glides: F0Frame[][]) => void
  }) => (
    <>
      <button onClick={() => props.onRange?.(SUNG.range as RangeResult)}>
        The range is known
      </button>
      <button onClick={() => props.onComplete(SUNG, [])}>
        The run is over
      </button>
    </>
  ),
}))

import type * as LoaderModule from '@/components/twin-reveal/reveal-loader'
import type { F0Frame, MirrorResult, RangeResult } from '@/lib/mirror/metrics'
import { fakeWorld, pretendCanvas, resetReveals, reveals, } from '@/lib/twin-reveal/fake-reveal.test-fixtures'
import { chooseTrack, comingBeat, currentBeat, openBeat, recordVoiceprint, resetOnboarding, } from '@/stores/onboarding-store'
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
  resetReveals()
  loader.fetches = 0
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

  it('has its code as the voiceprint starts, its card before the last step, and shows that one', async () => {
    render(() => <FirstLight />)
    expect(loader.fetches).toBe(0)
    chooseTrack('full')
    openBeat('voiceprint')
    expect(loader.fetches).toBe(1)

    fireEvent.click(screen.getByText('The range is known'))
    await waitFor(() => expect(reveals).toHaveLength(1))
    expect(reveals[0].stage).toBeNull()

    fireEvent.click(screen.getByText('The run is over'))
    await stage()
    expect(reveals).toHaveLength(1)
    expect(reveals[0].stage).not.toBeNull()
  })

  it('names the next step on its button, and goes there', async () => {
    await atTheTwin()
    await stage()
    reveals[0].land()
    const keeps = comingBeat() === 'keep'
    const go = screen.getByTestId('twin-reveal-go')
    expect(go).toHaveTextContent(keeps ? 'Keep my voiceprint' : 'Continue')
    // Only the Voice Mirror's button starts a minute of singing.
    expect(go).not.toHaveAccessibleDescription()

    const next = comingBeat()
    fireEvent.click(go)

    expect(currentBeat()).toBe(next)
    await waitFor(() => expect(reveals[0].disposed).toBe(true))
    // The flow is as it was before the twin: its bar, its sky.
    expect(bar()).not.toHaveClass(styles.railAway)
  })

  it('shares from the card, and says how that went, each time anew', async () => {
    await atTheTwin()
    await stage()
    reveals[0].land()
    const note = screen.getByTestId('twin-reveal-note')
    fireEvent.click(screen.getByTestId('twin-reveal-share'))
    await waitFor(() => expect(note).not.toBeEmptyDOMElement())

    // The same words again are read out only if they went in between.
    let shared = (): void => undefined
    sharing.under = new Promise((resolve) => {
      shared = resolve
    })
    fireEvent.click(screen.getByTestId('twin-reveal-share'))
    expect(note).toBeEmptyDOMElement()
    shared()
    await waitFor(() => expect(note).not.toBeEmptyDOMElement())
  })

  it('tells the twin in words for a run that read no clean range', async () => {
    await atTheTwin({ ...VOICEPRINT, range: null })
    expect(screen.queryByTestId('twin-reveal')).toBeNull()
    expect(screen.getByText("Here's what Merc heard")).toBeInTheDocument()
    expect(bar()).not.toHaveClass(styles.railAway)
  })

  it('opens on the heading of the words that come in the place of a card', async () => {
    fakeWorld.kind = 'none'
    await atTheTwin()
    const heading = await screen.findByText(/^Your range overlaps/u)
    expect(heading).toHaveFocus()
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
