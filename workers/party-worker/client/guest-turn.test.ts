import { beforeEach, describe, expect, it } from 'vitest'
import type { Arrival, PublicItem } from '../src/protocol'
import { phone } from './guest-state'
import { isFirst, myTurn, nextUp } from './guest-turn'

let seq = 0
const song = (guestId: string, arrival: Arrival = 'here'): PublicItem => {
  seq += 1
  return {
    id: `i${seq}`,
    media: { kind: 'youtube', id: `v${seq}` },
    title: 'A song',
    by: '',
    guestId,
    guestName: guestId,
    arrival,
  }
}

beforeEach(() => {
  phone.guestId = 'mia'
})

describe('how long until my next song', () => {
  it('counts the songs before it', () => {
    const mine = song('mia')
    expect(myTurn(null, [mine])).toEqual({
      line: 'You’re next',
      next: mine,
      top: mine,
    })
    expect(myTurn(null, [song('ben'), mine]).line).toBe('One song before yours')
    const later = myTurn(null, [song('ben'), song('ana'), mine])
    expect(later).toEqual({
      line: '2 songs before yours',
      next: null,
      top: null,
    })
  })

  it('says so when I’m on stage already', () => {
    const now = song('mia')
    expect(myTurn(now, [song('mia')]).line).toBe('You sing the next one too')
    expect(myTurn(now, [song('ben'), song('mia')]).line).toBe(
      'One song before your next one',
    )
  })

  it('says nothing without a song of mine', () => {
    const none = { line: '', next: null, top: null }
    expect(myTurn(null, [])).toEqual(none)
    expect(myTurn(song('mia'), [song('ben')])).toEqual(none)
  })

  it('counts no song on a phone that isn’t here, except on that phone', () => {
    const mine = song('mia')
    expect(myTurn(null, [song('ben', 'missing'), mine]).next).toBe(mine)
    const lost = song('mia', 'missing')
    expect(myTurn(null, [lost, song('ben')]).next).toBe(lost)
    // Somebody else's phone holds the song I'm to sing: I can't bring it.
    const theirs = { ...lost, addedBy: 'ana' }
    expect(myTurn(null, [theirs, song('ben')])).toMatchObject({
      line: '',
      next: null,
      top: theirs,
    })
    // On the phone that only brings it, it has no place either.
    phone.guestId = 'ana'
    expect(nextUp([theirs, mine])).toBe(mine)
  })

  it('is sure only when no phone in front may come back', () => {
    const mine = song('mia')
    expect(isFirst([mine, song('ben')], mine)).toBe(true)
    expect(isFirst([song('ben', 'refused'), mine], mine)).toBe(true)
    expect(isFirst([song('ben', 'missing'), mine], mine)).toBe(false)
  })

  it('counts no video that waits for YouTube', () => {
    const mine = song('mia')
    const queue = [song('ben', 'refused'), mine]
    expect(myTurn(null, queue)).toEqual({
      line: 'You’re next',
      next: mine,
      top: mine,
    })
    // Ben's is first in the queue all the same: he hears why it isn't next.
    phone.guestId = 'ben'
    expect(myTurn(null, queue)).toEqual({ line: '', next: null, top: queue[0] })
  })

  it('counts on to the one of mine that can play', () => {
    const video = song('mia', 'refused')
    const queue = [video, song('ben'), song('mia')]
    expect(myTurn(null, queue)).toEqual({
      line: 'One song before yours',
      next: null,
      top: video,
    })
  })
})
