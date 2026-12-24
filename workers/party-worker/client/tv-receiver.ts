// ============================================================
// Party TV receiver — takes songs straight from the singers' phones
// ============================================================
//
// One song at a time, in the order of the queue. The TV asks (`want`), the
// phone offers a connection, and the song comes over it. Songs stay in this
// page's memory only; a reloaded TV asks for them again.

import type { ClientMessage, PublicItem, PublicState } from '../src/protocol'
import { PARTY_LIMITS } from '../src/protocol'
import type { SongHeader, Trouble } from './song-link'
import { answerTo, GOT_IT, openLink, troubleBetween, waysOf } from './song-link'

/** Sound kept for songs that wait or played: about 16 of four minutes. */
const MAX_KEPT_BYTES = 96 * 1024 * 1024
const MAX_STAGE_BYTES = 4 * 1024 * 1024
/** From asking a phone to its first byte. */
const CONNECT_MS = 15000
/** A try hangs that hasn't got a step further for this long. Either side may
 * look for its addresses for 2.5 seconds (song-link.ts). */
const HANGS_MS = 4000
/** Without a byte for this long, the phone is gone. */
const STALL_MS = 8000
/** So many tries come quickly, one after the other. */
const TRIES = 3
const RETRY_MS = 3000
/** After those it rests this long before each: the phone may have joined the
 * Wi-Fi by then, and the room sleeps in between. */
const REST_MS = 20000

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
  /** 0 to 1 for the song coming in now or here, null for any other. */
  progress(item: PublicItem): number | null
  /** Why a song isn't here, as far as the TV found out. */
  trouble(item: PublicItem): Trouble | null
  /** Null once this page has no party any more. */
  follow(party: PublicState | null): void
  onSignal(itemId: string, sdp: string): void
  /** The singer wants another go at a song that didn't come. */
  onRetry(itemId: string): void
  /** Someone at the TV wants another go at all of them. */
  askAgain(): void
  /** This TV was away, which no phone can help: they all start afresh. */
  onWelcome(): void
}

interface Incoming {
  readonly itemId: string
  readonly guestId: string
  readonly songId: string
  /** When it last got a step further. */
  steppedAt: number
  link: RTCPeerConnection | null
  header: SongHeader | null
  parts: ArrayBuffer[]
  received: number
  timer: number
  /** What is wrong if nothing more comes. */
  trouble: Trouble
  /** The kinds of addresses the two sides gave each other. */
  ways: string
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
  /** Failed tries, and why the last one failed: by song, or by guest when the
   * phone couldn't be reached, which goes for all its songs. */
  let tries: Record<string, number> = {}
  let troubles: Record<string, Trouble | undefined> = {}
  /** The phones that had left when the room last said. */
  let away: string[] = []
  /** No phone that failed often is asked before this. */
  let restUntil = 0
  let incoming: Incoming | null = null
  let retryTimer = 0
  let currentId: string | null = null

  const songIds = (): string[] => kept.map((entry) => entry.id)
  const failuresOf = (item: PublicItem): number =>
    (tries[item.id] ?? 0) + (tries[item.guestId] ?? 0)

  function askNext(): void {
    if (incoming !== null || !receives) return
    window.clearTimeout(retryTimer)
    const have = songIds()
    let item: PublicItem | null = null
    // A phone or a song that failed lets the others go first.
    for (const each of waiting)
      if (
        each.arrival === 'coming' &&
        have.indexOf(each.media.id) === -1 &&
        (item === null || failuresOf(each) < failuresOf(item))
      )
        item = each
    if (item === null) return
    const rest = restUntil - Date.now()
    if (failuresOf(item) >= TRIES && rest > 0) {
      retryTimer = window.setTimeout(askNext, rest)
      return
    }
    const asking: Incoming = {
      itemId: item.id,
      guestId: item.guestId,
      songId: item.media.id,
      steppedAt: Date.now(),
      link: null,
      header: null,
      parts: [],
      received: 0,
      timer: 0,
      trouble: 'quiet',
      ways: 'the phone sent nothing',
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

  /** A fresh start for a song, or for a guest's phone. */
  function forget(id: string): void {
    delete tries[id]
    delete troubles[id]
  }

  function letGo(of: Incoming): void {
    window.clearTimeout(of.timer)
    if (incoming === of) incoming = null
  }

  /** Somebody asks again, so there may be a way now that this try doesn't
   * know: it makes room for a new one as soon as it hangs. */
  function startOver(from: Incoming): void {
    if (incoming !== from || from.header !== null) return
    window.clearTimeout(from.timer)
    const left = from.steppedAt + HANGS_MS - Date.now()
    if (left > 0) {
      from.timer = window.setTimeout(() => startOver(from), left)
      return
    }
    letGo(from)
    if (from.link !== null) from.link.close()
    askNext()
  }

  function fail(from: Incoming, why: string): void {
    if (incoming !== from) return
    letGo(from)
    if (from.link !== null) from.link.close()
    delete troubles[from.itemId]
    const id = from.trouble === 'broken' ? from.itemId : from.guestId
    tries[id] = (tries[id] ?? 0) + 1
    troubles[id] = from.trouble
    restUntil = Date.now() + REST_MS
    events.onNote(`phone song failed: ${why}, ${from.ways} (try ${tries[id]})`)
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
      from.trouble = 'broken'
      forget(from.guestId)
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
        forget(from.itemId)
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
    progress(item) {
      if (songIds().indexOf(item.media.id) !== -1) return 1
      if (incoming === null || incoming.itemId !== item.id) return null
      const { header, received } = incoming
      return header === null
        ? 0
        : received / (header.stageBytes + header.audioBytes)
    },
    trouble: (item) => troubles[item.id] ?? troubles[item.guestId] ?? null,
    follow(party) {
      const current = party === null ? null : party.current
      waiting = (current === null ? [] : [current])
        .concat(party === null ? [] : party.queue)
        .filter((item) => item.media.kind === 'phone')
      // With every new singer, a phone that couldn't be reached gets its
      // tries back: it may have joined the Wi-Fi by now.
      const nowOn = current === null ? null : current.id
      if (nowOn !== currentId) tries = {}
      currentId = nowOn
      const isAway = (item: PublicItem): boolean => item.arrival === 'missing'
      waiting
        .filter((item) => !isAway(item) && away.indexOf(item.id) !== -1)
        .forEach((item) => {
          forget(item.id)
          forget(item.guestId)
        })
      away = waiting.filter(isAway).map((item) => item.id)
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
      from.trouble = 'unreached'
      from.steppedAt = Date.now()
      link.ondatachannel = (event) => {
        const { channel } = event
        channel.binaryType = 'arraybuffer'
        channel.onmessage = (message) => onData(from, channel, message.data)
        channel.onclose = () => fail(from, 'the phone hung up')
      }
      answerTo(link, sdp)
        .then((mine) => {
          if (from.trouble === 'unreached')
            from.trouble = troubleBetween(mine, sdp)
          from.ways = `phone ${waysOf(sdp)}, TV ${waysOf(mine)}`
          from.steppedAt = Date.now()
          events.send({ t: 'signal', itemId, sdp: mine })
        })
        .catch((error: unknown) => fail(from, String(error)))
    },
    onRetry(itemId) {
      forget(itemId)
      waiting
        .filter((item) => item.id === itemId)
        .forEach(({ guestId }) => {
          forget(guestId)
          if (incoming !== null && incoming.guestId === guestId)
            startOver(incoming)
        })
      askNext()
      events.onChange()
    },
    askAgain() {
      tries = {}
      troubles = {}
      if (incoming !== null) startOver(incoming)
      askNext()
      events.onChange()
    },
    onWelcome() {
      tries = {}
      troubles = {}
      // Its phone's answer went nowhere.
      if (incoming !== null && incoming.link === null) letGo(incoming)
    },
  }
}
