// ============================================================
// The Guitar page in the pseudo-language
// ============================================================
//
// What the page writes around its canvas comes through the language layer
// (guitar-room.messages.ts, and what it shares with the Piano page), so a
// page that stands open while the language changes shows none of it in plain
// English: its controls in the song bar, on a wide screen and on a phone,
// the sheet of options, the line for a Guitar Pro file, the cover while a
// file is dragged over the canvas, and a finished run's score. Its notices
// are written once, as they are sent, in the language of that moment.
//
// What still reads as it did is named: the song, the file, and why a file
// did not load, where its reader says it in words of its own. The canvas,
// the control bar and the practice modes each have a walk of their own.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type * as NativeBuild from '@/lib/native-build'

const env = vi.hoisted(() => ({
  narrow: false,
  guitar: undefined as unknown,
  read: (): unknown => undefined,
}))

vi.mock('@/components/guitar/guitar-room.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { GUITAR_ROOM } = await importOriginal<{ GUITAR_ROOM: object }>()
  return { GUITAR_ROOM: noteAsked('i18n:guitar-room', GUITAR_ROOM) }
})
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
// The importer is the real one, over a file already read, as in the pins.
vi.mock('@coderline/alphatab', () => ({
  importer: { ScoreLoader: { loadScoreFromBytes: () => env.read() } },
}))
vi.mock('@/lib/tab/gp-to-midi-song', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  scoreToMidiSong: (tab: unknown) => tab,
  scoreName: () => 'Canon in D',
}))

import { setAppLocale } from '@/lib/i18n/locale'
import { notifications, setNotifications } from '@/stores/notifications-store'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain, plainIn } from '@/tests/helpers/plain-letters'
import { saidIn } from '@/tests/helpers/said-in'
import type { GuitarOver } from './guitar-page.fixture'
import { finishedRun, guitarAt, picked, tabOf } from './guitar-page.fixture'
import { GuitarPage } from './GuitarPage'

/** The page with `over` in place, on a desk or on a phone held upright. */
function page(over: GuitarOver = {}, narrow = false): HTMLElement {
  env.narrow = narrow
  env.guitar = guitarAt(over)
  return render(() => (
    <GuitarPage volume={() => 80} setVolume={(() => undefined) as never} />
  )).container
}

/** What stands in English is read again once the language has changed: how
 *  many lines there were, how many there are, and which are plain still. */
function changed(
  root: Element,
  names: readonly string[] = [],
): [number, number, string[]] {
  const lines = saidIn(root).length
  setAppLocale('en-XA')
  return [lines, saidIn(root).length, plainIn(root, names)]
}

const songBar = (): Element => screen.getByTestId('gp-song-status-bar')

/** A file dragged over the canvas or let go there, as a browser tells it. */
const drag = (what: 'dragenter' | 'drop', name: string): Event =>
  Object.assign(new Event(what, { bubbles: true, cancelable: true }), {
    dataTransfer: { types: ['Files'], files: [new File([], name)] },
  })

/** The canvas's box, where a file is dropped. */
const canvasBox = (root: HTMLElement): Element =>
  root.querySelector('#guitar-fretboard-container')!

/** The line for a Guitar Pro file, once it stands as `line` in English. */
async function lineChanged(
  line: string,
  read: () => unknown,
  bytes?: () => Promise<ArrayBuffer>,
  name = 'canon.gp',
): Promise<string> {
  env.read = read
  const input = page().querySelector('input[type="file"][accept^=".gp"]')!
  Object.defineProperty(input, 'files', { value: [picked(name, bytes)] })
  fireEvent.change(input)
  await vi.waitFor(() => {
    expect(saidIn(songBar()).at(-1)).toBe(line)
  })
  setAppLocale('en-XA')
  return saidIn(songBar()).at(-1) ?? ''
}

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  cleanup()
  setNotifications([])
})

describe('the Guitar page in the pseudo-language', () => {
  it('says nothing in plain English in the song bar, wide or on a phone', () => {
    const said = [false, true].map((narrow) => {
      setAppLocale('en')
      page({}, narrow)
      // A phone draws the button for the options as a symbol: the word in
      // it, "Options", shows at no width and stays as it is.
      const found = changed(songBar(), ['Twinkle', 'Options'])
      cleanup()
      return found
    })

    expect(said).toEqual([
      [18, 18, []],
      [8, 8, []],
    ])
  })

  it('says nothing in plain English in the sheet of options', () => {
    page({}, true)
    fireEvent.click(screen.getByRole('button', { name: 'Guitar options' }))

    expect(changed(screen.getByRole('dialog'))).toEqual([16, 16, []])
  })

  it('says nothing in plain English while a file is dragged over it', () => {
    const box = canvasBox(page())
    box.dispatchEvent(drag('dragenter', 'canon.gp'))

    expect(changed(box)).toEqual([1, 1, []])
  })

  it('writes its notices in the language then shown', async () => {
    const root = page({
      guitar: { startMic: async () => Promise.resolve(false) },
    })
    setAppLocale('en-XA')

    canvasBox(root).dispatchEvent(drag('drop', 'canon.pdf'))
    fireEvent.click(screen.getByTestId('mic'))

    await vi.waitFor(() => {
      expect(
        notifications().map((notice) => holdsPlain(notice.message)),
      ).toEqual([false, false])
    })
  })

  it.each<[string, () => unknown]>([
    ['Loaded Canon in D (1 pitched part)', () => tabOf(1, 0)],
    [
      'Loaded Canon in D (3 pitched parts; 2 drum parts preserved)',
      () => tabOf(3, 2),
    ],
    ['No playable tracks found in this tab.', () => tabOf(0, 0)],
    [
      'Failed to load tab',
      () => {
        // eslint-disable-next-line no-throw-literal -- a reader that throws no error at all
        throw 'no reason given'
      },
    ],
  ])('changes the line "%s" with the language', async (line, read) => {
    const said = await lineChanged(line, read)

    expect(holdsPlain(said, ['Canon in D'])).toBe(false)
  })

  it('changes the line of a file on its way, and keeps its name', async () => {
    const said = await lineChanged(
      'Loading canon.gp…',
      () => undefined,
      () => new Promise(() => undefined),
    )

    expect([said.includes('canon.gp'), holdsPlain(said, ['canon.gp'])]).toEqual(
      [true, false],
    )
  })

  it('changes the line of a file that is no tab', async () => {
    const said = await lineChanged(
      'That file is not a tab. Open a Guitar Pro or MIDI (.mid) file.',
      () => {
        throw new Error('Unsupported format')
      },
      undefined,
      'canon.pdf',
    )

    expect(holdsPlain(said)).toBe(false)
  })

  it("leaves a reader's own reason in the reader's words, behind the app's", async () => {
    const said = await lineChanged(
      'Failed to load tab: Unsupported format',
      () => {
        throw new Error('Unsupported format')
      },
    )

    expect([
      said.includes('Unsupported format'),
      holdsPlain(said, ['Unsupported format']),
    ]).toEqual([true, false])
  })

  it('says nothing in plain English over a finished run', () => {
    const root = page(finishedRun(1_145_760, 12_400, 10_370))

    expect(changed(root.querySelector('.fn-score-corner')!)).toEqual([7, 7, []])
  })

  it('has come to every message but those its canvas draws', () => {
    expect(neverAsked('i18n:guitar-room')).toEqual([
      'timing.perfect',
      'timing.great',
      'timing.good',
      'timing.miss',
      'getReady',
      'paused',
      'finished',
      'score',
    ])
  })
})
