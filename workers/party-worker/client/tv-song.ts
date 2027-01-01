// ============================================================
// Party TV song player — a song of ours on the app's stage
// ============================================================
//
// song-sound.ts plays the backing track, and the song stage
// (stage/stage.ts, loaded with the first song that needs it) draws the lane
// and the lyrics from where the sound is. An example song comes from the web,
// a guest's from their phone (tv-receiver.ts).

import { exampleAudioUrl } from '../src/example-songs'
import type { ClientMessage, PublicItem } from '../src/protocol'
import type { StageLayout } from '../src/stage-layout'
import { byId, loadScript } from './common'
import { inkOf } from './guest-light'
import { createSongClock } from './song-clock'
import { createSongSound } from './song-sound'
import type { MicSignState, PaintBehind, PartyStage } from './stage-api'
import type { TvMeasure } from './tv-measure'
import type { TvOriginal } from './tv-original'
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
  hear(at: number, midi: number, level?: number): void
  /** The singer's phone is the microphone, or no longer. */
  listen(isOn: boolean): void
  /** The TV mic sign state, or null when hidden. */
  micState(state: MicSignState | null): void
  layout(mode: StageLayout): void
  singer(name: string, ink: string): void
  /** The room has lost what it knew of this TV. */
  tellAgain(): void
}

/** The phone that sent it says that nobody sings in it (stage/song-file.ts). */
const isWithoutVocals = (stage: unknown): boolean =>
  (stage as { noVocals?: unknown } | null | undefined)?.noVocals === true

export function createSongPlayer(
  events: PlayerEvents,
  receiver: SongReceiver,
  original: TvOriginal,
  paintBehind: PaintBehind,
  send: (message: ClientMessage) => void,
  measure: TvMeasure | null = null,
): SongPlayer {
  let stage: PartyStage | null = null
  let stageAsked = false
  /** It could not be had for the song that is up now. */
  let stageFailed = false
  let listening = false
  let mic: MicSignState | null = null
  let stageLayout: StageLayout = 'both'
  /** Notes and lyrics by song id; null for one that could not be had. */
  const songs: Record<string, unknown> = {}
  const asked: Record<string, boolean> = {}
  let clock = createSongClock()
  let frameTimer = 0
  /** The browser wouldn't start the sound without a press. */
  let refused = false
  /** When it last sounded, or was told to. */
  let soundedAt = 0
  /** The party wants it to stand still. */
  let isHeld = false
  /** The song that is up, if nobody sings in it. The room tells the phones. */
  let noVocalsOf = ''
  /** The original singer a phone has sent for the song that is up. */
  let voiceOf: () => Blob | null = () => null
  const sound = createSongSound({
    onPlaying: events.onPlaying,
    onPaused() {
      if (!isHeld && original.isToBlame()) sound.play()
      else events.onPaused()
    },
    onEnded() {
      original.act('leave')
      const end =
        stage === null || stage.finish === undefined ? null : stage.finish()
      if (end !== null) events.onNote(end.line)
      events.onEnded()
    },
    onRefused() {
      refused = true
      events.onRefused()
    },
    onFailed: events.onFailed,
    onNote: events.onNote,
  })

  function loadStage(tries: number): void {
    loadScript('/party/build/stage.js')
      .then(() => {
        const module = window.PartyStage
        if (module === undefined) throw new Error('no stage')
        const canvas = byId<HTMLCanvasElement>('song-stage')
        return module.start(canvas, paintBehind, measure !== null)
      })
      .then((ready) => {
        stage = ready
        ready.listen(listening)
        ready.micState?.(mic)
        ready.layout?.(stageLayout)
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
        events.onNote(`song file: ${String(error)}`)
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
    const running = sound.isRunning()
    if (running) soundedAt = now
    const waits =
      sound.isOn() && !running && !refused && now - soundedAt < STALL_MS
    stage?.frame(
      clock.read(sound.position(), now, running),
      running,
      waits,
      original.isHeard(),
    )
    const began = performance.now()
    original.tick(voiceOf())
    measure?.follow(original, {
      took: performance.now() - began,
      isPaused: sound.isPaused(),
      position: sound.isOn() ? sound.position() : null,
    })
  }

  function begin(): void {
    isHeld = false
    refused = false
    soundedAt = Date.now()
  }

  /** Its notes and lyrics: undefined until they are here, null for none. */
  function stageOf(item: PublicItem): unknown {
    if (item.media.kind !== 'phone') return songs[item.media.id]
    const song = receiver.song(item.media.id)
    return song === null ? undefined : song.stage
  }

  function soundOf({ media }: PublicItem): string | Blob {
    if (media.kind !== 'phone') return exampleAudioUrl(media.id)
    return receiver.song(media.id)?.audio ?? ''
  }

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
      const ink = inkOf(item.guestId)
      if (stage?.song(stageOf(item), item.guestName, ink) !== true) {
        events.onFailed(NOT_LOADED)
        return
      }
      noVocalsOf = isWithoutVocals(stageOf(item)) ? item.id : ''
      if (noVocalsOf !== '') send({ t: 'noVocals', itemId: noVocalsOf })
      clock = createSongClock()
      begin()
      sound.load(soundOf(item))
      voiceOf = () =>
        item.media.kind === 'phone'
          ? (receiver.song(item.media.id)?.voice ?? null)
          : null
      original.load(item, sound)
      measure?.begin(stage)
      sendFrame()
      frameTimer = window.setInterval(sendFrame, FRAME_MS)
    },
    play() {
      begin()
      sound.play()
    },
    pause() {
      isHeld = true
      sound.pause()
    },
    stop() {
      window.clearInterval(frameTimer)
      noVocalsOf = ''
      measure?.end()
      original.stop()
      sound.stop()
      stage?.idle()
    },
    spot: () => ({ at: sound.position(), of: sound.seconds() }),
    isPaused: sound.isPaused,
    isStuck: () => refused || sound.position() === 0,
    score: () => (stage === null ? null : stage.score()),
    finish: () =>
      stage === null || stage.finish === undefined ? null : stage.finish(),
    print: (own) => (stage === null ? null : stage.print(own)),
    hear: (at, midi, level) =>
      stage?.hear(at, midi, !original.isHeard(), level),
    listen(isOn) {
      listening = isOn
      stage?.listen(isOn)
    },
    micState(state) {
      mic = state
      stage?.micState?.(state)
    },
    layout(mode) {
      stageLayout = mode
      stage?.layout?.(mode)
    },
    singer(name, ink) {
      stage?.singer?.(name, ink)
    },
    tellAgain() {
      if (noVocalsOf !== '') send({ t: 'noVocals', itemId: noVocalsOf })
    },
    describe: () =>
      `song ${sound.describe()}${original.describe()} | ${stage === null ? 'no stage' : stage.describe()}`,
  }
}
