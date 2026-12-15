// ============================================================
// The Piano page's song bar, and its door to Piano Night
// ============================================================
//
// At tablet width and wider the song bar ends on a "Piano Night" chip: a
// link to a page of its own. A native build does not ship that page, so the
// chip left the app for a page that is not in it. A native build draws the
// bar without the chip; the web keeps it, on the one address. The phone's
// two doors are PianoMobileStage.test.tsx's.
//
// The canvas and the transport bar are doubles: neither is what is asked
// about here, and a canvas has nothing to draw on in this DOM.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PIANO_NIGHT_PATH } from '@/features/piano-night/route'
import type * as NativeBuild from '@/lib/native-build'
import { PianoPage } from './PianoPage'

type PianoPageProps = Parameters<typeof PianoPage>[0]

/** The build: the web's, until a case makes it a native one. */
const build = vi.hoisted(() => ({ native: false }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  get IS_NATIVE_BUILD() {
    return build.native
  },
}))
vi.mock('@/lib/use-viewport', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  isNarrow: () => false,
}))
vi.mock('@/components/FallingNotesCanvas', () => ({
  FallingNotesCanvas: () => null,
}))
vi.mock('@/components/piano/PianoControlBar', () => ({
  PianoControlBar: () => null,
}))
vi.mock('@/components/shared/control-bar/ControlOverlay', () => ({
  ControlOverlay: () => null,
}))
vi.mock('@/lib/use-midi-song-picker', () => ({
  useMidiSongPicker: () => ({
    isModalOpen: () => false,
    setIsModalOpen: () => undefined,
    trackModalSong: () => null,
    currentMelodyName: () => 'Twinkle',
    importStatus: () => '',
    importMidi: () => undefined,
    importMidiFile: async () => Promise.resolve(),
  }),
}))

/** A controller at rest: no song's tracks, nothing playing, no microphone. */
const fallingNotes = {
  isMicActive: () => false,
  gameState: () => 'idle',
  getInputLevel: () => 0,
  currentPitch: () => null,
  currentSong: () => null,
  songNotes: () => [],
  mutedTrackIds: () => new Set<string>(),
  visibleTrackIds: () => new Set<string>(),
  toggleTrackMute: () => undefined,
  toggleTrackVisibility: () => undefined,
  loadSong: () => undefined,
  changeScoreTrack: () => undefined,
} as unknown as PianoPageProps['fallingNotes']

const runtime = {
  transport: {
    phase: () => 'idle',
    seekToBeat: () => undefined,
    timeline: {
      tempoBpm: () => 96,
      playheadBeat: () => 0,
      totalBeats: () => 0,
    },
  },
} as unknown as PianoPageProps['performance']

function page(native: boolean): HTMLElement {
  build.native = native
  render(() => (
    <PianoPage
      fallingNotes={fallingNotes}
      performance={runtime}
      volume={() => 80}
      onVolumeChange={() => undefined}
      loopEnabled={() => false}
      loopA={() => 0}
      loopB={() => 0}
      onSetLoopA={() => undefined}
      onSetLoopB={() => undefined}
      onToggleLoop={() => undefined}
      onClearLoop={() => undefined}
      onMoveLoopA={() => undefined}
      onMoveLoopB={() => undefined}
    />
  ))
  // By test id: the bar is a plain div, with no role or name to ask for.
  return screen.getByTestId('fn-song-status-bar')
}

/** Every link on the page, by where it goes. */
const links = (): string[] =>
  [...document.querySelectorAll('a[href]')].map(
    (link) => link.getAttribute('href') ?? '',
  )

afterEach(() => {
  cleanup()
  build.native = false
})

describe('the Piano page at tablet width', () => {
  it('sends the last chip in the song bar to Piano Night on the web', () => {
    const bar = page(false)

    const door = screen.getByRole('link', { name: 'Piano Night' })
    expect(bar.contains(door)).toBe(true)
    expect(door.getAttribute('href')).toBe(PIANO_NIGHT_PATH)
    expect(links()).toEqual([PIANO_NIGHT_PATH])
  })

  it('draws the song bar without the door in a native build', () => {
    const bar = page(true)

    // The bar is still the bar: its song and its import are there.
    expect(screen.getByRole('button', { name: 'Import MIDI' })).toBeTruthy()
    expect(bar.textContent).toContain('Twinkle')
    expect(screen.queryByRole('link')).toBeNull()
    expect(document.body.textContent).not.toMatch(/Piano Night/u)
    expect(links()).toEqual([])
  })
})
