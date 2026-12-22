// ── GuitarContext: what its practice modes put on the neck ───────────
// The modes are built one by one in guitar-practice.test.ts. These are the
// ones only the whole Guitar shows: a round that ends starts the next one,
// and the chord in play is marked where it is played.

import { cleanup, render } from '@solidjs/testing-library'
import type { Component } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { GuitarContextValue } from '@/contexts/GuitarContext'
import { GuitarProvider, useGuitar } from '@/contexts/GuitarContext'
import { TAB_GUITAR, TAB_HOME } from '@/features/tabs/constants'
import { MAX_FRET, OPEN_MIDI } from '@/lib/guitar/constants'
import { setActiveTab } from '@/stores/ui-store'

vi.mock('@/contexts/EngineContext', () => ({
  useEngines: () => ({
    audioEngine: {
      audioCtx: null,
      getTimeData: () => new Float32Array(0),
      onMicLost: () => () => undefined,
      playTone: vi.fn(),
      setInstrument: vi.fn(),
      startMic: async () => Promise.resolve(true),
      stopAllNotes: vi.fn(),
      stopMic: vi.fn(),
      stopTone: vi.fn(),
    },
    ready: () => true,
  }),
}))

/** The Guitar, open at the neck. */
function guitarAtTheNeck(): GuitarContextValue {
  let guitar: GuitarContextValue | undefined
  const Probe: Component = () => {
    guitar = useGuitar()
    return null
  }
  render(() => (
    <GuitarProvider>
      <Probe />
    </GuitarProvider>
  ))
  if (guitar === undefined) throw new Error('GuitarProvider did not render')
  setActiveTab(TAB_GUITAR)
  guitar.fretboard.setGuitarView('interactive')
  return guitar
}

/** The names of the notes marked as the chord's, lowest first. */
const marked = ({ fretboard }: GuitarContextValue): number[] =>
  [...new Set([...fretboard.chordToneMidis()].map((midi) => midi % 12))].sort(
    (a, b) => a - b,
  )

/** The chord on the neck: its root among the twelve notes, and its kind. */
const onTheNeck = ({ fretboard }: GuitarContextValue) => {
  const chord = fretboard.selectedChord()
  return chord === null ? null : [chord.rootMidi % 12, chord.quality]
}

beforeEach(() => {
  localStorage.clear()
  setActiveTab(TAB_HOME)
  vi.useFakeTimers()
})

afterEach(() => {
  cleanup()
  setActiveTab(TAB_HOME)
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('the note quiz, round after round', () => {
  it('gives the next round its whole time when the last one runs out', () => {
    const guitar = guitarAtTheNeck()
    guitar.fretboard.setFretboardMode('noteQuiz')
    vi.advanceTimersByTime(30_000)
    const { targetMidiClass, timeLeft } = guitar.modes.noteQuiz
    const next = targetMidiClass()
    const seen = [timeLeft()]
    vi.advanceTimersByTime(5000)

    expect([...seen, timeLeft(), targetMidiClass()]).toEqual([30, 25, next])
  })

  it('gives a round with every place found its bonus', () => {
    const guitar = guitarAtTheNeck()
    guitar.fretboard.setFretboardMode('noteQuiz')
    const target = guitar.modes.noteQuiz.targetMidiClass()
    const pitches = new Set(
      OPEN_MIDI.flatMap((open) =>
        Array.from({ length: MAX_FRET + 1 }, (_, fret) => open + fret),
      ).filter((midi) => midi % 12 === target),
    )
    for (const midi of pitches) guitar.onFretNotePlayed(midi, 0, 0)

    expect([
      guitar.modes.noteQuiz.score(),
      guitar.modes.noteQuiz.foundMidis().size,
    ]).toEqual([pitches.size * 10 + 100, 0])
  })
})

describe('the chord on the neck', () => {
  it('is the one a progression plays, where it is played', () => {
    const guitar = guitarAtTheNeck()
    guitar.fretboard.setFretboardMode('chordProgression')
    const { currentChordName } = guitar.modes.chordProgression
    const heard = [[currentChordName(), onTheNeck(guitar), marked(guitar)]]
    // I-IV-V at 100 beats a minute, a chord to a beat.
    for (let beat = 1; beat < 3; beat += 1) {
      vi.advanceTimersByTime(600)
      heard.push([currentChordName(), onTheNeck(guitar), marked(guitar)])
    }

    expect(heard).toEqual([
      ['C', [0, 'maj'], [0, 4, 7]],
      ['F', [5, 'maj'], [0, 5, 9]],
      ['G', [7, 'maj'], [2, 7, 11]],
    ])
  })

  it('is the one the adaptive jam names', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.99)
    const guitar = guitarAtTheNeck()
    guitar.fretboard.setFretboardKey('G')
    guitar.fretboard.setFretboardMode('adaptiveJam')
    // Notes of the key's fourth chord. The drums stand on their first beat,
    // and tell of it when they are given a speed.
    for (const midi of [60, 64, 67, 60]) guitar.onFretNotePlayed(midi, 0, 0)
    guitar.drumMachine.setBpm(100)
    const { currentChord, currentChordRoot } = guitar.modes.adaptiveJam

    expect([currentChordRoot(), currentChord(), onTheNeck(guitar)]).toEqual([
      'C',
      'maj',
      [0, 'maj'],
    ])
  })

  it('stays on the degree chosen when the key or the scale changes', () => {
    const { fretboard } = guitarAtTheNeck()
    const guitar = { fretboard } as GuitarContextValue
    fretboard.setChordDegree('IV')
    const chosen = [onTheNeck(guitar)]
    fretboard.setFretboardKey('G')
    chosen.push(onTheNeck(guitar))
    fretboard.setFretboardScale('natural-minor')
    chosen.push(onTheNeck(guitar))
    // A pentatonic has no chord on its fourth.
    fretboard.setFretboardScale('pentatonic-minor')
    chosen.push(onTheNeck(guitar))

    expect(chosen).toEqual([[5, 'maj'], [0, 'maj'], [0, 'min'], null])
  })

  it('waits in the list while a mode without one is open', () => {
    const guitar = guitarAtTheNeck()
    guitar.fretboard.setChordDegree('V')
    guitar.fretboard.setFretboardMode('noteQuiz')
    const inTheQuiz = onTheNeck(guitar)
    guitar.fretboard.setFretboardMode('explore')

    expect([inTheQuiz, onTheNeck(guitar)]).toEqual([null, [7, 'maj']])
  })
})

describe('a chord progression', () => {
  /** Whether it plays, which one it is, and the chord named and marked. */
  const seen = (guitar: GuitarContextValue) => {
    const { playing, progressionName, currentChordName } =
      guitar.modes.chordProgression
    return [playing(), progressionName(), currentChordName(), onTheNeck(guitar)]
  }

  it('stays stopped when it is stopped, and starts from its first chord', () => {
    const guitar = guitarAtTheNeck()
    guitar.fretboard.setFretboardMode('chordProgression')
    const { toggle } = guitar.modes.chordProgression
    vi.advanceTimersByTime(600)
    const states = [seen(guitar)]
    toggle()
    states.push(seen(guitar))
    vi.advanceTimersByTime(3000)
    states.push(seen(guitar))
    toggle()
    states.push(seen(guitar))

    expect(states).toEqual([
      [true, 'I-IV-V', 'F', [5, 'maj']],
      [false, 'I-IV-V', '', null],
      [false, 'I-IV-V', '', null],
      [true, 'I-IV-V', 'C', [0, 'maj']],
    ])
  })

  it('goes on in the next one while it plays, and only names it while it rests', () => {
    const guitar = guitarAtTheNeck()
    guitar.fretboard.setFretboardMode('chordProgression')
    const { nextProgression, prevProgression, toggle } =
      guitar.modes.chordProgression
    vi.advanceTimersByTime(600)
    nextProgression()
    const states = [seen(guitar)]
    vi.advanceTimersByTime(600)
    states.push(seen(guitar))
    toggle()
    prevProgression()
    states.push(seen(guitar))

    expect(states).toEqual([
      [true, 'I-V-vi-IV', 'C', [0, 'maj']],
      [true, 'I-V-vi-IV', 'G', [7, 'maj']],
      [false, 'I-IV-V', '', null],
    ])
  })

  it('stops with its mode, and plays when the mode is opened again', () => {
    const guitar = guitarAtTheNeck()
    guitar.fretboard.setFretboardMode('chordProgression')
    const { playing, toggle } = guitar.modes.chordProgression
    toggle()
    const states = [playing()]
    guitar.fretboard.setFretboardMode('explore')
    guitar.fretboard.setFretboardMode('chordProgression')
    states.push(playing())
    guitar.fretboard.setGuitarView('hero')
    states.push(playing())

    expect(states).toEqual([false, true, false])
  })
})

describe('the CAGED shapes', () => {
  it('are of the key chosen', () => {
    const guitar = guitarAtTheNeck()
    const { activeChord, highlightedFrets } = guitar.modes.cagedTrainer
    const roots = () =>
      highlightedFrets()
        .filter((note) => note.role === 'root')
        .map((note) => note.midi % 12)
    const before = [activeChord(), new Set(roots())]
    guitar.fretboard.setFretboardKey('A')

    expect([before, [activeChord(), new Set(roots())]]).toEqual([
      ['C', new Set([0])],
      ['A', new Set([9])],
    ])
  })
})
