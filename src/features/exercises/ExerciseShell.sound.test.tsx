// ============================================================
// ExerciseShell: "Hear it first" on an iPhone's browser
// ============================================================
//
// The example plays straight from the tap. On an iPhone the page's clock can
// stand then, and a note struck on it is not heard, so the shell has the
// practice engine look at the sound first (startSound). In every other
// browser the first note belongs inside the tap, where it always was. A run's
// own start is the drill's to see to (use-base-exercise.sound.test.ts,
// drills-without-mic.sound.test.tsx).

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EngineContext } from '@/contexts/EngineContext'
import type { AudioEngine } from '@/lib/audio-engine'
import type { PlaybackRuntime } from '@/lib/playback-runtime'
import type { PracticeEngine } from '@/lib/practice-engine'
import { actAsIphone } from '@/tests/helpers/iphone-navigator'
import { ExerciseShell } from './ExerciseShell'
import type { ExerciseStatus } from './types'
import { EXERCISE_INTERVAL_TRAINER } from './types'

// jsdom has no WebGL, so Merc is his still here whatever the gate says; the
// stub only spares the log the probe's "not implemented" notice.
vi.mock('@/lib/merc/gpu-gate', () => ({
  canRunLiveMerc: () => false,
  waitForLiveMerc: () => () => undefined,
}))

const LINE = 'Listen: E3, then B3.'

let restoreNavigator: () => void = () => undefined

/** A drill before its start, its sound looked at when the test says so. */
function drill() {
  const [status, setStatus] = createSignal<ExerciseStatus>('idle')
  const answers: ((runs: boolean) => void)[] = []
  const example = vi.fn(async () => new Promise<void>(() => undefined))
  const engine = {
    isMicActive: () => false,
    startSound: () =>
      new Promise<boolean>((resolve) => {
        answers.push(resolve)
      }),
  }
  render(() => (
    <EngineContext.Provider
      value={{
        audioEngine: {
          getTimeData: () => new Float32Array(64),
        } as unknown as AudioEngine,
        practiceEngine: engine as unknown as PracticeEngine,
        playbackRuntime: {} as PlaybackRuntime,
        ready: () => true,
      }}
    >
      <ExerciseShell
        type={EXERCISE_INTERVAL_TRAINER}
        title="A drill"
        status={status}
        currentScore={() => 0}
        resultScore={() => null}
        demo={{ play: example, stop: () => undefined, line: () => LINE }}
        onBack={() => {}}
        onStart={() => {}}
        activeContent={<div>active</div>}
        onStop={() => {}}
        resultSummary={<>Rounds: 6</>}
        onTryAgain={() => {}}
        onChangeTarget={() => {}}
      />
    </EngineContext.Provider>
  ))
  return {
    start: () => setStatus('active'),
    hearItFirst: () => {
      fireEvent.click(screen.getByRole('button', { name: 'Hear it first' }))
    },
    /** How often the sound was looked at. */
    looks: () => answers.length,
    /** The look's answer: whether the sound runs. */
    sound: async (runs: boolean) => {
      answers.at(-1)?.(runs)
      await vi.advanceTimersByTimeAsync(0)
    },
    played: () => example.mock.calls.length,
    line: () => screen.queryByText(LINE) !== null,
  }
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  cleanup()
  restoreNavigator()
  restoreNavigator = () => undefined
  vi.useRealTimers()
})

describe("'Hear it first' on an iPhone's browser", () => {
  beforeEach(() => {
    restoreNavigator = actAsIphone()
  })

  it('plays the example once the sound runs', async () => {
    const page = drill()

    page.hearItFirst()
    const before = [page.looks(), page.played(), page.line()]
    await page.sound(true)

    expect(before).toEqual([1, 0, true])
    expect(page.played()).toBe(1)
  })

  it('plays nothing into a sound that cannot be brought back', async () => {
    const page = drill()

    page.hearItFirst()
    await page.sound(false)
    await vi.advanceTimersByTimeAsync(3000)

    expect(page.played()).toBe(0)
    expect(page.line()).toBe(false)
  })

  it('plays nothing over a run that started meanwhile', async () => {
    const page = drill()

    page.hearItFirst()
    page.start()
    await page.sound(true)

    expect(page.played()).toBe(0)
  })
})

describe('in any other browser', () => {
  it("strikes the example's first note inside the tap", () => {
    const page = drill()

    page.hearItFirst()

    expect([page.looks(), page.played()]).toEqual([0, 1])
  })
})
