// ============================================================
// The guided warm-up, from its setup to its last card
// ============================================================
//
// The real exercise, its base and its Zen session, moved on by hand: a screen
// says which step is on and where the playhead stands, and gives the stage
// with the words above the canvas, and the line under it for a screen reader.
// `painted` gives the words on the canvas itself. The English pins and the
// pseudo-language walk read the same screens.
//
// A test that uses this mocks Merc's gate, the analytics and the keeping of a
// take, as the ones of exercise-shell.fixture.tsx do, and besides:
// `isPhoneStage`, which a screen answers; the recording of a run; and the
// note dial, which has words of its own beside its name.

import { cleanup, fireEvent, render } from '@solidjs/testing-library'
import type { ComponentProps } from 'solid-js'
import { vi } from 'vitest'
import { midiToFrequency } from '@/lib/frequency-to-note'
import type { Written } from '@/lib/tv-stage/recording-context.fixture'
import { recordingContext } from '@/lib/tv-stage/recording-context.fixture'
import { isPhoneStage } from '@/lib/use-viewport'
import WarmupExercise from './WarmupExercise'

type Listener = Parameters<
  ComponentProps<typeof WarmupExercise>['subscribeFrames']
>[0]

const nothing = (): void => undefined

let texts: Written[] = []

/** Puts back what a screen left behind it. Call it before and after each. */
export function clearAway(): void {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.mocked(isPhoneStage).mockReturnValue(false)
  localStorage.clear()
  texts = []
}

const find = (root: ParentNode, selector: string): HTMLElement => {
  const found = root.querySelector<HTMLElement>(selector)
  if (found === null) throw new Error(`nothing here is ${selector}`)
  return found
}

/**
 * The words of the step on the canvas in `root`, as it is drawn next. The
 * canvas's clock and the names of its notes, in 9 px, are Zen's own.
 */
export function painted(root: Element): string[] {
  if (root.querySelector('canvas') === null) return []
  texts.length = 0
  vi.advanceTimersByTime(20)
  return texts.filter(({ px }) => px > 9).map(({ text }) => text)
}

function readableCanvas(): void {
  const recording = recordingContext()
  texts = recording.texts
  Object.assign(recording.ctx, {
    clearRect: nothing,
    strokeRect: nothing,
    quadraticCurveTo: nothing,
  })
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(
    (() =>
      recording.ctx) as unknown as typeof HTMLCanvasElement.prototype.getContext,
  )
  vi.spyOn(
    HTMLCanvasElement.prototype,
    'getBoundingClientRect',
  ).mockReturnValue({ width: 358, height: 300 } as DOMRect)
}

const AUDIO = {
  getMicStream: () => null,
  getFrequencyData: () => null,
  playTone: async () => await Promise.resolve(),
  playMetronomeClick: nothing,
  stopTone: nothing,
}
const PRACTICE = {
  isMicActive: () => true,
  stopMic: nothing,
  update: () => null,
  getInputLevel: () => 0,
}

const opened = () => {
  let listener: Listener = nothing
  const { container } = render(() => (
    <WarmupExercise
      audioEngine={AUDIO as never}
      practiceEngine={PRACTICE as never}
      subscribeFrames={(hear) => {
        listener = hear
        return nothing
      }}
      onBack={nothing}
    />
  ))
  return {
    shell: find(container, '.exercise-runner'),
    hear: (frame: Parameters<Listener>[0]) => listener(frame),
  }
}

const setUp = (): HTMLElement => opened().shell

const setUpOnPhone = (): HTMLElement => {
  vi.mocked(isPhoneStage).mockReturnValue(true)
  return setUp()
}

// ── A warm-up under way ──

/** The longest a step takes, in seconds. */
const PAST_ITS_END = 60

/** Starts a routine: what it shows, and what moves it on. */
const begun = async (routine: string) => {
  vi.useFakeTimers()
  readableCanvas()
  const { shell, hear } = opened()
  fireEvent.change(find(shell, 'select'), { target: { value: routine } })
  fireEvent.click(find(shell, '.exercise-idle-start'))
  await vi.advanceTimersByTimeAsync(0)
  let began = performance.now()
  /** Puts the playhead so far into the step, with a note sung there or none. */
  const at = (seconds: number, midi?: number): void =>
    hear({
      atMs: began + seconds * 1000,
      beat: 0,
      micActive: true,
      pitch:
        midi === undefined
          ? null
          : ({ frequency: midiToFrequency(midi), clarity: 0.9 } as never),
    })
  /** Ends the step: the next one's name is up, or the card. */
  const end = (): void => at(PAST_ITS_END)
  /** Waits the pause between two steps out. */
  const next = async (): Promise<void> => {
    end()
    await vi.advanceTimersByTimeAsync(1500)
    began = performance.now()
  }
  return { shell, stage: () => find(shell, '.warmup-stage'), at, end, next }
}

/** The stage of a routine, so far into its first step. */
const breath = async (seconds: number): Promise<HTMLElement> => {
  const { stage, at } = await begun('full')
  at(seconds)
  return stage()
}

/** The stage of a routine's step, counted from 1, as it is sung. */
const step = async (routine: string, place: number): Promise<HTMLElement> => {
  const { stage, at, next } = await begun(routine)
  for (let done = 1; done < place; done++) await next()
  at(3)
  return stage()
}

export const SCREENS = {
  // Before it.
  'the setup': setUp,
  'the setup on a phone': setUpOnPhone,
  'the routine and the note of a phone': () => {
    fireEvent.click(find(setUpOnPhone(), '.exercise-settings-trigger'))
    return find(document, '[role="dialog"]')
  },

  // The steps of the full routine, then the ones that only the last one has.
  'the breath, before it begins': async () => await breath(1),
  'the breath, coming in': async () => await breath(3),
  'the breath, held': async () => await breath(7),
  'the breath, going out': async () => await breath(12),
  'the hum': async () => await step('full', 2),
  'the hum, a step higher': async () => await step('full', 3),
  'the lip trill': async () => await step('full', 4),
  'the lip trill, a step higher': async () => await step('full', 5),
  'the siren, up first': async () => await step('full', 6),
  'the siren, down first': async () => await step('full', 7),
  'the scale': async () => await step('full', 8),
  'the scale, a step higher': async () => await step('full', 9),
  'the last hum': async () => await step('cooldown', 1),
  'the sigh': async () => await step('cooldown', 2),
  'the last breath': async () => await step('cooldown', 3),

  // Around them.
  'the pause between two steps': async () => {
    const { stage, end } = await begun('full')
    end()
    return stage()
  },
  'a voice that is heard': async () => {
    const { stage, at, next } = await begun('full')
    await next()
    at(3, 57)
    return stage()
  },
  'the guide muted': async () => {
    const { stage, at } = await begun('full')
    at(3)
    fireEvent.click(find(stage(), '.warmup-guide-mute'))
    return find(stage(), '.warmup-caption-row')
  },
  'the button that ends it': async () => {
    const { shell } = await begun('full')
    return find(shell, '.exercise-active-controls')
  },

  // After it.
  'a warm-up that is over': async () => {
    const { shell, end, next } = await begun('cooldown')
    await next()
    await next()
    end()
    return find(shell, '.exercise-result-card')
  },
  'a warm-up that was ended': async () => {
    const { shell, next } = await begun('full')
    await next()
    fireEvent.click(find(shell, '.exercise-active-controls button'))
    return find(shell, '.exercise-result-card')
  },
} satisfies Record<string, () => HTMLElement | Promise<HTMLElement>>

export type Screen = keyof typeof SCREENS
