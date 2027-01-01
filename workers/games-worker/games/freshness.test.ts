// ============================================================
// Freshness draw tests — unseen first, then oldest first, one pass at a time
// ============================================================

import { describe, expect, it } from 'vitest'
import type { FreshDraw, FreshMemory, PoolPass } from './freshness'
import { drawFresh, marksOf, remember, SEEN_LIMIT, wordsMark, } from './freshness'

const same = (id: string): string => id
const letters = (count: number): string[] =>
  Array.from({ length: count }, (_, i) => String.fromCharCode(97 + i))

/** What a draw may choose from, without drawing. */
function offered(
  pool: readonly string[],
  memory: Partial<FreshMemory<string>>,
  skippedId?: string,
): string[] {
  let candidates: readonly string[] = []
  drawFresh(
    pool,
    same,
    { seen: [], played: [], ...structuredClone(memory) },
    (items) => {
      candidates = items
      return items[0] as string
    },
    skippedId,
  )
  return [...candidates]
}

describe('drawFresh', () => {
  it('plays a pool once through before anything returns and reports each new pass once', () => {
    const pool = letters(7)
    const seen: string[] = []
    let pass: PoolPass | null = null
    const drawn: string[] = []
    const wrappedAt: number[] = []
    const chosenAfterWrap: string[] = []
    for (let i = 0; i < 21; i += 1) {
      const draw: FreshDraw<string> = drawFresh(
        pool,
        same,
        { seen, played: [], pass },
        (items, hasWrapped) => {
          const item = items[i % items.length] as string
          if (hasWrapped) chosenAfterWrap.push(item)
          return item
        },
      )!
      pass = draw.pass
      drawn.push(draw.item)
      if (draw.hasWrapped) wrappedAt.push(i)
    }
    expect(wrappedAt).toEqual([7, 14])
    // The chooser hears about it before it picks.
    expect(chosenAfterWrap).toEqual([drawn[7], drawn[14]])
    for (const start of [0, 7, 14]) {
      expect(drawn.slice(start, start + 7).sort()).toEqual(pool)
    }
    for (let i = 2; i < drawn.length; i += 1) {
      expect(drawn.slice(i - 2, i)).not.toContain(drawn[i])
    }
  })

  it('recycles from the oldest third, at least three items, and leaves the last two out', () => {
    const twenty = letters(20)
    expect(offered(twenty, { seen: twenty })).toEqual(twenty.slice(0, 7))
    const six = letters(6)
    expect(offered(six, { seen: six })).toEqual(['a', 'b', 'c'])
    const three = letters(3)
    expect(offered(three, { seen: three })).toEqual(['a'])
    expect(offered(['a', 'b'], { seen: ['a', 'b'] })).toEqual(['a'])
    expect(offered(['a'], { seen: ['a'] })).toEqual(['a'])
  })

  it('goes by the order in which the room saw the items, not by their place in the pool', () => {
    const seen = ['f', 'c', 'a', 'e', 'b', 'd']
    expect(offered(letters(6), { seen })).toEqual(['f', 'c', 'a'])
  })

  it('leaves the memory of every other pack alone when one pack starts over', () => {
    const seen = ['x1', 'a', 'x2', 'b', 'c', 'x3', 'd']
    drawFresh(
      ['a', 'b', 'c', 'd'],
      same,
      { seen, played: [] },
      (items) => items[0] as string,
    )
    expect(seen).toEqual(['x1', 'x2', 'b', 'c', 'x3', 'd', 'a'])
  })

  it('would rather repeat something from an earlier game than from this one', () => {
    const memory = { seen: ['a', 'b', 'c', 'd'], played: ['a', 'b'] }
    expect(offered(['a', 'b', 'c', 'd'], memory)).toEqual(['c', 'd'])
  })

  it('counts an item this game has played as seen even without a room history', () => {
    expect(offered(letters(3), { seen: [], played: ['a', 'c'] })).toEqual(['b'])
  })

  it('never answers a skip with the skipped item, which stays seen but not played', () => {
    const memory = { seen: ['a'], played: ['a', 'b'] }
    const draw = drawFresh(
      ['a', 'b', 'c'],
      same,
      memory,
      (items) => items[0] as string,
      'b',
    )
    expect(draw?.item).toBe('c')
    expect(memory).toEqual({ seen: ['a', 'b', 'c'], played: ['a', 'c'] })
    // The pack is dry: the skipped one is a fair question, the answered are not.
    expect(offered(['a', 'b', 'c'], memory)).toEqual(['b'])
  })

  it('has no answer to a skip when nothing else is in the pool, and changes nothing', () => {
    const memory = { seen: ['a'], played: ['a'] }
    const draw = drawFresh(
      ['a'],
      same,
      memory,
      (items) => items[0] as string,
      'a',
    )
    expect(draw).toBeNull()
    expect(memory).toEqual({ seen: ['a'], played: ['a'] })
  })

  it('remembers nothing when no candidate is chosen', () => {
    const memory = { seen: ['a'], played: ['a'] }
    for (const pool of [['a', 'b'], ['a']]) {
      expect(drawFresh(pool, same, memory, () => null, 'b')).toBeNull()
      expect(drawFresh(pool, same, memory, () => null)).toBeNull()
    }
    expect(memory).toEqual({ seen: ['a'], played: ['a'] })
  })
})

describe('room history lists', () => {
  it('moves a repeated item to the newest end and forgets the oldest above the limit', () => {
    const list = ['a', 'b', 'c']
    remember(list, 'a')
    expect(list).toEqual(['b', 'c', 'a'])
    for (let i = 0; i < SEEN_LIMIT; i += 1) remember(list, `n${i}`)
    expect(list).toHaveLength(SEEN_LIMIT)
    expect(list[0]).toBe('n0')
  })
})

describe('marksOf', () => {
  it('works out the mark of a deck item once, and marks equal words alike', () => {
    let asked = 0
    const markOf = marksOf((item: { words: string }) => {
      asked += 1
      return item.words
    })
    const first = { words: 'glavni grad' }
    const copy = { words: 'glavni grad' }
    for (let round = 0; round < 10; round += 1) markOf(first)
    expect(asked).toBe(1)
    expect(markOf(first)).toBe(wordsMark('glavni grad'))
    expect(markOf(copy)).toBe(markOf(first))
    expect(markOf({ words: 'najduža rijeka' })).not.toBe(markOf(first))
  })
})
