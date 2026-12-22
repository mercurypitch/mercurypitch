// ============================================================
// The Piano page in English, word for word
// ============================================================
//
// What the page itself says around its canvas, held to its whole English:
// the toolbar over it in both views, the cover while a file is dragged over
// it, the line that stands while the sheet view loads, the notices of a
// file it cannot take and of a microphone that did not open, and a finished
// run's score with every grade at both ends of its range. Written before
// the English moved into messages, and left as it was by the move.
//
// The canvas is a double, and so is the control bar, whose words are
// instrument-bar-english.test.tsx's: a button that asks for the microphone
// stands for it.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type * as NativeBuild from '@/lib/native-build'
import { notifications, setNotifications } from '@/stores/notifications-store'
import { setPianoSheetView } from '@/stores/ui-store'
import { saidIn } from '@/tests/helpers/said-in'
import type { PianoPageProps } from './piano-page.fixture'
import { finishedRun, pageControllerAt, pianoPageAt, } from './piano-page.fixture'
import { PianoPage } from './PianoPage'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  IS_NATIVE_BUILD: true,
}))
vi.mock('@/lib/use-viewport', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  isNarrow: () => false,
}))
vi.mock('@/components/FallingNotesCanvas', () => ({
  FallingNotesCanvas: () => null,
}))
// Never arrives, so the line that stands in its place stays.
vi.mock('@/components/SheetMusicView', () => new Promise(() => undefined))
vi.mock('@/components/shared/control-bar/ControlOverlay', () => ({
  ControlOverlay: (props: { children: JSX.Element }) => <>{props.children}</>,
}))
vi.mock('@/components/piano/PianoControlBar', () => ({
  PianoControlBar: (props: { onMicToggle: () => void }) => (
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
  }),
}))

/** The page at rest, with `over` in place. */
function page(over: Partial<PianoPageProps> = {}): HTMLElement {
  return render(() => <PianoPage {...pianoPageAt(over)} />).container
}

/** The canvas's box, where a file is dropped, by the id the page gives it. */
function canvasBox(root: HTMLElement): Element {
  const box = root.querySelector('#falling-notes-canvas-container')
  if (box === null) throw new Error('the page drew no canvas')
  return box
}

/** A file dragged over the canvas or let go there, as a browser tells it. */
const drag = (what: 'dragenter' | 'drop', name: string): Event =>
  Object.assign(new Event(what, { bubbles: true, cancelable: true }), {
    dataTransfer: { types: ['Files'], files: [new File([], name)] },
  })

/** What the notices say. */
const notices = (): string[] => notifications().map((notice) => notice.message)

afterEach(() => {
  cleanup()
  setPianoSheetView(false)
  setNotifications([])
})

describe("the Piano page's English", () => {
  it('names the room over the canvas and says what each view is', () => {
    page()
    const lanes = saidIn(screen.getByTestId('practice-view-toolbar'))

    setPianoSheetView(true)

    expect([
      lanes,
      saidIn(screen.getByTestId('practice-view-toolbar')).slice(0, 2),
    ]).toEqual([
      [
        'Piano guide',
        'Live pitch lanes and timing feedback',
        'name: Visualization view',
        'tip: Show the scrolling melody guide',
        'Melody',
        'tip: Show standard music notation',
        'Notation',
      ],
      ['Piano guide', 'Readable score, synced to the playhead'],
    ])
  })

  it('says the notation is on its way while the sheet view loads', () => {
    setPianoSheetView(true)
    const root = page()

    expect(root.querySelector('.sheet-loading')?.textContent).toBe(
      'Preparing notation…',
    )
  })

  it('covers the canvas while a file is dragged over it', () => {
    const box = canvasBox(page())
    const before = saidIn(box)

    box.dispatchEvent(drag('dragenter', 'canon.mid'))

    expect([before, saidIn(box)]).toEqual([[], ['Drop MIDI to load']])
  })

  it('says what it takes when a file of another kind is dropped', () => {
    canvasBox(page()).dispatchEvent(drag('drop', 'canon.pdf'))

    expect(notices()).toEqual(['Drop a .mid or .midi file to load it here.'])
  })

  it('says so when the microphone does not open', async () => {
    page({
      fallingNotes: pageControllerAt({
        startMic: async () => Promise.resolve(false),
      }),
    })

    fireEvent.click(screen.getByTestId('mic'))

    await vi.waitFor(() => {
      expect(notices()).toEqual([
        'Microphone unavailable. Check permissions or the selected input device.',
      ])
    })
  })
})

describe("a finished run's score in English", () => {
  /** What the readout says after `score` points over `notes` notes. */
  const scored = (score: number, notes: number, combo: number): string[] => {
    const root = page({ fallingNotes: finishedRun(score, notes, combo) })
    const said = saidIn(root.querySelector('.fn-score-corner')!)
    cleanup()
    return said
  }

  it('names itself, then says the share, a grade, the notes and the longest combo', () => {
    expect(scored(9240, 100, 37)).toEqual([
      'name: Run score',
      'Complete',
      '92%',
      'Pitch Perfect!',
      '100 notes · Max Combo: 37x',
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

  it('writes one note and none as it writes any number of them', () => {
    expect([scored(80, 1, 1).slice(2), scored(0, 0, 0).slice(2)]).toEqual([
      ['80%', 'Excellent!', '1 notes · Max Combo: 1x'],
      ['0%', 'Keep Practicing!', '0 notes · Max Combo: 0x'],
    ])
  })
})
