import { describe, expect, it } from 'vitest'
import type { PublicItem, PublicState } from '../src/protocol'
import type { Trouble } from './tv-receiver'
import { waitingCard } from './tv-waiting'

function item(id: string, more: Partial<PublicItem> = {}): PublicItem {
  return {
    id,
    media: { kind: 'phone', id: `song-${id}` },
    title: id,
    by: '',
    guestId: 'g1',
    guestName: 'Ana',
    arrival: 'coming',
    ...more,
  }
}

function party(queue: PublicItem[], more: Partial<PublicState> = {}) {
  const guests = [{ id: 'g1', name: 'Ana', isHost: true, online: true }]
  const state = { status: 'open', current: null, queue, guests, ...more }
  return state as unknown as PublicState
}

/** What the TV knows of each song: how much is here, or what is wrong. */
function songs(known: Record<string, number | Trouble> = {}) {
  const of = (id: string) => known[id] ?? null
  return {
    progress: (id: string) => {
      const it = of(id)
      return typeof it === 'number' ? it : null
    },
    trouble: (id: string) => {
      const it = of(id)
      return typeof it === 'string' ? it : null
    },
  }
}

describe('the card for a song that is still on a phone', () => {
  it('is up when the stage is free and songs wait, and only then', () => {
    expect(waitingCard(party([item('a')]), songs())?.item.id).toBe('a')
    expect(waitingCard(party([]), songs())).toBeNull()
    expect(waitingCard(null, songs())).toBeNull()
    const busy = party([item('a')], { current: item('v') })
    expect(waitingCard(busy, songs())).toBeNull()
    const over = party([item('a')], { status: 'ended' })
    expect(waitingCard(over, songs())).toBeNull()
  })

  it('names the song that will play first', () => {
    const next = (queue: PublicItem[], known = {}) =>
      waitingCard(party(queue), songs(known))?.item.id
    const [a, b] = [item('a'), item('b')]
    expect(next([a, b])).toBe('a')
    // One that is arriving goes before one that can't be reached.
    expect(next([a, b], { a: 'silent', b: 0.4 })).toBe('b')
    expect(next([a, b], { a: 'silent' })).toBe('b')
    expect(next([a, b], { a: 'silent', b: 'silent' })).toBe('a')
    expect(next([item('a', { arrival: 'missing' }), b])).toBe('b')
    expect(next([item('a', { arrival: 'missing' })])).toBe('a')
  })

  it('says how far it is', () => {
    const card = waitingCard(party([item('a')]), songs({ a: 0.426 }))
    expect(card).toMatchObject({
      share: 0.426,
      line: 'Coming from Ana’s phone, 43%',
      help: '',
      isStuck: false,
    })
    // Asked for, and not a byte yet.
    expect(
      waitingCard(party([item('a')]), songs({ a: 0 }))?.line,
    ).toBe('Coming from Ana’s phone')
  })

  it('says why it isn’t coming, and what helps', () => {
    const card = (trouble: Trouble) =>
      waitingCard(party([item('a')]), songs({ a: trouble }))
    expect(card('apart')?.line).toBe('Ana’s phone is on another network')
    expect(card('silent')?.line).toBe('This TV can’t reach Ana’s phone')
    expect(card('broken')?.line).toBe('Ana’s song didn’t come through')
    for (const trouble of ['apart', 'silent'] as const) {
      expect(card(trouble)?.help).toMatch(/same Wi-Fi, without a VPN/)
      expect(card(trouble)?.isStuck).toBe(true)
    }
  })

  it('waits for a phone that has gone, and says so', () => {
    const missing = [item('a', { arrival: 'missing' })]
    expect(waitingCard(party(missing), songs())).toMatchObject({
      line: 'Waiting for Ana’s phone',
      help: '',
      isStuck: false,
    })
    const guests = [{ id: 'g1', name: 'Ana', isHost: true, online: false }]
    expect(waitingCard(party(missing, { guests }), songs())?.help).toBe(
      'Open the party page on it.',
    )
  })
})
