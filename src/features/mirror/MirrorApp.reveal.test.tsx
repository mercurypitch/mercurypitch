// ============================================================
// The Voice Mirror's twin is printed before it is due
// ============================================================
//
// The run itself, sung on a fake clock (mirror-run.fixture.tsx), with the
// card's engine stood in for. A card printed as the twin comes up would show
// an empty sky first; one printed during a take would disturb it.

import { screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock(
  '@/lib/twin-reveal/twin-reveal',
  async () => import('@/lib/twin-reveal/fake-reveal.test-fixtures'),
)
vi.mock('./funnel', async (original) =>
  (await import('./mirror-edges.fixture')).fake.funnel(original),
)
vi.mock('@/stores/promo-store', async () =>
  (await import('./mirror-edges.fixture')).fake.promo(),
)
vi.mock('@/lib/pitch-f0-stream', async () =>
  (await import('./mirror-edges.fixture')).fake.stream(),
)
vi.mock('@/lib/mic-manager', async () =>
  (await import('./mirror-edges.fixture')).fake.manager(),
)

const asked = vi.hoisted(() => ({ times: 0 }))
vi.mock('@/components/twin-reveal/TwinReveal', async (original) => {
  asked.times += 1
  return original()
})

import { hold, seeded } from '@/lib/mirror/demo-frames'
import { fakeWorld, reveals } from '@/lib/twin-reveal/fake-reveal.test-fixtures'
import { mic } from './mirror-edges.fixture'
import { leavePage, openPage, pass, press } from './mirror-page.fixture'
import { RUN } from './mirror-run.fixture'

beforeEach(() => {
  openPage()
  // The page's canvases are stood in for already; say that there are some.
  vi.stubGlobal('CanvasRenderingContext2D', vi.fn())
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }))
  reveals.length = 0
  fakeWorld.kind = 'live'
})
afterEach(leavePage)

describe('the twin of a run', () => {
  // First in this file: a page loads the code once.
  it('has its code fetched while the first task is read', async () => {
    expect(asked.times).toBe(0)
    await RUN['the glide up, shown']()
    await vi.dynamicImportSettled()
    expect(asked.times).toBe(1)
    expect(reveals).toHaveLength(0)
  })

  it('is printed while the hold is explained, and is the one that comes up', async () => {
    await RUN['the held note, shown']()
    await vi.dynamicImportSettled()
    expect(reveals).toHaveLength(1)
    const [printed] = reveals
    expect(printed.disposed).toBe(false)
    expect(printed.stage).toBeNull()

    await press("I'm ready")
    mic.hears = hold(60, 6, seeded(7))
    await pass(4100 + 6200)
    await vi.dynamicImportSettled()

    expect(screen.getByTestId('twin-reveal')).toBeInTheDocument()
    expect(reveals).toHaveLength(1)
    expect(printed.stage).not.toBeNull()

    printed.land()
    await press('Add my accuracy score')
    expect(screen.queryByTestId('twin-reveal')).toBeNull()
    expect(printed.disposed).toBe(true)
  })
})
