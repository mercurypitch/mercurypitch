// ============================================================
// Party TV receiver — takes songs straight from the singers' phones
// ============================================================
//
// One song at a time, in the order of the queue. The TV asks (`want`), the
// phone offers a connection, and the song comes over it. Songs stay in this
// page's memory only; a reloaded TV asks for them again.

import type { ClientMessage, PublicItem, PublicState } from '../src/protocol'
import { PARTY_LIMITS } from '../src/protocol'
import type { SongHeader } from './song-link'
import { GOT_IT, localSdp, openLink } from './song-link'

/** Sound kept for songs that wait or played: about 16 of four minutes. */
const MAX_KEPT_BYTES = 96 * 1024 * 1024
const MAX_STAGE_BYTES = 4 * 1024 * 1024
/** From asking a phone to its first byte. */
const CONNECT_MS = 15000
/** Without a byte for this long, the phone is gone. */
const STALL_MS = 8000
const TRIES = 3
const RETRY_MS = 3000

export interface ReceivedSong {
  /** The lane and the lyrics, as the stage takes them. */
  readonly stage: unknown
  readonly audio: Blob
}

interface ReceiverEvents {
  send(message: ClientMessage): void
  /** A song arrived, or one is a bit further. */
  onChange(): void
  onNote(line: string): void
}

export interface SongReceiver {
  /** This browser can take songs. */
  readonly receives: boolean
  /** The ids of the songs it has. */
  songIds(): string[]
  song(id: string): ReceivedSong | null
  /** 0 to 1 for the song coming in now, null for any other. */
  progress(itemId: string): number | null
  follow(party: PublicState): void
  onSignal(itemId: string, sdp: string): void
  /** The singer wants another go at a song the TV gave up on. */
  onRetry(itemId: string): void
}

interface Incoming {
  readonly itemId: string
  readonly songId: string
  link: RTCPeerConnection | null
  header: SongHeader | null
  parts: ArrayBuffer[]
  received: number
  timer: number
}

function readHeader(raw: unknown, songId: string): SongHeader | null {
  if (typeof raw !== 'string') return null
  try {
    const header = JSON.parse(raw) as SongHeader
    const fits =
      header.songId === songId &&
      header.stageBytes > 0 &&
      header.stageBytes <= MAX_STAGE_BYTES &&
      header.audioBytes > 0 &&
      header.audioBytes <= PARTY_LIMITS.maxSongBytes &&
      /^audio\/[\w.+-]+$/.test(header.mime)
    return fits ? header : null
  } catch {
    return null
  }
}

export function createReceiver(events: ReceiverEvents): SongReceiver {
  const receives = typeof RTCPeerConnection === 'function'
  /** Oldest first, so the first one no longer waiting is the first to go. */
  let kept: { id: string; song: ReceivedSong }[] = []
  /** Phone songs in the queue or on stage, in the order they are sung. */
  let waiting: PublicItem[] = []
  let tries: Record<string, number> = {}
  let incoming: Incoming | null = null
  let retryTimer = 0
  let currentId: string | null = null

  const songIds = (): string[] => kept.map((entry) => entry.id)

  function askNext(): void {
    if (incoming !== null || !receives) return
    window.clearTimeout(retryTimer)
    const have = songIds()
    const open = waiting.filter(
      (item) =>
        item.arrival === 'coming' &&
        have.indexOf(item.media.id) === -1 &&
        (tries[item.id] ?? 0) < TRIES,
    )
    // One that failed lets the others go first.
    open.sort((a, b) => (tries[a.id] ?? 0) - (tries[b.id] ?? 0))
    const item = open[0]
    if (item === undefined) return
    const asking: Incoming = {
      itemId: item.id,
      songId: item.media.id,
      link: null,
      header: null,
      parts: [],
      received: 0,
      timer: 0,
    }
    incoming = asking
    expect(asking, CONNECT_MS)
    events.send({ t: 'want', itemId: item.id })
  }

  /** The next sign of life has to come within this time. */
  function expect(from: Incoming, ms: number): void {
    window.clearTimeout(from.timer)
    from.timer = window.setTimeout(() => fail(from, 'no answer'), ms)
  }

  function letGo(of: Incoming): void {
    window.clearTimeout(of.timer)
    if (incoming === of) incoming = null
  }

  function fail(from: Incoming, why: string): void {
    if (incoming !== from) return
    letGo(from)
    if (from.link !== null) from.link.close()
    tries[from.itemId] = (tries[from.itemId] ?? 0) + 1
    events.onNote(`phone song failed: ${why} (try ${tries[from.itemId]})`)
    events.onChange()
    retryTimer = window.setTimeout(askNext, RETRY_MS)
  }

  /** Drops played songs, oldest first, until the new one has room. */
  function makeRoom(bytes: number): boolean {
    let total = kept.reduce((sum, entry) => sum + entry.song.audio.size, bytes)
    kept = kept.filter((entry) => {
      const wanted = waiting.some((item) => item.media.id === entry.id)
      if (total <= MAX_KEPT_BYTES || wanted) return true
      total -= entry.song.audio.size
      return false
    })
    return total <= MAX_KEPT_BYTES
  }

  function onData(
    from: Incoming,
    channel: RTCDataChannel,
    data: unknown,
  ): void {
    if (incoming !== from) return
    if (from.header === null) {
      from.header = readHeader(data, from.songId)
      if (from.header === null) fail(from, 'not a song')
      else if (!makeRoom(from.header.audioBytes)) fail(from, 'no room')
      else expect(from, STALL_MS)
      return
    }
    if (!(data instanceof ArrayBuffer)) return
    const { stageBytes, audioBytes, mime } = from.header
    from.parts.push(data)
    from.received += data.byteLength
    if (from.received > stageBytes + audioBytes) {
      fail(from, 'too long')
      return
    }
    expect(from, STALL_MS)
    events.onChange()
    if (from.received < stageBytes + audioBytes) return
    const whole = new Blob(from.parts)
    from.parts = []
    new Response(whole.slice(0, stageBytes))
      .json()
      .then((stage: unknown) => {
        if (incoming !== from) return
        const audio = whole.slice(stageBytes, whole.size, mime)
        kept.push({ id: from.songId, song: { stage, audio } })
        channel.send(GOT_IT)
        // The phone hangs up when it has read that.
        window.setTimeout(() => from.link?.close(), RETRY_MS)
        letGo(from)
        events.onNote(`phone song here: ${whole.size} bytes`)
        events.send({ t: 'have', songIds: songIds() })
        events.onChange()
        askNext()
      })
      .catch(() => fail(from, 'unreadable'))
  }

  return {
    receives,
    songIds,
    song(id) {
      const found = kept.filter((entry) => entry.id === id)[0]
      return found === undefined ? null : found.song
    },
    progress(itemId) {
      if (incoming === null || incoming.itemId !== itemId) return null
      const { header, received } = incoming
      return header === null
        ? 0
        : received / (header.stageBytes + header.audioBytes)
    },
    follow(party) {
      const all = party.current === null ? [] : [party.current]
      waiting = all
        .concat(party.queue)
        .filter((item) => item.media.kind === 'phone')
      // With every new singer, a phone that couldn't be reached gets its
      // tries back: it may have joined the Wi-Fi by now.
      const nowOn = party.current === null ? null : party.current.id
      if (nowOn !== currentId) tries = {}
      currentId = nowOn
      const from = incoming
      if (from !== null && !waiting.some((item) => item.id === from.itemId)) {
        // Taken out of the queue on its way here.
        letGo(from)
        if (from.link !== null) from.link.close()
      }
      askNext()
    },
    onSignal(itemId, sdp) {
      const from = incoming
      if (from === null || from.itemId !== itemId || from.link !== null) return
      const link = openLink()
      from.link = link
      link.ondatachannel = (event) => {
        const { channel } = event
        channel.binaryType = 'arraybuffer'
        channel.onmessage = (message) => onData(from, channel, message.data)
        channel.onclose = () => fail(from, 'the phone hung up')
      }
      link
        .setRemoteDescription({
          type: 'offer',
          // Engines before Chromium 71 (LG up to 2020) refuse the whole offer
          // over this line, which only concerns sound and video.
          sdp: sdp.replace(/a=extmap-allow-mixed\r\n/g, ''),
        })
        .then(() => link.createAnswer())
        .then((answer) => link.setLocalDescription(answer))
        .then(() => localSdp(link))
        .then((mine) => events.send({ t: 'signal', itemId, sdp: mine }))
        .catch((error: unknown) => fail(from, String(error)))
    },
    onRetry(itemId) {
      delete tries[itemId]
      askNext()
    },
  }
}
