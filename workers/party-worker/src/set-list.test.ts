// ============================================================
// Party set list — the best of a night, and who cheered
// ============================================================

import { describe, expect, it } from 'vitest'
import type { Cheers, PublicPlayed } from './protocol'
import { bestOf, cheersLine, fansOf, favouriteOf, playedNote, setListLine, sharesOf, } from './set-list'

let seq = 0
const sung = (
  guestId: string,
  score: number | null,
  cheers?: Cheers,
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
    expect(bestOf([sung('ben', null, { cy: 9 })])).toBe(null)
  })

  it('has a favourite when anybody cheered', () => {
    const first = sung('ana', null, { ben: 20, cy: 3 })
    const songs = [sung('ben', 90), first, sung('cy', null, { ana: 23 })]
    expect(favouriteOf(songs)).toBe(first)
    expect(favouriteOf([sung('ben', 90)])).toBe(null)
    expect(favouriteOf([])).toBe(null)
  })

  it('knows who cheered, the most first, and leaves out who didn’t', () => {
    const guests = ['ana', 'ben', 'cy', 'dee'].map((id) => ({
      id,
      name: id.toUpperCase(),
      isHost: false,
      online: true,
    }))
    const songs = [
      sung('ana', null, { ben: 2, cy: 3 }),
      sung('ben', 70, { cy: 1, ana: 1 }),
      sung('cy', null),
    ]
    expect(fansOf(songs, guests)).toEqual([
      { guestId: 'cy', guestName: 'CY', count: 4 },
      { guestId: 'ben', guestName: 'BEN', count: 2 },
      { guestId: 'ana', guestName: 'ANA', count: 1 },
    ])
  })

  it('in one line, with the cheers of all songs together', () => {
    const songs = [
      sung('ana', null, { ben: 20, cy: 3 }),
      sung('ben', 90),
      sung('ana', 70, { cy: 4 }),
    ]
    // A number and its noun stay together at the end of a line.
    expect(setListLine(songs)).toBe(
      '3\u00a0songs, 2\u00a0singers, 27\u00a0cheers',
    )
    expect(setListLine([sung('ben', 90)])).toBe('1\u00a0song, 1\u00a0singer')
    expect(cheersLine(1)).toBe('1\u00a0cheer')
  })

  it('says Not scored in a phone list for our own unscored songs, not for videos', () => {
    const ours = (
      score: number | null,
      cheers?: Cheers,
      ended: PublicPlayed['ended'] = 'sung',
    ): PublicPlayed => ({
      ...sung('ana', score, cheers),
      media: { kind: 'example', id: 'one' },
      ended,
    })
    expect(playedNote(ours(null))).toBe(' · Not scored')
    expect(playedNote(ours(null, { ben: 3 }))).toBe(
      ' · Not scored, 3\u00a0cheers',
    )
    expect(playedNote(ours(0))).toBe(' · 0% of the notes')
    expect(playedNote(ours(92, { ben: 1 }))).toBe(
      ' · 92% of the notes, 1\u00a0cheer',
    )
    expect(playedNote(ours(null, undefined, 'skipped'))).toBe(' · Skipped')
    expect(playedNote(sung('ana', null))).toBe('')
    expect(playedNote(sung('ana', null, { ben: 2 }))).toBe(' · 2\u00a0cheers')
  })
})

describe('the lights of those who cheered', () => {
  const fan = (guestId: string, count: number) => ({ guestId, count })
  const has = (line: readonly string[], guestId: string): number =>
    line.filter((one) => one === guestId).length

  it('are one for each cheer when there were few', () => {
    expect(sharesOf([fan('ana', 2), fan('ben', 1)], 8)).toHaveLength(3)
    expect(sharesOf([], 8)).toEqual([])
  })

  it('are more for those who cheered more, and one for everybody', () => {
    const line = sharesOf([fan('ana', 60), fan('ben', 20), fan('cy', 1)], 14)
    expect(line).toHaveLength(14)
    expect(has(line, 'cy')).toBe(1)
    expect(has(line, 'ana')).toBeGreaterThan(2 * has(line, 'ben'))
    // All of them come early on, not one after the other.
    expect(new Set(line.slice(0, 3)).size).toBe(3)
  })
})
