// ============================================================
// Party TV queue places — everybody on a step, and nobody in the way
// ============================================================

import { describe, expect, it } from 'vitest'
import { FLIGHTS, guestLights } from '../scripts/draw-queue.mjs'
import type { PublicGuest, PublicItem } from '../src/protocol'
import { GUEST_LIGHTS } from './guest-light'
import type { LineUp, Placed } from './tv-queue-places'
import { CALLED, createKeys, groundOf, guestsLabelAt, ON_STAGE, placesOf, restOf, } from './tv-queue-places'

const song = (n: number, guestId = `g${n}`): PublicItem => ({
  id: `i${n}`,
  media: { kind: 'example', id: 'river' },
  title: `Song ${n}`,
  by: '',
  guestId,
  guestName: `Guest ${n}`,
  arrival: 'here',
})
const songs = (count: number): PublicItem[] =>
  Array.from({ length: count }, (_, n) => song(n + 1))
const guests = (count: number): PublicGuest[] =>
  Array.from({ length: count }, (_, n) => ({
    id: `g${n + 1}`,
    name: `Guest ${n + 1}`,
    isHost: false,
    online: true,
  }))
const wide = (name: string, size: number): number => name.length * size * 0.5
const line = (more: Partial<LineUp>): LineUp => ({
  scene: 'song',
  now: null,
  queue: [],
  guests: [],
  aside: null,
  ...more,
})
const places = (more: Partial<LineUp>): Placed[] => placesOf(line(more), wide)
const feet = (all: Placed[]): number[] =>
  all.map(({ slot }) => slot.y + slot.d / 2)

describe('the steps', () => {
  it('are drawn where the glasses stand', () => {
    expect(feet(places({ queue: songs(9) }))).toEqual(FLIGHTS.song.stands)
    expect(feet(places({ queue: songs(6) }))).toEqual(FLIGHTS.six.stands)
    expect(feet(places({ scene: 'lobby', queue: songs(7) }))).toEqual(
      FLIGHTS.start.stands,
    )
    expect(feet(places({ now: song(1) }))).toEqual([FLIGHTS.top.stands[0]])
    expect(feet(places({ scene: 'call', now: song(1) }))).toEqual(
      FLIGHTS.stage.stands,
    )
  })

  it('end where their pictures do', () => {
    const footOf = (more: Partial<LineUp>): number | undefined =>
      groundOf(line(more)).flight?.foot
    expect(footOf({ queue: songs(3) })).toBe(FLIGHTS.song.foot)
    expect(footOf({ queue: songs(6) })).toBe(FLIGHTS.six.foot)
    // At the start the flight is as long as the line.
    const start = footOf({ scene: 'lobby', queue: songs(7) }) as number
    expect(start).toBeLessThanOrEqual(FLIGHTS.start.foot)
    expect(footOf({ scene: 'lobby', queue: songs(4) })).toBeLessThan(start)
  })

  it('have the landing only while nobody is called away from it', () => {
    const landing = (more: Partial<LineUp>): boolean =>
      groundOf(line(more)).hasLanding
    expect(landing({ now: song(1) })).toBe(true)
    expect(landing({ scene: 'call', now: song(1) })).toBe(false)
    expect(landing({ scene: 'score', now: song(1) })).toBe(false)
  })
})

describe('the line', () => {
  it('says how many more there are, and never "and 1 more"', () => {
    const said = (count: number, scene: LineUp['scene'] = 'song') => [
      places({ scene, queue: songs(count) }).length,
      restOf(line({ scene, queue: songs(count) }))?.text ?? '',
    ]
    expect(said(5)).toEqual([5, ''])
    expect(said(6)).toEqual([6, ''])
    expect(said(7)).toEqual([5, 'and 2 more'])
    expect(said(7, 'lobby')).toEqual([7, ''])
    expect(said(8, 'lobby')).toEqual([6, 'and 2 more'])
    expect(said(6, 'call')).toEqual([6, ''])
  })

  it('stands apart, each smaller than the one before, and counts from one', () => {
    for (const scene of ['song', 'lobby'] as const)
      for (let count = 1; count <= 8; count += 1) {
        const all = places({ scene, queue: songs(count) })
        all.forEach(({ slot }, n) => {
          expect(slot.place).toBe(n + 1)
          if (n === 0) return
          const before = all[n - 1].slot
          expect(slot.d).toBeLessThan(before.d)
          expect(slot.y - slot.d / 2).toBeGreaterThan(before.y + before.d / 2)
        })
      }
  })

  it('stays on the screen, and clear of the code below it', () => {
    for (let count = 1; count <= 9; count += 1)
      for (const { slot } of places({ now: song(99), queue: songs(count) })) {
        expect(slot.y + slot.d / 2).toBeLessThan(849)
        expect(slot.x + (slot.name?.x ?? 0) + (slot.name?.most ?? 0)).toBe(1824)
      }
  })

  it('calls up the next one from the same height, so the glass rolls straight', () => {
    expect(CALLED.y).toBe(places({ queue: songs(1) })[0].slot.y)
    expect(ON_STAGE.y).toBeLessThan(CALLED.y)
  })

  it('is not there without a place for it', () => {
    expect(places({ scene: 'none', now: song(1), queue: songs(4) })).toEqual([])
    expect(groundOf(line({ scene: 'none', queue: songs(4) })).flight).toBeNull()
  })
})

describe('friends without a song', () => {
  it('stand side by side while nobody has one, as many as fit', () => {
    for (let count = 1; count <= 12; count += 1) {
      const all = places({ scene: 'lobby', guests: guests(count) })
      expect(all).toHaveLength(Math.min(8, count))
      // All on one floor.
      expect(new Set(feet(all))).toEqual(new Set([520]))
      const edges = all.map(({ slot }) => [
        slot.x - slot.d / 2,
        slot.x + slot.d / 2,
      ])
      edges.forEach(([left], n) => {
        expect(left).toBeGreaterThan(n === 0 ? 690 : edges[n - 1][1])
      })
      expect(edges[edges.length - 1][1]).toBeLessThan(1860)
    }
    const many = line({ scene: 'lobby', guests: guests(11) })
    expect(restOf(many)?.text).toBe('and 3 more')
  })

  it('stand at the foot of the flight while there is room', () => {
    const at = (count: number): Placed[] =>
      places({ scene: 'lobby', queue: songs(count), guests: guests(5) }).filter(
        ({ role }) => role === 'guest',
      )
    expect(at(3).length).toBeGreaterThan(2)
    for (const { slot } of at(4)) expect(slot.y + slot.d / 2).toBeLessThan(925)
    expect(at(5)).toEqual([])
    expect(
      guestsLabelAt(
        line({ scene: 'lobby', queue: songs(5), guests: guests(2) }),
      ),
    ).toBeNull()
  })
})

describe('a glass', () => {
  it('stays with a guest from the door to the stage', () => {
    const keyOf = createKeys()
    const [guest] = guests(1)
    const key = keyOf({ guest })
    expect(keyOf({ item: song(1) })).toBe(key)
    // The second song of the same guest stands in line with its own.
    const second = keyOf({ item: song(2, 'g1') })
    expect(second).not.toBe(key)
    expect(keyOf({ item: song(2, 'g1') })).toBe(second)
  })

  it('of a song nobody has taken belongs to nobody', () => {
    const keyOf = createKeys()
    const free = { ...song(1), unassigned: true }
    expect(keyOf({ item: free })).not.toBe(keyOf({ guest: guests(1)[0] }))
    expect(keyOf({ item: song(2, 'g1') })).toBe(keyOf({ guest: guests(1)[0] }))
  })

  it('has the colour the page has for its guest', () => {
    expect(guestLights()).toEqual(GUEST_LIGHTS.map((light) => [...light]))
  })
})
