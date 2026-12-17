// ============================================================
// The Sing view's Debug button, and which builds draw it
// ============================================================
//
// Debug opens two panels under the meter, the live pitch read-out and the
// fingerprint inspector. They are tools for whoever tunes the matcher. The
// web draws the button, and so does a native build with the portable
// console. A store build has neither the button nor the panels, even on a
// phone where a test build left them open (debug-tools.ts).

import { cleanup, fireEvent, render, screen, within, } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ShazamListen } from '@/components/ShazamListen'
import type * as NativeBuild from '@/lib/native-build'

/** The build: the web's, until a case makes it a native one. */
const build = vi.hoisted(() => ({ native: false, debugTools: true }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
}))

vi.mock('@/lib/debug-tools', () => ({
  get DEBUG_TOOLS() {
    return build.debugTools
  },
}))

vi.mock('@/lib/whisper-service', () => ({
  WhisperService: class {
    init() {
      return Promise.resolve()
    }
    destroy() {}
  },
}))

vi.mock('@/lib/audio-engine', () => ({
  AudioEngine: class {
    init() {}
    destroy() {}
    getMicStream() {
      return null
    }
  },
}))

vi.mock('@/lib/audio-registry', () => ({
  audioRegistry: { register: vi.fn(), unregister: vi.fn() },
}))

vi.mock('@/lib/shazam/melody-fingerprints', () => ({
  getFingerprintArray: () => [],
  getFingerprintIndex: () => new Map(),
}))

/** Where the view keeps whether the panels are open. */
const DEBUG_KEY = 'pitchperfect_shazam_debug'

function singView(): HTMLElement {
  render(() => (
    <ShazamListen
      onMatch={vi.fn()}
      onCancel={vi.fn()}
      onSwitchToUpload={vi.fn()}
    />
  ))
  return screen.getByTestId('shazam-listen')
}

/** The view's words, and every title and aria-label a pointer or reader finds. */
function everythingShown(view: HTMLElement): string {
  const labels = [...view.querySelectorAll('[title], [aria-label]')].map(
    (el) =>
      `${el.getAttribute('title') ?? ''} ${el.getAttribute('aria-label') ?? ''}`,
  )
  return `${view.textContent ?? ''} ${labels.join(' ')}`
}

beforeEach(() => {
  // jsdom has no 2D canvas; the view draws nothing without one.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  localStorage.clear()
  build.native = false
  build.debugTools = true
})

describe('the Sing view’s Debug button', () => {
  for (const [where, native] of [
    ['the web', false],
    ['a native build with the portable console', true],
  ] as const) {
    it(`opens the live pitch read-out and the fingerprint inspector on ${where}`, () => {
      build.native = native
      const view = singView()
      expect(screen.queryByTestId('live-pitch-debug')).toBeNull()

      fireEvent.click(
        within(view).getByRole('button', { name: 'Toggle debug panel' }),
      )

      expect(
        within(screen.getByTestId('live-pitch-debug')).getByRole('heading', {
          name: 'Live Pitch Debug',
        }),
      ).toBeVisible()
      expect(
        within(screen.getByTestId('fingerprint-inspector')).getByRole(
          'heading',
          { name: 'Reference Fingerprint' },
        ),
      ).toBeVisible()
      expect(localStorage.getItem(DEBUG_KEY)).toBe('true')
    })
  }

  it('is not drawn in a store build, which says nothing of debugging', () => {
    build.native = true
    build.debugTools = false
    const view = singView()

    expect(
      within(view)
        .getAllByRole('button')
        .map((button) => button.getAttribute('aria-label')),
    ).toEqual(['Start singing', 'Stop and match', 'Cancel'])
    expect(everythingShown(view)).not.toMatch(/debug|fingerprint/iu)
  })

  it('leaves the panels shut in a store build even where a test build left them open', () => {
    localStorage.setItem(DEBUG_KEY, 'true')
    build.native = true
    build.debugTools = false
    const view = singView()

    expect(screen.queryByTestId('live-pitch-debug')).toBeNull()
    expect(screen.queryByTestId('fingerprint-inspector')).toBeNull()
    expect(everythingShown(view)).not.toMatch(/debug|fingerprint/iu)
  })
})
