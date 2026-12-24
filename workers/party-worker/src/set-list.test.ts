// ============================================================
// Party set list — the best and the loudest of a night
// ============================================================

import { describe, expect, it } from 'vitest'
import type { PublicPlayed } from './protocol'
import { bestOf, cheersLine, loudestOf, setListLine } from './set-list'

let seq = 0
const sung = (
  guestId: string,
  score: number | null,
  cheers?: number,
): PublicPlayed => {
  seq += 1
  return {
    id: `i${seq}`,
    media: { kind: 'youtube', id: `v${seq}` },
    title: 'A song',
    by: '',
    guestId,
    guestName: guestId,
    arrival: 'here',
    ended: 'sung',
    score,
    cheers,
  }
}

describe('a night', () => {
  it('has a best song when anybody was heard', () => {
    const first = sung('ana', 80)
    expect(bestOf([sung('ben', 60), first, sung('cy', 80)])?.id).toBe(first.id)
    expect(bestOf([sung('ben', null, 9)])).toBe(null)
  })

  it('has a loudest one when anybody cheered', () => {
    const first = sung('ana', null, 23)
    const songs = [sung('ben', 90), first, sung('cy', null, 23)]
    expect(loudestOf(songs)).toEqual({ ...first, cheers: 23 })
    expect(loudestOf([sung('ben', 90)])).toBe(null)
    expect(loudestOf([])).toBe(null)
  })

  it('in one line, with the cheers of all songs together', () => {
    const songs = [sung('ana', null, 23), sung('ben', 90), sung('ana', 70, 4)]
    expect(setListLine(songs)).toBe('3 songs, 2 singers, 27 cheers')
    expect(setListLine([sung('ben', 90)])).toBe('1 song, 1 singer')
    expect(cheersLine(1)).toBe('1 cheer')
  })
})
