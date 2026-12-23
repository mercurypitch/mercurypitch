// ============================================================
// Party TV song player — a song of ours on the app's stage
// ============================================================
//
// One audio element plays the backing track, and the song stage
// (stage/stage.ts, loaded with the first song that needs it) draws the lane
// and the lyrics from where the audio is.

import type { PublicItem } from '../src/protocol'
import { exampleAudioUrl } from '../src/example-songs'
import { byId } from './common'
import { createSongClock } from './song-clock'
import type { PartyStage } from './stage-api'
import type { PlayerEvents, StagePlayer } from './tv-player'

/** How often the stage hears where the song is; it runs on in between. */
const FRAME_MS = 50
const TRIES = 3
const RETRY_MS = 1500
/** The failure code of a song whose lyrics or stage never arrived. */
const NOT_LOADED = 0

export function createSongPlayer(events: PlayerEvents): StagePlayer {
  const audio = byId<HTMLAudioElement>('song-audio')
  let stage: PartyStage | null = null
  let stageAsked = false
  let stageFailed = false
  /** Notes and lyrics by song id; null for one that could not be had. */
  const songs: Record<string, unknown> = {}
  const asked: Record<string, boolean> = {}
  let clock = createSongClock()
  let frameTimer = 0
  let loaded = false
  /** The browser wouldn't start the sound without a press. */
  let refused = false

  function loadStage(): void {
    if (stageAsked) return
    stageAsked = true
    const script = document.createElement('script')
    script.src = '/build/stage.js'
    script.onload = () => {
      const module = window.PartyStage
      if (module === undefined) stageFailed = true
      else stage = module.start(byId<HTMLCanvasElement>('song-stage'))
      events.onReady()
    }
    script.onerror = () => {
      stageFailed = true
      events.onReady()
    }
    document.head.appendChild(script)
  }

  function loadSong(id: string, tries: number): void {
    fetch(`/build/songs/${id}.json`)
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
    const running = !audio.paused && !audio.ended && audio.readyState >= 3
    const position = clock.read(audio.currentTime, Date.now(), running)
    stage?.frame(position, running)
  }

  function startSound(): void {
    refused = false
    const playing = audio.play() as Promise<void> | undefined
    if (playing === undefined) return
    playing.catch((error: { name?: string }) => {
      events.onNote(`play refused: ${error.name ?? 'unknown'}`)
      if (!loaded || error.name !== 'NotAllowedError') return
      refused = true
      events.onRefused()
    })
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
      loadStage()
      if (asked[id]) return
      asked[id] = true
      delete songs[id]
      loadSong(id, TRIES)
    },
    isReady(item) {
      return (
        (stage !== null || stageFailed) && songs[item.media.id] !== undefined
      )
    },
    load(item) {
      const id = item.media.id
      loaded = true
      if (stage === null || !stage.song(songs[id], item.guestName)) {
        events.onFailed(NOT_LOADED)
        return
      }
      clock = createSongClock()
      stage.frame(0, false)
      audio.src = exampleAudioUrl(id)
      startSound()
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
      stage?.idle()
    },
    isStuck: () => refused || audio.currentTime === 0,
    describe: () =>
      `song t=${audio.currentTime.toFixed(1)}/${Math.round(audio.duration || 0)}s ready=${audio.readyState} | ${stage === null ? 'no stage' : stage.describe()}`,
  }
}
