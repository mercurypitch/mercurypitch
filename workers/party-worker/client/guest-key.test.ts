import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Media, PublicItem, PublicState } from '../src/protocol'
import { inKey } from '../src/song-key'
import { createKeys } from './guest-key'

const JOSEPHINE: Media = { kind: 'example', id: 'josephine' }
const MINE: Media = { kind: 'phone', id: 'sha-of-a-song' }

const item = (media: Media, more: Partial<PublicItem> = {}): PublicItem => ({
  id: 'i1',
  media,
  title: 'A song',
  by: '',
  guestId: 'g1',
  guestName: 'Ana',
  arrival: 'here',
  ...more,
})

const party = (...queue: PublicItem[]): PublicState =>
  ({ current: null, queue }) as unknown as PublicState

/** Lets go of what waits for a promise. */
const settle = () => vi.advanceTimersByTimeAsync(0)
const TAPPED_OUT = 1000

function setUp() {
  const sent: object[] = []
  const has: string[] = [MINE.id]
  /** The songs being worked out, with the end of each. */
  const jobs: {
    id: string
    tell: (ratio: number) => void
    stop: AbortSignal
    done: (problem?: string) => Promise<unknown>
  }[] = []
  let online = true
  const onChange = vi.fn()
  const keys = createKeys({
    send(message) {
      if (online) sent.push(message)
      return online
    },
    songIds: () => has,
    workOut: (id, tell, stop) =>
      new Promise((resolve) => {
        const done = (problem?: string) => {
          if (problem === undefined) has.push(id)
          resolve(problem ?? { id, title: '', bytes: 1 })
          return settle()
        }
        jobs.push({ id, tell, stop, done })
      }),
    onChange,
  })
  const goOffline = (isOff: boolean): void => {
    online = !isOff
  }
  return { keys, sent, has, jobs, goOffline, onChange }
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('window', globalThis)
})

describe('the key a singer wants', () => {
  it('is worked out once they stop tapping, and then told', async () => {
    const { keys, sent, jobs } = setUp()
    const song = item(JOSEPHINE)
    keys.follow(party(song))
    keys.tap(song, -1)
    keys.tap(song, -1)
    expect(keys.keyFor(song)).toBe(-2)
    expect(jobs).toEqual([])
    await vi.advanceTimersByTimeAsync(TAPPED_OUT)
    expect(jobs.map((job) => job.id)).toEqual(['josephine.key-2'])
    jobs[0]?.tell(0.4)
    expect(keys.line(song)).toBe('Changing the key, 40%')
    expect(sent).toEqual([])
    await jobs[0]?.done()
    expect(sent).toEqual([
      { t: 'have', songIds: [MINE.id, 'josephine.key-2'] },
      { t: 'key', itemId: 'i1', key: -2 },
    ])
    // Until the room says so too.
    expect(keys.keyFor(song)).toBe(-2)
    expect(keys.line(song)).toBe('Changing the key, 100%')
    const next = { id: 'josephine.key-2', arrival: 'coming' } as const
    const moving = item(JOSEPHINE, { next })
    keys.follow(party(moving))
    expect(keys.keyFor(moving)).toBe(-2)
    expect(keys.line(moving)).toBe('')
    const moved = item(inKey(JOSEPHINE, -2))
    keys.follow(party(moved))
    expect(keys.keyFor(moved)).toBe(-2)
  })

  it('takes no work when the phone has that version, or all have', async () => {
    const { keys, sent, jobs, has } = setUp()
    const own = item(inKey(MINE, -2))
    keys.follow(party(own))
    keys.tap(own, 1)
    keys.tap(own, 1)
    await vi.advanceTimersByTimeAsync(TAPPED_OUT)
    expect(sent).toEqual([
      { t: 'have', songIds: has },
      { t: 'key', itemId: 'i1', key: 0 },
    ])
    const example = item(inKey(JOSEPHINE, 1), { id: 'i2' })
    keys.follow(party(example))
    keys.tap(example, -1)
    await vi.advanceTimersByTimeAsync(TAPPED_OUT)
    expect(sent[sent.length - 1]).toEqual({ t: 'key', itemId: 'i2', key: 0 })
    expect(jobs).toEqual([])
  })

  it('drops the work on the last one when they tap on', async () => {
    const { keys, sent, jobs, onChange } = setUp()
    const song = item(MINE)
    keys.follow(party(song))
    keys.tap(song, -1)
    await vi.advanceTimersByTimeAsync(TAPPED_OUT)
    expect(jobs[0]?.stop.aborted).toBe(false)
    onChange.mockClear()
    keys.tap(song, -1)
    expect(onChange).toHaveBeenCalled()
    expect(keys.keyFor(song)).toBe(-2)
    expect(jobs[0]?.stop.aborted).toBe(true)
    await vi.advanceTimersByTimeAsync(TAPPED_OUT)
    // One at a time: a phone has only so much memory.
    expect(jobs).toHaveLength(1)
    jobs[0]?.tell(0.9)
    expect(keys.line(song)).toBe('Changing the key, 0%')
    await jobs[0]?.done('Dropped')
    expect(sent).toEqual([])
    expect(jobs[1]?.id).toBe(inKey(MINE, -2).id)
    expect(jobs[1]?.stop.aborted).toBe(false)
    await jobs[1]?.done()
    expect(sent).toHaveLength(2)
  })

  it('is dropped with its song', async () => {
    const { keys, jobs } = setUp()
    const song = item(MINE)
    keys.follow(party(song))
    keys.tap(song, -1)
    await vi.advanceTimersByTimeAsync(TAPPED_OUT)
    keys.follow(party(song, item(JOSEPHINE, { id: 'i2' })))
    expect(jobs[0]?.stop.aborted).toBe(false)
    keys.follow(party())
    expect(jobs[0]?.stop.aborted).toBe(true)
  })

  it('goes back to what it is without any work', async () => {
    const { keys, sent, jobs } = setUp()
    const song = item(MINE)
    keys.follow(party(song))
    keys.tap(song, 1)
    keys.tap(song, -1)
    await vi.advanceTimersByTimeAsync(TAPPED_OUT)
    expect(keys.line(song)).toBe('')
    expect(jobs.length + sent.length).toBe(0)
  })

  it('stops at six semitones', () => {
    const { keys } = setUp()
    const song = item(inKey(MINE, 5))
    keys.follow(party(song))
    for (let taps = 0; taps < 4; taps += 1) keys.tap(song, 1)
    expect(keys.keyFor(song)).toBe(6)
  })

  it('says what went wrong, and shows the key the song has', async () => {
    const { keys, jobs, sent } = setUp()
    const song = item(MINE)
    keys.follow(party(song))
    keys.tap(song, 1)
    await vi.advanceTimersByTimeAsync(TAPPED_OUT)
    await jobs[0]?.done('This phone couldn’t change the key.')
    expect(keys.line(song)).toBe('This phone couldn’t change the key.')
    expect(keys.keyFor(song)).toBe(0)
    expect(sent).toEqual([])
    keys.tap(song, 1)
    expect(keys.line(song)).toBe('Changing the key, 0%')
  })

  it('is told once the phone is back in the party', async () => {
    const { keys, jobs, sent, goOffline } = setUp()
    const song = item(MINE)
    keys.follow(party(song))
    keys.tap(song, 1)
    await vi.advanceTimersByTimeAsync(TAPPED_OUT)
    goOffline(true)
    await jobs[0]?.done()
    expect(sent).toEqual([])
    goOffline(false)
    keys.follow(party(song))
    expect(sent).toHaveLength(2)
    // Said once, not with every word of the room.
    keys.follow(party(song))
    expect(sent).toHaveLength(2)
    // The room may have missed it when the connection died just then.
    keys.sayAgain()
    expect(sent).toHaveLength(4)
  })

  it('is forgotten with its song', async () => {
    const { keys, jobs, sent } = setUp()
    const song = item(MINE)
    keys.follow(party(song))
    keys.tap(song, 1)
    await vi.advanceTimersByTimeAsync(TAPPED_OUT)
    keys.follow(party())
    await jobs[0]?.done()
    keys.sayAgain()
    expect(sent).toEqual([])
    expect(keys.keyFor(song)).toBe(0)
  })

  it('of the song on stage comes before that of one that waits', async () => {
    const { keys, jobs } = setUp()
    const later = item(JOSEPHINE, { id: 'i2' })
    const now = item(MINE)
    keys.follow({ ...party(later), current: now })
    keys.tap(later, 1)
    keys.tap(now, 1)
    await vi.advanceTimersByTimeAsync(TAPPED_OUT)
    await jobs[0]?.done()
    await jobs[1]?.done()
    expect(jobs.map((job) => job.id)).toEqual([
      inKey(MINE, 1).id,
      inKey(JOSEPHINE, 1).id,
    ])
  })
})
