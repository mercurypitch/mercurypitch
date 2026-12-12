// ============================================================
// The phone lists only the rooms it includes
// ============================================================
//
// Apple's guidelines ask an app to unlock premium content with in-app
// purchase (3.1.1), let it open what a person bought on the web only when
// the app sells the same thing in-app (3.1.3(b)), and outside the United
// States bar links to other ways to buy (3.1.1(a)). The app does not sell
// the supporter tier. So in every native build, a signed-in supporter's
// included, each surface offers the rooms it packages and nothing from the
// server: no card, no request for the catalog, and no "locked" message for
// a supporter room an earlier build stored (a room choice stays on its
// device, so that is the only way one reaches a phone).
//
// Each case loads the modules afresh under the build it names, because the
// answer is read from `@/lib/native-build`, which a test can only mock.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { BackgroundPerkId, BackgroundSurface } from './background-catalog'
import type { PremiumBackgroundCatalogState, PremiumBackgroundCatalogStore, } from './background-catalog-store'
import type { PremiumBackgroundAsset } from './background-runtime'

const SURFACES: readonly BackgroundSurface[] = [
  'karaoke',
  'jam',
  'piano',
  'guitar',
  'ear',
  'drum',
  'sing',
]

type Build = 'phone' | 'web'

async function load(build: Build) {
  vi.resetModules()
  vi.doMock('@/lib/native-build', async (importOriginal) => ({
    ...(await importOriginal<Record<string, unknown>>()),
    IS_NATIVE_BUILD: build === 'phone',
  }))
  vi.doMock('@/lib/defaults', async (importOriginal) => ({
    ...(await importOriginal<Record<string, unknown>>()),
    API_BASE_URL: 'https://api.test',
  }))
  const catalog = await import('./background-catalog')
  const surface = await import('./background-surface')
  const seam = await import('./supporter-rooms')
  return { catalog, surface, seam }
}

/** Every supporter room the catalog defines, as the server would list it. */
function serverAssets(
  catalog: Awaited<ReturnType<typeof load>>['catalog'],
): PremiumBackgroundAsset[] {
  return SURFACES.flatMap((surface) =>
    catalog
      .listBackgrounds(surface, { includeUnshipped: true })
      .filter((background) => background.access.kind !== 'free')
      .map((background) => ({
        id: background.id as BackgroundPerkId,
        title: background.label,
        description: '',
        surface,
        activeVersion: 1,
        variants: [
          {
            name: 'landscape-2k' as const,
            width: 2048,
            height: 1152,
            byteSize: 900,
            sha256: 'b'.repeat(64),
          },
        ],
      })),
  )
}

/** A signed-in supporter: half the rooms unlocked, the rest locked. */
function supporterState(
  assets: readonly PremiumBackgroundAsset[],
): PremiumBackgroundCatalogState {
  return {
    assets,
    unlockedIds: assets
      .filter((_, index) => index % 2 === 0)
      .map((asset) => asset.id),
    authenticated: true,
    activeSupporter: true,
    accessExpiresAt: null,
    loading: false,
    ready: true,
    lastCheckedAt: 1,
    error: null,
    revision: 1,
  }
}

function fixedStore(
  state: PremiumBackgroundCatalogState,
): PremiumBackgroundCatalogStore & { retained: () => number } {
  let retained = 0
  return {
    state: () => state,
    retain: () => {
      retained += 1
      return () => undefined
    },
    refresh: async () => undefined,
    invalidate: () => undefined,
    assetById: () => null,
    dispose: () => undefined,
    retained: () => retained,
  }
}

function memoryStorage(entries: Record<string, string> = {}) {
  const values = new Map(Object.entries(entries))
  return {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: vi.fn((key: string, value: string) => {
      values.set(key, value)
    }),
    values,
  }
}

let fetchSpy: ReturnType<typeof vi.fn>

beforeEach(() => {
  fetchSpy = vi.fn(
    async () =>
      new Response(
        JSON.stringify({
          assets: [],
          access: {
            authenticated: true,
            activeSupporter: true,
            backgroundIds: [],
            expiresAt: null,
          },
          generatedAt: '2026-12-11T00:00:00.000Z',
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      ),
  )
  vi.stubGlobal('fetch', fetchSpy)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.doUnmock('@/lib/native-build')
  vi.doUnmock('@/lib/defaults')
  vi.resetModules()
})

/** Let a retained store's first refresh reach `fetch`. */
async function settle(): Promise<void> {
  for (let turn = 0; turn < 5; turn += 1) await Promise.resolve()
}

const catalogRequests = () =>
  fetchSpy.mock.calls.filter(([url]) =>
    String(url).includes('/api/premium-backgrounds/catalog'),
  )

describe('on the phone', () => {
  it('does not offer supporter rooms', async () => {
    const { seam } = await load('phone')
    expect(seam.offersSupporterRooms()).toBe(false)
  })

  it.each(SURFACES)(
    'lists only the packaged rooms for %s, also for a signed-in supporter',
    async (surface) => {
      const { catalog, surface: rooms } = await load('phone')
      const state = supporterState(serverAssets(catalog))
      const listed = rooms.listRuntimeBackgrounds(surface, state, 1, 'portrait')

      expect(listed.length).toBeGreaterThan(0)
      expect(listed.map((room) => room.access)).toEqual(
        listed.map(() => 'free'),
      )
      expect(listed.map((room) => room.id)).toEqual(
        catalog
          .listBackgrounds(surface)
          .filter((background) => background.access.kind === 'free')
          .map((background) => background.id),
      )
    },
  )

  it('sends no request for the catalog when a room starts', async () => {
    const { surface } = await load('phone')
    const controller = surface.backgroundSurfaceController('ear')
    const release = controller.retain()
    const releaseSing = surface.backgroundSurfaceController('sing').retain()
    await settle()

    expect(catalogRequests()).toEqual([])
    release()
    releaseSing()
  })

  it('never holds the catalog open for a room, whatever the room asks', async () => {
    const { catalog, surface } = await load('phone')
    const store = fixedStore(supporterState(serverAssets(catalog)))
    const controller = surface.createBackgroundSurfaceController('karaoke', {
      catalogStore: store,
      storage: memoryStorage(),
    })
    const release = controller.retain()
    const releaseAgain = controller.retain({ premiumCatalog: true })

    expect(store.retained()).toBe(0)
    release()
    releaseAgain()
    controller.dispose()
  })

  it.each(['karaoke', 'sing', 'ear'] as const)(
    'resolves a stored %s supporter room to the default room, with no message',
    async (name) => {
      const { catalog, surface } = await load('phone')
      const assets = serverAssets(catalog)
      const chosen = assets.find((asset) => asset.surface === name)
      const fallback = catalog.defaultBackground(name).id
      // Not every surface sells a room yet; the karaoke one always has.
      const storedId = chosen?.id ?? 'golden-hour-stage'
      const storage = memoryStorage({
        [`pitchperfect_${name}_background`]: storedId,
      })
      const controller = surface.createBackgroundSurfaceController(name, {
        catalogStore: fixedStore(supporterState(assets)),
        storage,
      })
      const release = controller.retain()
      await settle()

      expect(controller.resolved().id).toBe(fallback)
      expect(controller.requestedId()).toBe(fallback)
      expect(controller.error()).toBeNull()
      expect(controller.select(storedId)).toBe(false)
      // The stored choice is left as it was: only choosing a room writes it.
      expect(storage.values.get(`pitchperfect_${name}_background`)).toBe(
        storedId,
      )
      expect(storage.setItem).not.toHaveBeenCalled()
      release()
      controller.dispose()
    },
  )
})

describe('on the web', () => {
  it('offers supporter rooms', async () => {
    const { seam } = await load('web')
    expect(seam.offersSupporterRooms()).toBe(true)
  })

  it('still lists the rooms a supporter has and the ones still locked', async () => {
    const { catalog, surface } = await load('web')
    const listed = surface.listRuntimeBackgrounds(
      'karaoke',
      supporterState(serverAssets(catalog)),
      1,
      'landscape',
    )
    const access = new Set(listed.map((room) => room.access))

    expect(access).toEqual(new Set(['free', 'unlocked', 'locked']))
  })

  it('still asks for the catalog when a room starts', async () => {
    const { surface } = await load('web')
    const release = surface.backgroundSurfaceController('ear').retain()
    await settle()

    expect(catalogRequests()).toHaveLength(1)
    release()
  })

  it('still says a locked room is locked', async () => {
    const { catalog, surface } = await load('web')
    const assets = serverAssets(catalog)
    const state = supporterState(assets)
    const locked = assets.find(
      (asset) =>
        asset.surface === 'karaoke' && !state.unlockedIds.includes(asset.id),
    )!
    const controller = surface.createBackgroundSurfaceController('karaoke', {
      catalogStore: fixedStore(state),
      storage: memoryStorage({ pitchperfect_karaoke_background: locked.id }),
    })
    const release = controller.retain()

    expect(controller.requestedId()).toBe(locked.id)
    expect(controller.error()).toBe('This stage is locked.')
    release()
    controller.dispose()
  })
})
