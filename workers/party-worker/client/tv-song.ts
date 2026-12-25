// ============================================================
// Party TV song player — a song of ours on the app's stage
// ============================================================
//
// One audio element plays the backing track, and the song stage
// (stage/stage.ts, loaded with the first song that needs it) draws the lane
// and the lyrics from where the audio is. An example song comes from the web,
// a guest's from their phone (tv-receiver.ts).

import { exampleAudioUrl } from '../src/example-songs'
import type { PublicItem } from '../src/protocol'
import { byId, loadScript } from './common'
import { inkOf } from './guest-light'
import { createSongClock } from './song-clock'
import type { PaintBehind, PartyStage } from './stage-api'
import type { PlayerEvents, StagePlayer } from './tv-player'
import { STALL_MS } from './tv-player'
import type { SongReceiver } from './tv-receiver'

/** How often the stage hears where the song is; it runs on in between. */
const FRAME_MS = 50
const TRIES = 3
const RETRY_MS = 1500
/** The failure code of a song whose lyrics or stage never arrived. */
const NOT_LOADED = 0

export interface SongPlayer extends StagePlayer {
  /** The singer's pitch, for the stage. */
  hear(at: number, midi: number): void
  /** The singer's phone is the microphone, or no longer. */
  listen(isOn: boolean): void
}

export function createSongPlayer(
  events: PlayerEvents,
  receiver: SongReceiver,
  paintBehind: PaintBehind,
): SongPlayer {
  const audio = byId<HTMLAudioElement>('song-audio')
  let stage: PartyStage | null = null
  let stageAsked = false
  /** It could not be had for the song that is up now. */
  let stageFailed = false
  let listening = false
  /** Notes and lyrics by song id; null for one that could not be had. */
  const songs: Record<string, unknown> = {}
  const asked: Record<string, boolean> = {}
  let clock = createSongClock()
  let frameTimer = 0
  let loaded = false
  /** Where a phone's song plays from. */
  let blobUrl = ''
  /** The browser wouldn't start the sound without a press. */
  let refused = false
  /** When it last sounded, or was told to. */
  let soundedAt = 0

  function loadStage(tries: number): void {
    loadScript('/party/build/stage.js')
      .then(() => {
        const module = window.PartyStage
        if (module === undefined) throw new Error('no stage')
        return module.start(byId<HTMLCanvasElement>('song-stage'), paintBehind)
      })
      .then((ready) => {
        stage = ready
        ready.listen(listening)
        events.onReady()
      })
      .catch((error: unknown) => {
        events.onNote(String(error))
        if (tries > 1) {
          window.setTimeout(() => loadStage(tries - 1), RETRY_MS)
          return
        }
        stageFailed = true
        // The next song may try again.
        stageAsked = false
        events.onReady()
      })
  }

  function loadSong(id: string, tries: number): void {
    fetch(`/party/build/songs/${id}.json`)
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.json()
      })
      .then((song: unknown) => {
        songs[id] = song
        events.onReady()
      })
      .catch((error: unknown) => {
        events.onNote(`song ${id}: ${String(error)}`)
        if (tries > 1) {
          window.setTimeout(() => loadSong(id, tries - 1), RETRY_MS)
          return
        }
        songs[id] = null
        // The next party song that asks for it may try again.
        asked[id] = false
        events.onReady()
      })
  }

  function sendFrame(): void {
    const now = Date.now()
    const isOn = !audio.paused && !audio.ended
    const running = isOn && audio.readyState >= 3
    if (running) soundedAt = now
    const waits = isOn && !running && !refused && now - soundedAt < STALL_MS
    stage?.frame(clock.read(audio.currentTime, now, running), running, waits)
  }

  function startSound(): void {
    refused = false
    soundedAt = Date.now()
    const playing = audio.play() as Promise<void> | undefined
    if (playing === undefined) return
    playing.catch((error: { name?: string }) => {
      events.onNote(`play refused: ${error.name ?? 'unknown'}`)
      if (!loaded || error.name !== 'NotAllowedError') return
      refused = true
      events.onRefused()
    })
  }

  /** Its notes and lyrics: undefined until they are here, null for none. */
  function stageOf(item: PublicItem): unknown {
    if (item.media.kind !== 'phone') return songs[item.media.id]
    const song = receiver.song(item.media.id)
    return song === null ? undefined : song.stage
  }

  function soundOf(item: PublicItem): string {
    const id = item.media.id
    if (item.media.kind !== 'phone') return exampleAudioUrl(id)
    const song = receiver.song(id)
    blobUrl = song === null ? '' : URL.createObjectURL(song.audio)
    return blobUrl
  }

  audio.addEventListener('playing', () => events.onPlaying())
  audio.addEventListener('pause', () => {
    // The end of a song and a stop pause it too, and are no one's pause.
    if (loaded && !audio.ended) events.onPaused()
  })
  audio.addEventListener('ended', () => events.onEnded())
  audio.addEventListener('waiting', () => events.onNote('song is loading'))
  audio.addEventListener('error', () => {
    if (loaded)
      events.onFailed(audio.error === null ? NOT_LOADED : audio.error.code)
  })

  return {
    prepare(item) {
      const id = item.media.id
      if (!stageAsked) {
        stageAsked = true
        stageFailed = false
        loadStage(TRIES)
      }
      if (item.media.kind === 'phone' || asked[id]) return
      asked[id] = true
      delete songs[id]
      loadSong(id, TRIES)
    },
    isReady(item) {
      return (stage !== null || stageFailed) && stageOf(item) !== undefined
    },
    load(item) {
      loaded = true
      const ink = inkOf(item.guestId)
      if (stage?.song(stageOf(item), item.guestName, ink) !== true) {
        events.onFailed(NOT_LOADED)
        return
      }
      clock = createSongClock()
      audio.src = soundOf(item)
      startSound()
      sendFrame()
      frameTimer = window.setInterval(sendFrame, FRAME_MS)
    },
    play: startSound,
    pause() {
      audio.pause()
    },
    stop() {
      loaded = false
      window.clearInterval(frameTimer)
      audio.pause()
      // Lets the TV's one media pipeline go to whatever plays next.
      audio.removeAttribute('src')
      audio.load()
      if (blobUrl !== '') URL.revokeObjectURL(blobUrl)
      blobUrl = ''
      stage?.idle()
    },
    isPaused: () => loaded && audio.paused && !audio.ended,
    isStuck: () => refused || audio.currentTime === 0,
    score: () => (stage === null ? null : stage.score()),
    print: (own) => (stage === null ? null : stage.print(own)),
    hear: (at, midi) => stage?.hear(at, midi),
    listen(isOn) {
      listening = isOn
      stage?.listen(isOn)
    },
    describe: () =>
      `song t=${audio.currentTime.toFixed(1)}/${Math.round(audio.duration || 0)}s ready=${audio.readyState} | ${stage === null ? 'no stage' : stage.describe()}`,
  }
}
