// ============================================================
// The Piano tab's wide control bar, and its MIDI keyboard button
// ============================================================
//
// A MIDI keyboard reaches the page through Web MIDI. The iPad's web view has
// none, so in the app the bar's "Toggle MIDI keyboard" connected nothing
// there. A native build draws it only where the web view can ask for a
// keyboard (Android's can), the rule the phone's options sheet follows
// (PianoMobileStage.test.tsx). The web draws it in every browser, as it
// always has.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type * as NativeBuild from '@/lib/native-build'
import { PianoControlBar } from './PianoControlBar'

/** The build: the web's, until a case makes it a native one. */
const build = vi.hoisted(() => ({ native: false }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
}))

// The bar's first button; the microphone is not what these read.
vi.mock('@/components', () => ({
  MicButton: () => <button type="button" aria-label="Enable microphone" />,
}))

/** Counts each time the bar's button asks to connect or let go of a keyboard. */
const onMidiToggle = vi.fn()

/** The bar at rest: nothing playing, no keyboard, one cycle of two. */
function bar(): void {
  render(() => (
    <PianoControlBar
      isPlaying={() => false}
      isPaused={() => false}
      onPlay={() => undefined}
      onPause={() => undefined}
      onResume={() => undefined}
      onStop={() => undefined}
      playMode={() => 'once'}
      playModeChange={() => undefined}
      practiceCycles={() => 2}
      onCyclesChange={() => undefined}
      currentCycle={() => 1}
      isCountingIn={() => false}
      countInBeat={() => 0}
      volume={() => 80}
      onVolumeChange={() => undefined}
      speed={() => 1}
      onSpeedChange={() => undefined}
      bpm={() => 96}
      onBpmChange={() => undefined}
      micActive={() => false}
      onMicToggle={() => undefined}
      midiConnected={() => false}
      onMidiToggle={onMidiToggle}
      midiDevices={() => []}
      selectedMidiInputId={() => null}
      onMidiDeviceChange={() => undefined}
      showNoteLabels={() => false}
      onToggleNoteLabels={() => undefined}
      zoomPercent={() => 100}
      onZoomIn={() => undefined}
      onZoomOut={() => undefined}
      loopEnabled={() => false}
      loopA={() => 0}
      loopB={() => 0}
      onSetLoopA={() => undefined}
      onSetLoopB={() => undefined}
      onToggleLoop={() => undefined}
      onClearLoop={() => undefined}
    />
  ))
}

/** The bar's buttons, in order, by the names a screen reader reads. */
const names = (): (string | null)[] =>
  screen
    .getAllByRole('button')
    .map((button) => button.getAttribute('aria-label'))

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
  onMidiToggle.mockClear()
  build.native = false
})

describe('the wide Piano control bar on the web', () => {
  for (const webMidi of [false, true]) {
    it(`offers the MIDI keyboard ${webMidi ? 'with' : 'without'} Web MIDI, and it asks for a keyboard`, () => {
      if (webMidi) withWebMidi()
      bar()
      const toggle = screen.getByRole('button', {
        name: 'Toggle MIDI keyboard',
      })
      fireEvent.click(toggle)

      expect(toggle.getAttribute('title')).toBe('Connect MIDI keyboard')
      expect(onMidiToggle).toHaveBeenCalledTimes(1)
    })
  }
})

describe('the wide Piano control bar in a native build', () => {
  it('draws no MIDI keyboard button where the web view has no Web MIDI, as on an iPad', () => {
    build.native = true
    // jsdom has no Web MIDI, like the iPad's web view.
    bar()

    expect(names()).not.toContain('Toggle MIDI keyboard')
    // The note labels follow the transport and the play mode (two radios),
    // where the MIDI button was.
    expect(names().slice(0, 4)).toEqual([
      'Enable microphone',
      'Play',
      'Stop',
      'Toggle note labels',
    ])
  })

  it('keeps it where the web view has Web MIDI, and it asks for a keyboard', () => {
    build.native = true
    withWebMidi()
    bar()
    fireEvent.click(
      screen.getByRole('button', { name: 'Toggle MIDI keyboard' }),
    )

    expect(onMidiToggle).toHaveBeenCalledTimes(1)
    expect(names().slice(3, 5)).toEqual([
      'Toggle MIDI keyboard',
      'Toggle note labels',
    ])
  })
})
