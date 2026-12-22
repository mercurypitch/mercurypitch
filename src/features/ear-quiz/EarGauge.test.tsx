// The two marks of a match, each with its own words: a mark drawn at the other
// ear's reading would be a wrong answer that looks right.

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, expect, it } from 'vitest'
import { ROUNDS } from '@/lib/ear/quiz-rounds'
import { EarGauge } from './EarGauge'
import { markAt } from './EarTrack'
import { readingOf } from './quiz-ear'

const YOURS = { cents: 6, ms: 18, notes: 7 }
const THEIRS = { cents: 40, ms: 60, notes: 4 }

afterEach(cleanup)

it.each(ROUNDS)(
  "stands each ear's words and mark at its own reading in %s",
  (round) => {
    const { container } = render(() => (
      <EarGauge round={round} ear={YOURS} theirs={THEIRS} says="You" />
    ))
    const [you, them] = [YOURS, THEIRS].map((ear) =>
      markAt(round, readingOf(ear, round)),
    )
    expect(you).toBeGreaterThan(them)
    const words = [...container.querySelectorAll('p')].filter(
      (el) => el.style.getPropertyValue('--at') !== '',
    )
    expect(
      words.map((el) => Number(el.style.getPropertyValue('--at'))),
    ).toEqual([Number(you.toFixed(3)), Number(them.toFixed(3))])
    expect(words[0].textContent).toBe('You')
    // The drawing is 320 wide.
    const ring = container.querySelector('[data-them]')
    expect(Number(ring?.getAttribute('cx'))).toBeCloseTo(them * 320, 5)
    const mark = container.querySelector('[data-mark]')
    const beads = container.querySelectorAll('[data-held]')
    if (round === 'tune') expect(beads).toHaveLength(YOURS.notes)
    else expect(Number(mark?.getAttribute('x1'))).toBeCloseTo(you * 320, 5)
  },
)
