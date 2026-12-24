// ============================================================
// Merc's demos: the notes of a slide, either way and near either end
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { GLIDE_HIGHEST, GLIDE_LOWEST, MOVE_SEC, } from '@/features/echo/merc-glide'
import { RESPONSE_GATE_SECONDS } from '@/lib/sequence/sequence-engine'
import type { SlideWay } from './merc-demos'
import { createMercDemo, DEMO_LEAD_SEC, HUM_QUIET_MS, HUM_STOPPED_QUIET_MS, humNotes, SLIDE_SEMITONES, SLIDE_STEP_SEC, slideNotes, } from './merc-demos'
import { heardWords } from './merc-spoken.test-fixtures'
import { heardVoice, stillClock } from './onboarding-capture.test-fixtures'

const midis = (from: number, way: SlideWay): number[] =>
  slideNotes(from, way).map((note) => note.midi)

describe("the notes of Merc's slides", () => {
  it('go down, or up, from the note the singer held, a semitone at a time', () => {
    expect(midis(52, 'down')).toEqual([52, 51, 50, 49, 48, 47, 46, 45, 44, 43])
    expect(midis(52, 'up')).toEqual([52, 53, 54, 55, 56, 57, 58, 59, 60, 61])
  })

  it('join each to the next, so the voice never rests', () => {
    const notes = slideNotes(57, 'up')

    for (const [i, note] of notes.slice(1).entries()) {
      expect(note.at).toBeCloseTo(notes[i].at + notes[i].seconds, 9)
    }
  })

  it('come evenly, two to a move: what makes the steps one slide', () => {
    expect(MOVE_SEC).toBeCloseTo(2 * SLIDE_STEP_SEC, 9)
  })

  it('are as many near either end of his voice, and stay inside it', () => {
    for (const from of [20, 38, 60, 80, 100]) {
      for (const way of ['down', 'up'] as const) {
        const notes = midis(from, way)

        expect(notes).toHaveLength(SLIDE_SEMITONES + 1)
        expect(Math.min(...notes)).toBeGreaterThanOrEqual(GLIDE_LOWEST)
        expect(Math.max(...notes)).toBeLessThanOrEqual(GLIDE_HIGHEST)
      }
    }
  })
})

describe('a demo he says something before', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  function demo() {
    const heard = heardWords()
    const voice = heardVoice()
    const faces: string[] = []
    return {
      heard,
      calls: voice.calls,
      faces,
      merc: createMercDemo({
        voice: voice.voice,
        later: (ms, fn) => {
          setTimeout(fn, ms)
        },
        face: () => undefined,
        merc: {
          set: (state) => {
            faces.push(state)
          },
          stopCheering: () => undefined,
        },
        after: () => 'listen',
        words: heard.words,
      }),
    }
  }

  it('is put down on the clock after his words, and he faces the singer to say them', () => {
    const { merc, heard, calls, faces } = demo()
    heard.takes = 4

    merc.play(stillClock(), humNotes(57), 'slide-down')

    expect(heard.before).toEqual(['slide-down'])
    expect(faces).toEqual(['idle'])
    expect(calls).toHaveLength(1)
    expect(calls[0].startAt).toBeCloseTo(4 + DEMO_LEAD_SEC)
    // His face sings as his voice does, and not before.
    vi.advanceTimersByTime(4000)
    expect(faces).toEqual(['idle'])
    vi.advanceTimersByTime(DEMO_LEAD_SEC * 1000 + 1)
    expect(faces).toEqual(['idle', 'sing'])
  })

  it('waits for nothing when he has said it already', () => {
    const { merc, calls, heard } = demo()

    merc.play(stillClock(), humNotes(57), 'slide-down')

    expect(heard.before).toEqual(['slide-down'])
    expect(calls[0].startAt).toBeCloseTo(DEMO_LEAD_SEC)
  })

  it('opens the window only once the words and the notes are over', () => {
    const { merc, heard } = demo()
    heard.takes = 4
    merc.play(stillClock(), humNotes(57), 'slide-down')
    const then = vi.fn()

    merc.whenQuiet(then)
    vi.advanceTimersByTime(4000 + HUM_QUIET_MS - 1)
    expect(then).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)

    expect(then).toHaveBeenCalledTimes(1)
  })

  it('takes both off the speaker on a stop, his words with the notes to come', () => {
    const { merc, heard, calls } = demo()
    heard.takes = 4
    merc.play(stillClock(), humNotes(57), 'slide-down')
    const hushed = heard.hushed
    const then = vi.fn()

    merc.stop()
    merc.whenQuiet(then)

    expect(heard.hushed).toBe(hushed + 1)
    expect(calls[0].stopped).toBe(true)
    vi.advanceTimersByTime(HUM_STOPPED_QUIET_MS)
    expect(then).toHaveBeenCalledTimes(1)
  })

  it('keeps the window shut over words of his alone, with no demo made', () => {
    const { merc, heard } = demo()
    heard.speaking = 1.5
    const then = vi.fn()

    merc.whenQuiet(then)
    vi.advanceTimersByTime((1.5 + RESPONSE_GATE_SECONDS) * 1000 - 1)
    expect(then).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)

    expect(then).toHaveBeenCalledTimes(1)
  })
})
