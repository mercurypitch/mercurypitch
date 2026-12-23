// ============================================================
// What two linked devices say about a song, word for word
// ============================================================
//
// Every line the sync session writes, held to its whole English: the row of
// a transfer, the notice beside it, the sentence the other device is told
// with, what stands over the dialog when a session does not start or ends,
// the names the devices give themselves, and the console's own lines. The
// wire protocol is the real one. The peer, the packing and the library are
// faked, so that each line can be reached.
// Written before the English moved into messages, and left as it was by the
// move.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { SyncPeerCallbacks } from '@/lib/sync/sync-peer'

const MB = 1024 * 1024

const far = vi.hoisted(() => ({
  handlers: null as SyncPeerCallbacks | null,
  roomId: 'ABCD2345' as string | null,
  peerId: 'peer-1' as string | null,
  connection: null as unknown,
  channel: null as { readyState: string } | null,
  createRoom: vi.fn(() => Promise.resolve()),
  joinRoom: vi.fn(() => Promise.resolve()),
  /** What this device puts on the wire. False is a channel that is gone. */
  sendControl: vi.fn((_peerId: string, _frame: object): boolean => true),
}))

vi.mock('@/lib/sync/sync-peer', () => ({
  createSyncPeer: (handlers: SyncPeerCallbacks) => {
    far.handlers = handlers
    return {
      createRoom: far.createRoom,
      joinRoom: far.joinRoom,
      leaveRoom: () => Promise.resolve(),
      dispose: () => undefined,
      sendControl: far.sendControl,
      channelTo: () => far.channel,
      connectionTo: () => far.connection,
      getRoomId: () => far.roomId,
      getPeerId: () => far.peerId,
    }
  },
}))

const route = vi.hoisted(() => ({
  awaitDirectRoute: vi.fn(() => Promise.resolve('direct' as string)),
}))
vi.mock('@/lib/jam/jam-song-transfer', () => route)

const bundle = vi.hoisted(() => ({
  buildPortableBundle: vi.fn(
    (_sessionId: string): Promise<unknown> => Promise.resolve(null),
  ),
  importPortableBundle: vi.fn((): Promise<unknown> => Promise.resolve(null)),
}))
vi.mock('@/db/services/portable-bundle-service', () => bundle)

const library = vi.hoisted(() => ({
  songs: {} as Record<string, Record<string, unknown>>,
}))
vi.mock('@/stores/uvr-store', () => ({
  getUvrSession: (id: string) => library.songs[id],
  getAllUvrSessions: () => [],
  initSessionStore: () => Promise.resolve(),
}))

const notes = vi.hoisted(() => ({
  showNotification: vi.fn((_text: string, _kind: string) => undefined),
}))
vi.mock('@/stores/notifications-store', () => notes)

vi.mock('@/lib/platform', () => ({
  platform: {
    keepAwake: {
      enable: () => Promise.resolve(),
      disable: () => Promise.resolve(),
    },
  },
}))

const storage = vi.hoisted(() => ({
  estimate: null as { quota: number; usage: number } | null,
}))
vi.mock('@/db/durable-write', () => ({
  storageEstimate: () => Promise.resolve(storage.estimate),
}))
vi.mock('@/db/persistent-storage', () => ({
  requestPersistentStorage: () => Promise.resolve(true),
}))

import { enqueueSongs, roomFor, sendSongToPeer, startSyncReceive, startSyncSend, stopSync, syncBusy, syncError, syncPeerLabel, syncTransfers, } from '@/stores/sync-store'
import { closeSyncModal, openSyncModal } from '@/stores/sync-ui-store'

interface Frame {
  type: string
  fileHash?: string
  label?: string
  message?: string
  reason?: string
  title?: string
}

/** The frames of one kind this device put on the wire, in order. */
const frames = (type: string): Frame[] =>
  far.sendControl.mock.calls
    .map((call) => call[1] as Frame)
    .filter((frame) => frame.type === type)

/** What the frames of one kind told the other device. */
const told = (type: string): (string | undefined)[] =>
  frames(type).map((frame) => frame.message)

/** Each notice drawn, with its kind. */
const notices = (): [string, string][] =>
  notes.showNotification.mock.calls.map(([text, kind]) => [text, kind])

/** The one row on screen: its title, where it stands, and why. */
const row = (): [string, string, string | undefined] | null => {
  const [only] = syncTransfers()
  return only === undefined ? null : [only.title, only.status, only.message]
}

const hear = (frame: Record<string, unknown>): void =>
  far.handlers?.onControl('peer-1', frame)

/** A room open, and a computer in it. */
async function connect(name = 'Computer'): Promise<void> {
  await startSyncReceive()
  far.handlers?.onChannelReady('peer-1', name)
}

/** Two stems of 200 s: 9.2 MB once packed, by the estimate. */
const LONG_SONG = {
  id: 's1',
  fileHash: 'hash-1',
  originalFile: { name: 'Ghosts.mp3' },
  outputs: { vocal: {}, instrumental: {} },
  stemMeta: { vocal: { duration: 200 }, instrumental: { duration: 200 } },
}

/** What packing makes of a song: 12.5 MB in one part. */
const packed = (fileHash = 'hash-1') => ({
  manifest: {
    song: { fileHash, quality: 'portable-192' },
    parts: [{ id: 'stem:vocal', bytes: 12.5 * MB }],
  },
  parts: new Map(),
})

/** The smallest manifest a device reads, and the frame it comes in. */
const OFFER = {
  type: 'sync-offer',
  manifest: {
    format: 'mercurypitch-song',
    version: 1,
    song: { fileHash: 'hash-2', title: 'Far Song', quality: 'portable-192' },
    parts: [{ id: 'stem:vocal', bytes: 100, sha256: 'abc', mime: 'audio/mp4' }],
  },
}

const PREPARING = {
  type: 'sync-preparing',
  fileHash: 'hash-2',
  title: 'Far Song',
}

const consoleLines = vi.fn((_line: unknown) => undefined)

beforeEach(() => {
  vi.useRealTimers()
  vi.spyOn(console, 'info').mockImplementation(consoleLines)
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
  stopSync()
  closeSyncModal()
  far.roomId = 'ABCD2345'
  far.peerId = 'peer-1'
  far.connection = { getStats: async () => new Map() }
  far.channel = { readyState: 'open' }
  far.sendControl.mockReset().mockReturnValue(true)
  route.awaitDirectRoute.mockReset().mockResolvedValue('direct')
  bundle.buildPortableBundle.mockReset().mockResolvedValue(packed())
  bundle.importPortableBundle
    .mockReset()
    .mockResolvedValue({ outcome: 'imported', sessionId: 'new' })
  library.songs = { s1: LONG_SONG }
  storage.estimate = { quota: 1e9, usage: 0 }
  far.createRoom.mockClear()
  far.joinRoom.mockClear()
  notes.showNotification.mockClear()
  consoleLines.mockClear()
})

afterEach(() => {
  stopSync()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('a song this device cannot send, word for word', () => {
  it.each([
    [
      'a connection that is gone',
      () => {
        far.connection = null
      },
      'The connection to the other device is no longer open.',
    ],
    [
      'a route through a relay',
      () => route.awaitDirectRoute.mockResolvedValue('relayed'),
      'These devices could only reach each other through a relay, and songs are too big to send that way. Put both on the same Wi-Fi and try again.',
    ],
    [
      'a route nobody can name',
      () => route.awaitDirectRoute.mockResolvedValue('unknown'),
      'Could not confirm a direct connection between these devices, so the song was not sent. Wait a moment and press Send again.',
    ],
    [
      'too little room over there, by the estimate',
      () =>
        hear({
          type: 'sync-hello',
          label: 'TV',
          freeBytes: 1.5 * MB,
          quota: 0,
        }),
      'TV has about 1.5 MB free and this song needs roughly 9.2 MB. Free some space over there and try again.',
    ],
    [
      'the same, on a device that gave no name',
      () => hear({ type: 'sync-hello', freeBytes: 700 * 1024 }),
      'That device has about 700 KB free and this song needs roughly 9.2 MB. Free some space over there and try again.',
    ],
  ])('%s, before anything is packed', async (_name, arrange, line) => {
    await connect()
    arrange()

    await sendSongToPeer('s1')

    expect(row()).toEqual(['Ghosts.mp3', 'failed', line])
    expect(notices()).toEqual([[line, 'warning']])
    // Nothing was promised, so there is nothing to take back.
    expect(frames('sync-cancelled')).toEqual([])
  })

  it.each([
    [
      'a device with a name',
      'Android phone',
      'Android phone has about 10.0 MB free and this song needs 12.5 MB.',
    ],
    [
      'a device without one',
      undefined,
      'That device has about 10.0 MB free and this song needs 12.5 MB.',
    ],
  ])('too big once it is packed, for %s', async (_name, label, line) => {
    await connect()
    hear({ type: 'sync-hello', label, freeBytes: 10 * MB, quota: 16 * MB })

    await sendSongToPeer('s1')

    expect(row()).toEqual(['Ghosts.mp3', 'failed', line])
    expect(notices()).toEqual([[line, 'warning']])
    expect(told('sync-cancelled')).toEqual([line])
  })

  it.each([
    [
      'closed',
      { readyState: 'closed' },
      'The connection to the other device dropped while the song was being packed.',
    ],
    ['gone', null, 'The connection closed before the song could be sent.'],
  ])('a channel that is %s once it is packed', async (_name, channel, line) => {
    await connect()
    far.channel = channel

    await sendSongToPeer('s1')

    expect(row()).toEqual(['Ghosts.mp3', 'failed', line])
    expect(notices()).toEqual([])
    expect(frames('sync-cancelled')).toEqual([])
  })

  it.each([
    [
      'with its own words',
      new Error('That song has no stored stems to send.'),
      'That song has no stored stems to send.',
    ],
    ['with nothing', 'no words', 'The song could not be packed.'],
  ])('packing that throws %s', async (_name, thrown, line) => {
    bundle.buildPortableBundle.mockRejectedValue(thrown)
    await connect()

    await sendSongToPeer('s1')

    expect(row()).toEqual(['Ghosts.mp3', 'failed', line])
    expect(notices()).toEqual([[line, 'error']])
    expect(told('sync-cancelled')).toEqual([line])
  })

  it('a session closed while the song was being packed', async () => {
    let finish = (_built: unknown): void => undefined
    bundle.buildPortableBundle.mockReturnValue(
      new Promise((resolve) => {
        finish = resolve
      }),
    )
    await connect()
    const sending = sendSongToPeer('s1')
    await vi.waitFor(() =>
      expect(bundle.buildPortableBundle).toHaveBeenCalledTimes(1),
    )

    stopSync()
    finish(packed())
    await sending

    expect(told('sync-cancelled')).toEqual([
      'The other device stopped before the song was ready.',
    ])
    expect(row()).toBeNull()
    expect(notices()).toEqual([])
  })
})

describe('a song offered to the other device, word for word', () => {
  /** Send the song as far as its offer. `ended` waits for the rest. */
  async function offered(): Promise<{ ended: () => Promise<unknown> }> {
    await connect()
    const sending = sendSongToPeer('s1')
    await vi.waitFor(() => expect(frames('sync-offer')).toHaveLength(1))
    return { ended: () => sending }
  }

  /** Offer the song, and have the other device answer. */
  async function answer(frame: Record<string, unknown>): Promise<void> {
    const { ended } = await offered()
    hear({ fileHash: 'hash-1', ...frame })
    await ended()
  }

  it('says it is over there', async () => {
    await answer({ type: 'sync-kept' })

    expect(row()).toEqual(['Ghosts.mp3', 'done', undefined])
    expect(notices()).toEqual([
      ['“Ghosts.mp3” is now on the other device.', 'success'],
    ])
  })

  it.each([
    [
      'declined with the reason',
      {
        type: 'sync-declined',
        reason: 'no-room',
        message: 'No room on this one.',
      },
      'No room on this one.',
    ],
    [
      'declined with no reason said',
      { type: 'sync-declined', reason: 'no-room' },
      'The other device would not accept the song.',
    ],
    [
      'failed over there',
      { type: 'sync-failed', message: 'It broke over here.' },
      'It broke over here.',
    ],
  ])('%s', async (_name, frame, why) => {
    await answer(frame)

    expect(row()).toEqual(['Ghosts.mp3', 'failed', why])
    expect(notices()).toEqual([
      [`“Ghosts.mp3” did not make it across: ${why}`, 'error'],
    ])
  })

  it('says nothing of a song that is there already', async () => {
    await answer({ type: 'sync-declined', reason: 'already-here' })

    expect(row()).toEqual(['Ghosts.mp3', 'already', undefined])
    expect(notices()).toEqual([])
  })

  it('says the connection closed before the offer', async () => {
    await connect()
    far.sendControl.mockImplementation(
      (_peerId, frame) => (frame as Frame).type !== 'sync-offer',
    )

    await sendSongToPeer('s1')

    const why =
      'The connection to the other device closed before the song could be offered.'
    expect(row()).toEqual(['Ghosts.mp3', 'failed', why])
    expect(notices()).toEqual([
      [`“Ghosts.mp3” did not make it across: ${why}`, 'error'],
    ])
  })

  it('says the other device left in the middle', async () => {
    const { ended } = await offered()

    far.handlers?.onPeerLeft('peer-1')
    await ended()

    expect(row()).toEqual(['Ghosts.mp3', 'failed', 'The other device left.'])
    expect(told('sync-abort')).toEqual(['The other device left.'])
    expect(notices()).toEqual([
      ['The other device left the sync session.', 'warning'],
      ['“Ghosts.mp3” did not make it across: The other device left.', 'error'],
    ])
  })

  it('tells the other device the session was closed', async () => {
    const { ended } = await offered()

    stopSync()
    await ended()

    expect(told('sync-abort')).toEqual(['The sync session was closed.'])
    expect(notices()).toEqual([])
  })

  it('calls a song without a file Untitled song, here and over there', async () => {
    library.songs = { s1: { ...LONG_SONG, originalFile: undefined } }
    await answer({ type: 'sync-kept' })

    expect(row()).toEqual(['Untitled song', 'done', undefined])
    expect(frames('sync-preparing').map((frame) => frame.title)).toEqual([
      'Untitled song',
    ])
    expect(notices()).toEqual([
      ['“Untitled song” is now on the other device.', 'success'],
    ])
  })
})

describe('a song the other device sends, word for word', () => {
  it('says it arrived, and where it is', async () => {
    await connect()
    hear(OFFER)

    await vi.waitFor(() =>
      expect(notices()).toEqual([
        ['“Far Song” arrived. It is in your library.', 'success'],
      ]),
    )
    expect(row()).toEqual(['Far Song', 'done', undefined])
  })

  it.each([
    [
      'with its own words',
      new Error('The bundle carried no audio this device could keep.'),
      'The bundle carried no audio this device could keep.',
    ],
    ['with nothing', 'no words', 'The import did not finish.'],
  ])('did not arrive, thrown %s', async (_name, thrown, why) => {
    bundle.importPortableBundle.mockRejectedValue(thrown)
    await connect()
    hear(OFFER)

    await vi.waitFor(() =>
      expect(notices()).toEqual([
        [`“Far Song” did not arrive intact: ${why}`, 'error'],
      ]),
    )
    expect(row()).toEqual(['Far Song', 'failed', why])
    expect(told('sync-failed')).toEqual([why])
  })

  it('has no room for it, with the numbers', async () => {
    storage.estimate = { quota: 16 * MB, usage: 14.4 * MB - 50 }
    await connect()
    hear(OFFER)

    const why =
      'This device has about 50 B free for the app (out of 16.0 MB), and the song needs 100 B.'
    await vi.waitFor(() =>
      expect(notices()).toEqual([
        [`“Far Song” did not arrive intact: ${why}`, 'error'],
      ]),
    )
    expect(row()).toEqual(['Far Song', 'failed', why])
    expect(
      frames('sync-declined').map((frame) => [frame.reason, frame.message]),
    ).toEqual([['no-room', why]])
  })

  it('cannot read it, and says so to the other device', async () => {
    await connect()
    hear({ type: 'sync-offer', manifest: { song: { fileHash: 'hash-9' } } })

    expect(
      frames('sync-failed').map((frame) => [frame.fileHash, frame.message]),
    ).toEqual([
      [
        'hash-9',
        'The receiving device could not read the song. It may need an app update.',
      ],
    ])
    expect(row()).toBeNull()
  })

  it('is still busy with the last one, and says so to the other device', async () => {
    bundle.importPortableBundle.mockReturnValue(new Promise(() => undefined))
    await connect()
    hear(OFFER)
    hear(OFFER)

    expect(told('sync-failed')).toEqual([
      'The other device is still busy with the previous song.',
    ])
  })

  it('tells the other device the session was closed', async () => {
    bundle.importPortableBundle.mockImplementation(((
      _manifest: unknown,
      getPart: (info: unknown) => Promise<unknown>,
    ) => getPart(OFFER.manifest.parts[0])) as () => Promise<unknown>)
    await connect()
    hear(OFFER)
    await vi.waitFor(() => expect(frames('part-request')).toHaveLength(1))

    stopSync()

    await vi.waitFor(() =>
      expect(told('sync-failed')).toEqual(['The sync session was closed.']),
    )
  })

  it.each([
    [
      'with the reason',
      { message: 'The song could not be packed.' },
      'The song could not be packed.',
    ],
    ['with none', {}, 'The other device stopped preparing that song.'],
  ])('is called off over there %s', async (_name, said, line) => {
    await connect()
    hear(PREPARING)
    hear({ type: 'sync-cancelled', fileHash: 'hash-2', ...said })

    expect(row()).toEqual(['Far Song', 'failed', line])
  })

  it('was being prepared when the other device left', async () => {
    await connect()
    hear(PREPARING)
    far.handlers?.onPeerLeft('peer-1')

    expect(row()).toEqual(['Far Song', 'failed', 'The other device left.'])
  })
})

describe('the session itself, word for word', () => {
  /** Run a start that waits for signaling to answer, past its patience. */
  async function outwaited<T>(start: () => Promise<T>): Promise<T> {
    vi.useFakeTimers()
    const started = start()
    await vi.advanceTimersByTimeAsync(13_000)
    return started
  }

  it('could not open a room', async () => {
    far.roomId = null
    expect(await outwaited(startSyncReceive)).toBeNull()
    expect(syncError()).toBe(
      'Could not open a sync session. Check your connection and try again.',
    )
  })

  it('keeps what signaling said, where it said something', async () => {
    far.roomId = null
    far.createRoom.mockImplementationOnce(() => {
      far.handlers?.onError('Lost the room. Rejoin to try again.')
      return Promise.resolve()
    })
    expect(await outwaited(startSyncReceive)).toBeNull()
    expect(syncError()).toBe('Lost the room. Rejoin to try again.')
  })

  it('was given something that is no code', async () => {
    expect(await startSyncSend(' - ')).toBe(false)
    expect(syncError()).toBe('That does not look like a sync code.')
  })

  it('had no answer for the code', async () => {
    far.peerId = null
    expect(await outwaited(() => startSyncSend('ABCD2345'))).toBe(false)
    expect(syncError()).toBe(
      'No answer for that code. Check it on the other device, then try again.',
    )
  })

  it('waits for a device that never comes, and for one that left', async () => {
    vi.useFakeTimers()
    await startSyncReceive()
    await vi.advanceTimersByTimeAsync(31_000)
    expect(syncError()).toBe(
      'No device joined with that code. Check the code on the other device, and that both are on the same Wi-Fi, then try again.',
    )

    // One joins: the warning goes. It leaves: another takes its place.
    far.handlers?.onChannelReady('peer-1', 'Computer')
    expect(syncError()).toBeNull()
    far.handlers?.onPeerLeft('peer-1')
    await vi.advanceTimersByTimeAsync(31_000)
    expect(syncError()).toBe(
      'The other device has not come back. It is still welcome on the same code.',
    )
    far.handlers?.onChannelReady('peer-1', 'Computer')
    expect(syncError()).toBeNull()
  })

  it('names the device that came back, or says it has no name', async () => {
    await connect()
    far.handlers?.onPeerLeft('peer-1')
    far.handlers?.onChannelReady('peer-1', 'Computer')
    far.handlers?.onPeerLeft('peer-1')
    far.handlers?.onChannelReady('peer-1', 'Another device')

    expect(notices()).toEqual([
      ['The other device left the sync session.', 'warning'],
      ['Reconnected to Computer.', 'success'],
      ['The other device left the sync session.', 'warning'],
      ['Reconnected to Another device.', 'success'],
    ])
  })

  it('ends when the room closes', async () => {
    await connect()
    far.handlers?.onRoomClosed()

    expect(notices()).toEqual([['The sync session ended.', 'warning']])
    expect(syncError()).toBe('The sync session ended.')
  })

  it('closes after ten quiet minutes behind a closed dialog', async () => {
    vi.useFakeTimers()
    await connect()
    openSyncModal()
    closeSyncModal()
    await vi.advanceTimersByTimeAsync(10 * 60 * 1000)

    const line = 'The sync session closed after 10 minutes with nothing moving.'
    expect(notices()).toEqual([[line, 'info']])
    expect(syncError()).toBe(line)
  })

  it('was asked for a song that is gone', async () => {
    await connect()
    await sendSongToPeer('nothing')
    expect(syncError()).toBe('That song is no longer on this device.')
  })
})

describe('the songs still waiting, word for word', () => {
  beforeEach(() => {
    library.songs = { s1: LONG_SONG, s2: { ...LONG_SONG, fileHash: 'hash-3' } }
  })

  it('are not sent when the other device leaves', async () => {
    await connect()
    enqueueSongs(['s1', 's2'])
    await vi.waitFor(() => expect(frames('sync-offer')).toHaveLength(1))
    far.handlers?.onPeerLeft('peer-1')

    await vi.waitFor(() =>
      expect(syncError()).toBe(
        'The other device left, so the songs still waiting were not sent.',
      ),
    )
  })

  it('are not sent over a connection that does not work', async () => {
    route.awaitDirectRoute.mockResolvedValue('relayed')
    await connect()
    enqueueSongs(['s1', 's2'])

    await vi.waitFor(() =>
      expect(syncError()).toBe(
        'The connection to the other device is not working, so the songs still waiting were not sent.',
      ),
    )
  })

  it('are not sent while an earlier song will not end', async () => {
    vi.useFakeTimers()
    bundle.importPortableBundle.mockReturnValue(new Promise(() => undefined))
    await connect()
    hear(OFFER)
    expect(syncBusy()).toBe(true)

    enqueueSongs(['s1', 's2'])
    await vi.advanceTimersByTimeAsync(61_000)

    expect(syncError()).toBe(
      'The other device is still busy with an earlier song, so the rest were not sent.',
    )
  })
})

describe('what a device calls itself, and how much it can take', () => {
  it('gives its name to the room and to the other device', async () => {
    await connect('TV')
    expect(syncPeerLabel()).toBe('TV')
    await vi.waitFor(() => expect(frames('sync-hello')).toHaveLength(2))
    stopSync()
    await startSyncSend('ABCD2345')

    expect(far.createRoom.mock.calls).toEqual([['Computer']])
    expect(far.joinRoom.mock.calls).toEqual([['ABCD2345', 'Computer']])
    expect(frames('sync-hello').map((frame) => frame.label)).toEqual([
      'Computer',
      'Computer',
    ])
  })

  it('takes the name the other device gives itself', async () => {
    await connect()
    hear({ type: 'sync-hello', label: 'Kitchen tablet' })
    expect(syncPeerLabel()).toBe('Kitchen tablet')
  })

  it('says what it has free against what the song needs', async () => {
    storage.estimate = { quota: 500 * MB, usage: 446.4 * MB }
    expect(await roomFor(2 * MB)).toEqual({ ok: true })
    const refused = await roomFor(8 * MB)
    expect('message' in refused ? refused.message : null).toBe(
      'This device has about 3.6 MB free for the app (out of 500.0 MB), and the song needs 8.0 MB.',
    )
  })
})

describe('the console keeps its own English', () => {
  it('names the devices, the songs and the room as it did', async () => {
    vi.useFakeTimers()
    await connect('Another device')
    hear(PREPARING)
    enqueueSongs(['s1'])
    await vi.advanceTimersByTimeAsync(31_000)
    far.handlers?.onPeerLeft('peer-1')
    await vi.advanceTimersByTimeAsync(31_000)

    expect(consoleLines.mock.calls.map(([line]) => line)).toEqual([
      '[sync] connected to "Another device"',
      '[sync] the other device is packing "Far Song"',
      '[sync] queued 1 song(s)',
      '[sync] route to peer: direct',
      '[sync] the other device left',
      '[sync] no peer in room ABCD2345 after 30s (left)',
    ])
  })
})
