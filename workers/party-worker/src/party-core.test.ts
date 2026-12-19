import { describe, expect, it } from 'vitest'
import type { Actor, PartyState } from './party-core'
import { addItem, createParty, endParty, joinGuest, moveItem, normalizeParty, playNext, removeItem, setPaused, singAgain, skip, songEnded, songFailed, toPublicState, } from './party-core'
import { PARTY_LIMITS } from './protocol'

const TV: Actor = { kind: 'tv' }
const HOST_TOKEN = 'HOSTTOKENHOSTTOKEN22'
const TV_TOKEN = 'TVTOKENTVTOKENTVTOK3'

function newParty(): PartyState {
  return createParty('ABCD2345', HOST_TOKEN, TV_TOKEN, 0)
}

function join(
  state: PartyState,
  name: string,
  isHost = false,
): Actor & { kind: 'guest' } {
  const joined = joinGuest(state, `secret-of-${name}-0123456789`, name)
  if (!joined.ok) throw new Error(joined.error)
  return { kind: 'guest', guestId: joined.guest.id, isHost }
}

let songCount = 0

function add(
  state: PartyState,
  who: Actor & { kind: 'guest' },
  videoId?: string,
) {
  songCount += 1
  return addItem(
    state,
    who.guestId,
    {
      videoId: videoId ?? `video${songCount}`,
      title: `Song ${songCount}`,
      channel: 'Karaoke',
    },
    songCount,
  )
}

function order(state: PartyState): string[] {
  const names = new Map(state.guests.map((g) => [g.id, g.name]))
  return state.queue.map((item) => names.get(item.guestId) ?? '?')
}

describe('fair order', () => {
  it('puts the first song on stage at once and interleaves the rest by round', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    const ben = join(party, 'Ben')
    add(party, ana)
    add(party, ana)
    add(party, ana)
    add(party, ben)
    expect(party.current?.guestId).toBe(ana.guestId)
    expect(order(party)).toEqual(['Ben', 'Ana', 'Ana'])
  })

  it('lets a newcomer sing before someone else’s third song', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    const ben = join(party, 'Ben')
    add(party, ana)
    add(party, ana)
    add(party, ana)
    add(party, ben)
    expect(songEnded(party, TV, party.current?.id ?? '')).toEqual({ ok: true })
    const cleo = join(party, 'Cleo')
    add(party, cleo)
    expect(party.current?.guestId).toBe(ben.guestId)
    expect(order(party)).toEqual(['Cleo', 'Ana', 'Ana'])
  })

  it('puts the host’s "Play next" pick first', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    const ben = join(party, 'Ben')
    add(party, ana)
    add(party, ana)
    add(party, ben)
    const last = party.queue[party.queue.length - 1]
    expect(playNext(party, ana, last?.id ?? '')).toEqual({
      ok: false,
      error: 'not_allowed',
    })
    expect(playNext(party, TV, last?.id ?? '')).toEqual({ ok: true })
    expect(party.queue[0]?.id).toBe(last?.id)
  })
})

describe('limits', () => {
  it('caps the songs one guest has waiting, not counting the one on stage', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    for (let i = 0; i <= PARTY_LIMITS.maxWaitingPerGuest; i += 1) {
      expect(add(party, ana)).toEqual({ ok: true })
    }
    expect(add(party, ana)).toEqual({ ok: false, error: 'guest_limit' })
  })

  it('refuses a song that is already on stage or waiting', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    const ben = join(party, 'Ben')
    add(party, ana, 'sameVideo11')
    expect(add(party, ben, 'sameVideo11')).toEqual({
      ok: false,
      error: 'duplicate',
    })
  })

  it('refuses the guest after the last free place', () => {
    const party = newParty()
    for (let i = 0; i < PARTY_LIMITS.maxGuests; i += 1) join(party, `G${i}`)
    const extra = joinGuest(party, 'secret-of-one-too-many', 'Late')
    expect(extra).toEqual({ ok: false, error: 'party_full' })
  })

  it('takes a returning phone back as the same guest', () => {
    const party = newParty()
    const first = join(party, 'Ana')
    const again = join(party, 'Ana')
    expect(again.guestId).toBe(first.guestId)
    expect(party.guests).toHaveLength(1)
  })
})

describe('who may do what', () => {
  it('lets only the TV report a song ended, once', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    add(party, ana)
    add(party, ana)
    const first = party.current?.id ?? ''
    expect(songEnded(party, ana, first)).toEqual({
      ok: false,
      error: 'not_allowed',
    })
    songEnded(party, TV, first)
    songEnded(party, TV, first)
    expect(party.played).toBe(1)
    expect(party.current?.id).not.toBe(first)
  })

  it('ignores a skip that names a song no longer on stage', () => {
    const party = newParty()
    const ana = join(party, 'Ana', true)
    add(party, ana)
    add(party, ana)
    const first = party.current?.id ?? ''
    skip(party, ana, first)
    const second = party.current?.id
    expect(skip(party, ana, first)).toEqual({ ok: true })
    expect(party.current?.id).toBe(second)
  })

  it('lets guests remove their own songs, and the host any song', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    const ben = join(party, 'Ben')
    const host = join(party, 'Hana', true)
    add(party, ana)
    add(party, ben)
    add(party, ana)
    const bens =
      party.queue.find((item) => item.guestId === ben.guestId)?.id ?? ''
    expect(removeItem(party, ana, bens)).toEqual({
      ok: false,
      error: 'not_allowed',
    })
    expect(removeItem(party, host, bens)).toEqual({ ok: true })
    expect(party.queue.some((item) => item.id === bens)).toBe(false)
  })

  it('lets the singer on stage pause their own song, and no other guest', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    const ben = join(party, 'Ben')
    add(party, ana)
    expect(setPaused(party, ben, true)).toEqual({
      ok: false,
      error: 'not_allowed',
    })
    expect(setPaused(party, ana, true)).toEqual({ ok: true })
    expect(party.paused).toBe(true)
  })

  it('moves on from a blocked video and says why', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    add(party, ana)
    add(party, ana)
    const blocked = party.current
    songFailed(party, TV, blocked?.id ?? '', 150)
    expect(party.notice?.text).toBe(
      `Skipped “${blocked?.title}”: YouTube wouldn’t play it here (error 150).`,
    )
    expect(party.current?.id).not.toBe(blocked?.id)
  })

  it('ends the party for the host and then refuses new guests', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    add(party, ana)
    expect(endParty(party, ana)).toEqual({ ok: false, error: 'not_allowed' })
    expect(endParty(party, TV)).toEqual({ ok: true })
    expect(party.current).toBeNull()
    expect(joinGuest(party, 'secret-of-a-latecomer', 'Late')).toEqual({
      ok: false,
      error: 'ended',
    })
  })
})

describe('public state', () => {
  it('carries no tokens and no phone secrets', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    add(party, ana)
    const wire = JSON.stringify(
      toPublicState(party, { tvOnline: true, tvReady: true, guestsOnline: 1 }),
    )
    expect(wire).not.toContain(HOST_TOKEN)
    expect(wire).not.toContain(TV_TOKEN)
    expect(wire).not.toContain('secret-of-Ana')
    expect(wire).toContain('"guestName":"Ana"')
  })

  it('says whether the TV has had its OK press', () => {
    const party = newParty()
    const presence = { tvOnline: true, guestsOnline: 0 }
    expect(toPublicState(party, { ...presence, tvReady: false }).tvReady).toBe(
      false,
    )
    expect(toPublicState(party, { ...presence, tvReady: true }).tvReady).toBe(
      true,
    )
  })
})

describe('played list', () => {
  const PRESENCE = { tvOnline: true, tvReady: true, guestsOnline: 2 }

  it('keeps the only song after a skip, so the host can bring it back', () => {
    const party = newParty()
    const host = join(party, 'Host', true)
    const ana = join(party, 'Ana')
    add(party, ana)
    const only = party.current
    expect(skip(party, host, only?.id ?? '')).toEqual({ ok: true })
    expect(party.current).toBeNull()
    expect(toPublicState(party, PRESENCE).history.map((i) => i.ended)).toEqual([
      'skipped',
    ])
    expect(singAgain(party, host, party.history[0]?.id ?? '', 100)).toEqual({
      ok: true,
    })
    expect(party.current?.videoId).toBe(only?.videoId)
    expect(party.current?.id).not.toBe(only?.id)
    expect(party.current?.guestId).toBe(ana.guestId)
  })

  it('says how each song left the stage, newest first, once per video', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    add(party, ana, 'vidA')
    add(party, ana, 'vidB')
    add(party, ana, 'vidC')
    songEnded(party, TV, party.current?.id ?? '')
    songFailed(party, TV, party.current?.id ?? '', 150)
    skip(party, TV, party.current?.id ?? '')
    const lines = () => party.history.map((i) => `${i.videoId}:${i.ended}`)
    expect(lines()).toEqual(['vidC:skipped', 'vidB:failed', 'vidA:sung'])
    singAgain(party, TV, party.history[2]?.id ?? '', 50)
    songEnded(party, TV, party.current?.id ?? '')
    expect(lines()).toEqual(['vidA:sung', 'vidC:skipped', 'vidB:failed'])
  })

  it('keeps the newest songs only', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    for (let n = 0; n < PARTY_LIMITS.maxHistory + 3; n += 1) {
      add(party, ana, `many${n}`)
      songEnded(party, TV, party.current?.id ?? '')
    }
    expect(party.history).toHaveLength(PARTY_LIMITS.maxHistory)
    expect(party.history[0]?.videoId).toBe(`many${PARTY_LIMITS.maxHistory + 2}`)
  })

  it('lets a guest bring back only their own song, and the host past the limit', () => {
    const party = newParty()
    const host = join(party, 'Host', true)
    const ana = join(party, 'Ana')
    const ben = join(party, 'Ben')
    add(party, ana, 'anaSong')
    skip(party, host, party.current?.id ?? '')
    const played = party.history[0]?.id ?? ''
    expect(singAgain(party, ben, played, 10)).toEqual({
      ok: false,
      error: 'not_allowed',
    })
    for (let n = 0; n <= PARTY_LIMITS.maxWaitingPerGuest; n += 1)
      add(party, ana)
    expect(singAgain(party, ana, played, 11)).toEqual({
      ok: false,
      error: 'guest_limit',
    })
    expect(singAgain(party, host, played, 12)).toEqual({ ok: true })
    expect(singAgain(party, host, played, 13)).toEqual({
      ok: false,
      error: 'duplicate',
    })
  })

  it('gives a party saved before the Played list an empty one', () => {
    const old: Partial<PartyState> & Omit<PartyState, 'history'> = newParty()
    delete old.history
    expect(normalizeParty(old).history).toEqual([])
  })
})

describe('host reorder', () => {
  it('moves a waiting song one place and keeps that order when songs arrive', () => {
    const party = newParty()
    const host = join(party, 'Host', true)
    const ana = join(party, 'Ana')
    const ben = join(party, 'Ben')
    const cy = join(party, 'Cy')
    add(party, ana, 'a1')
    add(party, ana, 'a2')
    add(party, ben, 'b1')
    add(party, cy, 'c1')
    const ids = () => party.queue.map((i) => i.videoId)
    expect(ids()).toEqual(['b1', 'c1', 'a2'])
    expect(moveItem(party, ana, party.queue[2]?.id ?? '', -1)).toEqual({
      ok: false,
      error: 'not_allowed',
    })
    expect(moveItem(party, host, party.queue[2]?.id ?? '', -1)).toEqual({
      ok: true,
    })
    expect(ids()).toEqual(['b1', 'a2', 'c1'])
    // A newcomer would go before a2 by the fair order; the host's order holds.
    add(party, join(party, 'Dee'), 'd1')
    expect(ids()).toEqual(['b1', 'a2', 'c1', 'd1'])
  })

  it('ignores a move past either end, and Play next still goes first', () => {
    const party = newParty()
    const host = join(party, 'Host', true)
    const ana = join(party, 'Ana')
    const ben = join(party, 'Ben')
    add(party, ana, 'a1')
    add(party, ana, 'a2')
    add(party, ben, 'b1')
    const ids = () => party.queue.map((i) => i.videoId)
    expect(ids()).toEqual(['b1', 'a2'])
    moveItem(party, host, party.queue[0]?.id ?? '', -1)
    moveItem(party, host, party.queue[1]?.id ?? '', 1)
    moveItem(party, host, party.queue[1]?.id ?? '', Number.NaN)
    expect(ids()).toEqual(['b1', 'a2'])
    moveItem(party, host, party.queue[0]?.id ?? '', 1)
    expect(ids()).toEqual(['a2', 'b1'])
    add(party, join(party, 'Cy'), 'c1')
    playNext(party, host, party.queue[2]?.id ?? '')
    expect(ids()).toEqual(['c1', 'a2', 'b1'])
  })
})
