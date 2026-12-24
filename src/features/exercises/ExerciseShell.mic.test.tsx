// ============================================================
// ExerciseShell: the header's mic lights when the mic is open, not before
// ============================================================
//
// A tap on it asks for the microphone, which takes as long as the device
// takes, and as long as the singer takes to answer the browser's question.
// It looked like it was listening from the tap, went dark at the next look
// at the engine, and lit again once the mic was open. It is dimmed until
// then, as the rooms' and the onboarding's mic is.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EngineContext } from '@/contexts/EngineContext'
import type { AudioEngine } from '@/lib/audio-engine'
import type { PlaybackRuntime } from '@/lib/playback-runtime'
import type { PracticeEngine } from '@/lib/practice-engine'
import { ExerciseShell } from './ExerciseShell'
import { EXERCISE_PITCH_HOLD } from './types'

// jsdom has no WebGL, so Merc is his still here whatever the gate says; the
// stub only spares the log the probe's "not implemented" notice.
vi.mock('@/lib/merc/gpu-gate', () => ({
  canRunLiveMerc: () => false,
  waitForLiveMerc: () => () => undefined,
}))

/** A microphone whose question is answered by hand. */
function fakeMic() {
  let open = false
  let answer: (granted: boolean) => void = () => undefined
  const engine = {
    isMicActive: () => open,
    startMic: () =>
      new Promise<boolean>((resolve) => {
        answer = (granted) => {
          open = granted
          resolve(granted)
        }
      }),
    stopMic: () => {
      open = false
    },
  }
  return {
    engine: engine as unknown as PracticeEngine,
    answer: (granted: boolean) => answer(granted),
  }
}

/** A drill before its start, its header's mic off. */
function drill() {
  const mic = fakeMic()
  render(() => (
    <EngineContext.Provider
      value={{
        audioEngine: {
          getTimeData: () => new Float32Array(64),
        } as unknown as AudioEngine,
        practiceEngine: mic.engine,
        playbackRuntime: {} as PlaybackRuntime,
        ready: () => true,
      }}
    >
      <ExerciseShell
        type={EXERCISE_PITCH_HOLD}
        title="Pitch Hold"
        status={() => 'idle'}
        currentScore={() => 0}
        resultScore={() => null}
        idlePlaceholder={<p>Keep your pitch locked inside the target zone.</p>}
        onBack={() => {}}
        onStart={() => {}}
        activeContent={<div>active</div>}
        onStop={() => {}}
        resultSummary={<>In Zone: 64%</>}
        onTryAgain={() => {}}
        onChangeTarget={() => {}}
      />
    </EngineContext.Provider>
  ))
  const button = (): HTMLElement =>
    screen.getByRole('button', { name: /^(Enable|Disable) microphone$/ })
  return {
    answer: mic.answer,
    tap: () => fireEvent.click(button()),
    /** The mic as drawn (room-kit/mic-state.ts), and whether it is on. */
    look: () => [
      button().querySelector('[data-state]')?.getAttribute('data-state'),
      button().getAttribute('aria-pressed') === 'true',
    ],
  }
}

describe("the header's mic", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    cleanup()
    vi.useRealTimers()
  })

  it('is dimmed while the browser asks, and lights as soon as the mic opens', async () => {
    const header = drill()

    header.tap()
    const asked = [header.look()]
    await vi.advanceTimersByTimeAsync(1000)
    asked.push(header.look())
    header.answer(true)
    // The answer itself, not the next look at the engine.
    await vi.advanceTimersByTimeAsync(0)

    expect(asked).toEqual([
      ['wait', false],
      ['wait', false],
    ])
    expect(header.look()).toEqual(['sing', true])
  })

  it('never lights for a microphone that is refused, and is off again', async () => {
    const header = drill()

    header.tap()
    const asked = header.look()
    header.answer(false)
    await vi.advanceTimersByTimeAsync(0)
    const refused = header.look()
    await vi.advanceTimersByTimeAsync(1000)

    expect(asked).toEqual(['wait', false])
    expect(refused).toEqual(['ready', false])
    expect(header.look()).toEqual(['ready', false])
  })

  it('goes off at the tap that turns it off', async () => {
    const header = drill()
    header.tap()
    header.answer(true)
    await vi.advanceTimersByTimeAsync(0)

    header.tap()

    expect(header.look()).toEqual(['ready', false])
  })
})
