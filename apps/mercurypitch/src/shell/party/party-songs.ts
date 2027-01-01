// ============================================================
// The party on a TV: the songs of this phone, and their way there
// ============================================================
//
// The reading, the packing and the sending are the party's own
// (workers/party-worker/stage/phone-songs.ts), the same a guest's web page
// uses, so the TV can't tell the two apart. This keeps what the screen shows
// of it, and writes one line to the console for each step: how long the
// packing took, which way the song went, and when the TV had it.

import { createSignal } from 'solid-js'
import type { LibrarySong, PhoneSongsModule, Sending, } from '../../../../../workers/party-worker/client/phone-songs-api'
import type { Trouble } from '../../../../../workers/party-worker/client/song-link'
import type { ErrorCode, IceServer, PublicItem, ServerMessage, } from '../../../../../workers/party-worker/src/protocol'
import { oneByOne } from '../../../../../workers/party-worker/stage/one-by-one'
import { allSongs, isSender, online, party, say } from './party-state'

/** Why a song wasn't added. */
export type SongRefusal =
  | 'not_here'
  | 'not_packed'
  | 'queue_full'
  | 'guest_limit'
  | 'duplicate'
  | 'song_too_big'
  | 'no_receiver'
  | 'rate_limited'
  | 'failed'

/** Why a song of the queue could not be read a second time: it left this
 *  phone, or it wouldn't pack. */
type Unread = 'gone' | 'unpacked'

/** Where a song of this phone is, while the TV doesn't have it. */
export type SongNews =
  | { kind: 'packing' | 'sending'; percent: number }
  | { kind: 'waiting' | 'full' | Unread }
  | { kind: 'trouble'; trouble: Trouble }

type Trip =
  | { state: 'sending'; ratio: number }
  | { state: 'failed'; trouble: Trouble }
  | { state: 'full' }

const REFUSALS: Partial<Record<ErrorCode, SongRefusal>> = {
  queue_full: 'queue_full',
  guest_limit: 'guest_limit',
  duplicate: 'duplicate',
  song_too_big: 'song_too_big',
  no_receiver: 'no_receiver',
  rate_limited: 'rate_limited',
}

const [library, setLibrary] = createSignal<readonly LibrarySong[] | null>(null)
const [trips, setTrips] = createSignal<Readonly<Record<string, Trip>>>({})
/** The song being read and packed, 0 to 1. */
const [packing, setPacking] = createSignal<{
  songId: string
  ratio: number
} | null>(null)
/** A song that was tapped and is not in the queue yet. */
const [picked, setPicked] = createSignal<{
  id: string
  title: string
} | null>(null)
const [refusal, setRefusal] = createSignal<SongRefusal | null>(null)

/** Songs of the queue that could not be read a second time, until they are
 *  picked again. */
const [lost, setLost] = createSignal<ReadonlyMap<string, Unread>>(new Map())

export { library, picked, refusal }

let reader: Promise<PhoneSongsModule> | null = null
let songs: PhoneSongsModule | null = null
let sending: { itemId: string; n?: number; link: Sending } | null = null
/** So many of this phone's songs are kept ready ahead of the TV. The sending
 *  keeps twelve at most, and a host may have more waiting than that. */
const AHEAD = 5
/** The add that waits for the server's answer. */
let asked: { req: number; songId: string; isPhone: boolean } | null = null
let requests = 0
/** The song of an add whose answer was lost with the line. The queue says
 *  whether it arrived. */
let unanswered: string | null = null
/** So long a song waits for the one before it. Reading a song has no end of
 *  its own on a phone that lost its way in it, and must not keep every later
 *  one from the TV. */
const TURN_MS = 60_000
/** One song is read at a time: two at once are more than a small phone's
 *  memory holds. */
const inTurn = oneByOne(TURN_MS)
/** Songs the TV has, whose original singer is still on its way there. */
const [voices, setVoices] = createSignal<readonly Sending[]>([])
/** The songs of the queue are being read again, one after the other. */
let isBringing = false
/** When each song was tapped, to say how long it took to the stage. */
const tappedAt = new Map<string, number>()
let onStage: string | null = null
/** Raised by leaving: what was under way for the last party is dropped. */
let round = 0
/** The last song went over the relay, so the microphone starts there. */
let isApart = false

export const needsRelay = (): boolean => isApart

const seconds = (ms: number): string => `${(ms / 1000).toFixed(1)} s`
const megabytes = (bytes: number): string =>
  `${(bytes / 1_048_576).toFixed(1)} MB`

function note(line: string): void {
  console.info(`[party] ${line}`)
}

function load(): Promise<PhoneSongsModule> {
  reader ??= import('../../../../../workers/party-worker/stage/phone-songs')
    .then(({ phoneSongs }) => {
      songs = phoneSongs
      return phoneSongs
    })
    .catch((error: unknown) => {
      reader = null
      throw error
    })
  return reader
}

/** Reads the list of songs this phone holds. */
export async function refreshLibrary(): Promise<void> {
  try {
    setLibrary(await (await load()).library())
  } catch {
    setLibrary((known) => known ?? [])
  }
}

export function sendableIds(): string[] {
  return songs === null ? [] : songs.songIds()
}

function setTrip(itemId: string, trip: Trip | null): void {
  setTrips((all) => {
    const { [itemId]: _gone, ...rest } = all
    return trip === null ? rest : { ...rest, [itemId]: trip }
  })
}

// ── Adding one ───────────────────────────────────────────────

function ask(
  message:
    | { t: 'addPhone'; song: { id: string; title: string; bytes: number } }
    | { t: 'addExample'; songId: string },
): void {
  requests += 1
  asked = {
    req: requests,
    songId: message.t === 'addPhone' ? message.song.id : message.songId,
    isPhone: message.t === 'addPhone',
  }
  if (!say({ ...message, req: requests })) addLost()
}

/** The line broke while an add was out: nobody knows whether it arrived, so
 *  nothing is said before the queue has been seen again (`checkAdd`). */
export function addLost(): void {
  if (asked === null) return
  unanswered = asked.songId
  asked = null
}

/** The queue as it is after the line was lost: is the song in it? */
export function checkAdd(): void {
  if (unanswered === null) return
  const songId = unanswered
  unanswered = null
  if (!allSongs().some(({ media }) => media.id === songId)) {
    tappedAt.delete(songId)
    setRefusal('failed')
  }
}

/** The party refused something that wasn't an add. */
export function onRefused(error: ErrorCode): void {
  const why = REFUSALS[error]
  if (why !== undefined) setRefusal(why)
}

export function onResult(
  message: Extract<ServerMessage, { t: 'result' }>,
): void {
  if (asked === null || message.req !== asked.req) return
  const { songId, isPhone } = asked
  asked = null
  if (message.ok) return
  if (isPhone) tappedAt.delete(songId)
  setRefusal(REFUSALS[message.error] ?? 'failed')
}

export function addExample(songId: string): void {
  setRefusal(null)
  ask({ t: 'addExample', songId })
}

/** This song in the queue or on stage, whoever added it. */
const inQueue = (songId: string): PublicItem | undefined =>
  allSongs().find(({ media }) => media.kind === 'phone' && media.id === songId)

/** Reads and packs one of this phone's songs, and puts it in the queue. What
 *  the party would refuse is refused before the work, not after it. */
export async function addSong(song: LibrarySong): Promise<void> {
  if (picked() !== null) return
  // One that only waits to be read again is on its way already (`bringBack`).
  const isStuck = lost().has(song.id)
  if (inQueue(song.id) !== undefined && !isStuck) {
    setRefusal('duplicate')
    return
  }
  const now = party()
  if (now !== null && now.tvOnline && !now.tvReceives) {
    setRefusal('no_receiver')
    return
  }
  const at = round
  const from = performance.now()
  setRefusal(null)
  setPicked({ id: song.id, title: song.title })
  tappedAt.set(song.id, from)
  const opened = await take(song.id)
  if (at !== round) return
  setPicked(null)
  if (typeof opened === 'string') {
    tappedAt.delete(song.id)
    setRefusal(opened)
    return
  }
  note(
    `song ready: ${megabytes(opened.bytes)} after ${seconds(performance.now() - from)}`,
  )
  notLost(song.id)
  // It stands in the queue already, and the TV waited for it.
  const queued = inQueue(song.id)
  if (queued !== undefined && isSender(queued)) {
    say({ t: 'have', songIds: sendableIds() })
  } else ask({ t: 'addPhone', song: opened })
}

function notLost(songId: string): void {
  setLost((all) => new Map([...all].filter(([id]) => id !== songId)))
}

/** Another try at a song of the queue that wouldn't pack. */
export function readAgain(songId: string): void {
  notLost(songId)
  bringBack()
}

export function dropRefusal(): void {
  setRefusal(null)
}

type Opened = { id: string; title: string; bytes: number } | SongRefusal

function take(songId: string): Promise<Opened> {
  const at = round
  return inTurn<Opened>(() =>
    at === round ? readAndPack(songId) : 'not_packed',
  )
}

/** Never throws: the next song waits for it (`take`). */
async function readAndPack(songId: string): Promise<Opened> {
  const at = round
  setPacking({ songId, ratio: 0 })
  try {
    const reading = await load()
    // Left while the reader itself was on its way: nothing to forget yet then.
    if (at !== round) return 'not_packed'
    const opened = await reading.take(songId, (ratio) => {
      if (at === round) setPacking({ songId, ratio })
    })
    if (opened.ok) return opened.song
    return opened.problem === 'not_here' ? 'not_here' : 'not_packed'
  } catch {
    return 'not_packed'
  } finally {
    if (at === round) setPacking(null)
  }
}

/** After the app was closed, its songs still wait in the queue: reads the
 *  first of them again, then the next. */
function bringBack(): void {
  if (isBringing || !online()) return
  const held = sendableIds()
  const mine = allSongs()
    .filter((item) => isSender(item) && item.arrival !== 'here')
    .slice(0, AHEAD)
  songs?.prune(mine.map((item) => item.media.id))
  const next = mine.find(
    ({ media }) => !held.includes(media.id) && !lost().has(media.id),
  )
  if (next === undefined) return
  const at = round
  const songId = next.media.id
  isBringing = true
  void take(songId).then((opened) => {
    if (at !== round) return
    isBringing = false
    const now = sendableIds()
    if (typeof opened === 'string' || !now.includes(opened.id)) {
      const why: Unread = opened === 'not_here' ? 'gone' : 'unpacked'
      setLost((all) => new Map(all).set(songId, why))
    } else say({ t: 'have', songIds: now })
    bringBack()
  })
}

// ── On their way ─────────────────────────────────────────────

/** The TV is ready for this song. With `relay`, the direct way came to
 *  nothing. */
export function onWant(message: Extract<ServerMessage, { t: 'want' }>): void {
  if (songs === null) return
  const { itemId, songId, n } = message
  const relay: IceServer[] | null = message.servers ?? null
  isApart = relay !== null
  sending?.link.stop()
  sending = null
  const from = performance.now()
  let way = 'on its way'
  const over = (): void => {
    if (sending?.itemId === itemId) sending = null
  }
  const link = songs.send(
    songId,
    {
      onSignal: (sdp) => say({ t: 'signal', itemId, n, sdp }),
      onWay: (isRelayed) => {
        way = isRelayed ? 'over the relay' : 'straight to the TV'
        note(`way open: ${way}, after ${seconds(performance.now() - from)}`)
      },
      onProgress: (ratio) => setTrip(itemId, { state: 'sending', ratio }),
      onDone: () => {
        note(`song sent: ${way}, ${seconds(performance.now() - from)} in all`)
        setTrip(itemId, null)
        over()
      },
      onVoice: (isOnItsWay) => {
        const others = voices().filter((each) => each !== link)
        setVoices(link !== null && isOnItsWay ? [...others, link] : others)
        note(`original singer ${isOnItsWay ? 'on its way' : 'over'}`)
      },
      onFailed: (trouble) => {
        note(
          `song not sent: ${trouble}, ${relay === null ? 'direct way' : 'with the relay'}, after ${seconds(performance.now() - from)}`,
        )
        setTrip(itemId, { state: 'failed', trouble })
        over()
      },
      onFull: () => {
        setTrip(itemId, { state: 'full' })
        over()
      },
    },
    relay,
  )
  if (link === null) return
  sending = { itemId, n, link }
  // A failure stays up while the TV tries again, until it works.
  if (trips()[itemId]?.state !== 'failed') {
    setTrip(itemId, { state: 'sending', ratio: 0 })
  }
}

/** The TV's answer to the offer that was made for its try `n`. */
export function onAnswer(
  message: Extract<ServerMessage, { t: 'signal' }>,
): void {
  if (sending === null || sending.itemId !== message.itemId) return
  if (message.n === undefined || message.n === sending.n) {
    sending.link.onAnswer(message.sdp)
  }
}

export function retry(itemId: string): void {
  if (say({ t: 'retry', itemId })) setTrip(itemId, null)
}

/** Some of it has reached the TV already. */
function isMoving(itemId: string): boolean {
  const trip = trips()[itemId]
  return trip?.state === 'sending' && trip.ratio > 0
}

/** Back in the party after a while away, or back in front: the TV may have
 *  given up on this phone's songs. */
export function sendAgain(): void {
  const held = sendableIds()
  for (const item of allSongs()) {
    if (
      isSender(item) &&
      item.arrival === 'coming' &&
      held.includes(item.media.id) &&
      !isMoving(item.id)
    ) {
      retry(item.id)
    }
  }
}

/** Where a song of this phone is, or null once the TV has it. */
export function songNews(item: PublicItem): SongNews | null {
  if (!isSender(item) || item.arrival === 'here') return null
  const now = packing()
  if (now !== null && now.songId === item.media.id) {
    return { kind: 'packing', percent: Math.round(now.ratio * 100) }
  }
  if (item.arrival === 'missing') {
    return { kind: lost().get(item.media.id) ?? 'waiting' }
  }
  const trip = trips()[item.id]
  if (trip === undefined || party()?.tvOnline !== true) {
    return { kind: 'waiting' }
  }
  if (trip.state === 'full') return { kind: 'full' }
  if (trip.state === 'failed') return { kind: 'trouble', trouble: trip.trouble }
  return { kind: 'sending', percent: Math.round(trip.ratio * 100) }
}

/** The song that was tapped, while it is packed. */
export function packedPercent(): number {
  const now = packing()
  return now === null || now.songId !== picked()?.id
    ? 0
    : Math.round(now.ratio * 100)
}

/** Something of this phone's is on its way, so the phone must not sleep. */
export function isSendingNow(): boolean {
  return (
    packing() !== null ||
    voices().length > 0 ||
    Object.values(trips()).some((trip) => trip.state === 'sending')
  )
}

// ── The party moved on ───────────────────────────────────────

/** Follows the queue: says when a song of this phone starts, and reads again
 *  what the app lost when it was closed. */
export function followQueue(): void {
  const now = party()
  const current = now?.current ?? null
  if (current === null) onStage = null
  else if (current.id !== onStage && now?.tvReady === true) {
    const plays = !isSender(current) || current.arrival === 'here'
    if (plays) {
      onStage = current.id
      const from = tappedAt.get(current.media.id)
      tappedAt.delete(current.media.id)
      if (from !== undefined) {
        note(
          `on the TV's stage ${seconds(performance.now() - from)} after the tap`,
        )
      }
    }
  }
  const ids = new Set(allSongs().map((item) => item.id))
  const stale = Object.keys(trips()).filter((itemId) => !ids.has(itemId))
  for (const itemId of stale) setTrip(itemId, null)
  if (sending !== null && !ids.has(sending.itemId)) {
    sending.link.stop()
    sending = null
  }
  bringBack()
}

/** Out of the party: nothing of it stays. */
export function forgetSongs(): void {
  round += 1
  songs?.forget()
  sending?.link.stop()
  sending = null
  voices().forEach((link) => link.stop())
  asked = null
  unanswered = null
  isBringing = false
  onStage = null
  isApart = false
  setLost(new Map())
  tappedAt.clear()
  setTrips({})
  setPacking(null)
  setPicked(null)
  setRefusal(null)
}
