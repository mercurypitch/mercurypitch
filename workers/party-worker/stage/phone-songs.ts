// ============================================================
// Party phone songs — the songs this phone can send, and the sending
// ============================================================

import './polyfills'
import { sendInChunks } from '@/lib/jam/jam-song-transfer'
import type { OpenedSong, PhoneSongsModule, Sending, SendingEvents, } from '../client/phone-songs-api'
import type { SongHeader } from '../client/song-link'
import { FULL, GOT_IT, offerOf, openLink, troubleBetween, } from '../client/song-link'
import { exampleAudioUrl } from '../src/example-songs'
import type { IceServer, Media } from '../src/protocol'
import { inOwnKey, isSameSong, keyOf } from '../src/song-key'
import type { PartyStageSong } from './fine-pitches'
import { isInDrive, listDrive, readDriveSong } from './phone-drive'
import { listLibrary, readLibrarySong } from './phone-library'
import type { SongFile } from './song-file'
import { readSongFile, sourceOf } from './song-file'

/** From the offer to an open channel. The TV gives up after the same time. */
const CONNECT_MS = 15_000
const MEASURE_MS = 8_000
/** Songs kept to send; the room remembers as many for one page. */
const MAX_SONGS = 12
/** The share of the wait it takes to get a song that is then moved. */
const FETCHED = 0.3

interface KeptSong {
  readonly header: SongHeader
  /** The stage's JSON and the sound, as they go over the channel. */
  readonly payload: Blob
}

const songs = new Map<string, KeptSong>()
/** One after the other: a song that is worked out takes a lot of memory. */
let lastMove: Promise<unknown> = Promise.resolve()

function measure(audio: Blob): Promise<number> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(audio)
    const probe = new Audio()
    const done = () => {
      clearTimeout(timer)
      URL.revokeObjectURL(url)
      resolve(Number.isFinite(probe.duration) ? probe.duration : 0)
    }
    const timer = setTimeout(done, MEASURE_MS)
    probe.onloadedmetadata = done
    probe.onerror = done
    probe.preload = 'metadata'
    probe.src = url
  })
}

function sendSong(
  song: KeptSong,
  events: SendingEvents,
  relay: IceServer[] | null,
): Sending {
  const link = openLink(relay)
  const channel = link.createDataChannel('song')
  const signal = { aborted: false }
  let over = false
  let wasOpen = false
  let offer = ''
  let answer = ''
  const hangUp = () => {
    over = true
    signal.aborted = true
    clearTimeout(timer)
    link.close()
  }
  const fail = () => {
    if (over) return
    hangUp()
    if (wasOpen) events.onFailed('broken')
    else
      events.onFailed(answer === '' ? 'quiet' : troubleBetween(offer, answer))
  }
  const timer = setTimeout(fail, CONNECT_MS)

  channel.onopen = () => {
    wasOpen = true
    clearTimeout(timer)
    channel.send(JSON.stringify(song.header))
    song.payload
      .arrayBuffer()
      .then((bytes) =>
        sendInChunks(channel, bytes, {
          signal,
          onProgress: ({ ratio }) => {
            if (!over) events.onProgress(ratio)
          },
        }),
      )
      .catch(fail)
  }
  channel.onmessage = (message) => {
    if (over) return
    if (message.data !== GOT_IT && message.data !== FULL) return
    hangUp()
    if (message.data === GOT_IT) events.onDone()
    else events.onFull()
  }
  channel.onclose = fail
  link.onconnectionstatechange = () => {
    if (link.connectionState === 'failed') fail()
  }

  offerOf(link)
    .then((sdp) => {
      offer = sdp
      if (!over) events.onSignal(sdp)
    })
    .catch(fail)

  return {
    onAnswer(sdp) {
      answer = sdp
      link.setRemoteDescription({ type: 'answer', sdp }).catch(fail)
    },
    stop: hangUp,
  }
}

type Problem = Extract<OpenedSong, { ok: false }>['problem']
type Tell = (ratio: number) => void

/** From the app's songs in this browser, or from the owner's Drive. */
async function readSong(
  songId: string,
  onProgress: Tell,
): Promise<SongFile | Problem> {
  const options = { measure, onProgress }
  const read = await readLibrarySong(songId, options)
  return read === 'not_here' && isInDrive(songId)
    ? readDriveSong(songId, options)
    : read
}

/** A song this page has kept, as it was read. */
async function readKept(songId: string): Promise<SongFile | null> {
  const kept = songs.get(songId)
  if (kept === undefined) return null
  const { stageBytes, mime } = kept.header
  const stage = (await new Response(
    kept.payload.slice(0, stageBytes),
  ).json()) as PartyStageSong
  const audio = await kept.payload.slice(stageBytes).arrayBuffer()
  return { id: songId, title: stage.title, stage, audio, mime }
}

/** One of our example songs, from where the TV gets it too. */
async function readExample(id: string): Promise<SongFile | Problem> {
  try {
    const answers = await Promise.all(
      [`/party/build/songs/${id}.json`, exampleAudioUrl(id)].map((url) =>
        fetch(url),
      ),
    )
    if (answers.some((answer) => !answer.ok)) return 'not_fetched'
    const stage = (await answers[0].json()) as PartyStageSong
    const audio = await answers[1].arrayBuffer()
    return { id, title: stage.title, stage, audio, mime: 'audio/mp4' }
  } catch {
    return 'not_fetched'
  }
}

/** The song `media` was made from, in its own key. */
async function readOriginal(
  media: Media,
  onProgress: Tell,
): Promise<SongFile | Problem> {
  const { kind, id } = inOwnKey(media)
  if (kind === 'example') return readExample(id)
  return (await readKept(id)) ?? readSong(id, onProgress)
}

/** Works out a song in another key. Of all the keys a song was moved to, only
 * the last one is kept. */
async function moveSong(
  media: Media,
  tell: Tell,
  stop?: AbortSignal,
): Promise<OpenedSong> {
  const isDropped = (): boolean => stop?.aborted === true
  if (isDropped()) return { ok: false, problem: 'not_moved' }
  const own = await readOriginal(media, (ratio) => tell(ratio * FETCHED))
  if (typeof own === 'string') return { ok: false, problem: own }
  try {
    const { notesInKey, soundInKey } = await import('./song-in-key')
    const key = keyOf(media)
    const audio = await soundInKey(
      own.audio,
      key,
      (ratio) => tell(FETCHED + ratio * (1 - FETCHED)),
      stop,
    )
    for (const id of songs.keys()) {
      const other: Media = { kind: 'phone', id }
      if (keyOf(other) !== 0 && isSameSong(other, media)) songs.delete(id)
    }
    const stage = notesInKey(own.stage, key)
    return keep({ ...own, id: media.id, stage, audio, mime: 'audio/mp4' })
  } catch (error) {
    if (!isDropped()) console.error('no other key', error)
    return { ok: false, problem: 'not_moved' }
  }
}

function keep({ id, title, audio, mime, stage: song }: SongFile): OpenedSong {
  const stage = new TextEncoder().encode(JSON.stringify(song))
  const header: SongHeader = {
    songId: id,
    stageBytes: stage.byteLength,
    audioBytes: audio.byteLength,
    mime,
  }
  songs.delete(id)
  songs.set(id, { header, payload: new Blob([stage, audio]) })
  for (const oldest of songs.keys()) {
    if (songs.size <= MAX_SONGS) break
    songs.delete(oldest)
  }
  return { ok: true, song: { id, title, bytes: audio.byteLength } }
}

const module: PhoneSongsModule = {
  async open(file) {
    const read = await readSongFile(sourceOf(file), measure)
    return typeof read === 'string' ? { ok: false, problem: read } : keep(read)
  },
  library: listLibrary,
  drive: listDrive,
  async take(songId, onProgress, stop) {
    const media: Media = { kind: 'phone', id: songId }
    if (keyOf(media) !== 0) {
      const moved = lastMove.then(() => moveSong(media, onProgress, stop))
      lastMove = moved.catch(() => undefined)
      return moved
    }
    const read = await readSong(songId, onProgress)
    return typeof read === 'string' ? { ok: false, problem: read } : keep(read)
  },
  songIds: () => [...songs.keys()],
  send(songId, events, relay) {
    const song = songs.get(songId)
    return song === undefined ? null : sendSong(song, events, relay)
  },
}
window.PartyPhoneSongs = module
