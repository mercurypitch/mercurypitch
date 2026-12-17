// ============================================================
// The 3D tab's HUD, and its MIDI toggle
// ============================================================
//
// A MIDI keyboard reaches the page through Web MIDI. The iPhone's and the
// iPad's web views have none, so in the app the HUD's "MIDI" toggle connected
// nothing there. A native build draws it only where the web view can ask for
// a keyboard (Android's can), the rule the Piano and Guitar control bars
// follow (src/lib/web-midi.ts). The web draws it in every browser.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type * as NativeBuild from '@/lib/native-build'
import type { Tab3DControls } from './Tab3DHud'
import { Tab3DHud } from './Tab3DHud'

/** The build: the web's, until a case makes it a native one. */
const build = vi.hoisted(() => ({ native: false }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
}))

/** Counts each time the toggle asks to connect a keyboard. */
const midiConnect = vi.fn()

/**
 * The HUD at rest: nothing playing, no keyboard. Every control the HUD reads
 * and this file does not name answers 0, which reads as off.
 */
function hud(): void {
  const named: Partial<Tab3DControls> = {
    gameState: () => 'idle',
    songName: () => 'Test song',
    songBpm: () => 96,
    playbackRate: () => 1,
    transposeBounds: () => [-12, 12],
    recentScores: () => [],
    hitResults: () => [],
    detectedMidi: () => null,
    inputMode: () => 'keyboard',
    getInputTimeData: () => null,
    midiConnected: () => false,
    midiConnect,
  }
  const controls = new Proxy(named, {
    get: (target, key: string) =>
      key in target ? target[key as keyof Tab3DControls] : () => 0,
  }) as Tab3DControls
  render(() => <Tab3DHud controls={controls} />)
}

/** The HUD's input toggles, by the names a screen reader reads. */
const inputs = (): string[] =>
  screen
    .getAllByRole('button')
    .map((button) => button.textContent ?? '')
    .filter((name) => ['Mic', 'MIDI', 'Signal'].includes(name))

/** A web view with Web MIDI, as Android's has and the iPad's has not. */
function withWebMidi(): void {
  vi.stubGlobal(
    'navigator',
    Object.create(navigator, {
      requestMIDIAccess: { value: async () => Promise.reject(new Error()) },
    }),
  )
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  midiConnect.mockClear()
  build.native = false
})

describe('the 3D tab HUD on the web', () => {
  for (const webMidi of [false, true]) {
    it(`offers the MIDI toggle ${webMidi ? 'with' : 'without'} Web MIDI, and it asks for a keyboard`, () => {
      if (webMidi) withWebMidi()
      hud()
      fireEvent.click(screen.getByRole('button', { name: 'MIDI' }))

      expect(inputs()).toEqual(['Mic', 'MIDI', 'Signal'])
      expect(midiConnect).toHaveBeenCalledTimes(1)
    })
  }
})

describe('the 3D tab HUD in a native build', () => {
  it('draws no MIDI toggle where the web view has no Web MIDI, as on an iPhone', () => {
    build.native = true
    // jsdom has no Web MIDI, like the iPhone's and the iPad's web views.
    hud()

    expect(screen.queryByRole('button', { name: 'MIDI' })).toBeNull()
    expect(inputs()).toEqual(['Mic', 'Signal'])
  })

  it('keeps it where the web view has Web MIDI, and it asks for a keyboard', () => {
    build.native = true
    withWebMidi()
    hud()
    fireEvent.click(screen.getByRole('button', { name: 'MIDI' }))

    expect(inputs()).toEqual(['Mic', 'MIDI', 'Signal'])
    expect(midiConnect).toHaveBeenCalledTimes(1)
  })
})
