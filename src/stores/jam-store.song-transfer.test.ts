// ============================================================
// Jam room: what each side reads while the host's song is on its way
// ============================================================
//
// The lines are built from which stem is moving, who it is going to or
// coming from, and how far it is. The inbox, the packing and the sending
// have their own tests; here they only hand the store's own handlers back,
// so each sentence can be read whole.

import { describe, expect, it, vi } from 'vitest'
import type { InboxHandlers } from '@/lib/jam/jam-song-inbox'

const inbox = vi.hoisted(() => ({ handlers: null as unknown }))
vi.mock('@/lib/jam/jam-song-inbox', () => ({
  SongFileInbox: class {
    constructor(handlers: unknown) {
      inbox.handlers = handlers
    }
    clear(): void {}
    forget(): void {}
  },
}))

// What the host's side says while it packs and sends, read at the moment
// each line is set.
const seen = vi.hoisted(() => ({ lines: [] as string[] }))
const share = vi.hoisted(() => ({ read: (): string => '' }))
vi.mock('@/db/services/uvr-service', () => ({
  // jsdom's Blob cannot be read back, so the stem is only its one method.
  getStemBlob: () =>
    Promise.resolve({ arrayBuffer: () => Promise.resolve(new ArrayBuffer(4)) }),
}))
vi.mock('@/lib/jam/jam-song-share', () => ({
  getPackedStems: () => null,
  forgetPackedStems: () => undefined,
  encodeStemsForShare: (
    _stems: unknown,
    opts: { onProgress: (p: { stem: string; ratio: number }) => void },
  ) => {
    opts.onProgress({ stem: 'vocal', ratio: 0.31 })
    seen.lines.push(share.read())
    opts.onProgress({ stem: 'instrumental', ratio: 0.5 })
    seen.lines.push(share.read())
    return Promise.resolve({})
  },
  shareStemsWithPeers: (
    _encoded: unknown,
    _peers: unknown,
    _wire: unknown,
    opts: {
      onProgress: (p: {
        stem: string
        ratio: number
        overall: number
        peerId: string
      }) => void
    },
  ) => {
    opts.onProgress({ stem: 'vocal', ratio: 0.62, overall: 0.4, peerId: 'p2' })
    seen.lines.push(share.read())
    opts.onProgress({
      stem: 'instrumental',
      ratio: 0.09,
      overall: 0.6,
      peerId: 'nobody',
    })
    seen.lines.push(share.read())
    return Promise.resolve({ sent: ['p2'], skipped: [] })
  },
}))

import type { JamSong } from '@/lib/jam/jam-song'
import type { JamPeer } from '@/lib/jam/types'
import { jamShareState, setJamIsHost, setJamPeers, setJamSong, shareJamSongWithRoom, } from '@/stores/jam-store'

share.read = () => jamShareState().message

const handlers = (): InboxHandlers => inbox.handlers as InboxHandlers

describe('a song arriving from the host', () => {
  it('names the stem, who it is from and how far it is', () => {
    handlers().onProgress?.(
      'peer-9',
      { ratio: 0.47 } as Parameters<
        NonNullable<InboxHandlers['onProgress']>
      >[1],
      'vocal',
    )
    expect(jamShareState()).toMatchObject({
      phase: 'receiving',
      message: 'Getting the guide vocal from them: 47%',
    })

    handlers().onProgress?.(
      'peer-9',
      { ratio: 0.8 } as Parameters<NonNullable<InboxHandlers['onProgress']>>[1],
      'instrumental',
    )
    expect(jamShareState().message).toBe(
      'Getting the backing track from them: 80%',
    )
  })

  it('says what to do when the song stops arriving', () => {
    handlers().onStalled?.('peer-9', 20_000)
    expect(jamShareState()).toMatchObject({
      phase: 'error',
      message:
        'The song stopped arriving from them. It may pick up again. If not, ask them to send it once more.',
    })
  })
})

describe('the host sending its song to the room', () => {
  it('names the stem being packed, then the stem and the person it is going to', async () => {
    const song: JamSong = {
      id: 'session:abc',
      title: 'Demo',
      stems: { instrumental: 'blob:inst' },
      lines: [],
      notes: [],
      durationSec: 180,
      origin: 'session',
    } as unknown as JamSong
    const guest: JamPeer = {
      id: 'p2',
      displayName: 'Mika',
      connectionState: 'connected',
      latency: 0,
      hasVideo: false,
      hasAudio: true,
    }
    setJamSong(song)
    setJamIsHost(true)
    setJamPeers([guest])

    await shareJamSongWithRoom()

    expect(seen.lines).toEqual([
      'Packing the guide vocal: 31%',
      'Packing the backing track: 50%',
      'Sending the guide vocal to Mika: 62%',
      'Sending the backing track to them: 9%',
    ])
  })
})
