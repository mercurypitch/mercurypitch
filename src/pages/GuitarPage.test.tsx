// ============================================================
// The Guitar page, and its doors to Guitar Night
// ============================================================
//
// The page offers Guitar Night three times: an icon chip in the phone's song
// bar, a "Guitar Night" chip in the bar at tablet width, and a row in the
// phone's options sheet. Guitar Night is a page of its own, and a native
// build does not ship it, so there each door left the app for a page that
// is not in it. A native build draws none of the three, and what stood
// beside each one stays; the web keeps all three, on the one address.
//
// The guitar's own state is the real context over engine doubles. The
// fretboards, the 3D stage and the floating transport are doubles too:
// none is what is asked about here, and a canvas has nothing to draw on in
// this DOM.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GuitarProvider } from '@/contexts/GuitarContext'
import { GUITAR_NIGHT_PATH } from '@/features/guitar-night/route'
import type * as NativeBuild from '@/lib/native-build'
import { GuitarPage } from './GuitarPage'

/** The build and the width: the web on a desk, until a case says otherwise. */
const env = vi.hoisted(() => ({ native: false, narrow: false }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  get IS_NATIVE_BUILD() {
    return env.native
  },
}))
vi.mock('@/lib/use-viewport', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  isNarrow: () => env.narrow,
  isMobile: () => env.narrow,
}))

vi.mock('@/contexts/EngineContext', () => ({
  useEngines: () => ({
    audioEngine: {
      audioCtx: null,
      getTimeData: () => new Float32Array(0),
      onMicLost: () => () => undefined,
      outputDeviceSupported: () => false,
      playClick: () => undefined,
      playNote: () => undefined,
      playTone: () => undefined,
      setInstrument: () => undefined,
      setOutputDevice: async () => Promise.resolve(),
      setVolume: () => undefined,
      startMic: async () => Promise.resolve(true),
      stopAllNotes: () => undefined,
      stopMic: () => undefined,
      stopTone: () => undefined,
    },
    playbackRuntime: {},
    practiceEngine: {
      startMic: async () => Promise.resolve(true),
      stopMic: () => undefined,
    },
    ready: () => true,
  }),
}))

vi.mock('@/components/guitar/GuitarFretboardCanvas', () => ({
  GuitarFretboardCanvas: () => null,
}))
vi.mock('@/components/guitar/InteractiveGuitarFretboardCanvas', () => ({
  InteractiveGuitarFretboardCanvas: () => null,
}))
vi.mock('@/features/guitar/ui/Guitar3DStage', () => ({
  Guitar3DStage: () => null,
}))
vi.mock('@/components/guitar/GuitarControlBar', () => ({
  GuitarControlBar: () => null,
}))
vi.mock('@/components/guitar/DrumMachinePanel', () => ({
  DrumMachinePanel: () => null,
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
    loadSavedSong: () => undefined,
  }),
}))

// A Guitar Pro file that holds only percussion: the parser's answer is the
// one thing the import status is built from.
vi.mock('@/lib/tab/gp-import', () => ({
  GP_FILE_EXTENSIONS: '.gp',
  parseGuitarProFile: async () =>
    Promise.resolve({
      name: 'Drum Study',
      song: {
        name: 'Drum Study',
        bpm: 120,
        tracks: [
          {
            id: 'd1',
            kind: 'percussion',
            name: 'Kit',
            notes: [],
            noteCount: 0,
          },
          {
            id: 'd2',
            kind: 'percussion',
            name: 'Toms',
            notes: [],
            noteCount: 0,
          },
        ],
      },
    }),
}))
vi.mock('@/stores/saved-midi-songs-store', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  saveMidiSong: (name: string, song: unknown) => ({
    id: 'saved-1',
    name,
    song,
  }),
}))

function page(build: { native: boolean; narrow: boolean }): HTMLElement {
  env.native = build.native
  env.narrow = build.narrow
  const [volume, setVolume] = createSignal(80)
  render(() => (
    <GuitarProvider>
      <GuitarPage volume={volume} setVolume={setVolume} />
    </GuitarProvider>
  ))
  // By test id: the bar is a plain div, with no role or name to ask for.
  return screen.getByTestId('gp-song-status-bar')
}

function openOptions(): HTMLElement {
  fireEvent.click(screen.getByRole('button', { name: 'Guitar options' }))
  return screen.getByRole('dialog', { name: 'Guitar options' })
}

/** The labels of the rows under one of the sheet's headings. */
function rowsUnder(sheet: HTMLElement, heading: string): string[] {
  const section = [...sheet.querySelectorAll('section')].find(
    (candidate) => candidate.querySelector('h3')?.textContent === heading,
  )
  return [...(section?.querySelectorAll('label > span:first-child') ?? [])].map(
    (label) => label.textContent ?? '',
  )
}

/** Every link on the page, sheet included, by where it goes. */
const links = (): string[] =>
  [...document.querySelectorAll('a[href]')].map(
    (link) => link.getAttribute('href') ?? '',
  )

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  cleanup()
  env.native = false
  env.narrow = false
})

describe('the Guitar page on the web', () => {
  it('sends the phone bar chip to Guitar Night, beside Options', () => {
    const bar = page({ native: false, narrow: true })

    const door = screen.getByRole('link', { name: 'Open Guitar Night' })
    expect(bar.contains(door)).toBe(true)
    expect(door.getAttribute('href')).toBe(GUITAR_NIGHT_PATH)
    expect(screen.getByRole('button', { name: 'Guitar options' })).toBeTruthy()
  })

  it('keeps the same door in the phone options sheet', () => {
    page({ native: false, narrow: true })
    const sheet = openOptions()

    expect(rowsUnder(sheet, 'More')).toEqual([
      'Guitar Night',
      'Guitar Pro tab',
      'Audio devices',
    ])
    expect(sheet.querySelector('a')?.getAttribute('href')).toBe(
      GUITAR_NIGHT_PATH,
    )
    expect(links()).toEqual([GUITAR_NIGHT_PATH, GUITAR_NIGHT_PATH])
  })

  it('sends the named chip to Guitar Night at tablet width', () => {
    const bar = page({ native: false, narrow: false })

    const door = screen.getByRole('link', { name: 'Guitar Night' })
    expect(bar.contains(door)).toBe(true)
    expect(door.getAttribute('href')).toBe(GUITAR_NIGHT_PATH)
    expect(links()).toEqual([GUITAR_NIGHT_PATH])
  })
})

describe('the Guitar page in a native build', () => {
  it('draws the phone bar with Options and no door', () => {
    const bar = page({ native: true, narrow: true })

    expect(screen.getByRole('button', { name: 'Guitar options' })).toBeTruthy()
    expect(bar.querySelector('a')).toBeNull()
    expect(screen.queryByRole('link')).toBeNull()
    expect(links()).toEqual([])
  })

  it('leaves no Guitar Night row in the phone options sheet', () => {
    page({ native: true, narrow: true })
    const sheet = openOptions()

    // The rows that stood beside it keep the section from being empty.
    expect(rowsUnder(sheet, 'More')).toEqual([
      'Guitar Pro tab',
      'Audio devices',
    ])
    expect(sheet.textContent).not.toMatch(/Guitar Night/u)
    expect(links()).toEqual([])
  })

  it('draws the tablet bar with its other chips and no door', () => {
    const bar = page({ native: true, narrow: false })

    expect(screen.getByRole('button', { name: 'Import GP' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Devices' })).toBeTruthy()
    expect(bar.querySelector('a')).toBeNull()
    expect(document.body.textContent).not.toMatch(/Guitar Night/u)
    expect(links()).toEqual([])
  })
})

describe('importing a Guitar Pro file with only drums in it', () => {
  it('says how many drum parts were kept and that this view cannot play them', async () => {
    const bar = page({ native: false, narrow: false })
    const input = document.querySelector('input[type="file"][accept=".gp"]')
    expect(input).not.toBeNull()
    Object.defineProperty(input, 'files', {
      configurable: true,
      value: [new File(['gp'], 'drum-study.gp')],
    })
    fireEvent.change(input as HTMLInputElement)

    await vi.waitFor(() =>
      expect(bar.textContent).toContain(
        'Imported Drum Study: 2 drum parts preserved; this pitch view cannot play them',
      ),
    )
  })
})

describe('the box that holds the neck, the tuner or the riff tracker', () => {
  const box = (): Element =>
    document.querySelector('#guitar-fretboard-container')!
  const show = (view: string): void => {
    fireEvent.click(screen.getByRole('radio', { name: view }))
  }
  const practice = (mode: string): void => {
    fireEvent.change(screen.getByLabelText('Mode'), { target: { value: mode } })
  }

  it.each([
    ['tuner', 'guitar-tuner'],
    ['riffTracker', 'guitar-riff-tracker'],
  ])('grows with the %s, and with no other view', (mode, panel) => {
    page({ native: true, narrow: false })
    show('Fretboard')
    expect(box().className).toBe('')

    practice(mode)
    expect(box().querySelector(`[data-testid="${panel}"]`)).not.toBeNull()
    expect(box().className).toBe('gp-holds-panel')

    show('3D')
    expect(box().className).toBe('')
  })
})
