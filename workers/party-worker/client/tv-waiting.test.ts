import { describe, expect, it } from 'vitest'
import type { PublicItem, PublicState } from '../src/protocol'
import type { Trouble } from './song-link'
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
    noYouTube: false,
    progress: ({ id }: PublicItem) => {
      const it = of(id)
      return typeof it === 'number' ? it : null
    },
    trouble: ({ id }: PublicItem) => {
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
    expect(next([a, b], { a: 'unreached', b: 0.4 })).toBe('b')
    expect(next([a, b], { a: 'unreached' })).toBe('b')
    expect(next([a, b], { a: 'unreached', b: 'unreached' })).toBe('a')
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
    expect(waitingCard(party([item('a')]), songs({ a: 0 }))?.line).toBe(
      'Coming from Ana’s phone',
    )
  })

  it('says why it isn’t coming, and what helps', () => {
    const card = (trouble: Trouble) =>
      waitingCard(party([item('a')]), songs({ a: trouble }))
    const said = (trouble: Trouble) =>
      `${card(trouble)?.line}. ${card(trouble)?.help}`
    expect(said('quiet')).toBe(
      'Ana’s phone isn’t answering. Open the party page on it.',
    )
    expect(said('apart')).toMatch(
      /on another network\. Put Ana’s phone on .* any.VPN/,
    )
    expect(said('unreached')).toMatch(
      /can’t reach Ana’s phone\. Put Ana’s phone on .* any.VPN/,
    )
    // They share a network already: no word of joining it.
    expect(said('fenced')).toMatch(/can’t reach Ana’s phone\. .*guest Wi-Fi/i)
    expect(said('fenced')).not.toMatch(/Put|VPN/)
    expect(said('broken')).toMatch(/broke off\. Keep the party page open/)
    expect(card('quiet')?.isStuck).toBe(true)
  })

  it('waits for a phone that has gone, and says so', () => {
    const missing = [item('a', { arrival: 'missing' })]
    expect(waitingCard(party(missing), songs())).toMatchObject({
      line: 'Waiting for Ana’s phone',
      help: 'Ana may have to pick the song again.',
      isStuck: false,
    })
    const guests = [{ id: 'g1', name: 'Ana', isHost: true, online: false }]
    expect(waitingCard(party(missing, { guests }), songs())?.help).toBe(
      'Open the party page on it.',
    )
  })

  it('names the uploader’s phone when a host assigned their song to another guest', () => {
    const guests = [
      { id: 'g1', name: 'Ana', isHost: true, online: true },
      { id: 'g2', name: 'Ben', isHost: false, online: false },
    ]
    const assigned = item('a', {
      guestId: 'g2',
      guestName: 'Ben',
      addedBy: 'g1',
    })
    const coming = waitingCard(party([assigned], { guests }), songs({ a: 0.5 }))
    expect(coming?.item.guestName).toBe('Ben')
    expect(coming?.line).toBe('Coming from Ana’s phone, 50%')

    const missing = waitingCard(
      party([{ ...assigned, arrival: 'missing' }], { guests }),
      songs(),
    )
    expect(missing?.line).toBe('Waiting for Ana’s phone')
    expect(missing?.help).toBe('Ana may have to pick the song again.')
  })
})

describe('the card for a video while YouTube plays nothing here', () => {
  const video = item('v', { arrival: 'refused' })

  it('says so, and that somebody can try again', () => {
    const card = waitingCard(party([video]), songs())
    expect(card?.line).toBe('YouTube won’t play here right now')
    expect(card?.isStuck).toBe(true)
    const unloaded = { ...songs(), noYouTube: true }
    expect(waitingCard(party([video]), unloaded)?.line).toBe(
      'YouTube didn’t load',
    )
  })

  it('has nothing to do with its singer’s phone', () => {
    // Trouble is kept by the phone, too: Ana's can't be reached.
    const known = songs({ v: 'unreached' })
    expect(waitingCard(party([video]), known)?.line).toContain('YouTube')
  })

  const next = (queue: PublicItem[], known = {}) =>
    waitingCard(party(queue), songs(known))?.item.id

  it('is about the first of them, which is tried next', () => {
    expect(next([video, item('v2', { arrival: 'refused' })])).toBe('v')
  })

  it('lets a song that is on its way go first', () => {
    expect(next([video, item('a')])).toBe('a')
    expect(next([video, item('a')], { a: 'unreached' })).toBe('v')
    expect(next([item('a', { arrival: 'missing' }), video])).toBe('v')
  })
})
