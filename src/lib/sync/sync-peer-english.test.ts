// ============================================================
// What the pair itself says, word for word
// ============================================================
//
// The two lines the connection between two linked devices hands up, held to
// their whole English: that the pair was lost, and what a device is called
// whose name never came. Signaling and the browser's connection are faked.
// Written before the English moved into messages, and left as it was by the
// move.

import { beforeEach, describe, expect, it, vi } from 'vitest'

const signaling = vi.hoisted(() => ({
  sendOffer: vi.fn(),
  hear: null as {
    onOffer: (from: string, sdp: string) => void
    onPeerJoined: (peer: { id: string; displayName: string }) => void
    onError: (message: string) => void
  } | null,
}))

vi.mock('@/lib/jam/signaling', () => ({
  createSignalingClient: (callbacks: typeof signaling.hear) => {
    signaling.hear = callbacks
    return {
      createRoom: () => undefined,
      connect: () => undefined,
      leaveRoom: () => undefined,
      disconnect: () => undefined,
      sendOffer: signaling.sendOffer,
      sendAnswer: () => undefined,
      sendIceCandidate: () => undefined,
      getPeerId: () => 'zzz',
      getRoomId: () => 'ROOM',
    }
  },
}))
vi.mock('@/lib/jam/ice-servers', () => ({
  FALLBACK_ICE_SERVERS: [],
  getIceServers: () => Promise.resolve([]),
  resetIceServers: () => undefined,
}))

class FakeChannel {
  label = 'sync'
  readyState = 'open'
  onopen: (() => void) | null = null
  onclose: (() => void) | null = null
  close = (): void => undefined
}

class FakeConnection {
  channel = new FakeChannel()
  iceConnectionState = 'new'
  signalingState = 'stable'
  ondatachannel: ((event: { channel: FakeChannel }) => void) | null = null
  oniceconnectionstatechange: (() => void) | null = null
  constructor() {
    built.push(this)
  }
  createDataChannel = (): FakeChannel => this.channel
  createAnswer = (): Promise<object> => Promise.resolve({ type: 'answer' })
  setLocalDescription = (): Promise<void> => Promise.resolve()
  setRemoteDescription = (): Promise<void> => Promise.resolve()
  close = (): void => undefined
}

const built: FakeConnection[] = []
vi.stubGlobal('RTCPeerConnection', FakeConnection)
vi.stubGlobal(
  'RTCSessionDescription',
  class {
    type = 'offer'
  },
)

import { createSyncPeer } from '@/lib/sync/sync-peer'

/** A peer, and each line it handed up: errors, and who is on the channel. */
function listen() {
  const errors: string[] = []
  const connected: string[] = []
  createSyncPeer({
    onChannelReady: (_peerId, displayName) => connected.push(displayName),
    onPeerLeft: () => undefined,
    onControl: () => undefined,
    onChunk: () => undefined,
    onError: (message) => errors.push(message),
    onRoomClosed: () => undefined,
  })
  return { errors, connected }
}

beforeEach(() => {
  built.length = 0
})

describe('what the pair says', () => {
  it('hands up the name a device joined with', () => {
    const { connected } = listen()
    signaling.hear?.onPeerJoined({ id: 'aaa', displayName: 'Android phone' })
    built[0]!.channel.onopen?.()
    expect(connected).toEqual(['Android phone'])
  })

  it('calls a device Another device when its name never came', () => {
    const { connected } = listen()
    // An offer from a peer nobody announced: its channel comes with it.
    signaling.hear?.onOffer('aaa', '{}')
    built[0]!.ondatachannel?.({ channel: built[0]!.channel })
    built[0]!.channel.onopen?.()
    expect(connected).toEqual(['Another device'])
  })

  it('says the connection was lost', () => {
    const { errors } = listen()
    signaling.hear?.onPeerJoined({ id: 'aaa', displayName: 'Android phone' })
    built[0]!.iceConnectionState = 'failed'
    built[0]!.oniceconnectionstatechange?.()
    expect(errors).toEqual(['The connection between the devices was lost.'])
  })

  it('hands up what signaling says as it came', () => {
    const { errors } = listen()
    signaling.hear?.onError('Lost the room. Rejoin to try again.')
    expect(errors).toEqual(['Lost the room. Rejoin to try again.'])
  })
})
