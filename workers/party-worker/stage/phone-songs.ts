// ============================================================
// Party phone songs — the songs this phone can send, and the sending
// ============================================================

import './polyfills'
import { sendInChunks } from '@/lib/jam/jam-song-transfer'
import type { OpenedSong, PhoneSongsModule, Sending, SendingEvents, } from '../client/phone-songs-api'
import type { SongHeader } from '../client/song-link'
import { FULL, GOT_IT, offerOf, openLink, troubleBetween, } from '../client/song-link'
import type { IceServer } from '../src/protocol'
import { isInDrive, listDrive, readDriveSong } from './phone-drive'
import { listLibrary, readLibrarySong } from './phone-library'
import type { SongFile } from './song-file'
import { readSongFile, sourceOf } from './song-file'

/** From the offer to an open channel. The TV gives up after the same time. */
const CONNECT_MS = 15_000
const MEASURE_MS = 8_000
/** Songs kept to send; the room remembers as many for one page. */
const MAX_SONGS = 12

interface KeptSong {
  readonly header: SongHeader
  /** The stage's JSON and the sound, as they go over the channel. */
  readonly payload: Blob
}

const songs = new Map<string, KeptSong>()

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
  async take(songId, onProgress) {
    const options = { measure, onProgress }
    let read: Awaited<ReturnType<typeof readDriveSong>> = await readLibrarySong(
      songId,
      options,
    )
    if (read === 'not_here' && isInDrive(songId))
      read = await readDriveSong(songId, options)
    return typeof read === 'string' ? { ok: false, problem: read } : keep(read)
  },
  songIds: () => [...songs.keys()],
  send(songId, events, relay) {
    const song = songs.get(songId)
    return song === undefined ? null : sendSong(song, events, relay)
  },
}
window.PartyPhoneSongs = module
