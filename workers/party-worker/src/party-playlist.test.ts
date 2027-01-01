import { describe, expect, it } from 'vitest'
import { assignSinger, createParty, joinGuest, renameGuest, setHeld, } from './party-core'
import { addPlaylistItems, applyPlaylistMessage } from './party-playlist'
import { toPublicState } from './party-public'

function makeTrack(
  id: string,
  title: string,
  singerName?: string,
  unassigned?: boolean,
) {
  return {
    song: { media: { kind: 'phone' as const, id }, title, by: '' },
    ...(singerName !== undefined ? { singerName } : {}),
    ...(unassigned === true ? { unassigned: true } : {}),
  }
}

describe('party-playlist', () => {
  it('appends and replaces in order, matches existing guests, and auto-claims on join', () => {
    const party = createParty('ABCD2345', 'host-tok', 'tv-tok', 1000)
    const host = joinGuest(party, 'secret-host-123456', 'Maff', true)
    const maja = joinGuest(party, 'secret-maja-123456', 'Maja', false)
    expect(host.ok && maja.ok).toBe(true)
    if (!host.ok || !maja.ok) return

    const res = addPlaylistItems(
      party,
      host.guest.id,
      {
        name: 'Friday Night Rock',
        mode: 'append',
        tracks: [
          makeTrack('song-hash-1', 'Song One', 'maja'),
          makeTrack('song-hash-2', 'Song Two', 'Marko'),
          makeTrack('song-hash-3', 'Song Three', undefined, true),
        ],
      },
      2000,
    )
    expect(res).toEqual({
      ok: true,
      added: 3,
      skipped: 0,
      title: 'Friday Night Rock (3 songs)',
    })
    expect(party.queue).toHaveLength(3)
    expect(party.queue[0].guestId).toBe(maja.guest.id)
    expect(party.queue[0].addedBy).toBe(host.guest.id)
    expect(party.queue[1].guestId).toBe(host.guest.id)
    expect(party.queue[1].singerLabel).toBe('Marko')
    expect(party.queue[2].unassigned).toBe(true)

    const pub1 = toPublicState(party, {
      tvOnline: true,
      tvReady: true,
      tvBehind: false,
      tvReceives: true,
      online: new Set([host.guest.id, maja.guest.id]),
      sendable: new Set(['song-hash-1']),
    })
    expect(pub1.queue[1].guestName).toBe('Marko')
    expect(pub1.queue[2].guestName).toBe('Unassigned')
    // The phone app goes by the mark and writes its own word.
    expect(pub1.queue[2].unassigned).toBe(true)
    expect(pub1.queue[2].unassigned).toBe(true)

    // When Marko joins later, his named song auto-binds while preserving host as uploader.
    const marko = joinGuest(party, 'secret-marko-123456', 'Marko', false)
    expect(marko.ok).toBe(true)
    if (!marko.ok) return
    expect(party.queue[1].guestId).toBe(marko.guest.id)
    expect(party.queue[1].addedBy).toBe(host.guest.id)
    expect(party.queue[1].singerLabel).toBeUndefined()

    // Host assigns unassigned song to themselves: clears unassigned flag.
    assignSinger(
      party,
      { kind: 'guest', guestId: host.guest.id },
      party.queue[2].id,
      host.guest.id,
    )
    expect(party.queue[2].unassigned).toBeUndefined()

    // Replace clears waiting queue while keeping order.
    setHeld(party, ['song-hash-9'])
    const rep = addPlaylistItems(
      party,
      host.guest.id,
      {
        name: 'Cro 90s',
        mode: 'replace',
        tracks: [makeTrack('song-hash-9', 'Lutka za bal')],
      },
      3000,
    )
    expect(rep.ok).toBe(true)
    expect(party.current?.title).toBe('Lutka za bal')
    expect(party.queue).toHaveLength(0)
  })

  it('blocks non-host replace and guest limit overflow', () => {
    const party = createParty('ABCD2345', 'host-tok', 'tv-tok', 1000)
    joinGuest(party, 'secret-host-123456', 'Maff', true)
    const guest = joinGuest(party, 'secret-guest-12345', 'Ivan', false)
    expect(guest.ok).toBe(true)
    if (!guest.ok) return

    const rep = applyPlaylistMessage(
      party,
      guest.guest.id,
      {
        t: 'addPlaylist',
        name: 'Test',
        mode: 'replace',
        tracks: [{ song: { id: 'song-hash-1', title: 'A', bytes: 1000 } }],
        req: 1,
      },
      true,
      2000,
    )
    expect(rep).toEqual({ ok: false, error: 'not_allowed' })

    const many = applyPlaylistMessage(
      party,
      guest.guest.id,
      {
        t: 'addPlaylist',
        name: 'Too Big',
        mode: 'append',
        tracks: [
          { song: { id: 'song-hash-1', title: 'A', bytes: 1000 } },
          { song: { id: 'song-hash-2', title: 'B', bytes: 1000 } },
          { song: { id: 'song-hash-3', title: 'C', bytes: 1000 } },
          { song: { id: 'song-hash-4', title: 'D', bytes: 1000 } },
        ],
        req: 2,
      },
      true,
      2000,
    )
    expect(many).toEqual({ ok: false, error: 'guest_limit' })
  })

  it('auto-claims named songs on rename and preserves queue if replace fails', () => {
    const party = createParty('ABCD2345', 'host-tok', 'tv-tok', 1000)
    const host = joinGuest(party, 'secret-host-123456', 'Maff', true)
    const friend = joinGuest(party, 'secret-friend-12345', 'Guest 2', false)
    expect(host.ok && friend.ok).toBe(true)
    if (!host.ok || !friend.ok) return

    setHeld(party, ['song-hash-1'])
    const added = addPlaylistItems(
      party,
      host.guest.id,
      {
        name: 'Warmup',
        mode: 'append',
        tracks: [
          makeTrack('song-hash-1', 'Opening'),
          makeTrack('song-hash-2', 'Ballad', 'Ivana'),
        ],
      },
      2000,
    )
    expect(added.ok).toBe(true)
    expect(party.current?.title).toBe('Opening')
    expect(party.queue).toHaveLength(1)
    expect(party.queue[0].singerLabel).toBe('Ivana')

    // Renaming claims Ivana's planned song cleanly.
    renameGuest(party, friend.guest.id, 'Ivana')
    expect(party.queue[0].guestId).toBe(friend.guest.id)
    expect(party.queue[0].singerLabel).toBeUndefined()

    // Failed replace (only track duplicates current song) must NOT wipe existing queue.
    const badReplace = addPlaylistItems(
      party,
      host.guest.id,
      {
        name: 'Duplicate',
        mode: 'replace',
        tracks: [makeTrack('song-hash-1', 'Opening')],
      },
      3000,
    )
    expect(badReplace).toEqual({ ok: false, error: 'duplicate' })
    expect(party.queue).toHaveLength(1)
    expect(party.queue[0].title).toBe('Ballad')
  })
})
