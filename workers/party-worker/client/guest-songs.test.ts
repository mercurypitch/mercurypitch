// ============================================================
// Party phone songs — which of the TV's tries a phone answers
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Arrival, Media, PublicItem, PublicState } from '../src/protocol'
import { bringBack, moveSong, needsPicking, onAnswer, onWant, openSong, retry, sendAgain, tripText, } from './guest-songs'
import { phone } from './guest-state'
import type { PhoneSongsModule, SendingEvents } from './phone-songs-api'

vi.mock('./common', async (original) => ({
  ...(await original<object>()),
  loadScript: () => Promise.resolve(),
}))

/** The song reader, which would connect to the TV. */
const link = { onAnswer: vi.fn(), stop: vi.fn() }
const send = vi.fn(
  (_songId: string, _events: SendingEvents, _relay: unknown) => link,
)
/** The songs it can send. */
const has: string[] = []
const take = vi.fn()
const module = {
  open: async () => ({ ok: false, problem: 'not_a_song' }),
  songIds: () => has,
  take,
  send,
} as unknown as PhoneSongsModule
const toRoom = vi.fn((_message: object) => true)

beforeEach(async () => {
  vi.clearAllMocks()
  has.length = 0
  vi.stubGlobal('window', { PartyPhoneSongs: module })
  phone.send = toRoom
  await openSong({} as File)
})
afterEach(() => {
  vi.unstubAllGlobals()
})

const item = (
  media: Media,
  arrival: Arrival,
  next?: PublicItem['next'],
): PublicItem => ({
  id: `item-${media.id}`,
  media,
  title: 'A song',
  by: '',
  guestId: 'me',
  guestName: 'Ana',
  arrival,
  next,
})
const settle = () => new Promise((resolve) => setTimeout(resolve))
const inParty = (current: PublicItem | null, ...queue: PublicItem[]): void => {
  phone.guestId = 'me'
  phone.party = { current, queue, tvOnline: true } as unknown as PublicState
}

describe('a song that is worked out in another key', () => {
  it('can be dropped, and says in words what went wrong', async () => {
    take.mockResolvedValue({ ok: false, problem: 'not_moved' })
    const tell = vi.fn()
    const { signal } = new AbortController()
    expect(await moveSong('josephine.key-2', tell, signal)).toBe(
      'This phone couldn’t change the key.',
    )
    expect(take).toHaveBeenCalledExactlyOnceWith(
      'josephine.key-2',
      tell,
      signal,
    )
  })
})

describe('a phone that has lost its songs with its page', () => {
  const FILE: Media = { kind: 'phone', id: 'from-a-file' }
  const MOVED: Media = { kind: 'phone', id: 'josephine.key-2' }

  beforeEach(() => {
    take.mockImplementation(async (id: string) => {
      has.push(id)
      return { ok: true, song: { id, title: '', bytes: 1 } }
    })
  })

  it('works out again what it had moved to another key', async () => {
    inParty(null, item(MOVED, 'missing'))
    bringBack()
    await settle()
    expect(take.mock.calls.map(([id]) => id)).toEqual([MOVED.id])
    expect(toRoom).toHaveBeenCalledWith({ t: 'have', songIds: [MOVED.id] })
  })

  it('does so for the song on stage, and for a key it is moving to', async () => {
    const next = { id: 'josephine.key3', arrival: 'missing' } as const
    inParty(item({ kind: 'example', id: 'josephine' }, 'here', next))
    bringBack()
    await settle()
    expect(take.mock.calls.map(([id]) => id)).toEqual(['josephine.key3'])
  })

  it('needs the file of a song that came from one', async () => {
    const moved = item({ kind: 'phone', id: 'from-a-file.key1' }, 'missing')
    inParty(null, moved)
    bringBack()
    await settle()
    expect(take).not.toHaveBeenCalled()
    expect(needsPicking(moved)).toBe(true)
    // Picked again: the original is enough.
    has.push(FILE.id)
    bringBack()
    await settle()
    expect(take.mock.calls.map(([id]) => id)).toEqual(['from-a-file.key1'])
  })

  it('tries once, and again when its singer says so or it is back', async () => {
    take.mockResolvedValue({ ok: false, problem: 'not_fetched' })
    const moved = item(MOVED, 'missing')
    inParty(null, moved)
    bringBack()
    await settle()
    bringBack()
    await settle()
    expect(take).toHaveBeenCalledTimes(1)
    expect([tripText(moved), needsPicking(moved)]).toEqual([
      'Couldn’t get it ready',
      false,
    ])
    retry(moved.id)
    bringBack()
    await settle()
    expect(take).toHaveBeenCalledTimes(2)
    sendAgain()
    bringBack()
    await settle()
    expect(take).toHaveBeenCalledTimes(3)
  })

  it('has a song sent again in the key it is moving to', () => {
    has.push(MOVED.id)
    const next = { id: MOVED.id, arrival: 'coming' } as const
    inParty(item({ kind: 'example', id: 'josephine' }, 'here', next))
    sendAgain()
    expect(toRoom.mock.calls).toEqual([
      [{ t: 'retry', itemId: 'item-josephine' }],
    ])
  })
})

describe('a phone the TV asks for a song', () => {
  it('says which try its offer is for, and takes only the answer to that', () => {
    onWant('a', 'song-a', null, 4)
    const [, events] = send.mock.calls[0]
    events.onSignal('offer')
    expect(toRoom).toHaveBeenCalledWith({
      t: 'signal',
      itemId: 'a',
      n: 4,
      sdp: 'offer',
    })
    onAnswer('b', 'about another song', 4)
    onAnswer('a', 'to the try before', 3)
    expect(link.onAnswer).not.toHaveBeenCalled()
    onAnswer('a', 'answer', 4)
    expect(link.onAnswer.mock.calls).toEqual([['answer']])
  })

  it('hangs up when it is asked again, and passes the relay on', () => {
    const relay = [{ urls: ['turn:relay.test'] }]
    onWant('a', 'song-a', null, 1)
    link.stop.mockClear()
    onWant('a', 'song-a', relay, 2)
    expect(link.stop).toHaveBeenCalledTimes(1)
    expect(send.mock.lastCall?.[2]).toBe(relay)
  })
})
