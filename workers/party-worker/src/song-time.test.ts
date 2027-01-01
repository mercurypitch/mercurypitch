import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { publicTime, saidTime, timeAfter } from './song-time'
import { openRoom } from './testing/fake-room'

const SONG = { itemId: 'i1', atMs: 30_000, ofMs: 200_000, runs: true }

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

describe('where the song on stage stands', () => {
  it('goes on while it sounds, stands while it doesn’t, and ends at its end', () => {
    expect(timeAfter(SONG, 5_000)).toBe(35_000)
    expect(timeAfter({ ...SONG, runs: false }, 5_000)).toBe(30_000)
    expect(timeAfter(SONG, 900_000)).toBe(200_000)
    // Clocks are set back now and then.
    expect(timeAfter(SONG, -5_000)).toBe(30_000)
  })

  it('takes no word that can’t be a song’s time', () => {
    expect(saidTime(SONG, 7)).toEqual({ ...SONG, since: 7 })
    expect(saidTime({ ...SONG, atMs: 999_999 }, 7)?.atMs).toBe(200_000)
    const wrong = [
      { itemId: 5 },
      { atMs: -1 },
      { atMs: '30' },
      { ofMs: 0 },
      { ofMs: NaN },
      // Infinity in JSON.
      { ofMs: null },
      { ofMs: 1e12 },
    ]
    for (const part of wrong)
      expect(saidTime({ ...SONG, ...part }, 7)).toBeUndefined()
  })

  it('is told for the song on stage only', () => {
    const said = [{ ...SONG, since: 1_000 }]
    expect(publicTime(said, 'i1', 3_500)).toEqual({
      atMs: 32_500,
      ofMs: 200_000,
      runs: true,
    })
    expect(publicTime(said, 'i2', 3_500)).toBeUndefined()
    expect(publicTime(said, undefined, 3_500)).toBeUndefined()
    expect(publicTime([], 'i1', 3_500)).toBeUndefined()
  })
})

describe('the song’s time in a party', () => {
  async function onStage() {
    const party = await openRoom()
    const tv = await party.tv()
    const ana = await party.guest('Ana')
    await party.say(ana, { t: 'addExample', songId: 'josephine', req: 1 })
    return { party, tv, ana, itemId: tv.state().current!.id }
  }

  it('reaches every phone, also one that joins in the middle', async () => {
    const { party, tv, ana, itemId } = await onStage()
    expect(ana.state().songTime).toBeUndefined()
    await party.say(tv, { ...SONG, t: 'songTime', itemId })
    expect(ana.state().songTime).toEqual({
      atMs: 30_000,
      ofMs: 200_000,
      runs: true,
    })
    vi.advanceTimersByTime(12_000)
    const ben = await party.guest('Ben')
    expect(ben.state().songTime?.atMs).toBe(42_000)
  })

  it('is the TV’s word alone, and gone with the song', async () => {
    const { party, tv, ana, itemId } = await onStage()
    await party.say(ana, { ...SONG, t: 'songTime', itemId })
    expect(ana.state().songTime).toBeUndefined()
    await party.say(tv, { ...SONG, t: 'songTime', itemId })
    await party.say(ana, {
      t: 'addExample',
      songId: 'goodbye-to-spring',
      req: 2,
    })
    await party.say(tv, { t: 'skip', itemId })
    expect(ana.state().current?.id).not.toBe(itemId)
    expect(ana.state().songTime).toBeUndefined()
  })
})
