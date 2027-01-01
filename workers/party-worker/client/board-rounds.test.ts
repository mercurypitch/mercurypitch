// ============================================================
// Party scoreboard rounds — who hangs where, and whose turn it is
// ============================================================

import { describe, expect, it } from 'vitest'
import { ALL_ROUNDS, CHANGE_SEC, createTurns, hangingFor, pictureOf, stepSec, } from './board-rounds'
import { shapeAt } from './face-morph'

describe('the winner’s own portrait', () => {
  const [left, middle, right] = ALL_ROUNDS

  it('has the first place, and the round it is in rests', () => {
    expect(hangingFor(3, null)).toEqual([left, middle, right])
    expect(hangingFor(3, left.names[2])).toEqual(['own', middle, right])
    expect(hangingFor(3, middle.names[0])).toEqual(['own', left, right])
    expect(hangingFor(3, right.names[0])).toEqual(['own', left, middle])
  })

  it('of somebody in no round is the one from the end card', () => {
    expect(hangingFor(3, 'cher')).toEqual(['own', middle, right])
    expect(pictureOf('cher')).toBe('/party/build/faces/cher.webp')
    expect(pictureOf(left.names[0])).toBe(
      `/party/build/board/${left.names[0]}.webp`,
    )
  })

  it('beside one singer or on a phone there is one that changes', () => {
    expect(hangingFor(2, middle.names[0])).toEqual(['own', left])
  })
})

describe('taking turns', () => {
  const always = (): boolean => true

  /** Every change in so many seconds: when it began, and where. */
  function changes(
    places: number,
    seconds: number,
    ready: (place: number) => boolean = always,
  ): [number, number][] {
    const turns = createTurns(places)
    const seen: [number, number][] = []
    for (let tick = 1; tick <= seconds * 10; tick += 1) {
      const place = turns.after(0.1, ready)
      if (place !== null) seen.push([tick / 10, place])
    }
    return seen
  }

  it('the last place begins, then the one before it', () => {
    expect(changes(3, 20).map(([, place]) => place)).toEqual([2, 1, 0, 2, 1, 0])
  })

  it('two never change at once, and every portrait stands for five seconds', () => {
    for (const places of [1, 2, 3]) {
      expect(stepSec(places)).toBeGreaterThan(CHANGE_SEC)
      for (let place = 0; place < places; place += 1) {
        const starts = changes(places, 60)
          .filter(([, at]) => at === place)
          .map(([at]) => at)
        const stands = starts.slice(1).map((at, n) => at - starts[n])
        expect(Math.min(...stands) - CHANGE_SEC).toBeGreaterThanOrEqual(5)
      }
    }
  })

  it('a portrait that isn’t there misses its turn, and the others keep their time', () => {
    const all = changes(3, 40)
    const isThere = (place: number): boolean => place !== 1
    expect(changes(3, 40, isThere)).toEqual(
      all.filter(([, place]) => isThere(place)),
    )
  })

  it('where only one changes, it is waited for', () => {
    const turns = createTurns(1)
    let isReady = false
    expect(turns.after(30, () => isReady)).toBe(null)
    isReady = true
    expect(turns.after(0.1, () => isReady)).toBe(0)
  })

  it('with nothing that changes there are no turns', () => {
    expect(createTurns(0).after(60, always)).toBe(null)
  })
})

describe('a change', () => {
  it('sets out and arrives softly', () => {
    expect([shapeAt(-1), shapeAt(0), shapeAt(0.5), shapeAt(1)]).toEqual([
      0, 0, 0.5, 1,
    ])
    expect(shapeAt(0.05)).toBeLessThan(0.05)
    expect(shapeAt(0.95)).toBeGreaterThan(0.95)
  })
})
