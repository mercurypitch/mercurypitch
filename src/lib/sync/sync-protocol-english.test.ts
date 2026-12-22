// ============================================================
// How a song's transfer ends, word for word
// ============================================================
//
// Every sentence the wire protocol writes, held to its whole English, on
// both sides: how the sending device's transfer ended, how the receiving
// one's did, and what each told the other in the frame it sent. The chunks
// and the checks of a part run for real; only the channel is faked.
// Written before the English moved into messages, and left as it was by the
// move.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { SendChannel } from '@/lib/jam/jam-song-transfer'
import type { PortableBundleManifest, PortablePartId, PortablePartInfo, } from '@/lib/portable/portable-bundle'
import type { SyncWireMessage } from '@/lib/sync/sync-protocol'
import { receiveBundleOverWire, sendBundleOverWire, } from '@/lib/sync/sync-protocol'

const HASH = 'hash-1'

const VOCAL: PortablePartInfo = {
  id: 'stem:vocal',
  bytes: 4,
  sha256: 'not the hash of these four bytes',
  mime: 'audio/mp4',
}

const MANIFEST: PortableBundleManifest = {
  format: 'mercurypitch-song',
  version: 1,
  song: { fileHash: HASH, title: 'Ghosts.mp3', quality: 'portable-192' },
  parts: [VOCAL],
}

interface Frame {
  type: string
  message?: string
  reason?: string
}

/** A side of the wire: what it sent, and whether its frames still go out. */
function side() {
  const sent: Frame[] = []
  return {
    sent,
    open: true,
    sendControl(frame: SyncWireMessage): boolean {
      sent.push(frame)
      return this.open
    },
    /** Each frame of a kind, as the sentence it carried. */
    told: (type: string): (string | undefined)[] =>
      sent.filter((frame) => frame.type === type).map((frame) => frame.message),
  }
}

function channel(over: Partial<SendChannel> = {}): SendChannel {
  return {
    bufferedAmount: 0,
    bufferedAmountLowThreshold: 0,
    readyState: 'open',
    send: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    ...over,
  }
}

/** How a transfer ended: the outcome, and the sentence where it has one. */
const ending = (outcome: {
  outcome: string
  message?: string
}): [string, string | undefined] => [outcome.outcome, outcome.message]

beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined)
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('the sending device, word for word', () => {
  /** Offer the song: the port, and the transfer it started. */
  function offer(
    over: {
      open?: boolean
      channel?: Partial<SendChannel>
      signal?: { aborted: boolean }
      parts?: ReadonlyMap<PortablePartId, Uint8Array>
    } = {},
  ) {
    const port = side()
    port.open = over.open ?? true
    const sender = sendBundleOverWire(
      {
        manifest: MANIFEST,
        parts: over.parts ?? new Map([['stem:vocal', new Uint8Array(4)]]),
      },
      {
        sendControl: (frame) => port.sendControl(frame),
        channel: channel(over.channel),
      },
      over.signal === undefined ? {} : { signal: over.signal },
    )
    return { port, sender }
  }

  it('hears nothing more from the other device', async () => {
    vi.useFakeTimers()
    const { sender } = offer()
    await vi.advanceTimersByTimeAsync(46_000)

    expect(ending(await sender.result)).toEqual([
      'failed',
      'The other device stopped answering. Check it is awake and still on the same Wi-Fi, then try again.',
    ])
  })

  it('cannot offer the song over a closed connection', async () => {
    const { sender } = offer({ open: false })
    expect(ending(await sender.result)).toEqual([
      'failed',
      'The connection to the other device closed before the song could be offered.',
    ])
  })

  it('is asked for a part it does not have, and says so on both sides', async () => {
    const { port, sender } = offer({ parts: new Map() })
    sender.handleControl({
      type: 'part-request',
      fileHash: HASH,
      part: 'stem:vocal',
    })

    expect(ending(await sender.result)).toEqual([
      'failed',
      'The receiver asked for a part this bundle does not have.',
    ])
    expect(port.told('sync-abort')).toEqual([
      'That part is not in this bundle.',
    ])
  })

  it.each([
    [
      'a channel that closed',
      { channel: { readyState: 'closed' } },
      'The connection closed mid-transfer.',
    ],
    [
      'a transfer that was stopped',
      { signal: { aborted: true } },
      'The transfer was cancelled.',
    ],
    [
      'a channel that threw nothing readable',
      {
        channel: {
          send: () => {
            // eslint-disable-next-line no-throw-literal
            throw 'no words'
          },
        },
      },
      'The transfer did not finish.',
    ],
  ])('stops over %s', async (_name, over, line) => {
    const { port, sender } = offer(over)
    sender.handleControl({
      type: 'part-request',
      fileHash: HASH,
      part: 'stem:vocal',
    })

    expect(ending(await sender.result)).toEqual(['failed', line])
    expect(port.told('sync-abort')).toEqual([line])
  })

  it.each([
    [
      'declines it with a sentence',
      {
        type: 'sync-declined',
        fileHash: HASH,
        reason: 'no-room',
        message: 'No room over here.',
      },
      'No room over here.',
    ],
    [
      'declines it without one',
      { type: 'sync-declined', fileHash: HASH, reason: 'no-room' },
      'The other device would not accept the song.',
    ],
    [
      'could not keep it',
      { type: 'sync-failed', fileHash: HASH, message: 'It broke over here.' },
      'It broke over here.',
    ],
  ] satisfies [string, SyncWireMessage, string][])(
    'the other device %s',
    async (_name, frame, line) => {
      const { sender } = offer()
      sender.handleControl(frame)
      expect(ending(await sender.result)).toEqual(['failed', line])
    },
  )

  it('is stopped here, and tells the other device why', async () => {
    const { port, sender } = offer()
    sender.abort('Stopped on this device.')

    expect(ending(await sender.result)).toEqual([
      'failed',
      'Stopped on this device.',
    ])
    expect(port.told('sync-abort')).toEqual(['Stopped on this device.'])
  })
})

describe('the receiving device, word for word', () => {
  /** An import that asks for the one part, as the real one does. */
  const pulls = async (
    manifest: PortableBundleManifest,
    getPart: (info: PortablePartInfo) => Promise<Uint8Array>,
  ): Promise<{ outcome: 'imported'; sessionId: string }> => {
    await getPart(manifest.parts[0]!)
    return { outcome: 'imported', sessionId: 'new' }
  }

  function receive(
    importBundle: typeof pulls = pulls,
    opts: Parameters<typeof receiveBundleOverWire>[3] = {},
  ) {
    const port = side()
    const receiver = receiveBundleOverWire(
      MANIFEST,
      { sendControl: (frame) => port.sendControl(frame) },
      importBundle,
      opts,
    )
    return { port, receiver }
  }

  /** Wait until the part is asked for: the nth time, from one. */
  const asked = (port: ReturnType<typeof side>, times = 1): Promise<void> =>
    vi.waitFor(() =>
      expect(port.told('part-request').length).toBeGreaterThanOrEqual(times),
    )

  it('hears nothing more from the other device', async () => {
    const { port, receiver } = receive(pulls, { stallMs: 5 })
    const line =
      'The other device stopped sending. Check it is still awake and on the same network.'
    expect(ending(await receiver.result)).toEqual(['failed', line])
    expect(port.told('sync-failed')).toEqual([line])
  })

  it('cannot ask over a closed connection', async () => {
    const port = side()
    port.open = false
    const receiver = receiveBundleOverWire(
      MANIFEST,
      { sendControl: (frame) => port.sendControl(frame) },
      pulls,
    )
    const line = 'The connection to the other device closed.'
    expect(ending(await receiver.result)).toEqual(['failed', line])
    expect(port.told('sync-failed')).toEqual([line])
  })

  it('is sent more than it was told', async () => {
    const { port, receiver } = receive()
    await asked(port)
    receiver.handleChunk(new ArrayBuffer(5))

    const line = 'The other device sent more than it announced.'
    expect(ending(await receiver.result)).toEqual(['failed', line])
    expect(port.told('sync-failed')).toEqual([line])
  })

  it('gives a broken part up after asking for it again twice', async () => {
    const { port, receiver } = receive()
    for (const time of [1, 2, 3]) {
      await asked(port, time)
      receiver.handleChunk(new ArrayBuffer(4))
    }

    const line = 'The stem:vocal part did not arrive intact.'
    expect(ending(await receiver.result)).toEqual(['failed', line])
    expect(port.told('sync-failed')).toEqual([line])
  })

  it('has no room, and says so in place of taking the song', async () => {
    const { port, receiver } = receive(pulls, {
      checkRoom: () =>
        Promise.resolve({ ok: false, message: 'No room over here.' }),
    })
    expect(ending(await receiver.result)).toEqual([
      'failed',
      'No room over here.',
    ])
    expect(port.sent.map((frame) => [frame.type, frame.reason])).toEqual([
      ['sync-declined', 'no-room'],
    ])
    expect(port.told('sync-declined')).toEqual(['No room over here.'])
  })

  it.each([
    ['with its own words', new Error('It broke in here.'), 'It broke in here.'],
    ['with nothing', 'no words', 'The import did not finish.'],
  ])('cannot keep the song, thrown %s', async (_name, thrown, line) => {
    const { port, receiver } = receive(() => Promise.reject(thrown))
    expect(ending(await receiver.result)).toEqual(['failed', line])
    expect(port.told('sync-failed')).toEqual([line])
  })

  it('is stopped here, and tells the other device why', async () => {
    const { port, receiver } = receive()
    await asked(port)
    receiver.abort('Stopped on this device.')

    expect(ending(await receiver.result)).toEqual([
      'failed',
      'Stopped on this device.',
    ])
    expect(port.told('sync-failed')).toEqual(['Stopped on this device.'])
  })

  it('is stopped over there, and does not say it back', async () => {
    const { port, receiver } = receive()
    await asked(port)
    receiver.handleControl({
      type: 'sync-abort',
      fileHash: HASH,
      message: 'Stopped over there.',
    })

    expect(ending(await receiver.result)).toEqual([
      'failed',
      'Stopped over there.',
    ])
    expect(port.told('sync-failed')).toEqual([])
  })
})
