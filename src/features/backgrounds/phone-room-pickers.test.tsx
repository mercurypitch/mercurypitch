// ============================================================
// The phone's room pickers name no tier
// ============================================================
//
// The phone app lists only the rooms it includes (supporter-rooms.ts), so
// nothing in a room picker or a room's header may call a room free, a
// supporter's, locked, or something to unlock: there is no other kind of
// room on the phone to set it against. Drawn here with the real surface
// controller over a catalog that says the singer is a supporter, the way a
// signed-in supporter's phone would be, and on the web for contrast, where
// the same catalog still shows supporter editions.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import type { AudioEngine } from '@/lib/audio-engine'
import type { BackgroundPerkId, BackgroundSurface, } from '@/lib/backgrounds/background-catalog'
import type { PremiumBackgroundCatalogState, PremiumBackgroundCatalogStore, } from '@/lib/backgrounds/background-catalog-store'
import type { PlaybackRuntime } from '@/lib/playback-runtime'
import type { PracticeEngine } from '@/lib/practice-engine'

const TIER_WORDS = /free|supporter|locked|unlock/iu

type Build = 'phone' | 'web'

beforeAll(() => {
  window.requestAnimationFrame = ((callback: FrameRequestCallback) => {
    callback(0)
    return 1
  }) as typeof window.requestAnimationFrame
})

afterEach(() => {
  cleanup()
  localStorage.clear()
  vi.doUnmock('@/lib/native-build')
  vi.resetModules()
})

async function load(build: Build) {
  vi.resetModules()
  vi.doMock('@/lib/native-build', async (importOriginal) => ({
    ...(await importOriginal<Record<string, unknown>>()),
    IS_NATIVE_BUILD: build === 'phone',
  }))
  return {
    catalog: await import('@/lib/backgrounds/background-catalog'),
    surface: await import('@/lib/backgrounds/background-surface'),
  }
}

/** A signed-in supporter's catalog for `surface`: every room the catalog
 *  sells there, the first unlocked and the rest locked. */
function supporterStore(
  catalog: Awaited<ReturnType<typeof load>>['catalog'],
  surface: BackgroundSurface,
): PremiumBackgroundCatalogStore {
  const assets = catalog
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
    }))
  const state: PremiumBackgroundCatalogState = {
    assets,
    unlockedIds: assets.slice(0, 1).map((asset) => asset.id),
    authenticated: true,
    activeSupporter: true,
    accessExpiresAt: null,
    loading: false,
    ready: true,
    lastCheckedAt: 1,
    error: null,
    revision: 1,
  }
  return {
    state: () => state,
    retain: () => () => undefined,
    refresh: async () => undefined,
    invalidate: () => undefined,
    assetById: () => null,
    dispose: () => undefined,
  }
}

/** Everything a reader or a screen reader is told on the page. */
function everythingSaid(): string {
  const labels = [...document.body.querySelectorAll('[aria-label], [title]')]
    .map(
      (element) =>
        `${element.getAttribute('aria-label') ?? ''} ${element.getAttribute('title') ?? ''}`,
    )
    .join(' ')
  return `${document.body.textContent ?? ''} ${labels}`
}

async function drawSingPicker(build: Build) {
  const { catalog, surface } = await load(build)
  const background = surface.createBackgroundSurfaceController('sing', {
    catalogStore: supporterStore(catalog, 'sing'),
    storage: null,
  })
  const { SingRoomPicker } = await import('@/features/sing-room/SingRoomPicker')
  render(() => (
    <SingRoomPicker
      isOpen
      close={() => undefined}
      background={background}
      glass={() => 0.5}
      onGlassChange={() => undefined}
    />
  ))
  await screen.findByTestId('sing-room-picker')
  return background
}

async function drawKaraokePicker(build: Build) {
  const { catalog, surface } = await load(build)
  const background = surface.createBackgroundSurfaceController('karaoke', {
    catalogStore: supporterStore(catalog, 'karaoke'),
    storage: null,
  })
  const { KaraokeRoomPicker } =
    await import('@/features/karaoke-room/KaraokeRoomPicker')
  render(() => (
    <KaraokeRoomPicker isOpen close={() => undefined} background={background} />
  ))
  await screen.findByTestId('karaoke-room-picker')
  return background
}

async function drawEarRoom(build: Build) {
  await load(build)
  const { EngineContext } = await import('@/contexts/EngineContext')
  const { EarRoomShell } = await import('@/features/ear-lab/EarRoomShell')
  const engine = {
    init: vi.fn(async () => undefined),
    resume: vi.fn(async () => undefined),
    getAudioContext: () => null,
    getVolume: () => 0.8,
    setToneTrim: vi.fn(),
  }
  render(() => (
    <EngineContext.Provider
      value={{
        audioEngine: engine as unknown as AudioEngine,
        playbackRuntime: {} as PlaybackRuntime,
        practiceEngine: {} as PracticeEngine,
        ready: () => true,
      }}
    >
      <EarRoomShell onNavigate={() => undefined}>
        <p>bench</p>
      </EarRoomShell>
    </EngineContext.Provider>
  ))
  return screen.getByTestId('ear-room-chip')
}

describe('on the phone', () => {
  it('the Sing room picker names no tier, for a supporter too', async () => {
    const background = await drawSingPicker('phone')

    expect(background.options().length).toBeGreaterThan(0)
    expect(everythingSaid()).not.toMatch(TIER_WORDS)
  })

  it('the Karaoke room picker names no tier, for a supporter too', async () => {
    const background = await drawKaraokePicker('phone')

    expect(background.options().length).toBeGreaterThan(0)
    expect(everythingSaid()).not.toMatch(TIER_WORDS)
  })

  it('the Ear Lab names no tier on its room chip or in its room panel', async () => {
    const chip = await drawEarRoom('phone')
    expect(everythingSaid()).not.toMatch(TIER_WORDS)

    fireEvent.click(chip)
    expect(everythingSaid()).not.toMatch(TIER_WORDS)
  })
})

describe('on the web', () => {
  it('the Sing room picker still shows supporter editions', async () => {
    await drawSingPicker('web')
    expect(everythingSaid()).toMatch(/supporter edition/iu)
    expect(screen.getByText('Explore supporter perks')).not.toBeNull()
  })

  it('the Karaoke room picker still shows unlocked and locked editions', async () => {
    await drawKaraokePicker('web')
    expect(screen.getAllByText('Unlocked').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Supporter edition').length).toBeGreaterThan(0)
  })

  it('the Ear Lab chip still says which kind of room it is', async () => {
    const chip = await drawEarRoom('web')
    expect(chip.textContent).toContain('Free room')
  })
})
