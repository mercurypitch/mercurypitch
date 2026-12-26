// The Ear Quiz's stage: the room's instruments, told where a question is by
// the quiz and not by a drill.

import { cleanup, render } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { RoomBeat } from '@/features/ear-lab/stage-room'
import type { QuizQuestion } from '@/lib/ear/quiz-questions'
import { QuizStage } from './QuizStage'

// Stills: a reveal is drawn whole at once, so a slide can be measured.
vi.mock('@/components/room-kit/reduced-motion', () => ({
  prefersReducedMotion: () => true,
}))

afterEach(cleanup)

const TONES: QuizQuestion = { round: 'tones', cents: 12, midis: [60, 60.12] }
const CLICKS: QuizQuestion = {
  round: 'clicks',
  pattern: { clickTimes: [], displacedIndex: 3, shiftMs: -22 },
}
const TUNE: QuizQuestion = {
  round: 'tune',
  tune: { first: [1, 3, 5], second: [1, 6, 5], changed: 1 },
  root: 48,
}

const stage = (question: QuizQuestion, beat: RoomBeat, lit = 0) =>
  render(() => <QuizStage question={question} beat={beat} lit={lit} pass={1} />)

const instrument = (): Element | null =>
  document.querySelector('[data-instrument]')

describe('QuizStage', () => {
  it('draws each round on its own instrument', () => {
    const drawn = [TONES, CLICKS, TUNE].map((question) => {
      const { unmount } = stage(question, 'answer')
      const name = instrument()?.getAttribute('data-instrument')
      unmount()
      return name
    })
    expect(drawn).toEqual(['pair-lens', 'grid-rods', 'tune-rows'])
  })

  it('keeps every answer back until the reveal, in the picture and in its name', () => {
    for (const question of [TONES, CLICKS, TUNE]) {
      for (const beat of ['listen', 'answer'] as const) {
        const { container, unmount } = stage(question, beat)
        const said = `${container.textContent} ${instrument()?.getAttribute('aria-label')}`
        expect(said).not.toMatch(/higher|early|late|moved/u)
        unmount()
      }
    }
  })

  it('shows at the reveal which it was, and by how much', () => {
    stage(TONES, 'reveal')
    expect(instrument()?.getAttribute('aria-label')).toContain(
      'the second is higher',
    )
    cleanup()
    stage(CLICKS, 'reveal')
    expect(instrument()?.getAttribute('aria-label')).toContain(
      'the fourth click was 22\u00a0ms early',
    )
    cleanup()
    stage(TUNE, 'reveal')
    expect(document.body.textContent).toContain('moved up')
  })

  it('slides the off click less, the smaller its slip', () => {
    const slid = (shiftMs: number): number => {
      const { container, unmount } = stage(
        {
          round: 'clicks',
          pattern: { clickTimes: [], displacedIndex: 3, shiftMs },
        },
        'reveal',
      )
      const moved = container.querySelector('[data-off]')
      const by = /translate\((-?[\d.]+)/u.exec(
        moved?.getAttribute('transform') ?? '',
      )
      unmount()
      return Number(by?.[1])
    }
    expect(slid(120)).toBe(26)
    expect(slid(-30)).toBe(-13)
    // The smallest still shows, and the largest stays short of its neighbor.
    expect(slid(4)).toBe(7)
    expect(slid(200)).toBe(29)
  })

  it('lights the rods again when a missed question is heard with the answer up', () => {
    const [lit, setLit] = createSignal(0)
    render(() => (
      <QuizStage question={CLICKS} beat="reveal" lit={lit()} pass={1} />
    ))
    const sounded = (): (string | null)[] =>
      [...document.querySelectorAll('[data-rod][data-sounded]')].map((rod) =>
        rod.getAttribute('data-rod'),
      )
    expect(sounded()).toEqual([])
    for (const n of [1, 2, 3, 4]) setLit(n)
    expect(sounded()).toEqual(['1', '2', '3', '4'])
    // The off one still stands where it slid to.
    expect(document.querySelector('[data-off]')?.getAttribute('data-rod')).toBe(
      '4',
    )
    setLit(0)
    expect(sounded()).toEqual([])
  })

  it('lights the tone that is sounding', () => {
    stage(TONES, 'listen', 2)
    expect(
      document
        .querySelector('[data-string="second"]')
        ?.hasAttribute('data-sounding'),
    ).toBe(true)
  })

  it('keeps one instrument through a round, so it moves on to the next gap', () => {
    const [question, setQuestion] = createSignal<QuizQuestion>(TONES)
    render(() => (
      <QuizStage question={question()} beat="reveal" lit={0} pass={1} />
    ))
    const before = instrument()
    setQuestion({ round: 'tones', cents: 6, midis: [62.06, 62] })
    expect(instrument()).toBe(before)
    expect(before?.getAttribute('aria-label')).toContain('the first is higher')
  })

  it('shows two tones apart on the first screen, with no answer in it', () => {
    render(() => (
      <QuizStage
        question={TONES}
        beat="idle"
        lit={0}
        pass={1}
        apart="1/8 of a piano step apart"
      />
    ))
    expect(document.body.textContent).toBe('1/8 of a piano step apart')
  })
})
