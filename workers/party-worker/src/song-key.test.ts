import { describe, expect, it } from 'vitest'
import type { PartyState } from './party-core'
import { addItem, changeKey, checkCanAdd, createParty, joinGuest, setHeld, singAgain, songEnded, toPublicState, } from './party-core'
import type { Media } from './protocol'
import { inKey, inOwnKey, isKey, isSameSong, keyOf, keyText } from './song-key'

const JOSEPHINE: Media = { kind: 'example', id: 'josephine' }
const MINE: Media = { kind: 'phone', id: 'sha256:0123456789abcdef' }
const VIDEO: Media = { kind: 'youtube', id: 'dQw4w9WgXcQ' }

describe('a song in another key', () => {
  it('is a song from a phone, and says how far it has moved', () => {
    const lower = inKey(JOSEPHINE, -2)
    expect(lower).toEqual({ kind: 'phone', id: 'josephine.key-2' })
    expect(keyOf(lower)).toBe(-2)
    expect(keyOf(inKey(MINE, 5))).toBe(5)
  })

  it('has an id that the room takes', () => {
    const { id } = inKey({ kind: 'phone', id: `sha256:${'a'.repeat(64)}` }, -6)
    expect(id).toMatch(/^[\w:.-]{8,100}$/)
  })

  it('moves on from its own key, not from the last one', () => {
    expect(inKey(inKey(MINE, 5), -1)).toEqual(inKey(MINE, -1))
  })

  it('goes back to what it was', () => {
    for (const song of [JOSEPHINE, MINE]) {
      expect(inKey(inKey(song, 3), 0)).toEqual(song)
      expect(inOwnKey(inKey(song, 3))).toEqual(song)
      expect(inOwnKey(song)).toEqual(song)
      expect(keyOf(song)).toBe(0)
    }
  })

  it('is still the same song', () => {
    expect(isSameSong(inKey(MINE, 5), MINE)).toBe(true)
    expect(isSameSong(inKey(MINE, 5), inKey(MINE, -5))).toBe(true)
    expect(isSameSong(inKey(JOSEPHINE, 5), inKey(MINE, 5))).toBe(false)
    expect(isSameSong(VIDEO, { kind: 'phone', id: VIDEO.id })).toBe(false)
  })

  it('is never a video', () => {
    expect(inKey(VIDEO, 2)).toEqual(VIDEO)
  })

  it('is written as in the app', () => {
    expect([-3, 0, 2].map(keyText)).toEqual(['\u22123', '0', '+2'])
  })

  it('moves six semitones at most, and whole ones', () => {
    expect([-6, 0, 6].every(isKey)).toBe(true)
    for (const key of [-7, 7, 0.5, Number.NaN, '2', null, undefined])
      expect(isKey(key)).toBe(false)
  })
})

describe('a singer changes the key', () => {
  const TV = { kind: 'tv' } as const
  const ANA = { kind: 'guest', guestId: 'g1' } as const
  const BEN = { kind: 'guest', guestId: 'g2' } as const
  const OK = { ok: true }

  function evening(...songs: Media[]): PartyState {
    const party = createParty('ABCD2345', 'h', 't', 0)
    for (const name of ['Ana', 'Ben'])
      joinGuest(party, `secret-of-${name}-0123456789`, name)
    songs.forEach((media) => addSong(party, media))
    return party
  }

  function addSong(party: PartyState, media: Media, who = ANA.guestId): void {
    const added = addItem(party, who, { media, title: media.id, by: '' }, 0)
    expect(added).toEqual(OK)
  }

  /** The song on stage, or the first that waits when there is none. */
  const first = (party: PartyState) => {
    const item = party.current ?? party.queue[0]
    if (item === undefined) throw new Error('no song')
    return item
  }

  const publicOf = (party: PartyState, sendable: string[]) => {
    const state = toPublicState(party, {
      tvOnline: true,
      tvReady: true,
      tvBehind: false,
      tvReceives: true,
      online: new Set(['g1', 'g2']),
      sendable: new Set(sendable),
    })
    return state.current ?? state.queue[0]
  }

  const LOWER = inKey(JOSEPHINE, -2)

  it('and hears the old one until the TV has the new', () => {
    const party = evening(JOSEPHINE)
    const song = first(party)
    expect(changeKey(party, 'g1', song.id, -2)).toEqual(OK)
    expect(song.media).toEqual(JOSEPHINE)
    expect(publicOf(party, [LOWER.id])).toMatchObject({
      media: JOSEPHINE,
      arrival: 'here',
      next: { id: LOWER.id, arrival: 'coming' },
    })
    setHeld(party, [LOWER.id])
    expect(party.current).toBe(song)
    expect(song.media).toEqual(LOWER)
    expect(publicOf(party, [])?.next).toBeUndefined()
    expect(publicOf(party, [])?.arrival).toBe('here')
  })

  it('for a song that waits, which keeps its turn meanwhile', () => {
    const party = evening()
    setHeld(party, [MINE.id])
    addSong(party, MINE)
    addSong(party, JOSEPHINE)
    const [josephine] = party.queue
    expect(changeKey(party, 'g1', josephine?.id ?? '', 3)).toEqual(OK)
    songEnded(party, TV, first(party).id)
    // In its own key for now.
    expect(party.current).toBe(josephine)
    expect(keyOf(first(party).media)).toBe(0)
    setHeld(party, [MINE.id, inKey(JOSEPHINE, 3).id])
    expect(keyOf(first(party).media)).toBe(3)
  })

  it('for one that is still on the phone, which then comes in that key', () => {
    const party = evening(MINE)
    const song = first(party)
    expect(party.current).toBeNull()
    changeKey(party, 'g1', song.id, 1)
    expect(song.media).toEqual(inKey(MINE, 1))
    const shown = publicOf(party, [inKey(MINE, 1).id])
    expect(shown?.arrival).toBe('coming')
    expect(shown?.next).toBeUndefined()
  })

  it('again before the first change is there, or back to where it was', () => {
    const party = evening(JOSEPHINE)
    const song = first(party)
    changeKey(party, 'g1', song.id, -2)
    changeKey(party, 'g1', song.id, -3)
    expect(publicOf(party, [])?.next).toEqual({
      id: inKey(JOSEPHINE, -3).id,
      arrival: 'missing',
    })
    changeKey(party, 'g1', song.id, 0)
    expect(publicOf(party, [])?.next).toBeUndefined()
    setHeld(party, [LOWER.id, inKey(JOSEPHINE, -3).id])
    expect(song.media).toEqual(JOSEPHINE)
    // The TV has this one already.
    changeKey(party, 'g1', song.id, -2)
    expect(song.media).toEqual(LOWER)
    changeKey(party, 'g1', song.id, 0)
    expect(song.media).toEqual(JOSEPHINE)
  })

  it('and gets it after the TV was loaded anew', () => {
    const party = evening(MINE)
    setHeld(party, [MINE.id])
    changeKey(party, 'g1', first(party).id, 2)
    // It has nothing now, so nobody has to send the old one.
    setHeld(party, [])
    expect(party.current).toBeNull()
    expect(first(party).media).toEqual(inKey(MINE, 2))
    expect(first(party).next).toBeUndefined()
  })

  it('of their own songs only, and never of a video', () => {
    const party = evening(JOSEPHINE)
    const song = first(party)
    const no = (error: string) => ({ ok: false, error })
    expect(changeKey(party, BEN.guestId, song.id, 1)).toEqual(no('not_allowed'))
    expect(changeKey(party, 'g1', song.id, 7)).toEqual(no('bad_message'))
    expect(changeKey(party, 'g1', song.id, '1')).toEqual(no('bad_message'))
    expect(song.next).toBeUndefined()
    const night = evening(VIDEO)
    const video = first(night).id
    expect(changeKey(night, 'g1', video, 1)).toEqual(no('bad_message'))
    expect(first(night).media).toEqual(VIDEO)
    // Sung meanwhile.
    expect(changeKey(night, 'g1', 'i99', 1)).toEqual(OK)
  })

  it('and it stays one song for the queue and the Played list', () => {
    const party = evening(JOSEPHINE)
    setHeld(party, [LOWER.id])
    changeKey(party, 'g1', first(party).id, -2)
    expect(checkCanAdd(party, 'g2', JOSEPHINE)).toEqual({
      ok: false,
      error: 'duplicate',
    })
    songEnded(party, TV, first(party).id)
    addSong(party, JOSEPHINE)
    songEnded(party, TV, first(party).id)
    expect(party.history.map((item) => item.media)).toEqual([JOSEPHINE])
  })

  it('and sings it again in the key they sang it in', () => {
    const party = evening(JOSEPHINE)
    setHeld(party, [LOWER.id])
    changeKey(party, 'g1', first(party).id, -2)
    changeKey(party, 'g1', first(party).id, 4)
    songEnded(party, TV, first(party).id)
    expect(party.history[0]).not.toHaveProperty('next')
    singAgain(party, ANA, party.history[0]?.id ?? '', 0)
    expect(party.current?.media).toEqual(LOWER)
  })
})
