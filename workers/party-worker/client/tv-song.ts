// ============================================================
// Party TV song player — a song of ours on the app's stage
// ============================================================
//
// One audio element plays the backing track, and the song stage
// (stage/stage.ts, loaded with the first song that needs it) draws the lane
// and the lyrics from where the audio is. An example song comes from the web,
// a guest's from their phone (tv-receiver.ts).

import { exampleAudioUrl } from '../src/example-songs'
import type { Media, PublicItem } from '../src/protocol'
import { sameMedia } from '../src/protocol'
import { keyOf } from '../src/song-key'
import { byId, loadScript } from './common'
import { createSongClock } from './song-clock'
import type { PaintOver, PartyStage } from './stage-api'
import type { PlayerEvents, StagePlayer } from './tv-player'
import type { SongReceiver } from './tv-receiver'

/** How often the stage hears where the song is; it runs on in between. */
const FRAME_MS = 50
const TRIES = 3
const RETRY_MS = 1500
/** The failure code of a song whose lyrics or stage never arrived. */
const NOT_LOADED = 0
/** While the sound changes, the song runs on in silence for so long at most. */
const LONGEST_GAP_SEC = 3
/** So close to its end a song stays as it is. */
const TOO_LATE_SEC = 6

export interface SongPlayer extends StagePlayer {
  /** The song on stage as the room has it now: it may be in another key. */
  follow(item: PublicItem): void
  /** The singer's pitch, for the stage. */
  hear(at: number, midi: number): void
  /** The singer's phone is the microphone, or no longer. */
  listen(isOn: boolean): void
}

export function createSongPlayer(
  events: PlayerEvents,
  receiver: SongReceiver,
  paintOver: PaintOver,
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
  /** The song that is loaded, in the key it plays in. */
  let playing: Media | null = null
  /** It is about to go on in another key. Everybody sings on meanwhile, so the
   * song does too: from `at` seconds, `since` then. */
  let change: { at: number; since: number; plays: boolean } | null = null
  /** The song as it should play, while its notes are on their way. */
  let wanted: PublicItem | null = null

  function loadStage(tries: number): void {
    loadScript('/party/build/stage.js')
      .then(() => {
        const module = window.PartyStage
        if (module === undefined) throw new Error('no stage')
        return module.start(byId<HTMLCanvasElement>('song-stage'), paintOver)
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
        if (wanted !== null) follow(wanted)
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

  /** Where the song is while its sound changes. */
  function positionIn(now: NonNullable<typeof change>): number {
    const gap = now.plays ? (Date.now() - now.since) / 1000 : 0
    return now.at + Math.min(gap, LONGEST_GAP_SEC)
  }

  function sendFrame(): void {
    if (change !== null) {
      stage?.frame(positionIn(change), change.plays)
      return
    }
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
      settle()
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

  /** The new sound is there: on from where everybody is by now. */
  function goOn(): void {
    if (change === null) return
    audio.currentTime = positionIn(change)
    if (change.plays) startSound()
    else settle()
  }

  function settle(): void {
    change = null
    clock = createSongClock()
  }

  function prepare(item: PublicItem): void {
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
  }

  function follow(item: PublicItem): void {
    wanted = null
    if (playing === null || sameMedia(playing, item.media)) return
    prepare(item)
    const song = stageOf(item)
    if (stage === null || song === undefined) {
      wanted = item
      return
    }
    const at = change === null ? audio.currentTime : positionIn(change)
    if (audio.duration - at < TOO_LATE_SEC) return
    if (!stage.move(song, keyOf(item.media) - keyOf(playing))) return
    const plays = change === null ? !audio.paused : change.plays
    change = { at, since: Date.now(), plays }
    playing = item.media
    const old = blobUrl
    blobUrl = ''
    audio.src = soundOf(item)
    if (old !== '') URL.revokeObjectURL(old)
    events.onNote(`key ${keyOf(item.media)} from ${at.toFixed(1)}s`)
  }

  audio.addEventListener('loadedmetadata', goOn)
  audio.addEventListener('playing', () => {
    settle()
    events.onPlaying()
  })
  audio.addEventListener('pause', () => {
    // The end of a song and a stop pause it too, and are no one's pause. Nor is
    // whatever a TV may say while the sound changes.
    if (loaded && change === null && !audio.ended) events.onPaused()
  })
  audio.addEventListener('ended', () => events.onEnded())
  audio.addEventListener('waiting', () => events.onNote('song is loading'))
  audio.addEventListener('error', () => {
    if (loaded)
      events.onFailed(audio.error === null ? NOT_LOADED : audio.error.code)
  })

  return {
    prepare,
    follow,
    isReady(item) {
      return (stage !== null || stageFailed) && stageOf(item) !== undefined
    },
    load(item) {
      loaded = true
      if (stage === null || !stage.song(stageOf(item), item.guestName)) {
        events.onFailed(NOT_LOADED)
        return
      }
      settle()
      playing = item.media
      stage.frame(0, false)
      audio.src = soundOf(item)
      startSound()
      frameTimer = window.setInterval(sendFrame, FRAME_MS)
    },
    play() {
      if (change === null) startSound()
      else if (!change.plays)
        change = { at: change.at, since: Date.now(), plays: true }
    },
    pause() {
      audio.pause()
      if (change === null) return
      // The new sound is there, and was about to start.
      if (audio.readyState > 0) settle()
      else change = { at: positionIn(change), since: 0, plays: false }
    },
    stop() {
      loaded = false
      playing = null
      wanted = null
      change = null
      window.clearInterval(frameTimer)
      audio.pause()
      // Lets the TV's one media pipeline go to whatever plays next.
      audio.removeAttribute('src')
      audio.load()
      if (blobUrl !== '') URL.revokeObjectURL(blobUrl)
      blobUrl = ''
      stage?.idle()
    },
    isPaused: () =>
      change === null ? loaded && audio.paused && !audio.ended : !change.plays,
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
