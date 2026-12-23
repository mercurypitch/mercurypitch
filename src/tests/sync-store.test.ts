// The store's own state machine, with the peer faked so the callbacks
// can be fired in the orders that actually happen on real devices —
// including the ones that only show up when somebody is slow walking
// across a room with a tablet.

import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { SyncPeerCallbacks } from '@/lib/sync/sync-peer'

const peerMock = vi.hoisted(() => ({
  handlers: null as SyncPeerCallbacks | null,
  /** How many peers were made. Only the newest one's signaling answers. */
  made: 0,
  roomId: 'ABCD2345' as string | null,
  peerId: 'peer-1' as string | null,
  connection: { getStats: async () => new Map() } as unknown,
  createRoom: vi.fn(() => Promise.resolve()),
  joinRoom: vi.fn(() => Promise.resolve()),
  leaveRoom: vi.fn(() => Promise.resolve()),
  dispose: vi.fn(),
  sendControl: vi.fn(),
  // Nullable at the declaration because one refusal path is "there is no
  // channel at all", and a mock narrowed to the happy shape cannot say so.
  channelTo: vi.fn((): { readyState: string } | null => ({
    readyState: 'open',
  })),
}))

vi.mock('@/lib/sync/sync-peer', () => ({
  createSyncPeer: (cb: SyncPeerCallbacks) => {
    peerMock.handlers = cb
    peerMock.made += 1
    const mine = peerMock.made
    return {
      createRoom: peerMock.createRoom,
      joinRoom: peerMock.joinRoom,
      leaveRoom: peerMock.leaveRoom,
      dispose: peerMock.dispose,
      sendControl: peerMock.sendControl,
      channelTo: peerMock.channelTo,
      connectionTo: () => peerMock.connection,
      getRoomId: () => (mine === peerMock.made ? peerMock.roomId : null),
      getPeerId: () => (mine === peerMock.made ? peerMock.peerId : null),
    }
  },
}))

const route = vi.hoisted(() => ({
  awaitDirectRoute: vi.fn(() => Promise.resolve('direct' as string)),
}))
vi.mock('@/lib/jam/jam-song-transfer', () => route)

const bundle = vi.hoisted(() => ({
  // Typed with its real first argument so the queue tests can assert the
  // ORDER songs were packed in, which is the whole point of a queue.
  buildPortableBundle: vi.fn((_sessionId: string, _opts?: unknown) =>
    Promise.resolve({
      manifest: { song: { quality: 'portable' }, parts: [{ bytes: 10 }] },
    }),
  ),
  importPortableBundle: vi.fn(() => Promise.resolve()),
}))
vi.mock('@/db/services/portable-bundle-service', () => bundle)

const uvr = vi.hoisted(() => ({
  session: { id: 's1', fileHash: 'hash-1' } as
    | Record<string, unknown>
    | undefined,
  /** Set by the queue tests, which need the ids to be told apart. */
  byId: null as Record<string, Record<string, unknown>> | null,
  /** The whole library, for the hello's hash announcement. */
  all: [] as Record<string, unknown>[],
}))
vi.mock('@/stores/uvr-store', () => ({
  getUvrSession: (id: string) => uvr.byId?.[id] ?? uvr.session,
  getAllUvrSessions: () => uvr.all,
  initSessionStore: () => Promise.resolve(),
}))

const notes = vi.hoisted(() => ({ showNotification: vi.fn() }))
vi.mock('@/stores/notifications-store', () => notes)

const wake = vi.hoisted(() => ({
  enable: vi.fn(() => Promise.resolve()),
  disable: vi.fn(() => Promise.resolve()),
}))
vi.mock('@/lib/platform', () => ({ platform: { keepAwake: wake } }))

const storage = vi.hoisted(() => ({
  estimate: { quota: 1e9, usage: 0 } as { quota: number; usage: number } | null,
}))
vi.mock('@/db/durable-write', () => ({
  storageEstimate: () => Promise.resolve(storage.estimate),
}))
vi.mock('@/db/persistent-storage', () => ({
  requestPersistentStorage: () => Promise.resolve(true),
}))

import { clearFinishedTransfers, enqueueSongs, estimatePackedBytes, sendSongToPeer, startSyncReceive, startSyncSend, stopQueue, stopSync, syncBusy, syncError, syncOwnRoom, syncPeerLabel, syncPeerRoom, syncPeerSongs, syncQueue, syncRole, syncRoomId, syncState, syncTransfers, } from '@/stores/sync-store'
import { closeSyncModal, openSyncModal, syncSummary, syncSummaryLabel, } from '@/stores/sync-ui-store'
import type { UvrSession } from '@/stores/uvr-store'

/** Drive the store to a live room with a connected peer. */
async function connect(): Promise<void> {
  await startSyncReceive()
  peerMock.handlers?.onChannelReady('peer-1', 'Computer')
}

beforeEach(async () => {
  vi.clearAllMocks()
  vi.useRealTimers()
  stopSync()
  peerMock.roomId = 'ABCD2345'
  peerMock.peerId = 'peer-1'
  uvr.session = { id: 's1', fileHash: 'hash-1' }
  uvr.byId = null
  uvr.all = []
  storage.estimate = { quota: 1e9, usage: 0 }
  route.awaitDirectRoute.mockResolvedValue('direct')
  // `clearAllMocks` forgets calls but keeps implementations, so anything
  // a test points at a different answer has to be pointed back by hand.
  peerMock.connection = { getStats: async () => new Map() }
  peerMock.channelTo.mockReturnValue({ readyState: 'open' })
})

describe('waiting for the other device', () => {
  it('gives up only after half a minute', async () => {
    vi.useFakeTimers()
    await startSyncReceive()
    vi.advanceTimersByTime(25_000)
    // Twenty seconds was long enough to accuse somebody of mistyping a
    // code while they were still walking to the other device.
    expect(syncError()).toBeNull()
    vi.advanceTimersByTime(6_000)
    expect(syncError()).toContain('No device joined')
    vi.useRealTimers()
  })

  it('takes the warning back when a device does join', async () => {
    vi.useFakeTimers()
    await startSyncReceive()
    vi.advanceTimersByTime(31_000)
    expect(syncError()).toContain('No device joined')

    peerMock.handlers?.onChannelReady('peer-1', 'Computer')

    // The reported symptom: a green "Connected to Computer" chip sitting
    // directly under a red "nobody joined with that code" warning.
    expect(syncState()).toBe('connected')
    expect(syncError()).toBeNull()
    vi.useRealTimers()
  })

  it('does not swallow a real failure when a device reconnects', async () => {
    vi.useFakeTimers()
    await startSyncReceive()
    // A transfer that failed on its own terms is still worth reading
    // after the far device comes back, so only the waiting warning is
    // retracted — not whatever else is on screen.
    peerMock.handlers?.onError('The song could not be saved.')
    peerMock.handlers?.onChannelReady('peer-1', 'Computer')
    expect(syncError()).toBe('The song could not be saved.')
    vi.useRealTimers()
  })

  it('puts the clock back on when the peer leaves again', async () => {
    vi.useFakeTimers()
    await connect()
    peerMock.handlers?.onPeerLeft('peer-1')
    expect(syncState()).toBe('waiting')
    // Without re-arming, a device that connects, drops and never returns
    // leaves the modal waiting with no deadline behind it.
    vi.advanceTimersByTime(31_000)
    expect(syncError()).not.toBeNull()
    vi.useRealTimers()
  })

  it('stops blaming the code once a device has used it', async () => {
    vi.useFakeTimers()
    await connect()
    peerMock.handlers?.onPeerLeft('peer-1')
    vi.advanceTimersByTime(31_000)
    // A device connected, so the code was right. Telling somebody to go
    // and re-check it sends them to look at the one thing known to be
    // fine — the same class of mistake as blaming Wi-Fi for a route that
    // had simply not been chosen yet.
    expect(syncError()).toContain('has not come back')
    expect(syncError()).not.toContain('Check the code')
    vi.useRealTimers()
  })

  it('takes the come-back warning back too', async () => {
    vi.useFakeTimers()
    await connect()
    peerMock.handlers?.onPeerLeft('peer-1')
    vi.advanceTimersByTime(31_000)
    peerMock.handlers?.onChannelReady('peer-2', 'Tablet')
    expect(syncError()).toBeNull()
    vi.useRealTimers()
  })
})

/** A session big enough that the pre-pack room check has something to bite on. */
const bigSong = {
  id: 's1',
  fileHash: 'hash-1',
  outputs: { vocal: {}, instrumental: {} },
  stemMeta: {
    vocal: { duration: 200, size: 5e6 },
    instrumental: { duration: 200, size: 5e6 },
  },
}

/** The control frames this device put on the wire, in order. */
function framesSent(): { type: string; message?: string }[] {
  return peerMock.sendControl.mock.calls.map(
    (call) => call[1] as { type: string; message?: string },
  )
}

describe('what the far device said about itself', () => {
  it('forgets it when the session ends', async () => {
    await connect()
    peerMock.handlers?.onControl('peer-1', {
      type: 'sync-hello',
      label: 'Living room TV',
      freeBytes: 1e6,
      quota: 16e6,
    })
    expect(syncPeerRoom()?.freeBytes).toBe(1e6)

    stopSync()
    // A reading about a device that is no longer on the other end.
    // `onPeerLeft` already cleared this; ending the whole session did not.
    expect(syncPeerRoom()).toBeNull()
  })

  it('does not judge the next device by the last one', async () => {
    uvr.session = bigSong
    await connect()
    peerMock.handlers?.onControl('peer-1', {
      type: 'sync-hello',
      label: 'Living room TV',
      freeBytes: 1e6,
      quota: 16e6,
    })

    // Close, then pair with something roomier. Its own hello has not
    // landed yet — which is exactly the window the stale figure survived
    // into, marking every song "too big for that device" and refusing the
    // send against a TV that had already gone.
    stopSync()
    await connect()
    await sendSongToPeer('s1')

    // It got as far as packing, which is the claim: the pre-pack room
    // check no longer had a dead device's figure to refuse against. (The
    // transfer still ends unhappily here — the fake channel cannot carry
    // the real wire protocol — but not for the reason under test.)
    expect(bundle.buildPortableBundle).toHaveBeenCalled()
    expect(syncTransfers()[0]?.message).not.toContain('free')
  })
})

/** The smallest manifest `isReadableManifest` will accept. */
const manifest = {
  format: 'mercurypitch-song',
  version: 1,
  song: { fileHash: 'hash-2', title: 'Far Song', quality: 'portable' },
  parts: [{ id: 'stem:vocal', bytes: 100, sha256: 'abc', mime: 'audio/mp4' }],
}

/** The far device announcing it is packing `manifest`'s song. */
const preparing = {
  type: 'sync-preparing',
  fileHash: 'hash-2',
  title: 'Far Song',
}

describe('the room a device has, said again', () => {
  const room = (freeBytes: unknown) => ({
    type: 'sync-room',
    freeBytes,
    quota: 16e6,
  })
  const roomsSaid = () =>
    framesSent().filter((frame) => frame.type === 'sync-room')

  it('REQ-SYNC-038: takes a song once the far device has made room for it', async () => {
    uvr.session = bigSong
    await connect()
    peerMock.handlers?.onControl('peer-1', {
      type: 'sync-hello',
      label: 'Living room TV',
      freeBytes: 1e6,
      quota: 16e6,
    })
    await sendSongToPeer('s1')
    expect(bundle.buildPortableBundle).not.toHaveBeenCalled()
    expect(syncTransfers()[0]?.message).toContain(
      'Free some space over there and try again.',
    )

    // Which the person did. What the hello said is no longer so.
    peerMock.handlers?.onControl('peer-1', room(12e6))
    await sendSongToPeer('s1')
    expect(bundle.buildPortableBundle).toHaveBeenCalledTimes(1)
  })

  it('believes nothing that is not a number', async () => {
    await connect()
    peerMock.handlers?.onControl('peer-1', room(3e6))
    for (const said of [undefined, null, '9000000', NaN]) {
      peerMock.handlers?.onControl('peer-1', room(said))
    }
    expect(syncPeerRoom()).toEqual({ freeBytes: 3e6, quota: 16e6 })
  })

  it('REQ-SYNC-038: says its own while the pair is up, the dialog open or not', async () => {
    vi.useFakeTimers()
    await connect()
    await vi.advanceTimersByTimeAsync(0)
    peerMock.sendControl.mockClear()

    storage.estimate = { quota: 16e6, usage: 4e6 }
    await vi.advanceTimersByTimeAsync(10_000)
    // A tenth of the allowance is kept back, as in the hello.
    expect(roomsSaid()).toEqual([room(10.4e6)])
    expect(syncOwnRoom()).toEqual({ freeBytes: 10.4e6, quota: 16e6 })

    // A browser that will not say has said nothing, and not "none".
    storage.estimate = null
    await vi.advanceTimersByTimeAsync(10_000)
    expect(roomsSaid()).toHaveLength(1)

    storage.estimate = { quota: 16e6, usage: 0 }
    stopSync()
    await vi.advanceTimersByTimeAsync(30_000)
    expect(roomsSaid()).toHaveLength(1)
  })
})

describe('telling the receiver a song is being packed', () => {
  it('announces before it starts packing, not after', async () => {
    uvr.session = bigSong
    let announcedFirst = false
    bundle.buildPortableBundle.mockImplementationOnce(() => {
      announcedFirst = framesSent().some((m) => m.type === 'sync-preparing')
      return Promise.resolve({
        manifest: { song: { quality: 'portable' }, parts: [{ bytes: 10 }] },
      })
    })

    await connect()
    await sendSongToPeer('s1')

    // The whole point: the far device hears about the song at the start of
    // the minute of encoding, not at the end of it.
    expect(announcedFirst).toBe(true)
  })

  it('promises nothing when it refuses before packing', async () => {
    route.awaitDirectRoute.mockResolvedValue('relayed')
    await connect()
    await sendSongToPeer('s1')

    // A refusal that costs the far device nothing should not first tell it
    // to expect something.
    expect(framesSent().some((m) => m.type === 'sync-preparing')).toBe(false)
  })

  it('retracts the promise when packing throws', async () => {
    uvr.session = bigSong
    bundle.buildPortableBundle.mockRejectedValueOnce(new Error('Out of memory'))

    await connect()
    await sendSongToPeer('s1')

    const cancelled = framesSent().find((m) => m.type === 'sync-cancelled')
    expect(cancelled?.message).toBe('Out of memory')
  })

  it('shows the far device working, without inventing a percentage', async () => {
    await connect()
    peerMock.handlers?.onControl('peer-1', {
      ...preparing,
      estimatedBytes: 9_000_000,
    })

    const row = syncTransfers()[0]
    expect(syncTransfers()).toHaveLength(1)
    expect(row?.status).toBe('preparing')
    expect(row?.direction).toBe('in')
    expect(row?.title).toBe('Far Song')
  })

  it('replaces that row with the transfer rather than adding a second', async () => {
    await connect()
    peerMock.handlers?.onControl('peer-1', preparing)
    peerMock.handlers?.onControl('peer-1', { type: 'sync-offer', manifest })

    // One song, one row, further along — not "being prepared" sitting
    // above "receiving" for the same thing.
    expect(syncTransfers()).toHaveLength(1)
    expect(syncTransfers()[0]?.status).toBe('transferring')
  })

  it('ends the row when the far device gives up', async () => {
    await connect()
    peerMock.handlers?.onControl('peer-1', preparing)
    peerMock.handlers?.onControl('peer-1', {
      type: 'sync-cancelled',
      fileHash: 'hash-2',
      message: 'The song could not be packed.',
    })

    expect(syncTransfers()[0]?.status).toBe('failed')
    expect(syncTransfers()[0]?.message).toBe('The song could not be packed.')
  })

  it('does not let a late cancellation undo a song already moving', async () => {
    await connect()
    peerMock.handlers?.onControl('peer-1', preparing)
    peerMock.handlers?.onControl('peer-1', { type: 'sync-offer', manifest })
    peerMock.handlers?.onControl('peer-1', {
      type: 'sync-cancelled',
      fileHash: 'hash-2',
      message: 'too late',
    })

    // Past the offer the transfer owns its own ending; a stray
    // cancellation must not be able to kill one.
    expect(syncTransfers()[0]?.status).toBe('transferring')
  })

  it('REQ-SYNC-041: closes the row of a song this app is too old to read', async () => {
    await connect()
    peerMock.handlers?.onControl('peer-1', preparing)
    peerMock.handlers?.onControl('peer-1', {
      type: 'sync-offer',
      manifest: { ...manifest, version: 99 },
    })

    // It said "being prepared" for as long as the session lived.
    expect(
      syncTransfers().map((row) => [row.title, row.status, row.message]),
    ).toEqual([
      [
        'Far Song',
        'failed',
        'The receiving device could not read the song. It may need an app update.',
      ],
    ])
  })

  it('closes the row when the packing device leaves', async () => {
    await connect()
    peerMock.handlers?.onControl('peer-1', preparing)
    peerMock.handlers?.onPeerLeft('peer-1')

    // There is no sender and no receiver to abort here — only a row
    // saying a song is on its way from a device that has gone. Without
    // closing it by hand it waits for ever.
    expect(syncTransfers()[0]?.status).toBe('failed')
    expect(syncTransfers()[0]?.message).toContain('left')
  })
})

describe('a session that was closed', () => {
  /** A promise that ends when the test says. */
  function pending(): { wait: Promise<never>; fail: () => void } {
    let fail = (): void => undefined
    const wait = new Promise<never>((_resolve, reject) => {
      fail = () => reject(new Error('Stopped.'))
    })
    return { wait, fail }
  }
  /** Long enough for what a closed session leaves behind to come out. */
  const later = (): Promise<void> =>
    new Promise((resolve) => setTimeout(resolve))

  it('REQ-SYNC-039: has no say in the next one it joins', async () => {
    vi.useFakeTimers()
    peerMock.peerId = null
    const givenUp = startSyncSend('ABCD2345')
    await vi.advanceTimersByTimeAsync(1_000)
    stopSync()

    peerMock.peerId = 'peer-1'
    expect(await startSyncSend('EFGH6789')).toBe(true)
    peerMock.handlers?.onChannelReady('peer-1', 'Computer')
    await vi.advanceTimersByTimeAsync(13_000)

    // It used to say "No answer for that code" and drop the live session.
    expect(await givenUp).toBe(false)
    expect([syncState(), syncError(), syncRoomId()]).toEqual([
      'connected',
      null,
      'EFGH6789',
    ])
  })

  it('REQ-SYNC-039: has no say in the next one it opens', async () => {
    vi.useFakeTimers()
    peerMock.roomId = null
    const givenUp = startSyncReceive()
    await vi.advanceTimersByTimeAsync(1_000)
    stopSync()

    peerMock.roomId = 'EFGH6789'
    await connect()
    await vi.advanceTimersByTimeAsync(13_000)

    expect(await givenUp).toBeNull()
    expect([syncState(), syncError(), syncRoomId()]).toEqual([
      'connected',
      null,
      'EFGH6789',
    ])
  })

  it('REQ-SYNC-040: says nothing of the song it was packing, here or in the next', async () => {
    const first = pending()
    bundle.buildPortableBundle.mockReturnValueOnce(first.wait)
    await connect()
    const sending = sendSongToPeer('s1')
    await vi.waitFor(() =>
      expect(bundle.buildPortableBundle).toHaveBeenCalledTimes(1),
    )
    stopSync()

    // The same song again, over a new session, before the first one ends.
    const second = pending()
    bundle.buildPortableBundle.mockReturnValueOnce(second.wait)
    await connect()
    const again = sendSongToPeer('s1')
    await vi.waitFor(() =>
      expect(bundle.buildPortableBundle).toHaveBeenCalledTimes(2),
    )
    first.fail()
    await sending

    expect(notes.showNotification).not.toHaveBeenCalled()
    expect(syncTransfers()[0]?.status).toBe('packing')

    // This one's own failure is said.
    second.fail()
    await again
    expect(syncTransfers()[0]?.status).toBe('failed')
    expect(notes.showNotification).toHaveBeenCalledTimes(1)
  })

  it('REQ-SYNC-040: says nothing of the song that was arriving', async () => {
    const taken = pending()
    bundle.importPortableBundle.mockReturnValueOnce(taken.wait)
    await connect()
    peerMock.handlers?.onControl('peer-1', { type: 'sync-offer', manifest })
    await vi.waitFor(() =>
      expect(bundle.importPortableBundle).toHaveBeenCalledTimes(1),
    )
    stopSync()
    // What was saved of it is taken back first.
    await later()
    taken.fail()
    await later()

    expect(notes.showNotification).not.toHaveBeenCalled()
  })
})

describe('a song pushed at a device that is not receiving', () => {
  // The allowed branch is pinned next door, in 'telling the receiver a song
  // is being packed': "replaces that row with the transfer rather than
  // adding a second" drives these SAME two frames at a RECEIVING device and
  // sees the row reach 'transferring'. These are the other two roles.

  it('a sending device drops a song pushed at it', async () => {
    await startSyncSend('ABCD2345')
    expect(peerMock.joinRoom).toHaveBeenCalledWith(
      'ABCD2345',
      expect.any(String),
    )
    expect(syncRole()).toBe('send')
    peerMock.handlers?.onChannelReady('peer-1', 'Computer')

    // The "being packed" row is a courtesy and is not role-gated; it is the
    // OFFER that would start an import, and that is what must be dropped.
    peerMock.handlers?.onControl('peer-1', preparing)
    const framesBefore = framesSent().length
    peerMock.handlers?.onControl('peer-1', { type: 'sync-offer', manifest })

    // Nothing started: the courtesy row never advances, the offer added no
    // row of its own, and the guard answered with silence: no sync-failed,
    // nothing on the wire at all.
    expect(syncTransfers()).toHaveLength(1)
    expect(syncTransfers()[0]?.status).toBe('preparing')
    expect(syncTransfers().some((t) => t.status === 'transferring')).toBe(false)
    expect(framesSent()).toHaveLength(framesBefore)
    expect(framesSent().some((m) => m.type === 'sync-failed')).toBe(false)
    expect(bundle.importPortableBundle).not.toHaveBeenCalled()
    expect(syncRole()).toBe('send')
  })

  it('the offer alone leaves nothing behind on a sending device', async () => {
    await startSyncSend('ABCD2345')
    peerMock.handlers?.onChannelReady('peer-1', 'Computer')
    const framesBefore = framesSent().length

    peerMock.handlers?.onControl('peer-1', { type: 'sync-offer', manifest })

    expect(syncTransfers()).toEqual([])
    expect(framesSent()).toHaveLength(framesBefore)
    expect(bundle.importPortableBundle).not.toHaveBeenCalled()
  })

  it('a device with no role drops it too', async () => {
    await connect()
    stopSync()
    expect(syncRole()).toBeNull()
    expect(syncTransfers()).toEqual([])

    // The store has let go of the peer, but a channel that has not noticed
    // yet can still hand a frame up. Nothing may import, and nothing throws.
    expect(() =>
      peerMock.handlers?.onControl('peer-1', { type: 'sync-offer', manifest }),
    ).not.toThrow()

    expect(syncTransfers()).toEqual([])
    expect(framesSent().some((m) => m.type === 'sync-failed')).toBe(false)
    expect(bundle.importPortableBundle).not.toHaveBeenCalled()
  })
})

describe('sending several songs', () => {
  /** Three distinct songs, so the order they go in can be asserted. */
  function threeSongs(): void {
    uvr.byId = {
      s1: { id: 's1', fileHash: 'hash-1' },
      s2: { id: 's2', fileHash: 'hash-2' },
      s3: { id: 's3', fileHash: 'hash-3' },
    }
  }

  /** Which sessions were actually packed, in the order they were. */
  function packed(): string[] {
    return bundle.buildPortableBundle.mock.calls.map((call) => call[0])
  }

  it('sends them one at a time, in the order they were chosen', async () => {
    threeSongs()
    await connect()

    enqueueSongs(['s1', 's2', 's3'])

    await vi.waitFor(() => expect(packed()).toHaveLength(3))
    // Sequential, for the same reason a single send was: two songs
    // interleaving on one channel helps neither, and the receiver's pull
    // loop assumes one bundle at a time.
    expect(packed()).toEqual(['s1', 's2', 's3'])
    expect(syncQueue()).toEqual([])
  })

  it('does not send the same song twice for pressing Send twice', async () => {
    threeSongs()
    await connect()

    enqueueSongs(['s1', 's2'])
    enqueueSongs(['s2', 's3'])

    await vi.waitFor(() => expect(packed()).toHaveLength(3))
    expect(packed()).toEqual(['s1', 's2', 's3'])
  })

  it('REQ-SYNC-027: keeps a song queued while the drain waits its turn', async () => {
    threeSongs()
    await connect()

    // A direct send whose packing hangs on this gate holds the busy
    // interlock, so the drain naps instead of popping.
    let releasePack: () => void = () => {}
    bundle.buildPortableBundle.mockReturnValueOnce(
      new Promise((resolve) => {
        releasePack = () =>
          resolve({
            manifest: { song: { quality: 'portable' }, parts: [{ bytes: 10 }] },
          })
      }),
    )
    const direct = sendSongToPeer('s1')
    await vi.waitFor(() => expect(syncBusy()).toBe(true))

    // One song queued before the nap, one DURING it — the second lands in
    // the window where a stale-capture pop used to overwrite the queue
    // and silently drop it: no send, no row, no error.
    enqueueSongs(['s2'])
    await new Promise((resolve) => setTimeout(resolve, 300))
    enqueueSongs(['s3'])

    releasePack()
    await direct

    await vi.waitFor(() => expect(packed()).toHaveLength(3), {
      timeout: 3000,
    })
    expect(packed()).toEqual(['s1', 's2', 's3'])
    expect(syncQueue()).toEqual([])
  })

  it('keeps going when one song fails', async () => {
    threeSongs()
    bundle.buildPortableBundle.mockImplementationOnce(() =>
      Promise.reject(new Error('That stem could not be read.')),
    )
    await connect()

    enqueueSongs(['s1', 's2', 's3'])

    // One unreadable stem must not cost somebody the other two songs.
    await vi.waitFor(() => expect(packed()).toHaveLength(3))
    const failed = syncTransfers().find((t) => t.fileHash === 'hash-1')
    expect(failed?.status).toBe('failed')
    expect(failed?.message).toBe('That stem could not be read.')
  })

  it('REQ-SYNC-024: stops the queue when the link itself is the failure', async () => {
    threeSongs()
    route.awaitDirectRoute.mockResolvedValue('relayed')
    await connect()

    enqueueSongs(['s1', 's2', 's3'])

    await vi.waitFor(() => expect(syncQueue()).toEqual([]))
    // A relayed route refuses every song identically. Four VPN refusals
    // in a row, one per queued song, taught us nobody needs the last
    // three of them — one failed row and a plain "the rest were not
    // sent" is the whole story.
    expect(bundle.buildPortableBundle).not.toHaveBeenCalled()
    expect(syncTransfers().filter((t) => t.status === 'failed')).toHaveLength(1)
    expect(syncError()).toContain('were not sent')
  })

  it('stops when the other device leaves, and says so', async () => {
    threeSongs()
    await connect()

    enqueueSongs(['s1', 's2', 's3'])
    peerMock.handlers?.onPeerLeft('peer-1')

    await vi.waitFor(() => expect(syncQueue()).toEqual([]))
    // Nothing after this could have succeeded, so the queue is not left
    // quietly draining into a device that has gone.
    expect(syncError()).toContain('were not sent')
    expect(packed().length).toBeLessThan(3)
  })

  it('drops what is still waiting when asked to stop', async () => {
    threeSongs()
    await connect()

    enqueueSongs(['s1', 's2', 's3'])
    stopQueue()

    await vi.waitFor(() => expect(syncQueue()).toEqual([]))
    // The song already in flight is half sent; only the waiting ones go.
    expect(packed().length).toBeLessThan(3)
  })

  it('forgets the queue when the session ends', async () => {
    threeSongs()
    await connect()
    enqueueSongs(['s1', 's2', 's3'])

    stopSync()

    expect(syncQueue()).toEqual([])
  })
})

describe('clearing the transfer history', () => {
  it('REQ-SYNC-025: sweeps finished rows and keeps one still moving', async () => {
    route.awaitDirectRoute.mockResolvedValue('relayed')
    await connect()
    await sendSongToPeer('s1')
    peerMock.handlers?.onControl('peer-1', {
      type: 'sync-preparing',
      fileHash: 'hash-9',
      title: 'Still packing over there',
    })
    expect(syncTransfers()).toHaveLength(2)

    clearFinishedTransfers()

    // The failed row goes; the song still being packed on the far device
    // stays — clearing history must never hide live work.
    expect(syncTransfers()).toHaveLength(1)
    expect(syncTransfers()[0]?.status).toBe('preparing')
  })
})

describe('every way a send can be refused', () => {
  /**
   * One row per exit from `sendSongToPeer`. The point is not the message —
   * each of those has its own test — but that whatever happens, the
   * interlock comes back off. Six of these returns sit inside the `try`
   * and depend on the `finally` to release it; a seventh added outside
   * would wedge the modal with every control disabled and no way back,
   * and nothing else in the suite would notice.
   */
  const refusals: { name: string; arrange: () => void; saying: string }[] = [
    {
      name: 'the peer connection is gone',
      saying: 'no longer open',
      arrange: () => {
        peerMock.connection = null
      },
    },
    {
      name: 'the route is a relay',
      saying: 'same Wi-Fi',
      arrange: () => route.awaitDirectRoute.mockResolvedValue('relayed'),
    },
    {
      name: 'the route cannot be worked out',
      saying: 'Could not confirm a direct connection',
      arrange: () => route.awaitDirectRoute.mockResolvedValue('unknown'),
    },
    {
      name: 'the far device is known to be too full, before packing',
      saying: 'roughly',
      arrange: () => {
        uvr.session = bigSong
        peerMock.handlers?.onControl('peer-1', {
          type: 'sync-hello',
          label: 'Full TV',
          freeBytes: 1e3,
          quota: 16e6,
        })
      },
    },
    {
      name: 'the packed song turns out too big for the far device',
      saying: 'free and this song needs',
      arrange: () => {
        peerMock.handlers?.onControl('peer-1', {
          type: 'sync-hello',
          label: 'Full TV',
          freeBytes: 5,
          quota: 16e6,
        })
      },
    },
    {
      name: 'the channel died while the song was packing',
      saying: 'dropped while the song was being packed',
      arrange: () =>
        peerMock.channelTo.mockReturnValue({ readyState: 'closed' }),
    },
    {
      name: 'the channel is gone entirely',
      saying: 'closed before the song could be sent',
      arrange: () => peerMock.channelTo.mockReturnValue(null),
    },
    {
      name: 'packing itself throws',
      saying: 'No memory',
      arrange: () =>
        bundle.buildPortableBundle.mockRejectedValueOnce(
          new Error('No memory'),
        ),
    },
  ]

  for (const refusal of refusals) {
    it(`releases the interlock when ${refusal.name}`, async () => {
      await connect()
      refusal.arrange()

      await sendSongToPeer('s1')

      expect(syncBusy()).toBe(false)
      const row = syncTransfers()[0]
      expect(row?.status).toBe('failed')
      // The fragment is what proves these are eight DIFFERENT exits
      // rather than one path reached eight ways.
      expect(row?.message).toContain(refusal.saying)
    })
  }

  it('releases it after a send that goes all the way through', async () => {
    await connect()
    await sendSongToPeer('s1')
    expect(syncBusy()).toBe(false)
  })
})

describe('refusing to send', () => {
  it('does not blame Wi-Fi when it simply cannot tell yet', async () => {
    route.awaitDirectRoute.mockResolvedValue('unknown')
    await connect()
    await sendSongToPeer('s1')

    const failed = syncTransfers()[0]
    expect(failed?.status).toBe('failed')
    // The reported confusion: told to check the network and get on the
    // same Wi-Fi, when the devices were already on it and a retry worked.
    expect(failed?.message).toContain('Could not confirm a direct connection')
    expect(failed?.message).not.toContain('Wi-Fi')
    // And nothing was packed — tens of seconds of encode not spent.
    expect(bundle.buildPortableBundle).not.toHaveBeenCalled()
  })

  it('still says Wi-Fi when the route really is a relay', async () => {
    route.awaitDirectRoute.mockResolvedValue('relayed')
    await connect()
    await sendSongToPeer('s1')

    expect(syncTransfers()[0]?.message).toContain('same Wi-Fi')
    expect(bundle.buildPortableBundle).not.toHaveBeenCalled()
  })

  it('packs once the route is known to be direct', async () => {
    await connect()
    await sendSongToPeer('s1')
    expect(bundle.buildPortableBundle).toHaveBeenCalled()
  })
})

describe('what a song is estimated to weigh', () => {
  it('REQ-SYNC-029: prices a cold-loaded session from its persisted stem sizes', () => {
    // After a reload `outputs` is gone — it is minted lazily on first
    // play — while stemMeta is persisted. Gating on outputs priced every
    // song at 0 bytes: "Send 3 songs — 0 MB".
    const session = {
      sessionId: 's-cold',
      status: 'completed',
      fileHash: 'hash-cold',
      stemMeta: {
        vocal: { size: 3_000_000, duration: 0 },
        instrumental: { size: 5_000_000, duration: 0 },
      },
    } as unknown as UvrSession
    expect(estimatePackedBytes(session)).toBe(8_000_000)
  })

  it('REQ-SYNC-029: durations still price a session that has no stored sizes', () => {
    const session = {
      sessionId: 's-dur',
      status: 'completed',
      fileHash: 'hash-dur',
      stemMeta: {
        vocal: { size: 0, duration: 100 },
        instrumental: { size: 0, duration: 100 },
      },
    } as unknown as UvrSession
    // Two stems, 100 seconds, 192 kbps: 2 × 100 × 24 000 bytes.
    expect(estimatePackedBytes(session)).toBe(4_800_000)
  })
})

describe('the dialog is a view; the session is not', () => {
  beforeEach(() => {
    // The signal is module-level and a prior test may have left the
    // dialog "open"; every test here starts with it hidden.
    closeSyncModal()
    notes.showNotification.mockClear()
    // A previous test's teardown disposes too; "was this session torn
    // down" is only a question about this test.
    peerMock.dispose.mockClear()
  })

  it('REQ-SYNC-030: hiding the dialog keeps a connected session', async () => {
    await connect()
    expect(syncState()).toBe('connected')

    closeSyncModal()

    expect(syncState()).toBe('connected')
    expect(peerMock.dispose).not.toHaveBeenCalled()
  })

  it('REQ-SYNC-030: hiding a session still being set up closes it, after a grace', async () => {
    await startSyncReceive()
    expect(syncState()).toBe('waiting')
    vi.useFakeTimers()

    closeSyncModal()

    // Not instantly: a two-second Wi-Fi wobble puts a live pair in
    // exactly this state, and the reconnect is seconds from rebuilding
    // it (REQ-SYNC-035).
    expect(syncState()).toBe('waiting')
    expect(peerMock.dispose).not.toHaveBeenCalled()

    await vi.advanceTimersByTimeAsync(45_000)

    // But a waiting room whose code is on screen nowhere can never be
    // joined by anyone the user meant to reach; keeping it open only
    // leaves the door ajar for whoever finds the code.
    expect(syncState()).toBe('idle')
    expect(peerMock.dispose).toHaveBeenCalled()
  })

  it('REQ-SYNC-030: reopening inside the grace keeps the setup alive', async () => {
    await startSyncReceive()
    vi.useFakeTimers()

    closeSyncModal()
    await vi.advanceTimersByTimeAsync(20_000)
    openSyncModal()
    await vi.advanceTimersByTimeAsync(60_000)

    expect(syncState()).toBe('waiting')
    expect(peerMock.dispose).not.toHaveBeenCalled()
    closeSyncModal()
  })

  it('REQ-SYNC-032: a hidden idle session closes after ten minutes', async () => {
    await connect()
    vi.useFakeTimers()

    closeSyncModal()
    await vi.advanceTimersByTimeAsync(10 * 60 * 1000)

    expect(syncState()).toBe('idle')
    expect(notes.showNotification).toHaveBeenCalledWith(
      expect.stringContaining('10 minutes'),
      'info',
    )
  })

  it('REQ-SYNC-032: reopening the dialog stops the countdown', async () => {
    await connect()
    vi.useFakeTimers()

    closeSyncModal()
    await vi.advanceTimersByTimeAsync(9 * 60 * 1000)
    openSyncModal()
    await vi.advanceTimersByTimeAsync(2 * 60 * 1000)

    expect(syncState()).toBe('connected')
    closeSyncModal()
  })

  it('REQ-SYNC-032: an open dialog tells the far device somebody is here', async () => {
    await connect()
    vi.useFakeTimers()
    const pings = (): number =>
      peerMock.sendControl.mock.calls.filter(
        (call) => (call[1] as { type?: string }).type === 'sync-active',
      ).length

    openSyncModal()
    expect(pings()).toBe(1)

    await vi.advanceTimersByTimeAsync(30_000)
    expect(pings()).toBe(2)

    // Hidden again, we are no longer the one keeping it alive.
    closeSyncModal()
    await vi.advanceTimersByTimeAsync(60_000)
    expect(pings()).toBe(2)
  })

  it('REQ-SYNC-032: the far dialog being open rewinds our countdown', async () => {
    await connect()
    vi.useFakeTimers()

    closeSyncModal()
    await vi.advanceTimersByTimeAsync(9 * 60 * 1000)
    // Nothing has moved for nine minutes, but the peer is sitting in
    // its own open dialog — freeing space, because our refusal told it
    // to. That is use, not abandonment.
    peerMock.handlers?.onControl('peer-1', { type: 'sync-active' })
    await vi.advanceTimersByTimeAsync(5 * 60 * 1000)

    expect(syncState()).toBe('connected')
  })

  it('REQ-SYNC-033: holds the wake lock while a song moves, then lets go', async () => {
    await connect()
    expect(wake.enable).not.toHaveBeenCalled()

    await sendSongToPeer('s1')

    // Enabled the moment packing started; released once nothing moved.
    expect(wake.enable).toHaveBeenCalledTimes(1)
    await vi.waitFor(() => expect(wake.disable).toHaveBeenCalledTimes(1))
  })
})

// ── The summary the store mirrors out ────────────────────────────────
// Two surfaces describe a live session in words — the corner chip and
// Karaoke Night's "Other devices" card — and neither may import this
// module to do it (the card lives on a standalone page whose first paint
// must not carry WebRTC). So the description is computed here, once, and
// mirrored into sync-ui. These pin what it says; the surfaces' own tests
// pin how it looks.
describe('REQ-SYNC-036: what the surfaces are told about the session', () => {
  it('says nothing at all while there is no session', () => {
    expect(syncSummary()).toBeNull()
  })

  it('says a room is open before anybody has joined it', async () => {
    await startSyncReceive()

    const summary = syncSummary()
    expect(summary?.connected).toBe(false)
    expect(summary?.transfer).toBeNull()
    expect(syncSummaryLabel(summary!)).toBe(
      'Sync open, waiting for the other device',
    )
  })

  it('names the far device once its channel is open', async () => {
    await connect()

    expect(syncSummary()?.connected).toBe(true)
    expect(syncSummaryLabel(syncSummary()!)).toBe('Sync ready: Computer')
  })

  it('reads the far device packing as `preparing`, with no number', async () => {
    await connect()
    peerMock.handlers?.onControl('peer-1', {
      type: 'sync-preparing',
      fileHash: 'hash-2',
      title: 'Far Song',
    })

    const transfer = syncSummary()?.transfer
    expect(transfer?.activity).toBe('preparing')
    // `preparing` has no honest ratio behind it (`sync-preparing`), and
    // the summary must not invent one for the surfaces to render.
    expect(transfer?.pct).toBeNull()
    expect(syncSummaryLabel(syncSummary()!)).toBe('Preparing “Far Song”')
  })

  it('counts the songs still waiting their turn', async () => {
    uvr.byId = {
      s1: { id: 's1', fileHash: 'hash-1' },
      s2: { id: 's2', fileHash: 'hash-2' },
      s3: { id: 's3', fileHash: 'hash-3' },
    }
    await connect()
    enqueueSongs(['s1', 's2', 's3'])
    await vi.waitFor(() => expect(syncQueue().length).toBeGreaterThan(0))

    expect(syncSummary()?.queued).toBe(syncQueue().length)
    expect(syncSummaryLabel(syncSummary()!)).toContain('more queued')
  })

  it('forgets the session the moment it ends', async () => {
    await connect()
    expect(syncSummary()).not.toBeNull()

    stopSync()

    expect(syncSummary()).toBeNull()
  })
})

describe('what each device knows about the far library', () => {
  it('REQ-SYNC-034: the hello carries this library, by hash', async () => {
    uvr.all = [
      { status: 'completed', fileHash: 'hash-1' },
      // A duplicate separation of the same file is one song over there.
      { status: 'completed', fileHash: 'hash-1' },
      // No identity, nothing the far device could recognise.
      { status: 'completed', fileHash: '' },
      // Still separating — there are no stems to be "already there".
      { status: 'processing', fileHash: 'hash-2' },
    ]
    await connect()

    await vi.waitFor(() => {
      // Two hellos go out: one immediately, so the far device has a
      // name to show, and one once the local library has been read.
      // The library is in the last of them.
      const hello = peerMock.sendControl.mock.calls
        .map((call) => call[1] as { type?: string; songHashes?: string[] })
        .filter((msg) => msg.type === 'sync-hello')
        .at(-1)
      expect(hello?.songHashes).toEqual(['hash-1'])
    })
  })

  it('REQ-SYNC-034: the far library is remembered, and dies with the peer', async () => {
    await connect()
    peerMock.handlers?.onControl('peer-1', {
      type: 'sync-hello',
      label: 'TV',
      songHashes: ['h9'],
    })
    expect(syncPeerSongs()?.has('h9')).toBe(true)

    peerMock.handlers?.onPeerLeft('peer-1')
    // The next device on the same code has a different library; stale
    // hashes would mark ITS missing songs as already-there.
    expect(syncPeerSongs()).toBeNull()
  })

  it('a hello that says nothing about songs means unknown, not empty', async () => {
    await connect()
    peerMock.handlers?.onControl('peer-1', { type: 'sync-hello', label: 'TV' })
    expect(syncPeerSongs()).toBeNull()
  })

  it('a hello whose library is not a list is treated as unknown', async () => {
    await connect()
    peerMock.handlers?.onControl('peer-1', {
      type: 'sync-hello',
      label: 'TV',
      // A string is the dangerous shape: `new Set('abc')` succeeds and
      // builds a set of characters, so songs get marked already-there by
      // coincidence. A number throws where the throw is swallowed.
      songHashes: 'hash-1',
    })
    expect(syncPeerSongs()).toBeNull()

    peerMock.handlers?.onControl('peer-1', {
      type: 'sync-hello',
      label: 'TV',
      songHashes: 42,
    })
    expect(syncPeerSongs()).toBeNull()
    // The rest of the hello still landed: a bad field is not a bad frame.
    expect(syncPeerLabel()).toBe('TV')
  })

  it('a hello keeps only the hashes that could name a song', async () => {
    await connect()
    peerMock.handlers?.onControl('peer-1', {
      type: 'sync-hello',
      label: 'TV',
      songHashes: ['h9', '', null, 7, 'h10'],
    })
    expect([...(syncPeerSongs() ?? [])]).toEqual(['h9', 'h10'])
  })

  it('REQ-SYNC-035: a peer that comes back is welcomed behind a hidden dialog', async () => {
    await connect()
    peerMock.handlers?.onPeerLeft('peer-1')
    expect(syncState()).toBe('waiting')

    peerMock.handlers?.onChannelReady('peer-1', 'Computer')

    expect(syncState()).toBe('connected')
    expect(notes.showNotification).toHaveBeenCalledWith(
      'Reconnected to Computer.',
      'success',
    )
  })
})
