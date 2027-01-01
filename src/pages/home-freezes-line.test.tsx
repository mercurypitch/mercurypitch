// ============================================================
// Home's line of banked freezes, while the streak is being read
// ============================================================
//
// Home is drawn first and the streak comes after it. The line used to come
// with the streak and moved all that stands below it, today's session and its
// button among them, down by a row under the finger.

import { cleanup, render } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { StreakState } from '@/db/services/streak-service'
import * as StreakService from '@/db/services/streak-service'
import { clearAway, SCREENS } from '@/tests/home-page.fixture'
import HomePage from './HomePage'

/** Home with its streak held back: what is drawn, and the way to answer. */
async function beforeTheStreak() {
  // The fixture stands in for everything else Home reads.
  await SCREENS['the streak card on a first visit']()
  const streak = await StreakService.getStreakState()
  cleanup()
  let give!: (state: StreakState) => void
  vi.spyOn(StreakService, 'getStreakState').mockReturnValue(
    new Promise<StreakState>((done) => {
      give = done
    }),
  )
  const { container } = render(() => <HomePage />)
  return {
    line: () => container.querySelector('[class*="streakMeta"]'),
    answer: (freezes: number) => give({ ...streak, freezes }),
  }
}

afterEach(clearAway)

describe('the line of the banked freezes', () => {
  it('keeps its place until the streak is read, then fills it', async () => {
    const { line, answer } = await beforeTheStreak()
    const kept = line()
    expect(kept?.textContent).toBe('\u00a0')

    answer(2)

    await vi.waitFor(() => expect(line()?.textContent).toBe('2 freezes banked'))
    expect(line()).toBe(kept)
  })

  it('gives the place up when none is banked', async () => {
    const { line, answer } = await beforeTheStreak()

    answer(0)

    await vi.waitFor(() => expect(line()).toBeNull())
  })
})
