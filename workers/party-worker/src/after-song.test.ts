// ============================================================
// Between two songs — switch, countdown, hold, waiting and continue
// ============================================================

import { describe, expect, it } from 'vitest'
import { AFTER_SONG_MS, REPLAY_REVEAL_MS, revealMs } from './after-song'
import { cheerFor } from './cheers'
import { continueAfter, holdAfter, setAutoAdvance, showPlayed, tickAfter, } from './party-after'
import type { Actor, PartyState } from './party-core'
import { addItem, createParty, endParty, joinGuest, moveItem, playNext, removeItem, setHeld, setVideos, skip, songEnded, songFailed, } from './party-core'
import { toPublicState } from './party-public'

const TV: Actor = { kind: 'tv' }
type Phone = Actor & { kind: 'guest' }

const PRESENCE = {
  tvOnline: true,
  tvReady: true,
  tvBehind: false,
  tvReceives: true,
  online: new Set(['g1', 'g2']),
  sendable: new Set(['p1']),
}

function setup(): { party: PartyState; host: Phone; guest: Phone } {
  const party = createParty(
    'ABCD2345',
    'HOSTTOKENHOSTTOKEN22',
    'TVTOKENTVTOKENTVTOK3',
    0,
  )
  const h = joinGuest(party, 'secret-of-host-0123456789', 'Hana')
  const g = joinGuest(party, 'secret-of-guest-0123456789', 'Ivo')
  if (!h.ok || !g.ok) throw new Error('join failed')
  return {
    party,
    host: { kind: 'guest', guestId: h.guest.id },
    guest: { kind: 'guest', guestId: g.guest.id },
  }
}

let seq = 0

function addVideo(party: PartyState, who: Phone, now = 0): void {
  seq += 1
  addItem(
    party,
    who.guestId,
    {
      media: { kind: 'youtube', id: `vid${seq}` },
      title: `Song ${seq}`,
      by: 'Channel',
    },
    now,
  )
}

describe('Next song by itself switch', () => {
  it('starts on, and only a host or the TV can change it', () => {
    const { party, host, guest } = setup()
    expect(toPublicState(party, PRESENCE, 1000).autoAdvance).toBe(true)
    expect(setAutoAdvance(party, guest, false, 1000)).toEqual({
      ok: false,
      error: 'not_allowed',
    })
    expect(toPublicState(party, PRESENCE, 1000).autoAdvance).toBe(true)

    expect(setAutoAdvance(party, host, false, 1000)).toEqual({ ok: true })
    expect(toPublicState(party, PRESENCE, 1000).autoAdvance).toBe(false)

    expect(setAutoAdvance(party, TV, true, 1000)).toEqual({ ok: true })
    expect(toPublicState(party, PRESENCE, 1000).autoAdvance).toBe(true)
  })
})

describe('state between two songs', () => {
  it('holds the end card for reveal + AFTER_SONG_MS with the next song at the head of the queue', () => {
    const { party, host, guest } = setup()
    addVideo(party, host, 100)
    addVideo(party, guest, 200)
    const first = party.current!
    const next = party.queue[0]!

    expect(songEnded(party, TV, first.id, 82, 10_000)).toEqual({ ok: true })
    expect(party.current).toBeNull()
    expect(party.history[0]?.id).toBe(first.id)
    expect(party.queue[0]?.id).toBe(next.id)

    const reveal = revealMs(82)
    expect(reveal).toBeGreaterThan(0)
    expect(toPublicState(party, PRESENCE, 10_000).after).toEqual({
      itemId: first.id,
      kind: 'counting',
      revealMs: reveal,
      inMs: reveal + AFTER_SONG_MS,
    })

    // Halfway through: reveal is over and the 15s wait is counting down.
    expect(
      toPublicState(party, PRESENCE, 10_000 + reveal + 3000).after,
    ).toEqual({
      itemId: first.id,
      kind: 'counting',
      revealMs: 0,
      inMs: AFTER_SONG_MS - 3000,
    })

    // Before deadline: does not advance.
    expect(tickAfter(party, 10_000 + reveal + AFTER_SONG_MS - 1)).toBe(false)
    expect(party.current).toBeNull()

    // At deadline: clears after and stages the next song.
    expect(tickAfter(party, 10_000 + reveal + AFTER_SONG_MS)).toBe(true)
    expect(party.after).toBeUndefined()
    expect(party.current?.id).toBe(next.id)
    expect(toPublicState(party, PRESENCE, 40_000).after).toBeUndefined()
  })

  it('gives an unscored song a 15-second wait with zero reveal, unscored voice cards a full reveal, and longer reveals for gold and 100', () => {
    expect(revealMs(null)).toBe(0)
    expect(revealMs(null, 'original')).toBe(7_000)
    expect(revealMs(null, 'few')).toBe(7_000)
    expect(revealMs(65)).toBe(7_000)
    expect(revealMs(92)).toBe(10_500)
    expect(revealMs(100)).toBe(13_000)

    const { party, host, guest } = setup()
    addVideo(party, host, 100)
    addVideo(party, guest, 200)
    songEnded(party, TV, party.current!.id, null, 5000)
    expect(toPublicState(party, PRESENCE, 5000).after).toEqual({
      itemId: party.history[0]!.id,
      kind: 'counting',
      revealMs: 0,
      inMs: AFTER_SONG_MS,
    })
    expect(
      toPublicState(party, PRESENCE, 5000).history[0]?.voice,
    ).toBeUndefined()

    // Unscored voice card preserves its reason and gives the animation its full reveal.
    continueAfter(party, host)
    addVideo(party, host, 6000)
    songEnded(party, TV, party.current!.id, null, 7000, 'original')
    const pub = toPublicState(party, PRESENCE, 7000)
    expect(pub.history[0]?.voice).toBe('original')
    expect(pub.after).toEqual({
      itemId: party.history[0]!.id,
      kind: 'counting',
      revealMs: 7_000,
      inMs: 7_000 + AFTER_SONG_MS,
    })
  })

  it('lets a host hold the countdown and later continue to the next song', () => {
    const { party, host, guest } = setup()
    addVideo(party, host, 100)
    addVideo(party, guest, 200)
    const firstId = party.current!.id
    const nextId = party.queue[0]!.id
    songEnded(party, TV, firstId, 75, 10_000)

    // Guests cannot hold or continue.
    expect(holdAfter(party, guest, firstId)).toEqual({
      ok: false,
      error: 'not_allowed',
    })
    expect(continueAfter(party, guest, firstId)).toEqual({
      ok: false,
      error: 'not_allowed',
    })

    // Stale itemId is ignored.
    expect(holdAfter(party, host, 'i999')).toEqual({ ok: true })
    expect(party.after?.kind).toBe('counting')

    // Host holds it.
    expect(holdAfter(party, host, firstId)).toEqual({ ok: true })
    expect(toPublicState(party, PRESENCE, 12_000).after).toEqual({
      itemId: firstId,
      kind: 'held',
      revealMs: Math.max(0, 10_000 + revealMs(75) - 12_000),
    })

    // Never advances by itself while held.
    expect(tickAfter(party, 999_999)).toBe(false)
    expect(party.current).toBeNull()

    // Stale continue does nothing; matching continue starts the next song.
    expect(continueAfter(party, host, 'i999')).toEqual({ ok: true })
    expect(party.current).toBeNull()
    expect(continueAfter(party, host, firstId)).toEqual({ ok: true })
    expect(party.after).toBeUndefined()
    expect(party.current?.id).toBe(nextId)
  })

  it('ends every song in a held screen when Next song by itself is off', () => {
    const { party, host, guest } = setup()
    setAutoAdvance(party, host, false, 100)
    addVideo(party, host, 100)
    addVideo(party, guest, 200)
    const firstId = party.current!.id
    const nextId = party.queue[0]!.id

    songEnded(party, TV, firstId, null, 10_000)
    expect(toPublicState(party, PRESENCE, 10_000).after).toEqual({
      itemId: firstId,
      kind: 'held',
      revealMs: 0,
    })
    expect(tickAfter(party, 999_999)).toBe(false)

    // Turning the switch on while held starts a fresh countdown.
    setAutoAdvance(party, host, true, 20_000)
    expect(toPublicState(party, PRESENCE, 20_000).after).toEqual({
      itemId: firstId,
      kind: 'counting',
      revealMs: 0,
      inMs: AFTER_SONG_MS,
    })

    // Turning it off while counting holds it again.
    setAutoAdvance(party, host, false, 22_000)
    expect(toPublicState(party, PRESENCE, 22_000).after).toEqual({
      itemId: firstId,
      kind: 'held',
      revealMs: 0,
    })

    continueAfter(party, TV, firstId)
    expect(party.current?.id).toBe(nextId)
  })

  it('keeps Stay here held when Next song by itself is toggled back on, until Continue', () => {
    const { party, host, guest } = setup()
    addVideo(party, host, 100)
    addVideo(party, guest, 200)
    const firstId = party.current!.id
    const nextId = party.queue[0]!.id

    songEnded(party, TV, firstId, 80, 10_000)
    expect(party.after?.kind).toBe('counting')

    // Host presses Stay here on this card.
    expect(holdAfter(party, host, firstId)).toEqual({ ok: true })
    expect(party.after?.kind).toBe('held')

    // Toggling the party switch off and back on does not override Stay here on this card.
    setAutoAdvance(party, host, false, 15_000)
    setAutoAdvance(party, host, true, 18_000)
    expect(party.autoAdvance).toBe(true)
    expect(toPublicState(party, PRESENCE, 18_000).after).toEqual({
      itemId: firstId,
      kind: 'held',
      revealMs: 0,
    })
    expect(tickAfter(party, 999_999)).toBe(false)
    expect(party.current).toBeNull()

    // Continue moves on, and the next song follows the switch (on) again.
    continueAfter(party, host, firstId)
    expect(party.current?.id).toBe(nextId)
    addVideo(party, host, 17_000)
    songEnded(party, TV, nextId, null, 20_000)
    expect(party.after?.kind).toBe('counting')
  })

  it('stays waiting when no song is ready, then starts counting down or holds when one arrives', () => {
    const { party, host, guest } = setup()
    addVideo(party, host, 100)
    const firstId = party.current!.id

    songEnded(party, TV, firstId, 88, 10_000)
    expect(toPublicState(party, PRESENCE, 10_000).after).toEqual({
      itemId: firstId,
      kind: 'waiting',
      revealMs: revealMs(88),
    })

    // A phone song not yet on the TV keeps the card waiting.
    addItem(
      party,
      guest.guestId,
      { media: { kind: 'phone', id: 'p1' }, title: 'Phone song', by: '' },
      30_000,
    )
    expect(party.current).toBeNull()
    expect(party.after?.kind).toBe('waiting')

    // Once the TV receives the phone song, the 15s countdown begins from now.
    setHeld(party, ['p1'], 35_000)
    expect(party.current).toBeNull()
    expect(toPublicState(party, PRESENCE, 35_000).after).toEqual({
      itemId: firstId,
      kind: 'counting',
      revealMs: 0,
      inMs: AFTER_SONG_MS,
    })

    // Removing the last ready song returns the card to waiting.
    removeItem(party, host, party.queue[0]!.id, 38_000)
    expect(toPublicState(party, PRESENCE, 38_000).after).toEqual({
      itemId: firstId,
      kind: 'waiting',
      revealMs: 0,
    })

    // With autoAdvance off, adding a ready song moves from waiting to held.
    setAutoAdvance(party, host, false, 40_000)
    addVideo(party, guest, 45_000)
    expect(party.current).toBeNull()
    expect(toPublicState(party, PRESENCE, 45_000).after).toEqual({
      itemId: firstId,
      kind: 'held',
      revealMs: 0,
    })
  })

  it('waits for any remaining reveal before starting the 15s countdown when a song is added early', () => {
    const { party, host, guest } = setup()
    addVideo(party, host, 100)
    songEnded(party, TV, party.current!.id, 95, 10_000)
    const reveal = revealMs(95)

    // Guest adds a song 2 seconds in, while the reveal still has time left.
    addVideo(party, guest, 12_000)
    expect(toPublicState(party, PRESENCE, 12_000).after).toEqual({
      itemId: party.history[0]!.id,
      kind: 'counting',
      revealMs: reveal - 2000,
      inMs: reveal - 2000 + AFTER_SONG_MS,
    })
  })

  it('lets Continue dismiss a waiting card to an empty stage', () => {
    const { party, host } = setup()
    addVideo(party, host, 100)
    const firstId = party.current!.id
    songEnded(party, TV, firstId, null, 10_000)
    expect(party.after?.kind).toBe('waiting')

    expect(continueAfter(party, host, firstId)).toEqual({ ok: true })
    expect(party.after).toBeUndefined()
    expect(party.current).toBeNull()
  })

  it('falls back to waiting when YouTube stops playing during a countdown', () => {
    const { party, host, guest } = setup()
    addVideo(party, host, 100)
    addVideo(party, guest, 200)
    songEnded(party, TV, party.current!.id, null, 10_000)
    expect(party.after?.kind).toBe('counting')

    setVideos(party, TV, false, '', 12_000)
    expect(party.after?.kind).toBe('waiting')

    setVideos(party, host, true, '', 20_000)
    expect(party.after?.kind).toBe('counting')
    expect(toPublicState(party, PRESENCE, 20_000).after?.inMs).toBe(
      AFTER_SONG_MS,
    )
  })

  it('keeps skip and songFailed going straight to the next song with no end card', () => {
    const { party, host, guest } = setup()
    addVideo(party, host, 100)
    addVideo(party, guest, 200)
    addVideo(party, host, 300)
    const [firstId, secondId, thirdId] = [
      party.current!.id,
      party.queue[0]!.id,
      party.queue[1]!.id,
    ]

    skip(party, host, firstId)
    expect(party.after).toBeUndefined()
    expect(party.current?.id).toBe(secondId)

    songFailed(party, TV, secondId, 150)
    expect(party.after).toBeUndefined()
    expect(party.current?.id).toBe(thirdId)
  })

  it('ignores skip while an end card stands', () => {
    const { party, host, guest } = setup()
    addVideo(party, host, 100)
    addVideo(party, guest, 200)
    const firstId = party.current!.id
    const nextId = party.queue[0]!.id
    songEnded(party, TV, firstId, null, 10_000)

    expect(skip(party, host, firstId)).toEqual({ ok: true })
    expect(skip(party, host, nextId)).toEqual({ ok: true })
    expect(party.current).toBeNull()
    expect(party.after?.itemId).toBe(firstId)
    expect(party.queue[0]?.id).toBe(nextId)
  })

  it('keeps cheering working while the card stands without changing its deadline, and honours queue reorder', () => {
    const { party, host, guest } = setup()
    const cy = joinGuest(party, 'secret-of-cy-0123456789', 'Cy')
    if (!cy.ok) throw new Error('join failed')
    const cyPhone: Phone = { kind: 'guest', guestId: cy.guest.id }
    addVideo(party, host, 100)
    addVideo(party, guest, 200)
    addVideo(party, cyPhone, 300)
    const firstId = party.current!.id
    const cySongId = party.queue[1]!.id

    songEnded(party, TV, firstId, 80, 10_000)
    const endsAtBefore = party.after?.endsAt

    expect(cheerFor(party, guest.guestId, firstId, 3)).toEqual({
      n: 3,
      total: 3,
    })
    expect(party.after?.endsAt).toBe(endsAtBefore)

    // Reordering while the card stands chooses who goes on next.
    playNext(party, host, cySongId)
    expect(party.queue[0]?.id).toBe(cySongId)
    moveItem(party, host, cySongId, 1)
    moveItem(party, host, cySongId, -1)
    continueAfter(party, host, firstId)
    expect(party.current?.id).toBe(cySongId)
  })

  it('clears the end card on endParty and keeps the finished song in history', () => {
    const { party, host } = setup()
    addVideo(party, host, 100)
    const firstId = party.current!.id
    songEnded(party, TV, firstId, 90, 10_000)
    endParty(party, host)
    expect(party.status).toBe('ended')
    expect(party.after).toBeUndefined()
    expect(party.history.map((h) => h.id)).toEqual([firstId])
  })
})

describe('Show on TV for played songs', () => {
  it('reopens a sung song always held with a <= 1s reveal, only for hosts and not while singing', () => {
    const { party, host, guest } = setup()
    addVideo(party, host, 100)
    addVideo(party, guest, 200)
    const firstId = party.current!.id
    const secondId = party.queue[0]!.id

    // Finish first song, then move on so second song is currently playing.
    songEnded(party, TV, firstId, 91, 10_000)
    continueAfter(party, host, firstId)
    expect(party.current?.id).toBe(secondId)

    // Guest is forbidden; host is ignored while a song plays.
    expect(showPlayed(party, guest, firstId, 15_000)).toEqual({
      ok: false,
      error: 'not_allowed',
    })
    expect(showPlayed(party, host, firstId, 15_000)).toEqual({ ok: true })
    expect(party.after).toBeUndefined()

    // Finish second song, then dismiss to empty stage.
    songEnded(party, TV, secondId, 74, 20_000)
    continueAfter(party, host, secondId)
    expect(party.current).toBeNull()
    expect(party.after).toBeUndefined()

    // Reopen the first song on TV: always held, fast reveal <= 1000ms.
    expect(REPLAY_REVEAL_MS).toBeLessThanOrEqual(1000)
    expect(showPlayed(party, host, firstId, 30_000)).toEqual({ ok: true })
    expect(toPublicState(party, PRESENCE, 30_000).after).toEqual({
      itemId: firstId,
      kind: 'held',
      revealMs: REPLAY_REVEAL_MS,
      replay: true,
    })

    // Never advances by itself, even if autoAdvance is toggled or a song is added.
    setAutoAdvance(party, host, false, 31_000)
    setAutoAdvance(party, host, true, 32_000)
    addVideo(party, guest, 33_000)
    const thirdId = party.queue[0]!.id
    expect(party.current).toBeNull()
    expect(party.after?.kind).toBe('held')
    expect(party.after?.replay).toBe(true)
    expect(tickAfter(party, 999_999)).toBe(false)

    // Cheering still works for the replayed song.
    expect(cheerFor(party, guest.guestId, firstId, 2)).toEqual({
      n: 2,
      total: 2,
    })

    // Closing the replayed card via Continue starts the waiting song.
    continueAfter(party, host, firstId)
    expect(party.after).toBeUndefined()
    expect(party.current?.id).toBe(thirdId)
  })

  it('ignores skipped or failed songs when asked to show on TV', () => {
    const { party, host } = setup()
    addVideo(party, host, 100)
    const skippedId = party.current!.id
    skip(party, host, skippedId)
    expect(party.current).toBeNull()

    expect(showPlayed(party, host, skippedId, 5000)).toEqual({ ok: true })
    expect(party.after).toBeUndefined()
  })
})
