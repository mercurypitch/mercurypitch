// ============================================================
// Anonymous counts: with the switch off, none leaves the phone
// ============================================================
//
// Every way the app counts something to its own sink (/api/mirror/event):
// the onboarding's steps (trackNativeOnboarding, and the offer's group as it
// is drawn), app_open and signup (src/lib/analytics.ts trackEvent), the
// guided tours (src/lib/guide-funnel.ts on src/lib/funnel.ts createFunnel),
// and the web funnels the shared code also carries (the Mirror's, Karaoke
// Night's and Glass's). The network is the boundary: fetch is stubbed and
// read, at a made-up API host, and the Google tag hand-off is heard too.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Glass from '@/features/glass/funnel'
import type * as Karaoke from '@/features/karaoke-night/funnel'
import type * as Mirror from '@/features/mirror/funnel'
import type * as Onboarding from '@/features/onboarding/funnel'
import type * as Analytics from '@/lib/analytics'
import type * as Consent from '@/lib/consent'
import type * as Defaults from '@/lib/defaults'
import type * as Guide from '@/lib/guide-funnel'
import type * as UsageCounts from '@/lib/usage-counts'
import type * as Offer from '../../onboarding/onboarding-offer'

const API = 'http://api.test'

const tags = vi.hoisted(() => ({ fired: [] as string[] }))

/** The app's modules, loaded fresh against the stub API host. */
async function load(): Promise<{
  counts: typeof UsageCounts
  onboarding: typeof Onboarding
  offer: typeof Offer
  analytics: typeof Analytics
  guide: typeof Guide
  mirror: typeof Mirror
  karaoke: typeof Karaoke
  glass: typeof Glass
}> {
  vi.resetModules()
  vi.doMock('@/lib/defaults', async (importOriginal) => ({
    ...(await importOriginal<typeof Defaults>()),
    API_BASE_URL: API,
  }))
  vi.doMock('@/lib/consent', async (importOriginal) => ({
    ...(await importOriginal<typeof Consent>()),
    trackGa4Event: (event: string) => tags.fired.push(`ga4:${event}`),
    trackAdConversion: (sendTo: string) => tags.fired.push(`ads:${sendTo}`),
  }))
  return {
    counts: await import('@/lib/usage-counts'),
    onboarding: await import('@/features/onboarding/funnel'),
    offer: await import('../../onboarding/onboarding-offer'),
    analytics: await import('@/lib/analytics'),
    guide: await import('@/lib/guide-funnel'),
    mirror: await import('@/features/mirror/funnel'),
    karaoke: await import('@/features/karaoke-night/funnel'),
    glass: await import('@/features/glass/funnel'),
  }
}

let fetchFn: ReturnType<typeof vi.fn>

/** The events the stubbed network was asked to carry to the sink. */
function sent(): string[] {
  return fetchFn.mock.calls
    .filter(([url]) => String(url) === `${API}/api/mirror/event`)
    .map(([, init]) => {
      const body = JSON.parse(String((init as RequestInit).body)) as {
        event: string
      }
      return body.event
    })
}

/** One count down every path the app has. */
function countEverything(app: Awaited<ReturnType<typeof load>>): void {
  app.onboarding.trackNativeOnboarding('native_onboarding_welcome_view')
  app.onboarding.trackNativeOnboarding('native_onboarding_keep_not_now')
  app.offer.onboardingOfferGroup(() => 0.99)
  app.analytics.trackEvent('app_open')
  app.analytics.trackEvent('signup')
  app.analytics.trackEvent('session_complete')
  app.guide.trackGuide('tour_start', { tour: 1, step: 1, of: 3 })
  app.mirror.trackFunnel('mirror_view')
  app.karaoke.trackKaraoke('karaoke_view')
  app.glass.trackGlass('glass_view')
}

const EVERY_PATH = [
  'native_onboarding_welcome_view',
  'native_onboarding_keep_not_now',
  'native_onboarding_group_offer',
  'app_open',
  'signup',
  'session_complete',
  'tour_start',
  'mirror_view',
  'karaoke_view',
  'glass_view',
]

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  tags.fired = []
  fetchFn = vi.fn(async () => Promise.resolve(new Response(null)))
  vi.stubGlobal('fetch', fetchFn)
  vi.spyOn(console, 'info').mockImplementation(() => undefined)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.doUnmock('@/lib/defaults')
  vi.doUnmock('@/lib/consent')
})

describe('the anonymous counts, switched on (as today)', () => {
  it('sends a count down every path', async () => {
    const app = await load()

    countEverything(app)

    expect(sent()).toEqual(EVERY_PATH)
  })
})

describe('the anonymous counts, switched off', () => {
  it('sends nothing down any path, and hands nothing to a tag', async () => {
    const app = await load()
    app.counts.setUsageCountsOn(false)

    countEverything(app)

    expect(fetchFn).not.toHaveBeenCalled()
    expect(tags.fired).toEqual([])
  })

  it('still draws and keeps the offer group: only the count stops', async () => {
    const app = await load()
    app.counts.setUsageCountsOn(false)

    const group = app.offer.onboardingOfferGroup(() => 0.01)

    expect(group).toBe('holdout')
    expect(app.offer.onboardingOfferGroup(() => 0.99)).toBe('holdout')
    expect(fetchFn).not.toHaveBeenCalled()
  })

  it('sends none of what was counted while off once it is back on, only what comes after', async () => {
    const app = await load()
    app.onboarding.trackNativeOnboarding('native_onboarding_welcome_view')
    app.counts.setUsageCountsOn(false)
    app.analytics.trackEvent('app_open')
    app.onboarding.trackNativeOnboarding('native_onboarding_done')

    app.counts.setUsageCountsOn(true)
    await Promise.resolve()
    const afterTurningOn = sent()
    app.analytics.trackEvent('signup')

    expect(afterTurningOn).toEqual(['native_onboarding_welcome_view'])
    expect(sent()).toEqual(['native_onboarding_welcome_view', 'signup'])
  })

  it('stays off across a relaunch', async () => {
    const first = await load()
    first.counts.setUsageCountsOn(false)

    const second = await load()
    countEverything(second)

    expect(second.counts.usageCountsOn()).toBe(false)
    expect(fetchFn).not.toHaveBeenCalled()
  })
})
