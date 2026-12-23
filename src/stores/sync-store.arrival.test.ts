// ============================================================
// Device sync: what the receiving device says when a song lands
// ============================================================
//
// The arrival toast is built from the song's title. The wire protocol has
// its own tests; here it is faked to finish at once so the store's own
// sentence can be read back whole.

import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { SyncPeerCallbacks } from '@/lib/sync/sync-peer'
import type * as SyncProtocol from '@/lib/sync/sync-protocol'

const peerMock = vi.hoisted(() => ({
  handlers: null as SyncPeerCallbacks | null,
  sendControl: vi.fn(),
}))
vi.mock('@/lib/sync/sync-peer', () => ({
  createSyncPeer: (cb: SyncPeerCallbacks) => {
    peerMock.handlers = cb
    return {
      createRoom: () => Promise.resolve(),
      joinRoom: () => Promise.resolve(),
      leaveRoom: () => Promise.resolve(),
      dispose: () => undefined,
      sendControl: peerMock.sendControl,
      channelTo: () => ({ readyState: 'open' }),
      connectionTo: () => ({ getStats: async () => new Map() }),
      getRoomId: () => 'ABCD2345',
      getPeerId: () => 'peer-1',
    }
  },
}))

// The transfer itself: over as soon as it is offered, and imported.
vi.mock('@/lib/sync/sync-protocol', async (importOriginal) => ({
  ...(await importOriginal<typeof SyncProtocol>()),
  receiveBundleOverWire: () => ({
    result: Promise.resolve({ outcome: 'imported' }),
    handleControl: () => undefined,
    handleChunk: () => undefined,
    abort: () => undefined,
  }),
}))

vi.mock('@/lib/jam/jam-song-transfer', () => ({
  awaitDirectRoute: () => Promise.resolve('direct'),
}))
vi.mock('@/db/services/portable-bundle-service', () => ({
  buildPortableBundle: vi.fn(),
  importPortableBundle: vi.fn(() => Promise.resolve()),
}))
vi.mock('@/stores/uvr-store', () => ({
  getUvrSession: () => undefined,
  getAllUvrSessions: () => [],
  initSessionStore: () => Promise.resolve(),
}))
const notes = vi.hoisted(() => ({ showNotification: vi.fn() }))
vi.mock('@/stores/notifications-store', () => notes)
vi.mock('@/lib/platform', () => ({
  platform: {
    keepAwake: {
      enable: () => Promise.resolve(),
      disable: () => Promise.resolve(),
    },
  },
}))
vi.mock('@/db/durable-write', () => ({
  storageEstimate: () => Promise.resolve({ quota: 1e9, usage: 0 }),
}))
vi.mock('@/db/persistent-storage', () => ({
  requestPersistentStorage: () => Promise.resolve(true),
}))

import { startSyncReceive, stopSync, syncTransfers } from '@/stores/sync-store'

const manifest = {
  format: 'mercurypitch-song',
  version: 1,
  song: { fileHash: 'hash-2', title: 'Far Song', quality: 'portable' },
  parts: [{ id: 'stem:vocal', bytes: 100, sha256: 'abc', mime: 'audio/mp4' }],
}

describe('a song arriving on the receiving device', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    stopSync()
  })

  it('says which song arrived and where it is now', async () => {
    await startSyncReceive()
    peerMock.handlers?.onChannelReady('peer-1', 'Computer')
    peerMock.handlers?.onControl('peer-1', { type: 'sync-offer', manifest })

    await vi.waitFor(() =>
      expect(notes.showNotification).toHaveBeenCalledWith(
        '“Far Song” arrived. It is in your library.',
        'success',
      ),
    )
    expect(syncTransfers()[0]?.status).toBe('done')
  })

  it('REQ-SYNC-038: says how much room is left, before the next one is judged', async () => {
    await startSyncReceive()
    peerMock.handlers?.onChannelReady('peer-1', 'Computer')
    peerMock.handlers?.onControl('peer-1', { type: 'sync-offer', manifest })
    await vi.waitFor(() => expect(syncTransfers()[0]?.status).toBe('done'))

    // At once, and not with the next beat.
    expect(peerMock.sendControl).toHaveBeenCalledWith('peer-1', {
      type: 'sync-room',
      freeBytes: 1e9 - 50 * 1024 * 1024,
      quota: 1e9,
    })
  })
})
