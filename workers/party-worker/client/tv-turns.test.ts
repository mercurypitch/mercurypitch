import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PublicItem } from '../src/protocol'
import type { Turns } from './tv-turns'
import { createTurns } from './tv-turns'

const song = (id: string, guestId: string): PublicItem => ({
  id,
  media: { kind: 'phone', id: `song-${id}` },
  title: id,
  by: '',
  guestId,
  guestName: guestId,
  arrival: 'coming',
})
const [a, b, c] = [song('a', 'Ana'), song('b', 'Ben'), song('c', 'Cleo')]

/** Whose turn it is, which then comes to nothing. */
function failNext(turns: Turns, songs: PublicItem[]): string | null {
  const next = turns.take(songs)
  if (next !== null) turns.failed(next.id, next.guestId, false)
  return next === null ? null : next.id
}

/** The same numbers every time, from 0 up to 1. */
function numbersFrom(seed: number): () => number {
  let state = seed
  return () => {
    state = (state * 48271) % 2147483647
    return state / 2147483647
  }
}

beforeEach(() => void vi.useFakeTimers())
afterEach(() => void vi.useRealTimers())

describe('whose turn it is', () => {
  it('follows the queue as long as every phone is there', () => {
    const turns = createTurns()
    for (const each of [a, b]) {
      expect(turns.take([each, c])).toBe(each)
      turns.reached(each.guestId)
    }
    // Ana has sent one already, and is before Cleo again with her next.
    const next = song('d', 'Ana')
    expect(turns.take([next, c])).toBe(next)
  })

  it('goes round when nobody can be reached, and rests after three each', () => {
    const turns = createTurns()
    const queue = [a, b]
    const asked = Array.from({ length: 5 }, () => failNext(turns, queue))
    vi.advanceTimersByTime(5_000)
    asked.push(failNext(turns, queue), failNext(turns, queue))
    expect(asked).toEqual(['a', 'b', 'a', 'b', 'a', 'b', null])
    // Ana's phone began to rest five seconds before Ben's.
    expect(turns.restLeft(queue)).toBe(15_000)
    // Someone new needn't wait for that.
    expect(turns.take([a, b, c])).toBe(c)
    vi.advanceTimersByTime(15_000)
    expect(failNext(turns, queue)).toBe('a')
    expect(turns.take(queue)).toBeNull()
    turns.endRest()
    expect(turns.take(queue)).toBe(b)
  })

  it('lets a phone with news go early, but not again before somebody had a turn', () => {
    const turns = createTurns()
    const queue = [a, b, c]
    queue.forEach(() => failNext(turns, queue))
    const asked: (string | null)[] = []
    for (let n = 0; n < 6; n += 1) {
      turns.hasNews('c', 'Cleo')
      asked.push(failNext(turns, queue))
    }
    expect(asked).toEqual(['c', 'a', 'c', 'b', 'c', 'a'])
  })

  it('doesn’t make up for the turns a newcomer never had', () => {
    const turns = createTurns()
    for (let n = 0; n < 30; n += 1) {
      failNext(turns, [a])
      vi.advanceTimersByTime(40_000)
    }
    // Ben has three quick ones, and then they take turns.
    const asked = Array.from({ length: 6 }, () => {
      vi.advanceTimersByTime(40_000)
      return failNext(turns, [a, b])
    })
    expect(asked).toEqual(['b', 'a', 'b', 'a', 'b', 'a'])
  })

  it('lets a song that keeps breaking off go early once, like a phone', () => {
    const turns = createTurns()
    const queue = [a, b]
    queue.forEach(() => failNext(turns, queue))
    const asked: string[] = []
    for (let n = 0; n < 4; n += 1) {
      // Ana asks for another go each time, before anyone else has theirs.
      turns.hasNews('a', 'Ana')
      const next = turns.take(queue) ?? b
      asked.push(next.id)
      if (next === a) turns.reached('Ana')
      turns.failed(next.id, next.guestId, next === a)
    }
    expect(asked).toEqual(['a', 'b', 'a', 'b'])
  })

  it('knows a song that breaks off from a phone that isn’t there', () => {
    const turns = createTurns()
    const other = song('d', 'Ana')
    expect(turns.take([a, other, b])).toBe(a)
    turns.reached('Ana')
    expect(turns.failed('a', 'Ana', true)).toBe(1)
    expect(turns.take([a, other, b])).toBe(other)
  })

  it('lets no phone keep the others resting', () => {
    const turns = createTurns()
    const queue = [a, b]
    for (let n = 0; n < 6; n += 1) failNext(turns, queue)
    // Ana's comes back all the time, connects, and hangs up at once.
    const asked: (string | null)[] = []
    for (let n = 0; n < 6; n += 1) {
      vi.advanceTimersByTime(4_000)
      if (n % 3 === 0) turns.hasNews('a', 'Ana')
      asked.push(failNext(turns, queue))
    }
    // Ben's has rested for 20 seconds by then.
    expect(asked).toEqual(['a', 'a', 'a', 'a', 'b', 'a'])
  })

  it.each([1, 2, 3, 4, 5, 6, 7, 8])(
    'lets nobody wait for good, whatever the others do (%i)',
    (seed) => {
      const random = numbersFrom(seed * 1009)
      for (let evening = 0; evening < 100; evening += 1) {
        const turns = createTurns()
        const count = 2 + Math.floor(random() * 5)
        const queue = Array.from({ length: count }, (_, n) =>
          song(`s${n}`, `g${n}`),
        )
        /** How often each has news: some never do, some all the time. */
        const restless = queue.map(() => Math.floor(random() * 3) / 2)
        // Four while a phone rests. Then each of the others has at most one turn
        // before it, with an early one of each before every turn.
        const others = count - 1
        const bound = 4 + others + count * others
        /** The turns the others had for nothing since each one's own. */
        const waited = queue.map(() => 0)
        for (let step = 0; step < 300; step += 1) {
          queue.forEach(({ id, guestId }, n) => {
            if (random() < restless[n]) turns.hasNews(id, guestId)
          })
          const next = turns.take(queue)
          if (next === null) {
            vi.advanceTimersByTime(turns.restLeft(queue))
            continue
          }
          queue.forEach((each, n) => {
            waited[n] = each === next ? 0 : waited[n] + 1
          })
          expect(Math.max(...waited)).toBeLessThanOrEqual(bound)
          const ending = random()
          vi.advanceTimersByTime(ending < 0.5 ? 5_000 : 18_000)
          if (ending < 0.5) turns.cutShort(next.guestId)
          else {
            // A song that breaks off had a phone that was there.
            const isSong = ending > 0.8
            if (isSong) turns.reached(next.guestId)
            turns.failed(next.id, next.guestId, isSong)
          }
        }
      }
    },
  )
})
