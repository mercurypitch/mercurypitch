// ============================================================
// The Guitar page in English, word for word
// ============================================================
//
// What the page itself says around its canvas, held to its whole English:
// its controls in the song bar of a wide screen, the one button and the
// sheet of options a phone has in their place, the line under the bar for a
// Guitar Pro file, whatever that file holds, the cover while a file is
// dragged over the canvas, its notices, and a finished run's score with
// what comes next. Written before the English moved into messages, and left
// as it was by the move.
//
// The canvases are doubles, and so is the control bar, whose words are
// instrument-bar-english.test.tsx's: a button that asks for the microphone
// stands for it. The practice modes are guitar-modes-english.test.tsx's.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as NativeBuild from '@/lib/native-build'
import { notifications, setNotifications } from '@/stores/notifications-store'
import { saidIn } from '@/tests/helpers/said-in'
import type { GuitarOver } from './guitar-page.fixture'
import { finishedRun, guitarAt, picked, tabOf } from './guitar-page.fixture'
import { GuitarPage } from './GuitarPage'

/** The screen's width, what the guitar holds, and what a file is read as. */
const env = vi.hoisted(() => ({
  narrow: false,
  guitar: undefined as unknown,
  read: (): unknown => undefined,
}))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  IS_NATIVE_BUILD: true,
}))
vi.mock('@/lib/use-viewport', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  isNarrow: () => env.narrow,
  isMobile: () => env.narrow,
}))
vi.mock('@/contexts/EngineContext', () => ({
  useEngines: () => ({ audioEngine: null }),
}))
vi.mock('@/contexts/GuitarContext', () => ({ useGuitar: () => env.guitar }))
vi.mock('@/components/guitar/GuitarFretboardCanvas', () => ({
  GuitarFretboardCanvas: () => null,
}))
vi.mock('@/components/guitar/InteractiveGuitarFretboardCanvas', () => ({
  InteractiveGuitarFretboardCanvas: () => null,
}))
vi.mock('@/features/guitar/ui/Guitar3DStage', () => ({
  Guitar3DStage: () => null,
}))
vi.mock('@/components/shared/control-bar/ControlOverlay', () => ({
  ControlOverlay: (props: { children: JSX.Element }) => <>{props.children}</>,
}))
vi.mock('@/components/guitar/GuitarControlBar', () => ({
  GuitarControlBar: (props: { onMicToggle: () => void }) => (
    <button data-testid="mic" onClick={() => props.onMicToggle()} />
  ),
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
// The importer is the real one, over a file already read: `env.read` gives
// the tab in it, or throws as the reader does over a file it cannot take.
vi.mock('@coderline/alphatab', () => ({
  importer: { ScoreLoader: { loadScoreFromBytes: () => env.read() } },
}))
vi.mock('@/lib/tab/gp-to-midi-song', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  scoreToMidiSong: (tab: unknown) => tab,
  scoreName: () => 'Canon in D',
}))

/** The page with `over` in place, on a desk or on a phone held upright. */
function page(over: GuitarOver = {}, narrow = false): HTMLElement {
  env.narrow = narrow
  env.guitar = guitarAt(over)
  return render(() => (
    <GuitarPage volume={() => 80} setVolume={(() => undefined) as never} />
  )).container
}

/** What the song bar says past the song's own buttons, which are shared. */
const barAfterSong = (): string[] => {
  const said = saidIn(screen.getByTestId('gp-song-status-bar'))
  return said.slice(said.indexOf('Import MIDI') + 1)
}

/** The line under the song bar, or nothing. */
const statusLine = (): string | undefined =>
  saidIn(screen.getByTestId('gp-song-status-bar')).at(-1)

/** What the notices say. */
const notices = (): string[] => notifications().map((notice) => notice.message)

/** A file dragged over the canvas or let go there, as a browser tells it. */
const drag = (what: 'dragenter' | 'drop', name: string): Event =>
  Object.assign(new Event(what, { bubbles: true, cancelable: true }), {
    dataTransfer: { types: ['Files'], files: [new File([], name)] },
  })

/** The canvas's box, where a file is dropped. */
const canvasBox = (root: HTMLElement): Element =>
  root.querySelector('#guitar-fretboard-container')!

/** Hand the page a Guitar Pro file, as its own file button does. */
function importTab(root: HTMLElement, file: File): void {
  const input = root.querySelector('input[type="file"][accept^=".gp"]')!
  Object.defineProperty(input, 'files', { configurable: true, value: [file] })
  fireEvent.change(input)
}

/** The line once the page has read a file that `read` stands for. */
async function lineAfter(read: () => unknown): Promise<string | undefined> {
  env.read = read
  const root = page()
  importTab(root, picked('canon.gp'))
  await vi.waitFor(() => {
    expect(statusLine()).not.toMatch(/^Loading/u)
  })
  const line = statusLine()
  cleanup()
  return line
}

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  cleanup()
  setNotifications([])
})

describe("the Guitar page's English over the canvas", () => {
  it('names its sounds, its views, the tab import and the devices on a wide screen', () => {
    page()

    expect(barAfterSong()).toEqual([
      'name: Sound',
      'Sound',
      'Acoustic',
      'Electric',
      'Bass',
      'name: View',
      'Fretboard',
      'Practice',
      '3D',
      'tip: Import a Guitar Pro tab (or drop one on the canvas)',
      'Import GP',
      'tip: Audio input/output devices',
      'Devices',
    ])
  })

  it('has one button for them on a phone', () => {
    page({}, true)

    expect(barAfterSong()).toEqual([
      'name: Guitar options',
      'tip: Sound, view, import & devices',
      'Options',
    ])
  })

  it('lists them in the sheet that button opens', () => {
    page({}, true)

    fireEvent.click(screen.getByRole('button', { name: 'Guitar options' }))
    const sheet = screen.getByRole('dialog', { name: 'Guitar options' })

    expect(
      [...sheet.querySelectorAll('section')].flatMap((section) =>
        saidIn(section),
      ),
    ).toEqual([
      'Sound',
      'name: Instrument sound',
      'Acoustic',
      'Electric',
      'Bass',
      'View',
      'name: Fretboard view',
      'Fretboard',
      'Practice',
      '3D',
      'More',
      'Guitar Pro tab',
      'Import',
      'Audio devices',
      'Open',
    ])
  })

  it('covers the canvas while a file is dragged over it', () => {
    const box = canvasBox(page())
    const before = saidIn(box)

    box.dispatchEvent(drag('dragenter', 'canon.gp'))

    expect([before, saidIn(box)]).toEqual([
      [],
      ['Drop MIDI or Guitar Pro to load'],
    ])
  })

  it('says what it takes when a file of another kind is dropped', () => {
    canvasBox(page()).dispatchEvent(drag('drop', 'canon.pdf'))

    expect(notices()).toEqual([
      'Drop a MIDI (.mid) or Guitar Pro file to load it here.',
    ])
  })

  it('says so when the microphone does not open', async () => {
    page({ guitar: { startMic: async () => Promise.resolve(false) } })

    fireEvent.click(screen.getByTestId('mic'))

    await vi.waitFor(() => {
      expect(notices()).toEqual([
        'Microphone unavailable. Check permissions or the selected input device.',
      ])
    })
  })
})

describe('the line for a Guitar Pro file in English', () => {
  it('says the file is being read, by its name', () => {
    const root = page()

    importTab(
      root,
      picked('canon.gp', () => new Promise(() => undefined)),
    )

    expect(statusLine()).toBe('Loading canon.gp…')
  })

  it.each([
    [1, 0, 'Loaded Canon in D (1 pitched part)'],
    [2, 0, 'Loaded Canon in D (2 pitched parts)'],
    [1, 1, 'Loaded Canon in D (1 pitched part; 1 drum part preserved)'],
    [1, 2, 'Loaded Canon in D (1 pitched part; 2 drum parts preserved)'],
    [3, 1, 'Loaded Canon in D (3 pitched parts; 1 drum part preserved)'],
    [3, 2, 'Loaded Canon in D (3 pitched parts; 2 drum parts preserved)'],
    [
      0,
      1,
      'Imported Canon in D: 1 drum part preserved; this pitch view cannot play it',
    ],
    [
      0,
      2,
      'Imported Canon in D: 2 drum parts preserved; this pitch view cannot play them',
    ],
  ])('counts %i pitched and %i drum parts', async (pitched, drums, line) => {
    expect(await lineAfter(() => tabOf(pitched, drums))).toBe(line)
  })

  it('counts no drum part in a tab whose pitched parts hold no note', async () => {
    const tab = tabOf(1, 0)
    const silent = tab.tracks.map((part) => ({ ...part, notes: [] }))

    expect(await lineAfter(() => ({ ...tab, tracks: silent }))).toBe(
      'Imported Canon in D: 0 drum parts preserved; this pitch view cannot play them',
    )
  })

  it('says that a file did not load, and why in the words of what stopped it', async () => {
    const said = [
      await lineAfter(() => tabOf(0, 0)),
      await lineAfter(() => {
        throw new Error('Unsupported format')
      }),
      await lineAfter(() => {
        // eslint-disable-next-line no-throw-literal -- a reader that throws no error at all
        throw 'no reason given'
      }),
    ]

    expect(said).toEqual([
      'No playable tracks found in this tab.',
      'Failed to load tab: Unsupported format',
      'Failed to load tab',
    ])
  })
})

describe("a finished run's score in English", () => {
  /** What the readout says after `score` points over `notes` notes. */
  const scored = (score: number, notes: number, combo: number): string[] => {
    const root = page(finishedRun(score, notes, combo))
    const said = saidIn(root.querySelector('.fn-score-corner')!)
    cleanup()
    return said
  }

  it('says how it went and what comes next', () => {
    expect(scored(9240, 100, 37)).toEqual([
      'name: Run score',
      'Complete',
      '92%',
      'Pitch Perfect!',
      '100 notes · Max Combo: 37x',
      'Play Again',
      'Close',
    ])
  })

  it.each([
    ['100%', 'Pitch Perfect!', 10_000],
    ['90%', 'Pitch Perfect!', 9000],
    ['89%', 'Excellent!', 8900],
    ['80%', 'Excellent!', 8000],
    ['79%', 'Good!', 7900],
    ['65%', 'Good!', 6500],
    ['64%', 'Okay!', 6400],
    ['50%', 'Okay!', 5000],
    ['49%', 'Keep Practicing!', 4900],
    ['0%', 'Keep Practicing!', 0],
  ])('grades %s "%s"', (share, grade, score) => {
    expect(scored(score, 100, 4).slice(2, 4)).toEqual([share, grade])
  })

  it('counts a run of no notes as it counts any other', () => {
    expect(scored(0, 0, 0).slice(2, 5)).toEqual([
      '0%',
      'Keep Practicing!',
      '0 notes · Max Combo: 0x',
    ])
  })
})
