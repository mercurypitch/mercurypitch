// ============================================================
// Party phone songs — which of the TV's tries a phone answers
// ============================================================

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { onAnswer, onWant, openSong } from './guest-songs'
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
const module = {
  open: async () => ({ ok: false, problem: 'not_a_song' }),
  send,
} as unknown as PhoneSongsModule
const toRoom = vi.fn(() => true)

beforeEach(async () => {
  vi.clearAllMocks()
  vi.stubGlobal('window', { PartyPhoneSongs: module })
  phone.send = toRoom
  await openSong({} as File)
})
afterEach(() => {
  vi.unstubAllGlobals()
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
