import { describe, expect, it } from 'vitest'
import { continueAfter } from './party-after'
import type { Actor, PartyState, SongMeta } from './party-core'
import { addItem, assignSinger, checkCanAdd, createParty, endParty, joinGuest, makeHost, moveItem, playNext, removeItem, setHeld, setPaused, setVideos, singAgain, skip, songEnded, songFailed, } from './party-core'
import { toPublicState } from './party-public'
import { setLayout, setTheme, setVideoLyrics } from './party-settings'
import { PARTY_LIMITS } from './protocol'
import { setList, setListLine } from './set-list'
import { activeStageLayout, readStageLayout } from './stage-layout'
import { activeVideoLyrics, clampShiftMs, readRecordId, readVideoLyricsMode, } from './video-lyrics'

const TV: Actor = { kind: 'tv' }
const HOST_TOKEN = 'HOSTTOKENHOSTTOKEN22'
const TV_TOKEN = 'TVTOKENTVTOKENTVTOK3'

/** Nobody in yet. */
function emptyParty(): PartyState {
  return createParty('ABCD2345', HOST_TOKEN, TV_TOKEN, 0)
}

type Phone = Actor & { kind: 'guest' }

function join(state: PartyState, name: string, asHost = false): Phone {
  const secret = `secret-of-${name}-0123456789`
  const joined = joinGuest(state, secret, name, asHost)
  if (!joined.ok) throw new Error(joined.error)
  return { kind: 'guest', guestId: joined.guest.id }
}

/** A party somebody hosts, so the phones that join next are plain guests. */
function newParty(): PartyState {
  const party = emptyParty()
  join(party, 'Hana')
  return party
}

const HANA: Phone = { kind: 'guest', guestId: 'g1' }

const PRESENCE = {
  tvOnline: true,
  tvReady: true,
  tvBehind: false,
  tvReceives: true,
  online: new Set(['g1']),
  sendable: new Set(['a']),
}

let songCount = 0

function add(state: PartyState, who: Phone, videoId?: string) {
  songCount += 1
  return addItem(
    state,
    who.guestId,
    {
      media: { kind: 'youtube', id: videoId ?? `video${songCount}` },
      title: `Song ${songCount}`,
      by: 'Karaoke',
    },
    songCount,
  )
}

function order(state: PartyState): string[] {
  const names = new Map(state.guests.map((g) => [g.id, g.name]))
  return state.queue.map((item) => names.get(item.guestId) ?? '?')
}

/** Finishes the song on stage and moves past its end card to the next one. */
function finish(state: PartyState, score: number | null = null) {
  const outcome = songEnded(state, TV, state.current?.id ?? '', score)
  if (outcome.ok) continueAfter(state, TV)
  return outcome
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
    expect(finish(party)).toEqual({ ok: true })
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
    const party = emptyParty()
    for (let i = 0; i < PARTY_LIMITS.maxGuests; i += 1) join(party, `G${i}`)
    const extra = joinGuest(party, 'secret-of-one-too-many', 'Late')
    expect(extra).toEqual({ ok: false, error: 'party_full' })
  })

  it('takes a returning phone back as the same guest', () => {
    const party = newParty()
    const first = join(party, 'Ana')
    const again = join(party, 'Ana')
    expect(again.guestId).toBe(first.guestId)
    expect(party.guests).toHaveLength(2)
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
    const ana = join(party, 'Ana')
    add(party, ana)
    add(party, ana)
    const first = party.current?.id ?? ''
    skip(party, HANA, first)
    const second = party.current?.id
    expect(skip(party, HANA, first)).toEqual({ ok: true })
    expect(party.current?.id).toBe(second)
  })

  it('lets guests remove their own songs, and the host any song', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    const ben = join(party, 'Ben')
    add(party, ana)
    add(party, ben)
    add(party, ana)
    const bens =
      party.queue.find((item) => item.guestId === ben.guestId)?.id ?? ''
    expect(removeItem(party, ana, bens)).toEqual({
      ok: false,
      error: 'not_allowed',
    })
    expect(removeItem(party, HANA, bens)).toEqual({ ok: true })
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

  it('leaves the next song alone when a press on Pause comes late', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    add(party, ana)
    add(party, ana)
    const first = party.current?.id ?? ''
    finish(party)
    expect(setPaused(party, HANA, true, first)).toEqual({ ok: true })
    expect(party.paused).toBe(false)
    setPaused(party, HANA, true, party.current?.id)
    expect(party.paused).toBe(true)
    setPaused(party, HANA, false, first)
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

    // The notice stands under the picture, and must never reach into it.
    const next = party.current
    if (next !== null) next.title = 'A long title that goes on '.repeat(5)
    songFailed(party, TV, next?.id ?? '', 150)
    expect(party.notice?.text).toBe(
      'Skipped “A long title that goes on A long title that goe…”: YouTube wouldn’t play it here (error 150).',
    )
  })

  it('says in words why one of our songs was skipped', () => {
    const told = (kind: 'phone' | 'example', code: number) => {
      const party = newParty()
      add(party, HANA)
      if (party.current === null) throw new Error('nothing on stage')
      party.current.title = 'Harbour'
      party.current.media = { kind, id: 'made-up' }
      songFailed(party, TV, party.current.id, code)
      return party.notice?.text
    }
    expect(told('phone', 4)).toBe(
      'Skipped “Harbour”: this TV can’t play its sound (error 4).',
    )
    expect(told('phone', 0)).toBe(
      'Skipped “Harbour”: its lyrics didn’t load (error 0).',
    )
    expect(told('example', 2)).toBe(
      'Skipped “Harbour”: its sound didn’t load (error 2).',
    )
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

describe('who hosts', () => {
  it('makes the first phone in the host, and nobody after it', () => {
    const party = emptyParty()
    const first = join(party, 'Ana')
    const second = join(party, 'Ben')
    add(party, second)
    const song = party.current?.id ?? ''
    expect(skip(party, first, song)).toEqual({ ok: true })
    expect(endParty(party, second)).toEqual({ ok: false, error: 'not_allowed' })
  })

  it('makes a phone that scanned the TV’s host code a host, then and later', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    expect(endParty(party, ana)).toEqual({ ok: false, error: 'not_allowed' })
    join(party, 'Ana', true)
    // Rejoining without the code, as a reload does, keeps it.
    join(party, 'Ana')
    expect(endParty(party, ana)).toEqual({ ok: true })
  })

  it('lets a host make another guest a host, and nobody else', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    const ben = join(party, 'Ben')
    expect(makeHost(party, ana, ben.guestId)).toEqual({
      ok: false,
      error: 'not_allowed',
    })
    expect(makeHost(party, HANA, ana.guestId)).toEqual({ ok: true })
    expect(makeHost(party, ana, ben.guestId)).toEqual({ ok: true })
    expect(makeHost(party, HANA, 'g99')).toEqual({ ok: true })
    expect(party.guests.map((g) => g.isHost)).toEqual([true, true, true])
  })
})

describe('public state', () => {
  it('lists who is in, who hosts and who is here now', () => {
    const party = newParty()
    join(party, 'Ana')
    expect(toPublicState(party, PRESENCE).guests).toEqual([
      { id: 'g1', name: 'Hana', isHost: true, online: true },
      { id: 'g2', name: 'Ana', isHost: false, online: false },
    ])
  })

  it('carries no tokens and no phone secrets', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    add(party, ana)
    const wire = JSON.stringify(toPublicState(party, PRESENCE))
    expect(wire).not.toContain(HOST_TOKEN)
    expect(wire).not.toContain(TV_TOKEN)
    expect(wire).not.toContain('secret-of-Ana')
    expect(wire).toContain('"guestName":"Ana"')
  })

  it.each(['tvReady', 'tvBehind'] as const)(
    'says whether the TV had its OK, and whether anyone sees it (%s)',
    (what) => {
      const party = newParty()
      const says = (is: boolean): boolean =>
        toPublicState(party, { ...PRESENCE, [what]: is })[what]
      expect(says(false)).toBe(false)
      expect(says(true)).toBe(true)
    },
  )
})

describe('played list', () => {
  it('keeps the only song after a skip, so the host can bring it back', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    add(party, ana)
    const only = party.current
    expect(skip(party, HANA, only?.id ?? '')).toEqual({ ok: true })
    expect(party.current).toBeNull()
    expect(toPublicState(party, PRESENCE).history.map((i) => i.ended)).toEqual([
      'skipped',
    ])
    expect(singAgain(party, HANA, party.history[0]?.id ?? '', 100)).toEqual({
      ok: true,
    })
    expect(party.current?.media).toEqual(only?.media)
    expect(party.current?.id).not.toBe(only?.id)
    expect(party.current?.guestId).toBe(ana.guestId)
  })

  it('says how each song left the stage, newest first, once per video', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    add(party, ana, 'vidA')
    add(party, ana, 'vidB')
    add(party, ana, 'vidC')
    finish(party)
    songFailed(party, TV, party.current?.id ?? '', 150)
    skip(party, TV, party.current?.id ?? '')
    const lines = () => party.history.map((i) => `${i.media.id}:${i.ended}`)
    expect(lines()).toEqual(['vidC:skipped', 'vidB:failed', 'vidA:sung'])
    singAgain(party, TV, party.history[2]?.id ?? '', 50)
    finish(party)
    expect(lines()).toEqual(['vidA:sung', 'vidC:skipped', 'vidB:failed'])
  })

  it('keeps the newest songs only', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    for (let n = 0; n < PARTY_LIMITS.maxHistory + 3; n += 1) {
      add(party, ana, `many${n}`)
      finish(party)
    }
    expect(party.history).toHaveLength(PARTY_LIMITS.maxHistory)
    expect(party.history[0]?.media.id).toBe(
      `many${PARTY_LIMITS.maxHistory + 2}`,
    )
  })

  it('lets a guest bring back only their own song, and the host past the limit', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    const ben = join(party, 'Ben')
    add(party, ana, 'anaSong')
    skip(party, HANA, party.current?.id ?? '')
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
    expect(singAgain(party, HANA, played, 12)).toEqual({ ok: true })
    expect(singAgain(party, HANA, played, 13)).toEqual({
      ok: false,
      error: 'duplicate',
    })
  })
})

describe('host reorder', () => {
  it('moves a waiting song one place and keeps that order when songs arrive', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    const ben = join(party, 'Ben')
    const cy = join(party, 'Cy')
    add(party, ana, 'a1')
    add(party, ana, 'a2')
    add(party, ben, 'b1')
    add(party, cy, 'c1')
    const ids = () => party.queue.map((i) => i.media.id)
    expect(ids()).toEqual(['b1', 'c1', 'a2'])
    expect(moveItem(party, ana, party.queue[2]?.id ?? '', -1)).toEqual({
      ok: false,
      error: 'not_allowed',
    })
    expect(moveItem(party, HANA, party.queue[2]?.id ?? '', -1)).toEqual({
      ok: true,
    })
    expect(ids()).toEqual(['b1', 'a2', 'c1'])
    // A newcomer would go before a2 by the fair order; the host's order holds.
    add(party, join(party, 'Dee'), 'd1')
    expect(ids()).toEqual(['b1', 'a2', 'c1', 'd1'])
  })

  it('ignores a move past either end, and Play next still goes first', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    const ben = join(party, 'Ben')
    add(party, ana, 'a1')
    add(party, ana, 'a2')
    add(party, ben, 'b1')
    const ids = () => party.queue.map((i) => i.media.id)
    expect(ids()).toEqual(['b1', 'a2'])
    moveItem(party, HANA, party.queue[0]?.id ?? '', -1)
    moveItem(party, HANA, party.queue[1]?.id ?? '', 1)
    moveItem(party, HANA, party.queue[1]?.id ?? '', Number.NaN)
    expect(ids()).toEqual(['b1', 'a2'])
    moveItem(party, HANA, party.queue[0]?.id ?? '', 1)
    expect(ids()).toEqual(['a2', 'b1'])
    add(party, join(party, 'Cy'), 'c1')
    playNext(party, HANA, party.queue[2]?.id ?? '')
    expect(ids()).toEqual(['c1', 'a2', 'b1'])
  })
})

describe('the set list', () => {
  it('names what was sung, in order, with the song the party ended on', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    for (let n = 0; n < 2; n += 1) {
      add(party, HANA)
      add(party, ana)
    }
    const sung: (string | undefined)[] = [party.current?.title]
    finish(party)
    skip(party, HANA, party.current?.id ?? '')
    sung.push(party.current?.title)
    endParty(party, HANA)
    const songs = setList(toPublicState(party, PRESENCE))
    expect(songs.map((song) => song.title)).toEqual(sung)
    expect(setListLine(songs)).toBe('2\u00a0songs, 1\u00a0singer')
    expect(setListLine([])).toBe('')
  })
})

describe('a song two people sing', () => {
  it('stays in the list for both, with the last score of each', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    const sing = (who: Phone, score: number) => {
      add(party, who, 'duet')
      finish(party, score)
    }
    sing(HANA, 40)
    sing(ana, 70)
    sing(HANA, 55)
    expect(party.history.map((song) => [song.guestId, song.score])).toEqual([
      [HANA.guestId, 55],
      [ana.guestId, 70],
    ])
  })
})

describe('songs from phones', () => {
  const fromPhone = (state: PartyState, who: Phone, id: string) =>
    addItem(
      state,
      who.guestId,
      { media: { kind: 'phone', id }, title: `Song ${id}`, by: '' },
      0,
    )
  const titles = (state: PartyState) => ({
    on: state.current?.title ?? null,
    waiting: state.queue.map((item) => item.title),
  })

  it('wait for the TV to have them, and let a ready song go first', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    const ben = join(party, 'Ben')
    fromPhone(party, ana, 'a')
    expect(titles(party)).toEqual({ on: null, waiting: ['Song a'] })
    add(party, ben)
    const video = party.current?.title
    expect(titles(party)).toEqual({ on: video, waiting: ['Song a'] })
    setHeld(party, ['a'])
    expect(titles(party)).toEqual({ on: video, waiting: ['Song a'] })
    finish(party)
    expect(titles(party)).toEqual({ on: 'Song a', waiting: [] })
  })

  it('come first again when the TV has lost the one on stage', () => {
    const party = newParty()
    fromPhone(party, HANA, 'a')
    fromPhone(party, HANA, 'b')
    setHeld(party, ['b'])
    expect(titles(party)).toEqual({ on: 'Song b', waiting: ['Song a'] })
    // Its page was loaded anew, in the middle of that song.
    setHeld(party, [])
    expect(titles(party)).toEqual({ on: null, waiting: ['Song b', 'Song a'] })
  })

  it('go on stage by themselves when they arrive at an empty one', () => {
    const party = newParty()
    fromPhone(party, HANA, 'a')
    fromPhone(party, HANA, 'b')
    const seen = toPublicState(party, PRESENCE).queue
    expect(seen.map((item) => item.arrival)).toEqual(['coming', 'missing'])
    setHeld(party, ['a'])
    expect(titles(party)).toEqual({ on: 'Song a', waiting: ['Song b'] })
    expect(toPublicState(party, PRESENCE).current?.arrival).toBe('here')
  })

  it('can be skipped before they are here, and stay in the list', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    fromPhone(party, ana, 'a')
    fromPhone(party, ana, 'b')
    const [first, second] = party.queue.map((item) => item.id)
    expect(skip(party, join(party, 'Ben'), first)).toEqual({
      ok: false,
      error: 'not_allowed',
    })
    skip(party, TV, first)
    expect(titles(party)).toEqual({ on: null, waiting: ['Song b'] })
    expect(party.history).toMatchObject([{ title: 'Song a', ended: 'skipped' }])
    // Once a song is on, a skip is about that one.
    add(party, HANA)
    expect(skip(party, TV, second)).toEqual({ ok: true })
    expect(titles(party).waiting).toEqual(['Song b'])
  })

  it('come back first after the TV was reloaded mid-song', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    setHeld(party, ['a'])
    fromPhone(party, HANA, 'a')
    add(party, HANA)
    add(party, ana)
    const [first, second] = party.queue.map((item) => item.title)
    setHeld(party, [])
    expect(titles(party)).toEqual({ on: first, waiting: ['Song a', second] })
    setHeld(party, ['a'])
    finish(party)
    expect(titles(party)).toEqual({ on: 'Song a', waiting: [second] })
  })
})

describe('when YouTube plays nothing on the TV', () => {
  /** A video on stage, another waiting, then one of our own songs. */
  function evening(): { party: PartyState; ana: Phone } {
    const party = newParty()
    const ana = join(party, 'Ana')
    add(party, ana, 'one')
    add(party, ana, 'two')
    const ours: SongMeta = {
      media: { kind: 'example', id: 'ours' },
      title: 'Ours',
      by: '',
    }
    addItem(party, HANA.guestId, ours, 0)
    moveItem(party, HANA, party.queue[0]?.id ?? '', 1)
    return { party, ana }
  }
  const lineUp = (party: PartyState) =>
    [party.current, ...party.queue].map((item) => item?.media.id ?? '-')

  it('keeps the videos in their place and plays our songs', () => {
    const { party } = evening()
    expect(lineUp(party)).toEqual(['one', 'two', 'ours'])
    expect(setVideos(party, TV, false).ok).toBe(true)
    expect(lineUp(party)).toEqual(['ours', 'one', 'two'])
    expect(party.history).toEqual([])
    const { queue, notice } = toPublicState(party, PRESENCE)
    expect(queue.map((item) => item.arrival)).toEqual(['refused', 'refused'])
    expect(notice?.text).toContain('YouTube')

    finish(party)
    expect(lineUp(party)).toEqual(['-', 'one', 'two'])
    setVideos(party, TV, true)
    expect(lineUp(party)).toEqual(['one', 'two'])
    expect(toPublicState(party, PRESENCE).current?.arrival).toBe('here')
  })

  it('leaves the song on stage alone when they play again', () => {
    const { party } = evening()
    setVideos(party, TV, false)
    setVideos(party, TV, true)
    expect(lineUp(party)).toEqual(['ours', 'one', 'two'])
  })

  it('says nothing when nothing changed, or nothing else can play', () => {
    const { party } = evening()
    setVideos(party, TV, true)
    expect(party.notice).toBeNull()
    removeItem(party, TV, party.queue[1]?.id ?? '')
    setVideos(party, TV, false)
    // The TV has a card for that.
    expect(lineUp(party)).toEqual(['-', 'one', 'two'])
    expect(party.notice).toBeNull()
  })

  /** The TV tries the next video, and YouTube refuses that one too. */
  function tryNext(party: PartyState): string {
    setVideos(party, HANA, true)
    const tried = party.current
    setVideos(party, TV, false, tried?.id)
    return tried?.media.id ?? '-'
  }

  /** What every screen shows of the queue. */
  const shown = (party: PartyState) =>
    toPublicState(party, PRESENCE).queue.map((item) => item.media.id)

  /** Three videos wait, and the first was just refused. */
  function outage(): { party: PartyState; ana: Phone } {
    const { party, ana } = evening()
    add(party, ana, 'three')
    removeItem(party, TV, party.queue[1]?.id ?? '')
    expect(lineUp(party)).toEqual(['one', 'two', 'three'])
    setVideos(party, TV, false, party.current?.id)
    return { party, ana }
  }

  it('tries another video each time, and none loses its place', () => {
    const { party } = outage()
    const tried = [1, 2, 3, 4].map(() => {
      const [first] = shown(party)
      expect(tryNext(party)).toBe(first)
      expect(lineUp(party)).toEqual(['-', 'one', 'two', 'three'])
      return first
    })
    // The first two may be refused by themselves; the third still has its turn.
    expect(tried).toEqual(['two', 'three', 'one', 'two'])
    expect(party.history).toEqual([])
  })

  it('goes back to the order of the queue once one has played', () => {
    const { party } = outage()
    setVideos(party, HANA, true)
    expect(lineUp(party)).toEqual(['two', 'one', 'three'])
    finish(party)
    expect(lineUp(party)).toEqual(['one', 'three'])
  })

  it('has a video that was refused wait behind the songs it went past', () => {
    const { party, ana } = outage()
    setVideos(party, HANA, true)
    playNext(party, HANA, party.queue[1]?.id ?? '')
    add(party, ana, 'four')
    expect(lineUp(party)).toEqual(['two', 'three', 'one', 'four'])
    setVideos(party, TV, false, party.current?.id)
    expect(lineUp(party)).toEqual(['-', 'three', 'one', 'two', 'four'])
    // And there it stays when another song comes in.
    add(party, HANA, 'five')
    expect(lineUp(party).slice(0, 4)).toEqual(['-', 'three', 'one', 'two'])
  })

  function addOurs(party: PartyState): string {
    const media = { kind: 'example', id: 'ours' } as const
    addItem(party, HANA.guestId, { media, title: 'Ours', by: '' }, 0)
    return party.queue.find((item) => item.media.id === 'ours')?.id ?? ''
  }

  it('shows the one that is tried next first, while a song of ours is on', () => {
    const { party } = outage()
    addOurs(party)
    setVideos(party, HANA, true)
    expect(shown(party)).toEqual(['two', 'one', 'three'])
    finish(party)
    expect(party.current?.media.id).toBe('two')
    // It plays, so the first in line is next, also when it is skipped.
    expect(shown(party)).toEqual(['one', 'three'])
    skip(party, HANA, party.current?.id ?? '')
    expect(party.current?.media.id).toBe('one')
  })

  it('tries the one that the host puts first', () => {
    const { party } = outage()
    const one = party.queue[0]?.id ?? ''
    playNext(party, HANA, one)
    expect(tryNext(party)).toBe('one')
    expect(shown(party)).toEqual(['two', 'one', 'three'])
    moveItem(party, HANA, one, -1)
    expect(shown(party)).toEqual(['one', 'two', 'three'])
    expect([tryNext(party), tryNext(party)]).toEqual(['one', 'two'])
  })

  it('lets the host move a song from where the screens show it', () => {
    const { party } = outage()
    addOurs(party)
    setVideos(party, HANA, true)
    expect(shown(party)).toEqual(['two', 'one', 'three'])
    moveItem(party, HANA, party.queue[0]?.id ?? '', -1)
    expect(shown(party)).toEqual(['one', 'two', 'three'])
  })

  const songGone = (...[party, who, itemId]: Parameters<typeof skip>) =>
    songFailed(party, who, itemId, 100)
  const songDone = (...[party, who, itemId]: Parameters<typeof skip>) => {
    const outcome = songEnded(party, who, itemId)
    if (outcome.ok) continueAfter(party, who)
    return outcome
  }

  it.each([
    ['played to its end', songDone],
    ['was skipped', skip],
    ['was taken out', removeItem],
    ['could not play', songGone],
  ])('is over once a video %s, whatever comes next', (_, end) => {
    const { party } = outage()
    setVideos(party, HANA, true)
    playNext(party, HANA, addOurs(party))
    end(party, TV, party.current?.id ?? '')
    expect(party.current?.media.id).toBe('ours')
    expect(shown(party)).toEqual(['one', 'three'])
  })

  it('goes on when a video that waits is skipped', () => {
    const { party } = outage()
    skip(party, HANA, party.queue[1]?.id ?? '')
    expect(lineUp(party)).toEqual(['-', 'one', 'three'])
    expect([tryNext(party), tryNext(party)]).toEqual(['three', 'one'])
  })

  it('gives a new video its fair turn among those that wait', () => {
    const { party } = outage()
    for (const _ of [1, 2]) tryNext(party)
    add(party, join(party, 'Ben'), 'of Ben')
    // As if YouTube had refused nothing.
    expect(lineUp(party)).toEqual(['-', 'one', 'two', 'of Ben', 'three'])
    expect(shown(party)).toEqual(['one', 'two', 'of Ben', 'three'])
    const tried = [1, 2, 3, 4].map(() => tryNext(party))
    expect(tried).toEqual(['one', 'two', 'of Ben', 'three'])
  })

  it('leaves the turns as fair as they were', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    for (const id of ['one', 'two', 'three']) add(party, ana, id)
    setVideos(party, TV, false, party.current?.id)
    expect([1, 2, 3].map(() => tryNext(party))).toEqual(['two', 'three', 'one'])
    // Before the second song of anybody else, as on any evening.
    add(party, join(party, 'Ben'), 'first of Ben')
    expect(lineUp(party)).toEqual(['-', 'one', 'first of Ben', 'two', 'three'])
  })

  it('takes no song of ours for a sign that they play again', () => {
    const { party } = outage()
    tryNext(party)
    const media = { kind: 'example', id: 'ours' } as const
    addItem(party, HANA.guestId, { media, title: 'Ours', by: '' }, 0)
    finish(party)
    expect(lineUp(party)).toEqual(['-', 'one', 'two', 'three'])
    expect(tryNext(party)).toBe('three')
  })

  it('has room for a song that can play, however many videos wait', () => {
    const { party, ana } = evening()
    add(party, ana, 'three')
    add(party, ana, 'four')
    const media = { kind: 'example', id: 'another' } as const
    expect(checkCanAdd(party, ana.guestId, media).ok).toBe(false)
    setVideos(party, TV, false)
    expect(checkCanAdd(party, ana.guestId, media).ok).toBe(true)
    const video = { kind: 'youtube', id: 'five' } as const
    expect(checkCanAdd(party, ana.guestId, video).ok).toBe(false)
  })

  it('says nothing where no video waits', () => {
    const { party } = evening()
    for (const id of ['one', 'two'])
      removeItem(
        party,
        TV,
        [party.current, ...party.queue].find((s) => s?.media.id === id)?.id ??
          '',
      )
    expect(lineUp(party)).toEqual(['ours'])
    setVideos(party, TV, false)
    expect(party.notice).toBeNull()
  })

  it('takes the word of the TV only', () => {
    const { party, ana } = evening()
    for (const phone of [HANA, ana])
      expect(setVideos(party, phone, false).ok).toBe(false)
    expect(lineUp(party)).toEqual(['one', 'two', 'ours'])
  })

  it('tries again for a host, and for whoever has a video waiting', () => {
    const { party, ana } = evening()
    const ben = join(party, 'Ben')
    for (const phone of [HANA, ana]) {
      setVideos(party, TV, false)
      expect(party.noVideos).toBe(true)
      expect(setVideos(party, ben, true).ok).toBe(false)
      expect(setVideos(party, phone, true).ok).toBe(true)
      expect(party.noVideos).toBe(false)
    }
  })
})

describe('TV stage layouts', () => {
  it('defaults to Both and falls back to Both for unknown layout names', () => {
    const party = newParty()
    expect(toPublicState(party, PRESENCE).layout).toEqual({ party: 'both' })
    expect(activeStageLayout(undefined)).toBe('both')
    expect(readStageLayout('side-by-side')).toBe('both')
    expect(readStageLayout('big-lyrics')).toBe('big-lyrics')
    expect(readStageLayout('big-pitch')).toBe('big-pitch')
  })

  it('lets only hosts set the party default or this-song override, and resets per-song on next song', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    add(party, HANA)
    add(party, ana)
    const first = party.current?.id ?? ''

    // Guests cannot change either party default or per-song layout.
    expect(
      setLayout(party, ana, { layout: 'big-lyrics', scope: 'party' }),
    ).toEqual({ ok: false, error: 'not_allowed' })
    expect(
      setLayout(party, ana, {
        layout: 'big-pitch',
        scope: 'song',
        itemId: first,
      }),
    ).toEqual({ ok: false, error: 'not_allowed' })

    // Host sets party default to Big lyrics.
    expect(
      setLayout(party, HANA, { layout: 'big-lyrics', scope: 'party' }),
    ).toEqual({ ok: true })
    expect(toPublicState(party, PRESENCE).layout).toEqual({
      party: 'big-lyrics',
    })
    expect(activeStageLayout(toPublicState(party, PRESENCE).layout)).toBe(
      'big-lyrics',
    )

    // Host overrides only this song to Big pitch; stale itemId is ignored.
    expect(
      setLayout(party, HANA, {
        layout: 'big-pitch',
        scope: 'song',
        itemId: 'i999',
      }),
    ).toEqual({ ok: true })
    expect(toPublicState(party, PRESENCE).layout).toEqual({
      party: 'big-lyrics',
    })

    expect(
      setLayout(party, HANA, {
        layout: 'big-pitch',
        scope: 'song',
        itemId: first,
      }),
    ).toEqual({ ok: true })
    expect(toPublicState(party, PRESENCE).layout).toEqual({
      party: 'big-lyrics',
      song: 'big-pitch',
    })
    expect(activeStageLayout(toPublicState(party, PRESENCE).layout)).toBe(
      'big-pitch',
    )

    // Promoting this song's pick to the party drops the per-song override.
    expect(
      setLayout(party, HANA, { layout: 'big-pitch', scope: 'party' }),
    ).toEqual({ ok: true })
    expect(toPublicState(party, PRESENCE).layout).toEqual({
      party: 'big-pitch',
    })

    // Re-override this song, then advance to confirm next song resets to party.
    expect(
      setLayout(party, HANA, {
        layout: 'both',
        scope: 'song',
        itemId: first,
      }),
    ).toEqual({ ok: true })
    expect(toPublicState(party, PRESENCE).layout).toEqual({
      party: 'big-pitch',
      song: 'both',
    })
    songEnded(party, TV, first)
    expect(toPublicState(party, PRESENCE).layout).toEqual({
      party: 'big-pitch',
    })
    expect(activeStageLayout(toPublicState(party, PRESENCE).layout)).toBe(
      'big-pitch',
    )

    // Unknown layout value falls back to Both.
    expect(
      setLayout(party, HANA, { layout: 'side-by-side', scope: 'party' }),
    ).toEqual({ ok: true })
    expect(toPublicState(party, PRESENCE).layout).toEqual({ party: 'both' })
  })
})

describe('video lyrics state', () => {
  it('starts off, defaults unknown stored modes to off, and clamps numbers', () => {
    const party = newParty()
    expect(toPublicState(party, PRESENCE).videoLyrics).toEqual({ party: 'off' })
    expect(activeVideoLyrics(undefined)).toEqual({ mode: 'off', shiftMs: 0 })
    expect([
      readVideoLyricsMode('overlay'),
      readVideoLyricsMode('side'),
      readVideoLyricsMode('below'),
    ]).toEqual(['off', 'side', 'below'])
    expect([readRecordId(42), readRecordId(-5), readRecordId('42')]).toEqual([
      42,
      undefined,
      undefined,
    ])
    expect([
      clampShiftMs(90_000),
      clampShiftMs(-90_000),
      clampShiftMs(700_000),
      clampShiftMs(-700_000),
      clampShiftMs(1250.4),
    ]).toEqual([90_000, -90_000, 600_000, -600_000, 1250])
  })

  it('handles per-song overrides, unknown modes, promotion, version switch, advance, and field whitelisting', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    add(party, HANA)
    add(party, ana)
    const first = party.current?.id ?? ''
    const pub = () => toPublicState(party, PRESENCE).videoLyrics

    expect(
      setVideoLyrics(party, ana, { scope: 'party', mode: 'side' }),
    ).toEqual({ ok: false, error: 'not_allowed' })
    expect(
      setVideoLyrics(party, ana, {
        scope: 'song',
        itemId: first,
        mode: 'side',
      }),
    ).toEqual({ ok: false, error: 'not_allowed' })

    // Unknown mode ignored; single video can turn on while party is off.
    expect(
      setVideoLyrics(party, HANA, { scope: 'party', mode: 'overlay' }),
    ).toEqual({ ok: true })
    expect(pub()).toEqual({ party: 'off' })
    setVideoLyrics(party, HANA, { scope: 'song', itemId: first, mode: 'side' })
    expect(pub()).toEqual({ party: 'off', song: { mode: 'side' } })
    expect(activeVideoLyrics(pub())).toEqual({ mode: 'side', shiftMs: 0 })

    // Stale itemId ignored; valid pick + shift + stray fields stripped.
    setVideoLyrics(party, HANA, {
      scope: 'song',
      itemId: 'i999',
      recordId: 101,
      shiftMs: 1500,
    })
    expect(pub()?.song).toEqual({ mode: 'side' })
    setVideoLyrics(party, HANA, {
      scope: 'song',
      itemId: first,
      recordId: 101,
      shiftMs: 1500,
      ...({ lyrics: 'never', text: 'nope' } as object),
    })
    expect(pub()).toEqual({
      party: 'off',
      song: { mode: 'side', recordId: 101, shiftMs: 1500 },
    })
    expect(Object.keys(pub()?.song ?? {})).toEqual([
      'mode',
      'recordId',
      'shiftMs',
    ])

    // Promoting to party drops song.mode; switching version clears shift.
    setVideoLyrics(party, HANA, { scope: 'party', mode: 'side' })
    expect(pub()).toEqual({
      party: 'side',
      song: { recordId: 101, shiftMs: 1500 },
    })
    setVideoLyrics(party, HANA, {
      scope: 'song',
      itemId: first,
      recordId: 202,
    })
    expect(pub()?.song).toEqual({ recordId: 202 })

    // Per-song off leaves party on; advancing clears per-song overrides.
    setVideoLyrics(party, HANA, { scope: 'song', itemId: first, mode: 'off' })
    expect(activeVideoLyrics(pub()).mode).toBe('off')
    songEnded(party, TV, first)
    expect(pub()).toEqual({ party: 'side' })
  })
})

describe('host song assignment', () => {
  it('lets a host assign queued and active songs while rejecting plain guests', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    const ben = join(party, 'Ben')
    add(party, HANA, 'song1')
    add(party, HANA, 'song2')
    const currentId = party.current?.id ?? ''
    const queuedId = party.queue[0]?.id ?? ''

    // Plain guests cannot assign songs (not even to themselves).
    expect(assignSinger(party, ana, queuedId, ana.guestId)).toEqual({
      ok: false,
      error: 'not_allowed',
    })
    expect(assignSinger(party, ben, currentId, ben.guestId)).toEqual({
      ok: false,
      error: 'not_allowed',
    })

    // Host assigns queued song to Ana: keeps queue position and records addedBy.
    expect(assignSinger(party, HANA, queuedId, ana.guestId)).toEqual({
      ok: true,
    })
    const pubAfterQueue = toPublicState(party, PRESENCE)
    expect(pubAfterQueue.queue[0]).toMatchObject({
      id: queuedId,
      guestId: ana.guestId,
      guestName: 'Ana',
      addedBy: HANA.guestId,
    })

    // Reassigning back to the original uploader clears addedBy.
    expect(assignSinger(party, HANA, queuedId, HANA.guestId)).toEqual({
      ok: true,
    })
    expect(toPublicState(party, PRESENCE).queue[0]?.addedBy).toBeUndefined()

    // Reassigning the active song strips the newly assigned singer's own cheers.
    if (party.current !== null) {
      party.current.cheers = { [ana.guestId]: 2, [ben.guestId]: 3 }
    }
    expect(assignSinger(party, HANA, currentId, ben.guestId)).toEqual({
      ok: true,
    })
    expect(party.current?.guestId).toBe(ben.guestId)
    expect(party.current?.addedBy).toBe(HANA.guestId)
    expect(party.current?.cheers).toEqual({ [ana.guestId]: 2 })

    // Unknown item/guest is a safe no-op; ended party fails cleanly.
    expect(assignSinger(party, HANA, 'i999', ana.guestId)).toEqual({ ok: true })
    expect(assignSinger(party, HANA, currentId, 'g999')).toEqual({ ok: true })
    endParty(party, HANA)
    expect(assignSinger(party, HANA, currentId, ana.guestId)).toEqual({
      ok: false,
      error: 'ended',
    })
  })

  it('lets a host queue more than three songs so they can load and assign them', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    for (let i = 0; i < 10; i += 1) {
      expect(add(party, HANA, `hostSong${i}`)).toEqual({ ok: true })
    }
    expect(party.queue).toHaveLength(9)
    // Plain guests remain capped at maxWaitingPerGuest.
    for (let i = 0; i < PARTY_LIMITS.maxWaitingPerGuest; i += 1) {
      expect(add(party, ana, `anaSong${i}`)).toEqual({ ok: true })
    }
    expect(add(party, ana, 'anaOverLimit')).toEqual({
      ok: false,
      error: 'guest_limit',
    })
  })

  it('preserves addedBy when bringing back an assigned song via singAgain', () => {
    const party = newParty()
    const ana = join(party, 'Ana')
    addItem(
      party,
      HANA.guestId,
      { media: { kind: 'phone', id: 'phone-song-1' }, title: 'Tide', by: '' },
      10,
    )
    const id = party.queue[0]?.id ?? ''
    assignSinger(party, HANA, id, ana.guestId)
    setHeld(party, ['phone-song-1'])
    skip(party, HANA, id)
    expect(party.history[0]?.addedBy).toBe(HANA.guestId)
    expect(singAgain(party, HANA, id, 20)).toEqual({ ok: true })
    expect(party.current).toMatchObject({
      guestId: ana.guestId,
      addedBy: HANA.guestId,
    })
  })

  it('defaults to obsidian and lets only host or TV switch the shared 4-theme stage', () => {
    const party = createParty('ABCD2345', HOST_TOKEN, TV_TOKEN, 0, 'velvet')
    expect(toPublicState(party, PRESENCE).theme).toBe('velvet')
    join(party, 'Hana')
    const ana = join(party, 'Ana')

    expect(setTheme(party, ana, 'neon')).toEqual({
      ok: false,
      error: 'not_allowed',
    })
    expect(setTheme(party, HANA, 'cobalt')).toEqual({ ok: true })
    expect(toPublicState(party, PRESENCE).theme).toBe('cobalt')
    expect(setTheme(party, TV, 'neon')).toEqual({ ok: true })
    expect(toPublicState(party, PRESENCE).theme).toBe('neon')
    expect(setTheme(party, HANA, 'invalid-theme')).toEqual({
      ok: false,
      error: 'bad_message',
    })
    expect(toPublicState(party, PRESENCE).theme).toBe('neon')

    const fallback = createParty('ABCD2345', HOST_TOKEN, TV_TOKEN, 0)
    expect(toPublicState(fallback, PRESENCE).theme).toBe('obsidian')
  })
})
