// ============================================================
// The drills that open no mic: their start on an iPhone's browser
// ============================================================
//
// Name the Cadence strikes a chord as its run begins. On an iPhone the page's
// clock can stand at a tap, and starting the sound over has whatever sounds
// hold still, so there the run waits until the sound was started
// (practice-engine.ts, `startSound`). Read the Note is heard with the first
// answer only, so its run does not wait. In every other browser both begin
// inside the tap, where they always did.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import type { Component } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EngineContext } from '@/contexts/EngineContext'
import type { AudioEngine } from '@/lib/audio-engine'
import type { PlaybackRuntime } from '@/lib/playback-runtime'
import type { PracticeEngine } from '@/lib/practice-engine'
import { clearExerciseHistory, flushExerciseHistoryWrites, } from '@/stores/exercise-history-store'
import { actAsIphone } from '@/tests/helpers/iphone-navigator'
import NameTheCadenceExercise from './cadence/NameTheCadenceExercise'
import NoteReadingExercise from './note-reading/NoteReadingExercise'

// jsdom has no WebGL, so Merc is his still here whatever the gate says; the
// stub only spares the log the probe's "not implemented" notice.
vi.mock('@/lib/merc/gpu-gate', () => ({
  canRunLiveMerc: () => false,
  waitForLiveMerc: () => () => undefined,
}))

type Drill = Component<{
  audioEngine: AudioEngine
  onBack: () => void
  autoStart?: boolean
}>

let restoreNavigator: () => void = () => undefined

/** A drill on the page, its sound started when the test says so. */
function open(Drill: Drill, autoStart = false) {
  const answers: ((runs: boolean) => void)[] = []
  const playChord = vi.fn(async () => undefined)
  const stopTone = vi.fn()
  const audioEngine = {
    playChord,
    playNote: vi.fn(async () => undefined),
    stopTone,
  } as unknown as AudioEngine
  const practiceEngine = {
    isMicActive: () => false,
    startSound: async () =>
      new Promise<boolean>((resolve) => {
        answers.push(resolve)
      }),
  } as unknown as PracticeEngine
  const { unmount } = render(() => (
    <EngineContext.Provider
      value={{
        audioEngine,
        practiceEngine,
        playbackRuntime: {} as PlaybackRuntime,
        ready: () => true,
      }}
    >
      <Drill
        audioEngine={audioEngine}
        onBack={() => {}}
        autoStart={autoStart}
      />
    </EngineContext.Provider>
  ))
  const press = (name: string) =>
    fireEvent.click(screen.getByRole('button', { name }))
  return {
    press,
    space: () => fireEvent.keyDown(document.body, { key: ' ' }),
    leave: unmount,
    /** How often the sound was asked for. */
    asked: () => answers.length,
    /** The answer to all who asked: whether the sound runs. */
    sound: async (runs: boolean) => {
      for (const answer of answers) answer(runs)
      await vi.advanceTimersByTimeAsync(0)
    },
    chords: () => playChord.mock.calls.length,
    /** The chords struck since the sound was last cut. */
    sounding: () => {
      const cut = stopTone.mock.invocationCallOrder.at(-1) ?? 0
      return playChord.mock.invocationCallOrder.filter((at) => at > cut).length
    },
    /** A run is up: it can be stopped. */
    runs: () => screen.queryByRole('button', { name: 'Stop' }) !== null,
  }
}

beforeEach(() => {
  vi.useFakeTimers()
  localStorage.clear()
})

afterEach(async () => {
  cleanup()
  restoreNavigator()
  restoreNavigator = () => undefined
  // A finished run's save is in flight on the faked clock.
  await vi.runAllTimersAsync()
  vi.useRealTimers()
  await flushExerciseHistoryWrites()
  clearExerciseHistory()
  localStorage.clear()
})

describe("Name the Cadence on an iPhone's browser", () => {
  beforeEach(() => {
    restoreNavigator = actAsIphone()
  })

  it.each([
    ['Start', false, (drill: ReturnType<typeof open>) => drill.press('Start')],
    ['Space', false, (drill: ReturnType<typeof open>) => drill.space()],
    ['a routine', true, () => undefined],
  ])(
    'strikes its first chord once the sound runs, started by %s',
    async (_by, autoStart, start) => {
      const drill = open(NameTheCadenceExercise, autoStart)

      start(drill)
      const before = [drill.asked(), drill.runs(), drill.chords()]
      await drill.sound(true)

      expect(before).toEqual([1, false, 0])
      expect([drill.runs(), drill.chords()]).toEqual([true, 1])
    },
  )

  it('waits for it again with Try again', async () => {
    const drill = open(NameTheCadenceExercise)
    drill.press('Start')
    await drill.sound(true)
    drill.press('Stop')

    drill.press('Try Again')
    const before = [drill.asked(), drill.runs(), drill.chords()]
    await drill.sound(true)

    expect(before).toEqual([2, false, 1])
    expect([drill.runs(), drill.chords()]).toEqual([true, 2])
  })

  it('begins with its own chord alone where the example was still to sound', async () => {
    const drill = open(NameTheCadenceExercise)

    drill.press('Hear it first')
    drill.press('Start')
    await drill.sound(true)

    expect([drill.runs(), drill.sounding()]).toEqual([true, 1])
  })

  it('begins one run for two taps', async () => {
    const drill = open(NameTheCadenceExercise)

    drill.press('Start')
    drill.press('Start')
    await drill.sound(true)

    expect([drill.runs(), drill.chords()]).toEqual([true, 1])
  })

  it('begins none once the drill was left', async () => {
    const drill = open(NameTheCadenceExercise)

    drill.press('Start')
    drill.leave()
    await drill.sound(true)

    expect(drill.chords()).toBe(0)
  })

  it('begins none where the sound is past help', async () => {
    const drill = open(NameTheCadenceExercise)

    drill.press('Start')
    await drill.sound(false)

    expect([drill.runs(), drill.chords()]).toEqual([false, 0])
  })
})

describe("Read the Note on an iPhone's browser", () => {
  it('runs at once, with its sound started beside it', () => {
    restoreNavigator = actAsIphone()
    const drill = open(NoteReadingExercise)

    drill.press('Start')

    expect([drill.asked(), drill.runs()]).toEqual([1, true])
  })
})

describe('in any other browser', () => {
  it.each([
    ['Name the Cadence', NameTheCadenceExercise, 1],
    ['Read the Note', NoteReadingExercise, 0],
  ])('%s begins inside the tap', (_name, Drill, chords) => {
    const drill = open(Drill)

    drill.press('Start')

    expect([drill.asked(), drill.runs(), drill.chords()]).toEqual([
      0,
      true,
      chords,
    ])
  })
})
