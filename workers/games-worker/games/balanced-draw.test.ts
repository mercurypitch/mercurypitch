// ============================================================
// Balanced shuffled draw — alternation, fair shares and random order
// ============================================================

import { describe, expect, it } from 'vitest'
import type { BalancedDrawState } from './balanced-draw'
import { drawBalanced, shuffled } from './balanced-draw'

interface Item {
  id: string
  topicId: string
}

function seededRng(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
}

function bucket(topicId: string, size: number): Item[] {
  return Array.from({ length: size }, (_, i) => ({
    id: `${topicId}#${i + 1}`,
    topicId,
  }))
}

function drawAll(pool: readonly Item[], count: number, seed: number): Item[] {
  const rng = seededRng(seed)
  const state: BalancedDrawState = {}
  const drawn: Item[] = []
  for (let i = 0; i < count; i += 1) {
    const left = pool.filter((item) => drawn.indexOf(item) === -1)
    const picked = drawBalanced(left, (item) => item.topicId, state, rng)
    if (picked === null) break
    drawn.push(picked)
  }
  return drawn
}

function tally(drawn: readonly Item[]): Record<string, number> {
  const counts: Record<string, number> = {}
  for (const item of drawn) {
    counts[item.topicId] = (counts[item.topicId] ?? 0) + 1
  }
  return counts
}

function repeats(drawn: readonly Item[]): number {
  return drawn.filter((d, i) => i > 0 && d.topicId === drawn[i - 1]!.topicId)
    .length
}

const SEEDS = Array.from({ length: 40 }, (_, i) => 1000 + i * 77)

describe('drawBalanced', () => {
  it('shuffles a single pack and uses every item once before it runs dry', () => {
    const pack = bucket('live:filmski', 20)
    const written = pack.map((p) => p.id).join()
    const orders = new Set<string>()
    for (const seed of SEEDS) {
      const ids = drawAll(pack, 25, seed).map((p) => p.id)
      expect(ids).toHaveLength(20)
      expect(new Set(ids).size).toBe(20)
      expect(ids.join()).not.toBe(written)
      orders.add(ids.join())
    }
    expect(orders.size).toBe(SEEDS.length)
  })

  it('alternates two packs one by one until both are empty', () => {
    const pool = [...bucket('live:filmski', 20), ...bucket('live:opce', 20)]
    for (const seed of SEEDS) {
      const drawn = drawAll(pool, 40, seed)
      expect(repeats(drawn)).toBe(0)
      expect(tally(drawn.slice(0, 10))).toEqual({
        'live:filmski': 5,
        'live:opce': 5,
      })
    }
  })

  it('gives two packs and one topic equal shares', () => {
    const pool = [
      ...bucket('live:filmski', 20),
      ...bucket('live:opce', 20),
      ...bucket('glazba', 12),
    ]
    for (const seed of SEEDS) {
      const drawn = drawAll(pool, 12, seed)
      expect(repeats(drawn)).toBe(0)
      expect(tally(drawn)).toEqual({
        'live:filmski': 4,
        'live:opce': 4,
        glazba: 4,
      })
    }
  })

  it('opens with a pack and changes the order from round to round', () => {
    const pool = [
      ...bucket('live:filmski', 20),
      ...bucket('live:opce', 20),
      ...bucket('glazba', 12),
    ]
    let fixedRotations = 0
    for (const seed of SEEDS) {
      const order = drawAll(pool, 12, seed).map((d) => d.topicId)
      expect(order[0]).toMatch(/^live:/)
      for (let round = 0; round < 4; round += 1) {
        const turns = order.slice(round * 3, round * 3 + 3)
        expect(new Set(turns).size).toBe(3)
      }
      if (order.every((id, i) => id === order[i % 3])) fixedRotations += 1
    }
    expect(fixedRotations).toBeLessThan(SEEDS.length / 4)
  })

  it('keeps small packs in every short game next to a large built-in deck', () => {
    const topics = Array.from({ length: 11 }, (_, i) => bucket(`tema-${i}`, 14))
    const pool = [
      ...topics.flat(),
      ...bucket('live:filmski', 20),
      ...bucket('live:opce', 20),
    ]
    for (const seed of SEEDS) {
      const drawn = drawAll(pool, 12, seed)
      const counts = tally(drawn)
      expect(counts['live:filmski']).toBe(3)
      expect(counts['live:opce']).toBe(3)
      const builtIn = drawn.filter((d) => d.topicId.indexOf('live:') !== 0)
      expect(new Set(builtIn.map((d) => d.topicId)).size).toBe(6)
      expect(repeats(drawn)).toBe(0)
      const early = tally(drawn.slice(0, 4))
      expect(early['live:filmski']).toBe(1)
      expect(early['live:opce']).toBe(1)
    }
  })

  it('plays each built-in topic once before any of them returns', () => {
    const pool = Array.from({ length: 6 }, (_, i) => bucket(`t${i}`, 5)).flat()
    for (const seed of SEEDS) {
      const drawn = drawAll(pool, 30, seed)
      expect(repeats(drawn)).toBe(0)
      for (let round = 0; round < 5; round += 1) {
        const seen = drawn.slice(round * 6, round * 6 + 6).map((d) => d.topicId)
        expect(new Set(seen).size).toBe(6)
      }
    }
  })

  it('goes on without repeats when a small pack runs out early', () => {
    const pool = [
      ...bucket('custom', 2),
      ...bucket('live:opce', 20),
      ...bucket('a', 12),
      ...bucket('b', 12),
    ]
    for (const seed of SEEDS) {
      const drawn = drawAll(pool, 30, seed)
      expect(repeats(drawn)).toBe(0)
      expect(tally(drawn).custom).toBe(2)
      expect(tally(drawn)['live:opce']).toBeGreaterThanOrEqual(12)
    }
  })

  it('opens the next game with buckets the last one did not end with', () => {
    const topics = Array.from({ length: 11 }, (_, i) => bucket(`t${i}`, 20))
    for (const seed of SEEDS) {
      const rng = seededRng(seed)
      const drawn: Item[] = []
      for (let game = 0; game < 6; game += 1) {
        const state: BalancedDrawState = {}
        for (let i = 0; i < 5; i += 1) {
          const left = topics.flat().filter((item) => !drawn.includes(item))
          const recent = drawn.slice(-3).map((d) => d.topicId)
          drawn.push(drawBalanced(left, (d) => d.topicId, state, rng, recent)!)
        }
      }
      for (let i = 3; i < drawn.length; i += 1) {
        const four = drawn.slice(i - 3, i + 1).map((d) => d.topicId)
        expect(new Set(four).size).toBe(4)
      }
    }
  })

  it('opens the next game with the other pack, or with a topic after the only one', () => {
    const recent = ['live:opce', 'glazba', 'live:filmski']
    const topicOf = (item: Item): string => item.topicId
    const packs = [...bucket('live:filmski', 9), ...bucket('live:opce', 9)]
    const mix = [...bucket('live:filmski', 9), ...bucket('glazba', 9)]
    for (const seed of SEEDS) {
      const rng = seededRng(seed)
      const open = (pool: Item[]) =>
        drawBalanced(pool, topicOf, {}, rng, recent)
      expect(open(packs)!.topicId).toBe('live:opce')
      expect(open([...packs, ...mix])!.topicId).toBe('live:opce')
      expect(open(mix)!.topicId).toBe('glazba')
      expect(open(bucket('live:filmski', 2))!.topicId).toBe('live:filmski')
    }
  })

  it('returns null for an empty pool and draws the last bucket when it is alone', () => {
    const state: BalancedDrawState = { lastTopicId: 'live:filmski' }
    expect(
      drawBalanced(
        [] as Item[],
        (i) => i.topicId,
        state,
        () => 0,
      ),
    ).toBeNull()
    expect(state.drawnByTopic).toBeUndefined()
    const only = bucket('live:filmski', 1)
    expect(
      drawBalanced(
        only,
        (i) => i.topicId,
        state,
        () => 0,
      ),
    ).toBe(only[0])
    expect(state.drawnByTopic).toEqual({ 'live:filmski': 1 })
  })

  it('shuffles without losing or repeating items, even for an rng at its edges', () => {
    const items = [1, 2, 3, 4, 5]
    expect(shuffled(items, () => 0).sort()).toEqual(items)
    expect(shuffled(items, () => 0.999999)).toEqual(items)
    expect(items).toEqual([1, 2, 3, 4, 5])
  })
})
