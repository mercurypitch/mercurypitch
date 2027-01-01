// ============================================================
// Scoreboard — tallies, their order, and the stage while it stands
// ============================================================

import { describe, expect, it } from 'vitest'
import { AFTER_SONG_MS } from './after-song'
import { cheerFor } from './cheers'
import { continueAfter, holdAfter, setAutoAdvance, setScoreboard, showPlayed, tickAfter, } from './party-after'
import type { Actor, PartyState } from './party-core'
import { addItem, createParty, endParty, joinGuest, renameGuest, setHeld, setVideos, skip, songEnded, songFailed, } from './party-core'
import { addPlaylistItems } from './party-playlist'
import { toPublicState } from './party-public'
import { publicScoreboard, singerCount } from './scoreboard'

const TV: Actor = { kind: 'tv' }
type Phone = Actor & { kind: 'guest' }

const PRESENCE = {
  tvOnline: true,
  tvReady: true,
  tvBehind: false,
  tvReceives: true,
  online: new Set(['g1', 'g2', 'g3']),
  sendable: new Set<string>(),
}

function setup(): {
  party: PartyState
  host: Phone
  guest: Phone
  third: Phone
} {
  const party = createParty(
    'ABCD2345',
    'HOSTTOKENHOSTTOKEN22',
    'TVTOKENTVTOK3',
    0,
  )
  const h = joinGuest(party, 'secret-of-host-0123456789', 'Hana')
  const g = joinGuest(party, 'secret-of-guest-0123456789', 'Ivo')
  const t = joinGuest(party, 'secret-of-third-0123456789', 'Tena')
  if (!h.ok || !g.ok || !t.ok) throw new Error('join failed')
  return {
    party,
    host: { kind: 'guest', guestId: h.guest.id },
    guest: { kind: 'guest', guestId: g.guest.id },
    third: { kind: 'guest', guestId: t.guest.id },
  }
}

let seq = 0

function addVideo(party: PartyState, who: Phone, now = 0): string {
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
  return `Song ${seq}`
}

/** Puts whatever is next on stage, the end card gone. */
function next(party: PartyState): void {
  if (party.current === null) continueAfter(party, TV)
}

/** The song on stage, sung to its end. */
function finish(party: PartyState, score: number | null, now = 0): string {
  const id = party.current?.id
  if (id === undefined) throw new Error('nothing on stage')
  songEnded(party, TV, id, score, now)
  return id
}

/** A song by this singer, sung to its end. */
function sing(
  party: PartyState,
  who: Phone,
  score: number | null,
  now = 0,
): string {
  addVideo(party, who, now)
  next(party)
  return finish(party, score, now)
}

const board = (party: PartyState) =>
  toPublicState(party, PRESENCE, 0).scoreboard

describe('1. tallies', () => {
  it('counts every song sung to its end, and keeps the first of the best percentages', () => {
    const { party, host } = setup()
    sing(party, host, 70)
    const first85 = sing(party, host, 85)
    sing(party, host, 85)
    sing(party, host, null)
    const [hana] = publicScoreboard(party)
    expect(hana).toMatchObject({ guestId: host.guestId, songs: 4, score: 85 })
    expect(hana?.itemId).toBe(first85)
  })

  it('names the last song while there is no percentage', () => {
    const { party, guest } = setup()
    sing(party, guest, null)
    addVideo(party, guest)
    next(party)
    const title = party.current?.title
    const last = finish(party, null)
    expect(publicScoreboard(party)[0]).toMatchObject({
      songs: 2,
      score: null,
      itemId: last,
      title,
    })
  })

  it('leaves skipped and failed songs out', () => {
    const { party, host, guest } = setup()
    addVideo(party, host)
    skip(party, host, party.current?.id ?? '')
    addVideo(party, guest)
    songFailed(party, TV, party.current?.id ?? '', 150)
    expect(singerCount(party)).toBe(0)
    expect(publicScoreboard(party)).toEqual([])
  })

  it('counts cheers once: those on stage as it leaves, later ones as they come', () => {
    const { party, host, guest } = setup()
    addVideo(party, host)
    const id = party.current?.id ?? ''
    cheerFor(party, guest.guestId, id, 3)
    expect(party.tallies?.[host.guestId]).toBeUndefined()
    finish(party, 60)
    expect(publicScoreboard(party)[0]?.cheers).toBe(3)
    cheerFor(party, guest.guestId, id, 2)
    expect(publicScoreboard(party)[0]?.cheers).toBe(5)
    // Somebody who has a tally already gets them once, too.
    addVideo(party, host)
    next(party)
    cheerFor(party, guest.guestId, party.current?.id ?? '', 4)
    expect(publicScoreboard(party)[0]?.cheers).toBe(5)
    finish(party, 70)
    expect(publicScoreboard(party)[0]?.cheers).toBe(9)
  })
})

function playlist(
  party: PartyState,
  host: Phone,
  tracks: { title: string; singerName?: string; unassigned?: boolean }[],
): void {
  addPlaylistItems(
    party,
    host.guestId,
    {
      name: 'Made-up night',
      mode: 'append',
      tracks: tracks.map((track, i) => ({
        song: {
          media: { kind: 'phone', id: `song-${track.title}-${i}` },
          title: track.title,
          by: '',
        },
        ...(track.singerName === undefined
          ? {}
          : { singerName: track.singerName }),
        ...(track.unassigned === true ? { unassigned: true } : {}),
      })),
    },
    0,
  )
  setHeld(
    party,
    tracks.map((track, i) => `song-${track.title}-${i}`),
    0,
  )
}

describe('2. who sang', () => {
  it('counts a song nobody was given for nobody', () => {
    const { party, host } = setup()
    playlist(party, host, [{ title: 'Lost', unassigned: true }])
    finish(party, 90)
    expect(singerCount(party)).toBe(0)
  })

  it('counts a playlist name, and gives it to whoever joins by that name', () => {
    const { party, host, guest } = setup()
    playlist(party, host, [
      { title: 'One', singerName: 'Rina' },
      { title: 'Two', singerName: 'Rina' },
    ])
    const first = finish(party, 40)
    expect(publicScoreboard(party)[0]).toMatchObject({
      name: 'Rina',
      songs: 1,
      score: 40,
    })
    const rina = joinGuest(party, 'secret-of-rina-0123456789', 'rina')
    if (!rina.ok) throw new Error('join failed')
    // The clapping for the song before goes on.
    cheerFor(party, guest.guestId, first, 3)
    next(party)
    finish(party, 75)
    expect(publicScoreboard(party)).toEqual([
      expect.objectContaining({
        guestId: rina.guest.id,
        name: 'rina',
        songs: 2,
        cheers: 3,
        score: 75,
      }),
    ])
  })

  it('adds a playlist name to what somebody has when they rename to it, under the new name', () => {
    const { party, host, guest } = setup()
    sing(party, guest, 50)
    playlist(party, host, [{ title: 'Three', singerName: 'Rina' }])
    next(party)
    finish(party, 20)
    expect(singerCount(party)).toBe(2)
    renameGuest(party, guest.guestId, 'Rina')
    expect(publicScoreboard(party)).toEqual([
      expect.objectContaining({
        guestId: guest.guestId,
        name: 'Rina',
        songs: 2,
        score: 50,
      }),
    ])
  })
})

describe('3. order', () => {
  it('puts percentages first, the first to reach equals first, then cheers, songs and who sang first', () => {
    const { party, host, guest, third } = setup()
    const fourth = joinGuest(party, 'secret-of-fourth-0123456789', 'Lea')
    const fifth = joinGuest(party, 'secret-of-fifth-0123456789', 'Mak')
    if (!fourth.ok || !fifth.ok) throw new Error('join failed')
    const lea: Phone = { kind: 'guest', guestId: fourth.guest.id }
    const mak: Phone = { kind: 'guest', guestId: fifth.guest.id }
    sing(party, mak, null) // no percentage, sang first
    sing(party, guest, null) // on the scoreboard before Tena
    sing(party, third, 80)
    sing(party, guest, 80) // but reached 80 after her
    sing(party, host, 95)
    sing(party, lea, null)
    sing(party, lea, null) // two songs, no cheers
    addVideo(party, mak)
    next(party)
    cheerFor(party, host.guestId, party.current?.id ?? '', 1)
    finish(party, null) // Mak: one cheer
    expect(publicScoreboard(party).map((s) => s.name)).toEqual([
      'Hana',
      'Tena',
      'Ivo',
      'Mak',
      'Lea',
    ])
  })

  it('tells equal cheers by songs, then by who sang first', () => {
    const { party, host, guest, third } = setup()
    sing(party, third, null)
    sing(party, guest, null)
    sing(party, host, null)
    sing(party, host, null)
    expect(publicScoreboard(party).map((s) => s.name)).toEqual([
      'Hana',
      'Tena',
      'Ivo',
    ])
  })
})

describe('4. a party from before tallies', () => {
  it('builds them from its Played list, then counts on from there', () => {
    const { party, host, guest } = setup()
    sing(party, host, 60)
    sing(party, guest, null)
    delete party.tallies
    expect(singerCount(party)).toBe(2)
    sing(party, host, 90)
    expect(publicScoreboard(party)[0]).toMatchObject({
      name: 'Hana',
      songs: 2,
      score: 90,
    })
  })

  it('counts cheers once that come before the next song has ended', () => {
    const { party, host, guest } = setup()
    const id = sing(party, host, 60)
    cheerFor(party, guest.guestId, id, 2)
    delete party.tallies
    cheerFor(party, guest.guestId, id, 3)
    expect(publicScoreboard(party)[0]?.cheers).toBe(5)
  })
})

describe('5. open', () => {
  it('opens for a host or the TV only, with a boolean', () => {
    const { party, host, guest } = setup()
    sing(party, guest, 70)
    expect(setScoreboard(party, guest, true)).toEqual({
      ok: false,
      error: 'not_allowed',
    })
    expect(setScoreboard(party, host, 'yes')).toEqual({
      ok: false,
      error: 'bad_message',
    })
    expect(party.board).toBeUndefined()
    expect(setScoreboard(party, host, true)).toEqual({ ok: true })
    expect(board(party)?.map((s) => s.name)).toEqual(['Ivo'])
    expect(setScoreboard(party, TV, false)).toEqual({ ok: true })
    expect(setScoreboard(party, TV, true)).toEqual({ ok: true })
    expect(party.board).toBe(true)
  })

  it('stays shut before anybody sang, during a song, and after the party', () => {
    const { party, host } = setup()
    expect(setScoreboard(party, host, true)).toEqual({ ok: true })
    expect(party.board).toBeUndefined()
    sing(party, host, 50)
    addVideo(party, host)
    next(party)
    expect(party.current).not.toBeNull()
    expect(setScoreboard(party, host, true)).toEqual({ ok: true })
    expect(party.board).toBeUndefined()
    finish(party, 20)
    endParty(party, host)
    setScoreboard(party, host, true)
    expect(party.board).toBeUndefined()
  })
})

describe('6. no song starts by itself while it stands', () => {
  it('stops a counting end card, and the alarm starts nothing', () => {
    const { party, host, guest } = setup()
    addVideo(party, host)
    addVideo(party, guest)
    finish(party, 50, 1_000)
    expect(party.after?.kind).toBe('counting')
    setScoreboard(party, host, true, 2_000)
    expect(party.after?.kind).toBe('held')
    expect(tickAfter(party, 10_000_000)).toBe(false)
    expect(party.current).toBeNull()
  })

  it('keeps "Next song by itself" from counting', () => {
    const { party, host, guest } = setup()
    setAutoAdvance(party, host, false)
    addVideo(party, host)
    addVideo(party, guest)
    finish(party, 50)
    setScoreboard(party, host, true)
    setAutoAdvance(party, host, true, 5_000)
    expect(party.after?.kind).toBe('held')
  })

  it('makes a song added while it stands wait, with or without an end card', () => {
    const { party, host, guest } = setup()
    sing(party, host, 40)
    setScoreboard(party, host, true)
    addVideo(party, guest, 5_000)
    expect(party.current).toBeNull()
    expect(party.after?.kind).toBe('held')
    continueAfter(party, host)
    finish(party, 30)
    continueAfter(party, host)
    setScoreboard(party, host, true)
    expect(party.after).toBeUndefined()
    addVideo(party, guest)
    expect(party.current).toBeNull()
    expect(party.queue).toHaveLength(1)
  })

  it('makes a song whose phone file or YouTube comes back wait, and skip start nothing', () => {
    const { party, host, guest } = setup()
    sing(party, host, 40)
    continueAfter(party, host)
    setVideos(party, TV, false)
    playlist(party, host, [{ title: 'Late', singerName: 'Ivo' }])
    setHeld(party, [])
    addVideo(party, guest)
    setScoreboard(party, host, true)
    expect(party.board).toBe(true)
    setHeld(party, ['song-Late-0'])
    setVideos(party, host, true)
    expect(party.current).toBeNull()
    skip(party, host, party.queue[0]?.id ?? '')
    expect(party.current).toBeNull()
    expect(party.board).toBe(true)
  })
})

describe('7. close', () => {
  it('counts the full wait afresh on an end card that counted', () => {
    const { party, host, guest } = setup()
    addVideo(party, host)
    addVideo(party, guest)
    finish(party, 50, 1_000)
    setScoreboard(party, host, true, 2_000)
    setScoreboard(party, host, false, 60_000)
    expect(party.after).toMatchObject({
      kind: 'counting',
      endsAt: 60_000 + AFTER_SONG_MS,
    })
    expect(toPublicState(party, PRESENCE, 60_000).after?.revealMs).toBe(0)
  })

  it('leaves a card held that a host held before', () => {
    const { party, host, guest } = setup()
    addVideo(party, host)
    addVideo(party, guest)
    finish(party, 50, 1_000)
    holdAfter(party, host)
    setScoreboard(party, host, true, 2_000)
    setScoreboard(party, host, false, 3_000)
    expect(party.after).toMatchObject({ kind: 'held', heldByHost: true })
  })

  it('puts the next ready song on stage when there was no end card', () => {
    const { party, host, guest } = setup()
    sing(party, host, 40)
    continueAfter(party, host)
    setScoreboard(party, host, true)
    addVideo(party, guest)
    setScoreboard(party, host, false)
    expect(party.board).toBeUndefined()
    expect(party.current?.guestId).toBe(guest.guestId)
  })

  it('drops a card brought back from Played', () => {
    const { party, host } = setup()
    const id = sing(party, host, 40)
    continueAfter(party, host)
    showPlayed(party, host, id)
    expect(party.after?.replay).toBe(true)
    setScoreboard(party, host, true)
    expect(party.after).toBeUndefined()
  })
})

describe('8. what else takes it down', () => {
  it('"Show on TV" closes it and shows the card', () => {
    const { party, host } = setup()
    const id = sing(party, host, 40)
    continueAfter(party, host)
    setScoreboard(party, host, true)
    showPlayed(party, host, id)
    expect(party.board).toBeUndefined()
    expect(party.after).toMatchObject({ itemId: id, replay: true })
  })

  it('Continue closes it and goes on to the next song', () => {
    const { party, host, guest } = setup()
    addVideo(party, host)
    addVideo(party, guest)
    finish(party, 50)
    setScoreboard(party, host, true)
    continueAfter(party, host)
    expect(party.board).toBeUndefined()
    expect(party.current?.guestId).toBe(guest.guestId)
    const state = toPublicState(party, PRESENCE, 0)
    expect(state.scoreboard).toBeUndefined()
    expect(state.current).not.toBeNull()
  })

  it('Continue without an end card closes it too', () => {
    const { party, host, guest } = setup()
    sing(party, host, 40)
    continueAfter(party, host)
    setScoreboard(party, host, true)
    addVideo(party, guest)
    continueAfter(party, host)
    expect(party.board).toBeUndefined()
    expect(party.current?.guestId).toBe(guest.guestId)
  })

  it('End party clears it', () => {
    const { party, host } = setup()
    sing(party, host, 40)
    setScoreboard(party, host, true)
    endParty(party, host)
    expect(party.board).toBeUndefined()
    expect(board(party)).toBeUndefined()
  })

  it('never shows beside a song', () => {
    const { party, host } = setup()
    sing(party, host, 40)
    addVideo(party, host)
    next(party)
    party.board = true
    expect(board(party)).toBeUndefined()
  })
})

describe('the public state', () => {
  it('says how many sang, and the scoreboard only while it stands', () => {
    const { party, host, guest } = setup()
    expect(toPublicState(party, PRESENCE, 0).singers).toBe(0)
    sing(party, host, 40)
    sing(party, guest, null)
    const state = toPublicState(party, PRESENCE, 0)
    expect(state.singers).toBe(2)
    expect(state.scoreboard).toBeUndefined()
    setScoreboard(party, host, true)
    expect(board(party)).toHaveLength(2)
  })
})
