// ============================================================
// Mercury Sing's panel, with no song to listen for
// ============================================================
//
// The voice opens it in every build ("what song is this"). Where songs can
// be separated, it says how one comes to be listened for. A native build
// without Cloud has no way to one, so it says the Karaoke room's own line
// for an empty library (karaoke-room-find.ts), and nothing of separating.
import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { MercurySingPanelProps } from './MercurySingPanel'
import { MercurySingPanel } from './MercurySingPanel'

/** The build: the web's, until a case makes it a native one without Cloud. */
const build = vi.hoisted(() => ({ native: false, cloud: false }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
  get KARAOKE_IMPORT() {
    return build.cloud
  },
}))

const empty = (): MercurySingPanelProps => ({
  status: 'no-library',
  candidates: [],
  leaderId: null,
  armedFraction: 0,
  elapsedSec: 0,
  trail: [],
  library: [],
  libraryCount: 0,
  fingerprinting: { done: 0, total: 0 },
  frozen: false,
  heard: '',
  onPick: () => undefined,
  onOpenLibrary: () => undefined,
  onClose: () => undefined,
})

afterEach(() => {
  cleanup()
  build.native = false
  build.cloud = false
})

describe('Mercury Sing with no song to listen for', () => {
  it('says how a song comes to be listened for where songs can be separated', () => {
    render(() => <MercurySingPanel {...empty()} />)

    expect(screen.getByTestId('mercury-sing-stage').textContent).toContain(
      'Nothing to match against yet — separate a song in the Karaoke tab first, then Mercury Sing can find it from your singing.',
    )
  })

  it('says there are none yet, and nothing of separating one, in a native build without Cloud', () => {
    build.native = true
    render(() => <MercurySingPanel {...empty()} />)

    const stage = screen.getByTestId('mercury-sing-stage')
    expect(stage.textContent).toContain('There are no songs to listen for yet.')
    expect(stage.textContent).not.toMatch(/separate/iu)
  })
})
