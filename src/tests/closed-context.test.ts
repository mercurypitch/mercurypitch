// ============================================================
// The small players, after their context was closed under them
// ============================================================
//
// When no restart brings an iPhone's output back, the iOS app closes every
// AudioContext there is, as only that has WebKit build another output
// (src/lib/output-keeper.ts). Each owner then makes a new one for its next
// sound. The practice engine, the exercises' microphone, the shared clock and
// Karaoke have tests of their own; these are the ones that hold a context for
// a blip, a tone or a preview.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createHoldTone } from '@/components/coach/hold-tone'
import { createQuizPlayer } from '@/features/ear-quiz/quiz-audio'
import { playTierSfx, tierForScore } from '@/features/exercises/feedback'
import { Sound } from '@/features/lessons/kit/sound'
import { createPianoAudioClockTransport } from '@/features/piano/runtime/piano-audio-clock-transport'
import { createMelodySynth } from '@/features/stem-mixer/melody-synth'
import { DrumMachine } from '@/lib/guitar/drum-machine'
import type { FakePhone } from '@/lib/ios-sound.fixture'
import { PHONE_TIMERS, usePhone } from '@/lib/ios-sound.fixture'
import { createPreviewPlayer } from '@/lib/preview-player'

let phone: FakePhone

beforeEach(() => {
  vi.useFakeTimers({ toFake: [...PHONE_TIMERS.toFake] })
  phone = usePhone()
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const holdTone = createHoldTone()
const synth = createMelodySynth()
const quiz = createQuizPlayer()
const preview = createPreviewPlayer()
const piano = createPianoAudioClockTransport({ totalBeats: () => 32 })
const drums = new DrumMachine()

describe('a player whose context was closed', () => {
  it.each([
    ['the held tone', () => holdTone.play()],
    ['an exercise’s score blip', () => playTierSfx(tierForScore(100))],
    ['a lesson’s sound', () => Sound.context()],
    ['the melody’s synth', () => synth.setNote(60)],
    ['the Ear Quiz', () => quiz.wake()],
    ['a preview', () => void preview.play('blob:1s')],
    ['Piano’s song', () => void piano.activate()],
    [
      'the drum machine',
      () => void drums.init().then(async () => drums.start()),
    ],
  ])('sounds on a new one: %s', async (_name, sound) => {
    sound()
    await vi.advanceTimersByTimeAsync(100)
    expect(phone.clocks).toHaveLength(1)

    // Once more on the same one, and then on another.
    sound()
    await vi.advanceTimersByTimeAsync(100)
    expect(phone.clocks).toHaveLength(1)

    await Promise.all([
      phone.clocks[0].close(),
      vi.advanceTimersByTimeAsync(100),
    ])
    sound()
    await vi.advanceTimersByTimeAsync(100)
    expect(phone.clocks).toHaveLength(2)
    expect(phone.clocks[1].state).not.toBe('closed')
  })
})
