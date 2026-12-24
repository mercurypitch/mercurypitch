// ============================================================
// The Piano page in the pseudo-language
// ============================================================
//
// What the page writes around its canvas comes through the language layer
// (piano-room.messages.ts, run-score.messages.ts and, for the bar over the
// canvas, practice-view.messages.ts), so a page that stands open while the
// language changes shows none of it in plain English: the bar in both
// views, the line that stands while the sheet view loads, the cover while a
// file is dragged over it, and a finished run's score in every grade: all
// that those two last modules have. Its notices are written once, as they
// are sent, in the language of that moment. The canvas and the control bar
// are doubles, as in the page's pins: each has a walk of its own.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type * as NativeBuild from '@/lib/native-build'

vi.mock('@/components/shared/run-score.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { RUN_SCORE } = await importOriginal<{ RUN_SCORE: object }>()
  return { RUN_SCORE: noteAsked('i18n:run-score', RUN_SCORE) }
})
vi.mock('@/components/practice-view.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { PRACTICE_VIEW } = await importOriginal<{ PRACTICE_VIEW: object }>()
  return { PRACTICE_VIEW: noteAsked('i18n:practice-view', PRACTICE_VIEW) }
})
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
    currentMelodyName: () => '',
    importStatus: () => '',
    importMidi: () => undefined,
    importMidiFile: async () => Promise.resolve(),
  }),
}))

import { setAppLocale } from '@/lib/i18n/locale'
import { notifications, setNotifications } from '@/stores/notifications-store'
import { setPianoSheetView } from '@/stores/ui-store'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain, plainIn } from '@/tests/helpers/plain-letters'
import { saidIn } from '@/tests/helpers/said-in'
import type { PianoPageProps } from './piano-page.fixture'
import { finishedRun, pageControllerAt, pianoPageAt, } from './piano-page.fixture'
import { PianoPage } from './PianoPage'

/** The page in English, with `over` in place. */
const page = (over: Partial<PianoPageProps> = {}): HTMLElement =>
  render(() => <PianoPage {...pianoPageAt(over)} />).container

/** The canvas's box, where a file is dropped, by the id the page gives it. */
const canvasBox = (root: HTMLElement): Element =>
  root.querySelector('#falling-notes-canvas-container')!

/** A file dragged over the canvas or let go there, as a browser tells it. */
const drag = (what: 'dragenter' | 'drop', name: string): Event =>
  Object.assign(new Event(what, { bubbles: true, cancelable: true }), {
    dataTransfer: { types: ['Files'], files: [new File([], name)] },
  })

afterEach(() => {
  cleanup()
  setPianoSheetView(false)
  setNotifications([])
})

describe('the Piano page in the pseudo-language', () => {
  it('says nothing in plain English as lanes, nor as notation on its way', () => {
    const said = [false, true].map((sheet) => {
      setAppLocale('en')
      setPianoSheetView(sheet)
      const root = page()
      setAppLocale('en-XA')
      const found = [saidIn(root).length, plainIn(root)]
      cleanup()
      return found
    })

    expect(said).toEqual([
      [11, []],
      [12, []],
    ])
    expect(neverAsked('i18n:practice-view')).toEqual([])
  })

  it('says nothing in plain English while a file is dragged over it', () => {
    const box = canvasBox(page())
    box.dispatchEvent(drag('dragenter', 'canon.mid'))
    setAppLocale('en-XA')

    expect([saidIn(box).length, plainIn(box)]).toEqual([1, []])
  })

  it('writes its notices in the language then shown', async () => {
    const root = page({
      fallingNotes: pageControllerAt({
        startMic: async () => Promise.resolve(false),
      }),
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

  it('says nothing in plain English over a finished run, in any grade', () => {
    const said = [10_000, 8000, 6500, 5000, 0].map((score) => {
      setAppLocale('en')
      const run = finishedRun(score * 124, 12_400, 10_370)
      const root = page({ fallingNotes: run })
      const readout = root.querySelector('.fn-score-corner')!
      setAppLocale('en-XA')
      const found = [saidIn(readout)[2], plainIn(readout)]
      cleanup()
      return found
    })

    expect(said).toEqual([
      ['100٪', []],
      ['80٪', []],
      ['65٪', []],
      ['50٪', []],
      ['0٪', []],
    ])
    expect(neverAsked('i18n:run-score')).toEqual([])
  })
})
