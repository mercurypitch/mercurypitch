// ============================================================
// Party phone songs — the songs this phone can send, and the sending
// ============================================================

import './polyfills'
import { sendInChunks } from '@/lib/jam/jam-song-transfer'
import { distinctSingers, MPPLAY_MAX_BYTES, parseMpplayText, unassignedTrackCount, } from '@/lib/portable/portable-playlist'
import type { OpenedPlaylist, OpenedSong, PhoneSongsModule, Sending, SendingEvents, } from '../client/phone-songs-api'
import type { SongHeader, VoiceHeader } from '../client/song-link'
import { AND_VOICE, FULL, GO_ON, GOT_IT, HOLD, isRelayed, offerOf, openLink, troubleBetween, } from '../client/song-link'
import type { IceServer } from '../src/protocol'
import { oneByOne } from './one-by-one'
import { isInDrive, listDrive, listDrivePlaylists, readDriveSong, } from './phone-drive'
import { listLibrary, listLibraryPlaylists, readLibrarySong, } from './phone-library'
import type { PartSound, SongFile } from './song-file'
import { readSongFile, sourceOf } from './song-file'

/** From the offer to an open channel. The TV gives up after the same time. */
const CONNECT_MS = 15_000
const MEASURE_MS = 8_000
/** Songs kept to send; the room remembers as many for one page. */
const MAX_SONGS = 12
/** So much of a voice goes out before it asks whether another song comes. */
const VOICE_PART = 64 * 1024
const HELD_MS = 200
/** Reading a sound has no end of its own on a phone that lost its way in it. */
const READ_MS = 60_000

interface KeptSong {
  readonly header: SongHeader
  /** The stage's JSON and the sound, as they go over the channel. */
  readonly payload: Blob
  readonly voice: SongFile['voice']
}

const songs = new Map<string, KeptSong>()
/** Songs and original singers: one of them is read and packed at a time. */
const inTurn = oneByOne(READ_MS)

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

/** Sends the original singer once the TV has the song. Whenever another song
 * comes in there, this one waits. */
async function sendVoice(
  channel: RTCDataChannel,
  read: () => Promise<PartSound>,
  signal: { aborted: boolean },
  isHeld: () => boolean,
): Promise<void> {
  const voice = await inTurn(() => (signal.aborted ? null : read()))
  if (voice === null || signal.aborted) return
  const { audio, mime } = voice
  const header: VoiceHeader = { voiceBytes: audio.byteLength, mime }
  channel.send(JSON.stringify(header))
  for (let from = 0; from < audio.byteLength; from += VOICE_PART) {
    while (isHeld() && !signal.aborted)
      await new Promise((resolve) => setTimeout(resolve, HELD_MS))
    await sendInChunks(channel, audio.slice(from, from + VOICE_PART), {
      signal,
    })
  }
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
  /** The TV has the song. Whatever happens now is no trouble. */
  let isThere = false
  let isHeld = false
  let offer = ''
  let answer = ''
  const hangUp = () => {
    if (isThere && !over) events.onVoice?.(false)
    over = true
    signal.aborted = true
    clearTimeout(timer)
    link.close()
  }
  const fail = () => {
    if (over) return
    hangUp()
    if (isThere) return
    if (wasOpen) events.onFailed('broken')
    else
      events.onFailed(answer === '' ? 'quiet' : troubleBetween(offer, answer))
  }
  const timer = setTimeout(fail, CONNECT_MS)

  channel.onopen = () => {
    wasOpen = true
    clearTimeout(timer)
    channel.send(JSON.stringify(song.header))
    const { onWay } = events
    if (onWay !== undefined) void isRelayed(link).then(onWay)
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
    const word: unknown = message.data
    if (word === HOLD || word === GO_ON) isHeld = word === HOLD
    if (word === AND_VOICE && song.voice !== null && !isThere) {
      isThere = true
      events.onDone()
      events.onVoice?.(true)
      sendVoice(channel, song.voice, signal, () => isHeld).catch(fail)
    }
    if (word !== GOT_IT && word !== FULL) return
    hangUp()
    if (word === FULL) events.onFull()
    else if (!isThere) events.onDone()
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

function keep(file: SongFile): OpenedSong {
  const { id, title, audio, mime, stage: song, voice } = file
  const stage = new TextEncoder().encode(JSON.stringify(song))
  const header: SongHeader = {
    songId: id,
    stageBytes: stage.byteLength,
    audioBytes: audio.byteLength,
    mime,
    voice: voice === null ? undefined : true,
  }
  songs.delete(id)
  songs.set(id, { header, payload: new Blob([stage, audio]), voice })
  for (const oldest of songs.keys()) {
    if (songs.size <= MAX_SONGS) break
    songs.delete(oldest)
  }
  return { ok: true, song: { id, title, bytes: audio.byteLength } }
}

async function readPlaylistFile(file: File): Promise<OpenedPlaylist> {
  if (file.size > MPPLAY_MAX_BYTES) {
    return { ok: false, error: 'That playlist file is too large.' }
  }
  const raw = await file.text()
  const parsed = parseMpplayText(raw)
  if (!parsed.ok) return { ok: false, error: parsed.error }
  const m = parsed.manifest
  return {
    ok: true,
    playlist: {
      id: m.id,
      name: m.name,
      source: 'file',
      updatedAt: m.updatedAt,
      tracks: m.tracks,
      unassignedCount: unassignedTrackCount(m),
      singers: distinctSingers(m),
    },
  }
}

const module: PhoneSongsModule = {
  async open(file) {
    const read = await readSongFile(sourceOf(file), measure)
    return typeof read === 'string' ? { ok: false, problem: read } : keep(read)
  },
  openPlaylist: readPlaylistFile,
  library: listLibrary,
  libraryPlaylists: listLibraryPlaylists,
  drive: listDrive,
  drivePlaylists: listDrivePlaylists,
  async take(songId, onProgress) {
    const options = { measure, onProgress }
    const read = await inTurn(async () => {
      const here = await readLibrarySong(songId, options)
      return here === 'not_here' && isInDrive(songId)
        ? readDriveSong(songId, options)
        : here
    })
    return typeof read === 'string' ? { ok: false, problem: read } : keep(read)
  },
  prune(keepIds) {
    if (songs.size <= 6) return
    const keepSet = new Set(keepIds)
    for (const id of songs.keys()) {
      if (songs.size <= 6) break
      if (!keepSet.has(id)) songs.delete(id)
    }
  },
  songIds: () => [...songs.keys()],
  send(songId, events, relay) {
    const song = songs.get(songId)
    return song === undefined ? null : sendSong(song, events, relay)
  },
}
window.PartyPhoneSongs = module

// For the phone app, which has this in its own bundle.
export { module as phoneSongs }
