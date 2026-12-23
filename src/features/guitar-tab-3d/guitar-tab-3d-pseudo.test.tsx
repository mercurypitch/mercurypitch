// ============================================================
// The 3D tab view in the pseudo-language
// ============================================================
//
// What the 3D view writes over its canvas and draws on it comes through the
// language layer (guitar-3d.messages.ts, and what it shares with the other
// views), so a view that stands open while the language changes shows none
// of it in plain English: the bar in both of its docks, the panel of the
// loop, the score card, the dial, the monitor of the input, the view's own
// name and keys, and the marks beside a bent string, for which the canvas
// has to be painted again.
//
// What still reads as it did is named: the song, a bar with its beat ("1.1"),
// and the dial's three axes.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { readableCanvas } from '@/components/falling-notes-canvas.fixture'
import type * as NativeBuild from '@/lib/native-build'

vi.mock('./guitar-3d.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { GUITAR_3D } = await importOriginal<{ GUITAR_3D: object }>()
  return { GUITAR_3D: noteAsked('i18n:guitar-3d', GUITAR_3D) }
})
vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  IS_NATIVE_BUILD: true,
}))
// An Android web view, which can ask for a keyboard.
vi.mock('@/lib/web-midi', () => ({ webMidiAvailable: () => true }))

import { setAppLocale } from '@/lib/i18n/locale'
import { turned } from '@/tests/helpers/language-turned'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import type { GuitarTab3DViewProps } from './GuitarTab3DView'
import { GuitarTab3DView } from './GuitarTab3DView'
import { DEFAULT_CAMERA } from './renderer/camera'
import { controlsAt, judgedAs, marksDrawn, noteAt } from './tab-3d.fixture'
import { NavGizmo } from './ui/NavGizmo'
import type { Tab3DControls } from './ui/Tab3DHud'
import { Tab3DHud } from './ui/Tab3DHud'
import { Tab3DInputMonitor } from './ui/Tab3DInputMonitor'

/** The first beat of the first bar, no number of its own. */
const BAR_BEAT = '1.1'
const NAMES = ['Canon in D', BAR_BEAT]

function hud(over: Partial<Tab3DControls> = {}): HTMLElement {
  return render(() => <Tab3DHud controls={controlsAt(over)} />).container
}

const viewAt = (
  over: Partial<GuitarTab3DViewProps> = {},
): GuitarTab3DViewProps => ({
  fallingNotes: () => [],
  playheadBeat: () => 0,
  visibleBeatWindow: () => 8,
  showNoteLabels: () => true,
  showFretboard: () => true,
  isActive: () => true,
  showGizmo: () => false,
  ...over,
})

let canvas: ReturnType<typeof readableCanvas>

beforeEach(() => {
  localStorage.clear()
  canvas = readableCanvas()
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('the 3D tab view in the pseudo-language', () => {
  it.each(['bottom', 'top'])(
    'says nothing in plain English in a bar at the %s',
    (dock) => {
      localStorage.setItem('gp-tab3d-hud-dock', dock)
      const root = hud({ transpose: () => 2 })

      expect(root.querySelector(`.gp-hud-bar--${dock}`) !== null).toBe(
        dock === 'top',
      )
      expect(turned(root, NAMES)).toEqual([44, 44, []])
    },
  )

  it('names a scale the library starts with in the language shown', () => {
    const root = hud({ songName: () => 'Chromatic Scale (8 beats)' })

    expect(turned(root, [BAR_BEAT])).toEqual([42, 42, []])
  })

  it('says nothing in plain English while a tab without a name plays', () => {
    const root = hud({
      gameState: () => 'playing',
      songName: () => '',
      detectedMidi: () => 64,
      score: () => 1_240_000,
      combo: () => 12_400,
    })

    expect(turned(root, [BAR_BEAT])).toEqual([48, 48, []])
  })

  it.each([false, true])(
    'says nothing in plain English in the panel of the loop, on: %s',
    (on) => {
      const root = hud({ loopEnabled: () => on })
      fireEvent.click(screen.getByTitle('Loop'))

      expect(turned(root.querySelector('.gp-hud-loop')!)).toEqual([31, 31, []])
    },
  )

  it.each([95, 85, 70, 55, 10])(
    'says nothing in plain English on the card of a run at %i percent',
    (percent) => {
      const root = hud({
        gameState: () => 'finished',
        score: () => percent * 12_400,
        totalNotes: () => 12_400,
        maxCombo: () => 10_370,
        recentScores: () => [percent, 72],
      })

      expect(turned(root.querySelector('.gp-tab3d-score')!)).toEqual([8, 8, []])
    },
  )

  it('says nothing in plain English on the dial, whatever a drag does', () => {
    const nothing = (): void => undefined
    const { container } = render(() => (
      <NavGizmo
        camera={() => DEFAULT_CAMERA}
        onOrbit={nothing}
        onPan={nothing}
        onZoom={nothing}
        onReset={nothing}
        onSnapAxis={nothing}
      />
    ))
    const pan = screen.getByRole('button', {
      name: 'Pan (drag the dial to move)',
    })
    const rotating = turned(container, ['X', 'Y', 'Z'])
    setAppLocale('en')
    fireEvent.click(pan)

    expect([rotating, turned(container, ['X', 'Y', 'Z'])]).toEqual([
      [15, 15, []],
      [15, 15, []],
    ])
  })

  it.each([
    ['mic', 64, 'perfect'],
    ['midi', 52, 'great'],
    ['keyboard', 64, 'good'],
    ['keyboard', 65, 'miss'],
  ] as const)(
    'says nothing in plain English in the monitor of the input: %s, note %i, %s',
    (mode, midi, timing) => {
      const { container } = render(() => (
        <Tab3DInputMonitor
          controls={controlsAt({
            inputMode: () => mode,
            detectedMidi: () => midi,
            hitResults: () => [judgedAs(timing)],
          })}
          fallingNotes={() => [noteAt({ startBeat: 0 })]}
          playheadBeat={() => 0}
          songBpm={() => 96}
        />
      ))

      expect(turned(container)).toEqual([11, 11, []])
    },
  )

  it('says nothing in plain English to a screen reader', () => {
    const { container } = render(() => <GuitarTab3DView {...viewAt()} />)
    const kind = (): string =>
      screen.getByRole('group').getAttribute('aria-roledescription') ?? ''
    const before = kind()

    expect(turned(container)).toEqual([4, 4, []])
    expect([before, holdsPlain(kind())]).toEqual([
      'interactive performance view',
      false,
    ])
  })

  it('draws no plain word beside a bent string, however it is bent', () => {
    setAppLocale('en-XA')
    const marks = (
      ['bend', 'prebend', 'release', 'hold', 'bend-release'] as const
    ).flatMap((bendType) =>
      [2, 3].flatMap((semitones) =>
        marksDrawn([{ kind: 'bend', bendType, semitones }])
          .filter((run) => run.align === 'left' && !/^[AB]$/u.test(run.text))
          .map((run) => holdsPlain(run.text)),
      ),
    )

    expect(marks).toEqual(Array.from({ length: 10 }, () => false))
  })

  it('paints the canvas again for a new language, with nothing else changed', () => {
    // The fixture keeps the frame that was asked for last. A frame is told
    // the time, as a browser tells it.
    const soon = globalThis.requestAnimationFrame
    let asked = 0
    vi.stubGlobal('requestAnimationFrame', (draw: FrameRequestCallback) => {
      asked += 1
      return soon(() => {
        draw(asked * 1000)
      })
    })
    const bent = noteAt({
      notation: {
        techniques: [{ kind: 'bend', bendType: 'hold', semitones: 2 }],
      },
    })
    render(() => (
      <GuitarTab3DView {...viewAt({ fallingNotes: () => [bent] })} />
    ))
    const mark = (): string[] =>
      canvas
        .frame()
        .map((run) => run.text)
        .filter((text) => text.length > 3)
    const before = mark()
    const frames = asked
    setAppLocale('en-XA')

    expect(asked).toBe(frames + 1)
    expect([before, mark().map((text) => holdsPlain(text))]).toEqual([
      ['hold full'],
      [false],
    ])
  })

  it('has come to every message', () => {
    expect(neverAsked('i18n:guitar-3d')).toEqual([])
  })
})
