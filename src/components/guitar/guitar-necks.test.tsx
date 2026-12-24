// ============================================================
// The Guitar's two necks: what a finger plays, and what stands where
// ============================================================
//
// The Fretboard view's neck and the Practice view's strings, on a canvas
// that keeps what is drawn on it: each run of text, each circle and each
// line across, in the order they came.

import { cleanup, fireEvent, render } from '@solidjs/testing-library'
import type { ComponentProps, JSX } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { NeckChord } from '@/lib/guitar/chord-utils'
import { buildChordToneMidis } from '@/lib/guitar/chord-utils'
import { OPEN_MIDI } from '@/lib/guitar/constants'
import { readableTab, tabAt } from './guitar-fretboard-canvas.fixture'
import { GuitarFretboardCanvas } from './GuitarFretboardCanvas'
import { InteractiveGuitarFretboardCanvas } from './InteractiveGuitarFretboardCanvas'

type NeckProps = ComponentProps<typeof InteractiveGuitarFretboardCanvas>

/** A mark on the neck: a word, or a circle with its size and its color. */
interface Mark {
  readonly x: number
  readonly y: number
  readonly text?: string
  readonly radius?: number
  readonly color?: string
}

let marks: Mark[] = []
/** The lines drawn across from side to side: how far down, and how wide. */
let across: { y: number; width: number }[] = []
let draw: () => void

/** The neck in C major, with nothing picked and nothing played. */
const neckAt = (over: Partial<NeckProps> = {}): NeckProps => ({
  selectedKey: () => 'C',
  selectedScale: () => 'major',
  highlightedNotes: () =>
    new Set(
      Array.from({ length: 128 }, (_, midi) => midi).filter((midi) =>
        [0, 2, 4, 5, 7, 9, 11].includes(midi % 12),
      ),
    ),
  isActive: () => true,
  lastPlayedNote: () => null,
  onNotePlayed: () => undefined,
  selectedChord: () => null,
  chordToneMidis: () => new Set(),
  mode: () => 'explore',
  quizFoundMidis: () => new Set(),
  earTargetMidi: () => null,
  earFeedback: () => null,
  transcriptionResults: () => [],
  transcriptionPhase: () => 'idle',
  ...over,
})

/** The neck with a chord on it. */
const withChord = (chord: NeckChord): Partial<NeckProps> => ({
  selectedChord: () => chord,
  chordToneMidis: () => buildChordToneMidis(chord.rootMidi, chord.quality),
})

/** What a neck shows in one frame. */
function shown(over: Partial<NeckProps> = {}): Mark[] {
  const { unmount } = render(() => (
    <InteractiveGuitarFretboardCanvas {...neckAt(over)} />
  ))
  marks = []
  draw()
  unmount()
  return marks
}

/** The notes that stand in a white ring, as a root does. */
const ringed = (all: readonly Mark[]): string[] => {
  const rings = all.filter(
    ({ radius, color }) => radius === 18 && color === '#fff',
  )
  return [
    ...new Set(
      rings.map(
        ({ x, y }) =>
          all.find(
            (mark) => mark.text !== undefined && mark.x === x && mark.y === y,
          )?.text ?? 'no name',
      ),
    ),
  ]
}

/** How wide the six strings are drawn, from the top one down. */
function strings(neck: () => JSX.Element): number[] {
  const { unmount } = render(neck)
  across = []
  draw()
  unmount()
  return [...across].sort((a, b) => a.y - b.y).map(({ width }) => width)
}

type Place = Pick<MouseEventInit, 'clientX' | 'clientY'>

/** jsdom has no PointerEvent: a mouse's, that says what pointed. */
function press(
  canvas: Element,
  pointerType: 'mouse' | 'touch',
  at: Place & Pick<MouseEventInit, 'button'>,
): void {
  const event = new MouseEvent('pointerdown', { bubbles: true, ...at })
  Object.defineProperty(event, 'pointerType', { value: pointerType })
  canvas.dispatchEvent(event)
}

/** One tap of a finger, in the events a phone makes of it. */
function touch(canvas: Element, at: Place): void {
  press(canvas, 'touch', at)
  fireEvent.touchStart(canvas, { touches: [at] })
  fireEvent.touchEnd(canvas, { touches: [] })
  fireEvent.mouseDown(canvas, at)
  fireEvent.click(canvas, at)
}

beforeEach(() => {
  const { frame } = readableTab()
  draw = frame
  const context = document
    .createElement('canvas')
    .getContext('2d') as unknown as Record<string, unknown>
  marks = []
  context.fillText = (text: string, x: number, y: number) => {
    marks.push({ text, x, y })
  }
  context.arc = (x: number, y: number, radius: number) => {
    marks.push({ x, y, radius, color: String(context.fillStyle) })
  }
  let from = [0, 0]
  let to = [0, 0]
  context.beginPath = () => {
    from = to = [0, 0]
  }
  context.moveTo = (...at: [x: number, y: number]) => {
    from = at
  }
  context.lineTo = (...at: [x: number, y: number]) => {
    to = at
  }
  context.stroke = () => {
    if (from[1] === to[1] && from[0] !== to[0]) {
      across.push({ y: to[1], width: Number(context.lineWidth) })
    }
  }
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('the neck of the Fretboard view', () => {
  it('plays one note for one touch', () => {
    const onNotePlayed = vi.fn()
    const { container } = render(() => (
      <InteractiveGuitarFretboardCanvas {...neckAt({ onNotePlayed })} />
    ))
    touch(container.querySelector('canvas')!, { clientX: 56, clientY: 30 })

    expect(onNotePlayed.mock.calls).toEqual([[OPEN_MIDI[0], 0, 0]])
  })

  it('leaves the other buttons of a mouse alone', () => {
    const onNotePlayed = vi.fn()
    const { container } = render(() => (
      <InteractiveGuitarFretboardCanvas {...neckAt({ onNotePlayed })} />
    ))
    const canvas = container.querySelector('canvas')!
    press(canvas, 'mouse', { button: 2 })
    press(canvas, 'mouse', { button: 0 })

    expect(onNotePlayed).toHaveBeenCalledTimes(1)
  })

  it('names each open string beside its own string', () => {
    const texts = shown().filter((mark) => mark.text !== undefined)
    const strings = ['e', 'B', 'G', 'D', 'A', 'E'].map((label) => {
      const string = texts.find(
        ({ text }) => text === label && text !== undefined,
      )
      const open = texts.find(
        ({ text, y }) => y === string?.y && /^[A-G]\d$/u.test(text ?? ''),
      )
      return `${label} ${open?.text}`
    })

    expect(strings).toEqual(['e E4', 'B B3', 'G G3', 'D D3', 'A A2', 'E E2'])
  })

  it('draws the three low strings heavier', () => {
    expect(
      strings(() => <InteractiveGuitarFretboardCanvas {...neckAt()} />),
    ).toEqual([1.2, 1.2, 1.2, 1.8, 1.8, 1.8])
  })

  it('rings the key’s own note, and a chord’s root once there is a chord', () => {
    expect([
      ringed(shown()),
      ringed(shown(withChord({ rootMidi: 65, quality: 'maj' }))),
    ]).toEqual([['C'], ['F']])
  })

  it('shows a chord’s notes from outside the scale by their names', () => {
    const names = (over?: Partial<NeckProps>): string[] =>
      [...new Set(shown(over).map(({ text }) => text ?? ''))].filter((text) =>
        /^[A-G]#$/u.test(text),
      )

    expect([
      names(),
      names(withChord({ rootMidi: 60, quality: 'dom7' })),
      ringed(shown(withChord({ rootMidi: 61, quality: 'maj' }))),
    ]).toEqual([[], ['A#'], ['C#']])
  })
})

describe('the strings of the Practice view', () => {
  it('strum once for one touch', () => {
    const onStrum = vi.fn()
    const { container } = render(() => (
      <GuitarFretboardCanvas {...tabAt({ onStrum })} />
    ))
    touch(container.querySelector('canvas')!, { clientX: 200, clientY: 30 })

    expect(onStrum.mock.calls).toEqual([[0]])
  })

  it('are heavier where they are lower', () => {
    expect(strings(() => <GuitarFretboardCanvas {...tabAt()} />)).toEqual([
      1, 1, 1, 1.5, 1.5, 1.5,
    ])
  })

  it.each([
    // Eight beats in the 270 px beside the play line: 33.75 px a beat.
    ['under it in one beat on a phone', 1, [16.875, 8]],
    ['beside it in a longer note', 2.5, [42.1875, 0]],
  ])('carry a note’s fret with its name clear of it: %s', (_, beats, name) => {
    const note = {
      id: 'note',
      midi: 58,
      noteName: 'A#3',
      stringIndex: 2,
      fret: 3,
      startBeat: 4,
      duration: beats,
      targetFreq: 233.08,
    }
    render(() => (
      <GuitarFretboardCanvas {...tabAt({ fallingNotes: () => [note] })} />
    ))
    marks = []
    draw()

    const left = 120 + 4 * 33.75
    const middle = 2.5 * 100
    const from = (text: string) => {
      const { x, y } = marks.find(
        (mark) => mark.text === text && mark.x > left,
      )!
      return [x - left, y - middle]
    }
    expect(from('A#3')).toEqual(name)
    expect(from('3')).toEqual(beats === 1 ? [16.875, -8] : [6, 0])
  })
})
