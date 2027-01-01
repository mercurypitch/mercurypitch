// ============================================================
// The two tests of a voice, in every state a singer brings them to
// ============================================================
//
// "Find My Voice Type" listens to one held note; "Full Vocal Range Test"
// takes three. Each opens over Settings and runs its own loop, one look at
// the microphone a frame. Here somebody sings into it, or does not: the
// engine is faked, the loops and what they make of a voice are the real
// ones. The English pins and the pseudo-language walk open the same states.
//
// A test that uses this mocks the one edge that `tuneIn` answers for:
//
//   vi.mock('@/contexts/EngineContext', () => ({ useEngines: vi.fn() }))

import { cleanup, render } from '@solidjs/testing-library'
import { vi } from 'vitest'
import { useEngines } from '@/contexts/EngineContext'
import { VoiceRangeTestModal } from './VoiceRangeTestModal'
import { VoiceTypeDetectorModal } from './VoiceTypeDetectorModal'

/** What stands at the microphone: a note, as a MIDI number, and how loud. */
interface Singer {
  note: number | null
  level: number
  /** Whether the browser lets the test hear it at all. */
  allowed: Promise<boolean>
}

let singer: Singer

/** Puts a silent microphone in place. Call it before each state. */
export function tuneIn(): void {
  vi.useFakeTimers({
    toFake: ['performance', 'requestAnimationFrame', 'cancelAnimationFrame'],
  })
  singer = { note: null, level: 0, allowed: Promise.resolve(true) }
  vi.mocked(useEngines).mockReturnValue({
    practiceEngine: {
      isMicActive: () => false,
      startMic: () => singer.allowed,
      stopMic: () => undefined,
      getInputLevel: () => singer.level,
      detectPitch: () =>
        singer.note === null
          ? null
          : { frequency: 440 * 2 ** ((singer.note - 69) / 12), clarity: 0.9 },
    },
  } as unknown as ReturnType<typeof useEngines>)
}

/** Takes the test off the page and gives the clock back. */
export function tuneOut(): void {
  cleanup()
  vi.useRealTimers()
}

const dialog = (): HTMLElement =>
  document.querySelector<HTMLElement>('[role="dialog"]')!

/** Somebody holds a note, or falls silent, for so many seconds. */
async function sings(
  note: number | null,
  seconds: number,
  level = note === null ? 0 : 0.2,
): Promise<HTMLElement> {
  Object.assign(singer, { note, level })
  await vi.advanceTimersByTimeAsync(seconds * 1000)
  return dialog()
}

/** Somebody slides from one note to another, a semitone at a time. */
async function slides(
  from: number,
  to: number,
  seconds: number,
): Promise<HTMLElement> {
  const steps = Math.abs(to - from)
  for (let step = 0; step <= steps; step++) {
    await sings(from + Math.sign(to - from) * step, seconds / (steps + 1))
  }
  return dialog()
}

/** The last button of the dialog: the one that goes on. */
async function goOn(): Promise<HTMLElement> {
  ;[...dialog().querySelectorAll('button')].at(-1)!.click()
  await vi.advanceTimersByTimeAsync(0)
  return dialog()
}

// ── Full Vocal Range Test ───────────────────────────────────

const range = (): HTMLElement => {
  render(() => <VoiceRangeTestModal onClose={() => undefined} />)
  return dialog()
}

const started = (): Promise<HTMLElement> => {
  range()
  return goOn()
}

/** One take, sung over this range up to its last moment. The silence after it
 *  keeps the next take waiting. */
async function take(
  from: number,
  to: number,
  seconds: number,
): Promise<HTMLElement> {
  await slides(from, to, seconds - 0.1)
  return sings(null, 0.2)
}

/** All three takes, over this range. */
const sungOver = async (low: number, high: number): Promise<HTMLElement> => {
  await started()
  await take(low, high, 7)
  await take(high, low, 7)
  return take(low, low, 4)
}

export const RANGE_STATES = {
  'before the test': () => Promise.resolve(range()),
  'the first take waits': started,
  'the first take hears a note': async () => {
    await started()
    return sings(48, 1)
  },
  'the first take hears nothing any more': async () => {
    await started()
    await sings(48, 1)
    return sings(null, 1)
  },
  'the second take waits': async () => {
    await started()
    return take(48, 60, 7)
  },
  'the third take waits': async () => {
    await started()
    await take(48, 60, 7)
    return take(60, 48, 7)
  },
  'two octaves': () => sungOver(40, 64),
  'more than an octave': () => sungOver(60, 77),
  'an octave, no more': () => sungOver(48, 60),
  'less than an octave': () => sungOver(48, 53),
  'a note no voice type reaches': () => sungOver(30, 32),
  'between two voices': () => sungOver(40, 67),
  'nothing clear in any take': async () => {
    await started()
    for (const note of [40, 52, 64]) {
      await sings(note, 0.05)
      await sings(null, 7.1)
    }
    return dialog()
  },
  'no microphone': () => {
    singer.allowed = Promise.resolve(false)
    return started()
  },
} satisfies Record<string, () => Promise<HTMLElement>>

export type RangeState = keyof typeof RANGE_STATES

// ── Find My Voice Type ──────────────────────────────────────

const voice = async (): Promise<HTMLElement> => {
  render(() => <VoiceTypeDetectorModal onClose={() => undefined} />)
  await vi.advanceTimersByTimeAsync(0)
  return dialog()
}

/** A note held until the test has heard enough of it. */
const held = (note: number) => async (): Promise<HTMLElement> => {
  await voice()
  return sings(note, 3)
}

export const VOICE_STATES = {
  'the browser asks': () => {
    singer.allowed = new Promise(() => undefined)
    return voice()
  },
  'nobody sings': async () => {
    await voice()
    return sings(null, 1)
  },
  'somebody hums': async () => {
    await voice()
    return sings(null, 1, 0.02)
  },
  'somebody sings': async () => {
    await voice()
    return sings(57, 1)
  },
  'a bass': held(50),
  'a baritone': held(55),
  'a tenor': held(60),
  'an alto': held(64),
  'a mezzo-soprano': held(69),
  'a soprano': held(72),
  'no microphone': () => {
    singer.allowed = Promise.reject(new Error('no'))
    return voice()
  },
} satisfies Record<string, () => Promise<HTMLElement>>

export type VoiceState = keyof typeof VOICE_STATES
