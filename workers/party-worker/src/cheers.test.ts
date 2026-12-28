// ============================================================
// Cheers — who may cheer, for which song, and how much at once
// ============================================================

import { describe, expect, it } from 'vitest'
import { cheerFor, MAX_AT_ONCE } from './cheers'
import { continueAfter } from './party-after'
import type { PartyState, SongMeta } from './party-core'
import { addItem, createParty, joinGuest, skip, songEnded } from './party-core'
import { toPublicState } from './party-public'

const TV = { kind: 'tv' } as const

const song = (id: string): SongMeta => ({
  media: { kind: 'example', id },
  title: id,
  by: '',
})

/** Ana (g1) sings, then Ben (g2). Cleo (g3) listens. */
function evening(): PartyState {
  const state = createParty('PARTY234', 'host', 'tv', 0)
  for (const name of ['Ana', 'Ben', 'Cleo'])
    joinGuest(state, `secret-of-${name}-1234`, name, false)
  addItem(state, 'g1', song('first'), 1)
  addItem(state, 'g2', song('second'), 2)
  return state
}

const shown = (state: PartyState) =>
  toPublicState(state, {
    tvOnline: true,
    tvReady: true,
    tvBehind: false,
    tvReceives: false,
    online: new Set(),
    sendable: new Set(),
  })

describe('cheers', () => {
  it('add up for whoever is on stage, and every screen sees them', () => {
    const state = evening()
    expect(shown(state).current?.cheers).toBeUndefined()
    expect(cheerFor(state, 'g2', 'i1', 3)).toEqual({ n: 3, total: 3 })
    expect(cheerFor(state, 'g3', 'i1', 1)).toEqual({ n: 1, total: 1 })
    expect(cheerFor(state, 'g2', 'i1', 2)).toEqual({ n: 2, total: 5 })
    expect(shown(state).current?.cheers).toEqual({ g2: 5, g3: 1 })
  })

  it('stay with the song when it is over, and go on until the next one is', () => {
    const state = evening()
    cheerFor(state, 'g2', 'i1', 2)
    songEnded(state, TV, 'i1')
    expect(shown(state).history[0]?.cheers).toEqual({ g2: 2 })
    expect(shown(state).current?.cheers).toBeUndefined()
    // The clapping starts when the singing stops.
    expect(cheerFor(state, 'g3', 'i1', 5)).toEqual({ n: 5, total: 5 })
    expect(shown(state).history[0]?.cheers).toEqual({ g2: 2, g3: 5 })
    continueAfter(state, TV)
    songEnded(state, TV, 'i2')
    expect(cheerFor(state, 'g3', 'i1', 1)).toBe(null)
    expect(cheerFor(state, 'g3', 'i2', 1)).toEqual({ n: 1, total: 1 })
  })

  it('are for others: nobody cheers for their own song', () => {
    const state = evening()
    expect(cheerFor(state, 'g1', 'i1', 1)).toBe(null)
    expect(cheerFor(state, 'nobody', 'i1', 1)).toBe(null)
    expect(shown(state).current?.cheers).toBeUndefined()
  })

  it('are for songs that are sung, not for one that waits or was skipped', () => {
    const state = evening()
    expect(cheerFor(state, 'g3', 'i2', 1)).toBe(null)
    skip(state, TV, 'i1')
    expect(cheerFor(state, 'g3', 'i1', 1)).toBe(null)
  })

  it('come in whole numbers, and only so many at once', () => {
    const state = evening()
    for (const n of [0, -4, 1.5, Number.NaN, '3', undefined, null])
      expect(cheerFor(state, 'g2', 'i1', n)).toBe(null)
    expect(cheerFor(state, 'g2', 'i1', 1000)).toEqual({
      n: MAX_AT_ONCE,
      total: MAX_AT_ONCE,
    })
  })
})
