// ============================================================
// Party TV receiver — takes songs straight from the singers' phones
// ============================================================
//
// One song at a time (whose phone is next: tv-turns.ts). The TV asks (`want`),
// the phone offers a connection, and the song comes over it. When the two can't
// reach each other, the TV asks once more, for the relay (song-link.ts). Songs
// stay in this page's memory only; a reloaded TV asks for them again.

import type { ClientMessage, IceServer, PublicItem, PublicState, } from '../src/protocol'
import { PARTY_LIMITS } from '../src/protocol'
import type { SongHeader, Trouble } from './song-link'
import { answerTo, FULL, GOT_IT, isRelayed, openLink, troubleBetween, waysOf, } from './song-link'
import { computeTvCacheBudget, probeTvStorageNote } from './tv-budget'
import { createTurns } from './tv-turns'
import type { VoiceIn } from './voice-in'
import { takeVoice } from './voice-in'

const MAX_STAGE_BYTES = 4 * 1024 * 1024
/** From asking a phone to its first byte. */
const CONNECT_MS = 15000
/** So long the direct way gets, once both sides know where the other is. */
const DIRECT_MS = 6000
/** A try hangs that hasn't got a step further for this long. Either side may
 * look for its addresses for 2.5 seconds (song-link.ts). */
const HANGS_MS = 4000
/** Without a byte for this long, the phone is gone. */
const STALL_MS = 8000
/** From a try that failed to the next one. */
const RETRY_MS = 3000

export interface ReceivedSong {
  /** The lane and the lyrics, as the stage takes them. */
  readonly stage: unknown
  readonly audio: Blob
  /** The original singer, once that is here too. */
  readonly voice: Blob | null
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
  /** `n`: the try that is answered. */
  onSignal(itemId: string, sdp: string, n?: number): void
  /** The relay it asked for, or null when there is none. */
  onRelay(itemId: string, relay: IceServer[] | null, n?: number): void
  /** The singer wants another go at a song that didn't come. */
  onRetry(itemId: string): void
  /** Someone at the TV wants another go at the song they see there. */
  askAgain(itemId: string): void
  /** This TV was away, which no phone can help: they all start afresh. */
  onWelcome(): void
}

interface Incoming {
  /** The number its last word to the phone went by. */
  n: number
  readonly itemId: string
  readonly guestId: string
  readonly songId: string
  /** When it last got a step further. */
  steppedAt: number
  link: RTCPeerConnection | null
  /** The room was asked for the relay and hasn't answered yet. */
  asksRelay: boolean
  /** Set once the two may meet over it. */
  relay: IceServer[] | null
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
  const maxKeptBytes = computeTvCacheBudget()
  probeTvStorageNote(events.onNote)
  /** Oldest first, so the first one no longer waiting is the first to go. */
  let kept: { id: string; song: ReceivedSong }[] = []
  /** Phone songs in the queue or on stage, in the order they are sung. */
  let waiting: PublicItem[] = []
  let turns = createTurns()
  /** Why the last try failed: by song, or by guest when the phone couldn't be
   * reached, which goes for all its songs. */
  let troubles: Record<string, Trouble | undefined> = {}
  /** The phones whose last song needed the relay. Their next one starts there,
   * and still takes the direct way if there is one by then. */
  const needsRelay: Record<string, boolean | undefined> = {}
  /** The bytes of songs there was no room for, by fingerprint. */
  const tooBig: Record<string, number> = {}
  /** The phones that had left when the room last said. */
  let away: string[] = []
  /** The number of its last word to a phone. From the clock, or an answer to
   * the page before a reload would pass for one to this page. */
  let words = Date.now()
  let incoming: Incoming | null = null
  /** Original singers on their way. */
  let voices: { songId: string; voice: VoiceIn }[] = []
  let retryTimer = 0
  let currentId: string | null = null

  const songIds = (): string[] => kept.map((entry) => entry.id)

  function askNext(): void {
    if (incoming !== null || !receives) return
    window.clearTimeout(retryTimer)
    const have = songIds()
    const songs = waiting.filter(
      ({ id, arrival, media }) =>
        arrival === 'coming' &&
        have.indexOf(media.id) === -1 &&
        hasRoomFor(id, tooBig[media.id] ?? 0),
    )
    if (songs.length === 0) return
    const item = turns.take(songs)
    if (item === null) {
      retryTimer = window.setTimeout(askNext, turns.restLeft(songs))
      return
    }
    const asking: Incoming = {
      n: 0,
      itemId: item.id,
      guestId: item.guestId,
      songId: item.media.id,
      steppedAt: Date.now(),
      link: null,
      asksRelay: false,
      relay: null,
      header: null,
      parts: [],
      received: 0,
      timer: 0,
      trouble: 'quiet',
      ways: 'the phone sent nothing',
    }
    incoming = asking
    if (needsRelay[item.guestId] === true) askRelay(asking)
    else ask(asking)
  }

  function ask(from: Incoming): void {
    from.n = words += 1
    events.send({ t: 'want', itemId: from.itemId, n: from.n })
    expect(from, CONNECT_MS)
  }

  function askRelay(from: Incoming): void {
    if (incoming !== from || from.header !== null) return
    needsRelay[from.guestId] = true
    from.asksRelay = true
    from.n = words += 1
    events.send({ t: 'want', itemId: from.itemId, n: from.n, relay: true })
    // What a direct try has left, and more than the room needs to borrow it.
    expect(from, CONNECT_MS - DIRECT_MS)
  }

  /** The song that comes over, if this answers the last word about it. */
  function answered(itemId: string, n: number | undefined): Incoming | null {
    if (incoming === null || incoming.itemId !== itemId) return null
    return n === undefined || n === incoming.n ? incoming : null
  }

  /** The next sign of life has to come within this time. */
  function expect(from: Incoming, ms: number): void {
    window.clearTimeout(from.timer)
    from.timer = window.setTimeout(() => fail(from, 'no answer'), ms)
  }

  /** There may be a way now that no try knows: what went wrong with a song and
   * its phone counts no more. */
  function forgive(itemId: string): void {
    waiting
      .filter((item) => item.id === itemId)
      .forEach(({ id, guestId }) => {
        turns.hasNews(id, guestId)
        delete troubles[id]
        delete troubles[guestId]
      })
  }

  function letGo(of: Incoming): void {
    window.clearTimeout(of.timer)
    if (incoming === of) incoming = null
    holdVoices()
  }

  /** A song that comes in has the whole way to itself. */
  function holdVoices(): void {
    const isComing = incoming !== null && incoming.header !== null
    voices.forEach(({ voice }) => voice.hold(isComing))
  }

  /** Somebody asks again: this try makes room for a new one as soon as it
   * hangs. */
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
    turns.cutShort(from.guestId)
    askNext()
  }

  function fail(from: Incoming, why: string): void {
    if (incoming !== from) return
    letGo(from)
    if (from.link !== null) from.link.close()
    delete needsRelay[from.guestId]
    delete troubles[from.itemId]
    const isSong = from.trouble === 'broken'
    troubles[isSong ? from.itemId : from.guestId] = from.trouble
    const count = turns.failed(from.itemId, from.guestId, isSong)
    events.onNote(`phone song failed: ${why}, ${from.ways} (try ${count})`)
    events.onChange()
    retryTimer = window.setTimeout(askNext, RETRY_MS)
  }

  const isWanted = (entry: { id: string }): boolean =>
    waiting.some((item) => item.media.id === entry.id)
  const rankOf = (songId: string): number => {
    const idx = waiting.findIndex((item) => item.media.id === songId)
    return idx === -1 ? Infinity : idx
  }
  const targetRankOf = (itemId: string | null): number => {
    if (itemId === null) return Infinity
    const idx = waiting.findIndex((item) => item.id === itemId)
    return idx === -1 ? Infinity : idx
  }
  const isCurrentSong = (songId: string): boolean =>
    currentId !== null &&
    waiting.some((item) => item.id === currentId && item.media.id === songId)
  const voiceBytes = ({ song }: (typeof kept)[number]): number =>
    song.voice === null ? 0 : song.voice.size
  const bytesOf = (songs: typeof kept): number =>
    songs.reduce((sum, entry) => sum + entry.song.audio.size, 0)
  /** With the original singers, those on their way too. */
  const allBytesOf = (songs: typeof kept): number =>
    songs.reduce((sum, entry) => sum + voiceBytes(entry), bytesOf(songs)) +
    voices.reduce((sum, { voice }) => sum + voice.bytes(), 0)

  /** Whether `bytes` fits beside `current` and waiting songs ahead of `itemId`.
   * Later waiting songs and original singers make way for earlier ones. */
  function hasRoomFor(itemId: string, bytes: number): boolean {
    const rank = targetRankOf(itemId)
    const pinned = kept.filter(
      (entry) => isCurrentSong(entry.id) || rankOf(entry.id) <= rank,
    )
    return bytesOf(pinned) + bytes <= maxKeptBytes
  }

  function stopVoicesFor(songId: string): number {
    const coming = voices.filter((each) => each.songId === songId)
    const freed = coming.reduce((sum, { voice }) => sum + voice.bytes(), 0)
    coming.forEach(({ voice }) => voice.stop())
    return freed
  }

  function dropLaterSongs(targetRank: number, total: number): boolean {
    if (total <= maxKeptBytes || !Number.isFinite(targetRank)) return false
    let droppedWaiting = false
    const later = kept
      .filter(
        (entry) => !isCurrentSong(entry.id) && rankOf(entry.id) > targetRank,
      )
      .sort((a, b) => rankOf(b.id) - rankOf(a.id))
    for (const victim of later) {
      if (total <= maxKeptBytes) break
      total -= victim.song.audio.size + voiceBytes(victim)
      total -= stopVoicesFor(victim.id)
      tooBig[victim.id] = victim.song.audio.size
      kept = kept.filter((entry) => entry.id !== victim.id)
      droppedWaiting = true
    }
    return droppedWaiting
  }

  /** Drops played songs oldest first, then original singers of waiting songs
   * from the back, then kept audio of waiting songs strictly behind `itemId`.
   * The song on stage stays. */
  function makeRoomFor(itemId: string | null, bytes: number): void {
    let total = allBytesOf(kept) + bytes
    kept = kept.filter((entry) => {
      if (total <= maxKeptBytes || isWanted(entry)) return true
      total -= entry.song.audio.size + voiceBytes(entry)
      return false
    })
    const mayGo = waiting.filter((item) => item.id !== currentId).reverse()
    for (const { media } of mayGo) {
      if (total <= maxKeptBytes) return
      total -= stopVoicesFor(media.id)
      kept = kept.map((entry) => {
        if (entry.id !== media.id || entry.song.voice === null) return entry
        total -= voiceBytes(entry)
        return { id: entry.id, song: { ...entry.song, voice: null } }
      })
    }
    if (dropLaterSongs(targetRankOf(itemId), total)) {
      events.send({ t: 'have', songIds: songIds() })
    }
  }

  /** The song is here. Its original singer comes after it. */
  function askForVoice(
    songId: string,
    link: RTCPeerConnection,
    channel: RTCDataChannel,
  ): void {
    const voice = takeVoice(link, channel, {
      fits: (bytes) =>
        allBytesOf(kept.filter(isWanted)) + bytes <= maxKeptBytes,
      onHere: (sound) => {
        makeRoomFor(null, sound.size)
        kept = kept.map((entry) =>
          entry.id === songId
            ? { id: songId, song: { ...entry.song, voice: sound } }
            : entry,
        )
        events.onChange()
      },
      onNote: events.onNote,
      onOver: () => {
        voices = voices.filter((each) => each.voice !== voice)
      },
    })
    voices.push({ songId, voice })
  }

  /** Which way the song came, for the log and for this phone's next one. */
  function noteWay(from: Incoming, link: RTCPeerConnection, bytes: number) {
    void isRelayed(link).then((isOver) => {
      needsRelay[from.guestId] = isOver
      const way = isOver ? ' over the relay' : ''
      events.onNote(`phone song here: ${bytes} bytes${way}`)
    })
  }

  /** The last word to a phone, which hangs up when it has read it. */
  function goodbye(
    from: Incoming,
    channel: RTCDataChannel,
    word: string,
  ): void {
    // It may be gone already.
    if (channel.readyState === 'open') channel.send(word)
    window.setTimeout(() => from.link?.close(), RETRY_MS)
    letGo(from)
  }

  function onData(
    from: Incoming,
    channel: RTCDataChannel,
    data: unknown,
  ): void {
    if (incoming !== from) return
    if (from.header === null) {
      from.trouble = 'broken'
      turns.reached(from.guestId)
      delete troubles[from.guestId]
      from.header = readHeader(data, from.songId)
      if (from.header === null) {
        fail(from, 'not a song')
        return
      }
      const { audioBytes } = from.header
      if (hasRoomFor(from.itemId, audioBytes)) {
        delete tooBig[from.songId]
        makeRoomFor(from.itemId, audioBytes)
        holdVoices()
        expect(from, STALL_MS)
        return
      }
      // Nothing is wrong with it: it comes once another was sung.
      tooBig[from.songId] = audioBytes
      goodbye(from, channel, FULL)
      events.onNote(
        `no room yet for a phone song: ${audioBytes} bytes (budget ${Math.round(maxKeptBytes / (1024 * 1024))} MB)`,
      )
      events.onChange()
      askNext()
      return
    }
    if (!(data instanceof ArrayBuffer)) return
    const { stageBytes, audioBytes, mime, voice } = from.header
    from.parts.push(data)
    from.received += data.byteLength
    if (from.received > stageBytes + audioBytes) {
      fail(from, 'too long')
      return
    }
    expect(from, STALL_MS)
    events.onChange()
    if (from.received < stageBytes + audioBytes) return
    // All of it is here, so the phone may go.
    channel.onclose = null
    const whole = new Blob(from.parts)
    from.parts = []
    new Response(whole.slice(0, stageBytes))
      .json()
      .then((stage: unknown) => {
        if (incoming !== from) return
        const audio = whole.slice(stageBytes, whole.size, mime)
        kept.push({ id: from.songId, song: { stage, audio, voice: null } })
        const { link } = from
        if (link !== null) noteWay(from, link, whole.size)
        if (link !== null && voice === true) {
          letGo(from)
          askForVoice(from.songId, link, channel)
        } else goodbye(from, channel, GOT_IT)
        delete troubles[from.itemId]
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
      if (nowOn !== currentId) turns.startAfresh()
      currentId = nowOn
      const isAway = (item: PublicItem): boolean => item.arrival === 'missing'
      waiting
        .filter((item) => !isAway(item) && away.indexOf(item.id) !== -1)
        .forEach((item) => forgive(item.id))
      away = waiting.filter(isAway).map((item) => item.id)
      const from = incoming
      if (from !== null && !waiting.some((item) => item.id === from.itemId)) {
        // Taken out of the queue on its way here.
        letGo(from)
        if (from.link !== null) from.link.close()
      }
      // Sung, skipped or taken out before its original singer was here.
      voices
        .filter(({ songId }) => !isWanted({ id: songId }))
        .forEach(({ voice }) => voice.stop())
      askNext()
    },
    onSignal(itemId, sdp, n) {
      const from = answered(itemId, n)
      if (from === null || from.link !== null) return
      const link = openLink(from.relay)
      from.link = link
      from.trouble = 'unreached'
      from.steppedAt = Date.now()
      link.ondatachannel = (event) => {
        const { channel } = event
        channel.binaryType = 'arraybuffer'
        // Nothing counts any more once the relay has taken this link's place.
        channel.onmessage = (message) => {
          if (from.link === link) onData(from, channel, message.data)
        }
        channel.onclose = () => {
          // The phone begins anew with the relay, and may hear of it first.
          if (from.link === link && !from.asksRelay)
            fail(from, 'the phone hung up')
        }
      }
      answerTo(link, sdp)
        .then((mine) => {
          if (from.trouble === 'unreached')
            from.trouble = troubleBetween(mine, sdp)
          from.ways = `phone ${waysOf(sdp)}, TV ${waysOf(mine)}`
          from.steppedAt = Date.now()
          events.send({ t: 'signal', itemId, n, sdp: mine })
          if (from.relay === null)
            window.setTimeout(() => askRelay(from), DIRECT_MS)
        })
        .catch((error: unknown) => fail(from, String(error)))
    },
    onRelay(itemId, relay, n) {
      const from = answered(itemId, n)
      if (from === null) return
      from.asksRelay = false
      if (relay === null) {
        delete needsRelay[from.guestId]
        // A direct try that is on goes on.
        if (from.link === null) ask(from)
        return
      }
      // The phone has it too and begins anew, whatever came by now.
      if (from.link !== null) from.link.close()
      from.link = null
      from.header = null
      from.parts = []
      from.received = 0
      from.relay = relay
      from.steppedAt = Date.now()
      expect(from, CONNECT_MS)
    },
    onRetry(itemId) {
      forgive(itemId)
      const item = waiting.filter((each) => each.id === itemId)[0]
      // It says nothing about the way to another phone.
      if (incoming !== null && incoming.guestId === item?.guestId)
        startOver(incoming)
      askNext()
      events.onChange()
    },
    askAgain(itemId) {
      forgive(itemId)
      turns.endRest()
      const from = incoming
      // A phone that hasn't answered yet says so itself when it's back. And no
      // phone is cut short twice in a row, or a slow one never gets there while
      // someone keeps pressing.
      if (
        from !== null &&
        from.link !== null &&
        !turns.wasCutShort(from.guestId)
      )
        startOver(from)
      askNext()
      events.onChange()
    },
    onWelcome() {
      turns = createTurns()
      troubles = {}
      // The phone's answer went nowhere, or the room's about the relay.
      const from = incoming
      if (from === null || from.header !== null) return
      if (from.link !== null && !from.asksRelay) return
      letGo(from)
      if (from.link !== null) from.link.close()
    },
  }
}
