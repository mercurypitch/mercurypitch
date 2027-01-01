// ============================================================
// The onboarding's test bench: a stand-in capture, a hand-cranked frame
// ============================================================
//
// The beats read the mic once a screen frame. A stand-in for the room
// kit's capture holds the frames a test says the mic gave, and counts what
// was asked of it; a screen frame is drawn only when a test cranks one.

import { vi } from 'vitest'
import type { RoundVoice } from '@/components/room-kit/round-voice'
import type { ExerciseCapture } from '@/components/room-kit/useExerciseCapture'
import type { PitchFrame } from '@/lib/pitch-f0-stream'
import type { PhraseNote } from '@/lib/sequence/sequence-engine'
import { HOLD_SEC, QUIET_SEC } from './first-note'
import { TAP_SETTLE_MS } from './moment'

export interface Stand {
  capture: ExerciseCapture
  calls: { acquire: number; release: number; startWindow: number }
  /** What the mic has given since the window opened. */
  frames: PitchFrame[]
  /** How the next acquire answers. */
  answer: () => Promise<void>
  /** The audio clock the capture hands out; none by default, as in jsdom. */
  clock: AudioContext | null
}

/**
 * A stand-in capture: a new window empties its frames, and it is held from
 * the acquire that opened it to the next release, as the room kit's is.
 */
export function stand(): Stand {
  let held = false
  let generation = 0
  const s: Stand = {
    calls: { acquire: 0, release: 0, startWindow: 0 },
    frames: [],
    answer: async () => Promise.resolve(),
    clock: null,
    capture: {
      acquire: () => {
        s.calls.acquire += 1
        const mine = generation
        const opening = s.answer()
        opening.then(
          () => {
            if (mine === generation) held = true
          },
          () => undefined,
        )
        return opening
      },
      release: () => {
        s.calls.release += 1
        generation += 1
        held = false
      },
      held: () => held,
      startWindow: () => {
        s.calls.startWindow += 1
        s.frames = []
      },
      peekFrames: () => [...s.frames],
      takeFrames: () => [...s.frames],
      playTone: async () => Promise.resolve(),
      audio: async () => Promise.resolve(s.clock),
      runningAudio: () => s.clock,
    },
  }
  return s
}

/** An audio clock standing still at 0, running, with no speaker latency. */
export function stillClock(): AudioContext {
  return {
    currentTime: 0,
    outputLatency: 0,
    baseLatency: 0,
    state: 'running',
  } as unknown as AudioContext
}

/** One thing Merc was asked to sing, and whether it was stopped. */
export interface SungCall {
  readonly notes: readonly PhraseNote[]
  readonly startAt: number
  stopped: boolean
}

/** A stand-in for Merc's voice: it sings nothing and keeps what it was asked. */
export function heardVoice(): { voice: RoundVoice; calls: SungCall[] } {
  const calls: SungCall[] = []
  const voice: RoundVoice = {
    sing(_ctx, notes, startAt) {
      const call: SungCall = { notes, startAt, stopped: false }
      calls.push(call)
      const end = notes.reduce(
        (latest, note) => Math.max(latest, note.at + note.seconds),
        0,
      )
      return {
        onsets: notes.map((note) => startAt + note.at),
        endAt: startAt + end,
        stop: () => {
          call.stopped = true
        },
      }
    },
  }
  return { voice, calls }
}

let queued = new Map<number, FrameRequestCallback>()
let nextFrame = 1

/** requestAnimationFrame by hand: nothing is drawn until flushFrame. */
export function stubFrames(): void {
  queued = new Map()
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    const id = nextFrame++
    queued.set(id, callback)
    return id
  })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => {
    queued.delete(id)
  })
}

/** Draw one screen frame: every callback waiting for it runs. */
export function flushFrame(): void {
  const now = queued
  queued = new Map()
  for (const callback of now.values()) callback(performance.now())
}

/** Lets the mic's answer land. */
export async function settle(): Promise<void> {
  for (let i = 0; i < 5; i++) await Promise.resolve()
}

/** Skip, tapped by somebody who has seen the step it is on. */
export function tapSkip(): void {
  vi.advanceTimersByTime(TAP_SETTLE_MS)
  document
    .querySelector<HTMLElement>('[data-testid="onboarding-skip"]')
    ?.click()
}

const mic = (): HTMLElement | null =>
  document.querySelector<HTMLElement>('[data-testid="onboarding-mic"]')

/** The mic, tapped by somebody who has seen whose turn it is. */
export function tapMicAgain(): void {
  vi.advanceTimersByTime(TAP_SETTLE_MS)
  mic()?.click()
}

/** The mic, tapped every 50 ms for `ms`: somebody in a hurry. */
export function tapMicFor(ms: number): void {
  for (let at = 0; at < ms; at += 50) {
    mic()?.click()
    vi.advanceTimersByTime(Math.min(50, ms - at))
  }
}

const RATE = 100

/** Frames from `from` to `to` s: `hz` at `rms`, or 0 for a room with no pitch. */
export function frameSpan(
  from: number,
  to: number,
  hz: number,
  rms: number,
): PitchFrame[] {
  return Array.from({ length: Math.round((to - from) * RATE) }, (_, i) => ({
    t: from + i / RATE,
    f0: hz,
    conf: hz > 0 ? 0.95 : 0,
    rms,
  }))
}

/** A first-note take: a second of room, then `hz` held until it is named. */
export function noteTake(hz: number): PitchFrame[] {
  const named = 1 + HOLD_SEC + 0.05
  return [...frameSpan(0, 1, 0, 0.002), ...frameSpan(1, named, hz, 0.12)]
}

/** Nobody sang, for as long as the mic waits. */
export function quietTake(): PitchFrame[] {
  return frameSpan(0, QUIET_SEC + 0.05, 0, 0.002)
}
