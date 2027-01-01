// ============================================================
// Party song sound — the backing track, in whichever way this TV plays it
// ============================================================
//
// An example song comes from the web, and every TV plays that. A guest's song
// is in this page's memory, and TV browsers differ there: many play no file
// from a blob: address (error 4, "not supported"). So a song that fails is
// tried again as a stream (sound-stream.ts), then decoded by the page
// (sound-pieces.ts). The way that worked comes first for the next song.

import { byId } from './common'
import type { Mp4Sound } from './mp4-sound'
import { readMp4Sound } from './mp4-sound'
import type { SoundPieces } from './sound-pieces'
import { playInPieces } from './sound-pieces'
import type { SoundStream } from './sound-stream'
import { canStream, streamTo } from './sound-stream'

type Way = 'file' | 'stream' | 'pieces'
const WAYS: Way[] = ['file', 'stream', 'pieces']
/** By then a file from memory has said how long it is, or never will. */
const FILE_MS = 5000
/** And a stream has made a sound. */
const STREAM_MS = 6000
/** What the browser calls a sound it can't play. */
const NOT_SUPPORTED = 4

interface SoundEvents {
  onPlaying(): void
  onPaused(): void
  onEnded(): void
  /** The browser wants a press before it makes a sound. */
  onRefused(): void
  /** No way is left. The code is the browser's, from the first one. */
  onFailed(code: number): void
  /** Something for the TV log. */
  onNote(line: string): void
}

export interface SongSound {
  /** Plays a song from the web, or one from a phone. */
  load(from: string | Blob): void
  play(): void
  pause(): void
  stop(): void
  position(): number
  /** How long the song is, or 0 while nobody knows. */
  seconds(): number
  /** It should sound: not paused, not over. */
  isOn(): boolean
  /** It does sound. */
  isRunning(): boolean
  isPaused(): boolean
  /** It stands because more of it has yet to come from the web. */
  isWaiting(): boolean
  /** How loud it is, 0 to 1, for this song and the ones after it. */
  setLevel(level: number): void
  /** What it plays in, where the page itself decodes it. */
  context(): AudioContext | null
  describe(): string
}

const errorText = (error: MediaError | null): string =>
  error === null
    ? 'no error given'
    : `error ${error.code} ${error.message || 'without a text'}`

/** What the browser says about each kind of sound, for the TV log. */
function whatItPlays(audio: HTMLAudioElement): string {
  const kinds: [string, string][] = [
    ['aac', 'audio/mp4; codecs="mp4a.40.2"'],
    ['opus', 'audio/webm; codecs="opus"'],
    ['mp3', 'audio/mpeg'],
  ]
  return kinds
    .map(([name, type]) => {
      const streams =
        typeof MediaSource === 'function' && MediaSource.isTypeSupported(type)
      return `${name} ${audio.canPlayType(type) || 'no'}, stream ${streams ? 'yes' : 'no'}`
    })
    .join(' | ')
}

export function createSongSound(events: SoundEvents): SongSound {
  const audio = byId<HTMLAudioElement>('song-audio')
  /** The way that worked last. */
  let best: Way = 'file'
  /** The ways still open to the song that is up. */
  let left: Way[] = []
  let way: Way | 'web' = 'web'
  let song: Blob | null = null
  let read: Mp4Sound | null = null
  let blobUrl = ''
  let stream: SoundStream | null = null
  let pieces: SoundPieces | null = null
  let loaded = false
  let paused = false
  /** Between one way and the next, when nothing could sound. */
  let changing = false
  /** The way that is on has made a sound. */
  let sounded = false
  let level = 1
  let firstCode: number | null = null
  let silentTimer = 0
  /** The browser said once what it plays. */
  let asked = false
  /** Counts the tries: an answer to an earlier one is nobody's. */
  let turn = 0

  const isOver = (): boolean =>
    pieces === null ? audio.ended : pieces.hasEnded()
  const seconds = (): number =>
    pieces === null ? audio.duration || 0 : (read?.seconds ?? 0)
  const isPaused = (): boolean =>
    loaded && !isOver() && (pieces !== null || changing ? paused : audio.paused)

  /** Lets go of what plays now, and of the TV's one media pipeline. */
  function letGo(): void {
    turn += 1
    sounded = false
    window.clearTimeout(silentTimer)
    pieces?.stop()
    pieces = null
    audio.pause()
    audio.removeAttribute('src')
    audio.load()
    stream?.stop()
    stream = null
    if (blobUrl !== '') URL.revokeObjectURL(blobUrl)
    blobUrl = ''
  }

  function onSounding(): void {
    if (!sounded && way !== 'web') events.onNote(`it sounds, as: ${way}`)
    sounded = true
    if (way !== 'web') best = way
    events.onPlaying()
  }

  function failed(code: number, why: string): void {
    if (!loaded) return
    if (firstCode === null) firstCode = code
    const size = song === null ? '' : `, ${song.type} ${song.size} bytes`
    events.onNote(`no sound (${way}${size}): ${why}`)
    if (!asked) {
      asked = true
      events.onNote(`it says it plays: ${whatItPlays(audio)}`)
    }
    if (sounded) {
      // Nobody wants the song from the start again. The next one tries another.
      if (way !== 'web') best = left[0] ?? 'file'
      left = []
    }
    tryNext()
  }

  function tryNext(): void {
    letGo()
    changing = true
    const next = left.shift()
    if (next === undefined || song === null) {
      loaded = false
      events.onNote(`browser: ${navigator.userAgent}`)
      events.onFailed(firstCode ?? NOT_SUPPORTED)
      return
    }
    way = next
    if (next === 'file') {
      blobUrl = URL.createObjectURL(song)
      startElement(blobUrl)
      return
    }
    const asked = turn
    bytesOf(song)
      .then((sound) => {
        if (asked !== turn) return
        if (next === 'stream') startStream(sound)
        else startPieces(sound)
      })
      .catch((error: unknown) => {
        if (asked === turn) failed(NOT_SUPPORTED, String(error))
      })
  }

  /** The song's frames, read once. */
  function bytesOf(blob: Blob): Promise<Mp4Sound> {
    if (read !== null) return Promise.resolve(read)
    return new Response(blob).arrayBuffer().then((bytes) => {
      const sound = readMp4Sound(bytes)
      if (blob === song) read = sound
      return sound
    })
  }

  function startElement(url: string): void {
    changing = false
    audio.src = url
    if (!paused) playElement()
  }

  function startStream(sound: Mp4Sound): void {
    if (!canStream(sound)) {
      failed(NOT_SUPPORTED, `takes no ${sound.type}`)
      return
    }
    stream = streamTo(audio, sound, (why) => failed(NOT_SUPPORTED, why))
    startElement(stream.url)
  }

  function startPieces(sound: Mp4Sound): void {
    changing = false
    pieces = playInPieces(sound, {
      onPlaying: onSounding,
      onEnded: events.onEnded,
      onRefused: events.onRefused,
      onFailed: (why) => failed(NOT_SUPPORTED, why),
    })
    pieces.setLevel(level)
    if (paused) pieces.pause()
    else pieces.play()
  }

  /** Some TVs take a sound, say nothing and play nothing. A file that waits
   * for a press has told its length by then. */
  function listenForSilence(): void {
    window.clearTimeout(silentTimer)
    if (way === 'web' || sounded) return
    silentTimer = window.setTimeout(
      () => {
        if (paused || sounded || (way === 'file' && audio.readyState > 0))
          return
        const state = stream === null ? '' : `, ${stream.describe()}`
        failed(NOT_SUPPORTED, `silent, ready=${audio.readyState}${state}`)
      },
      way === 'file' ? FILE_MS : STREAM_MS,
    )
  }

  function playElement(): void {
    listenForSilence()
    const asked = turn
    const playing = audio.play() as Promise<void> | undefined
    if (playing === undefined) return
    playing.catch((error: { name?: string }) => {
      if (asked !== turn) return
      // A browser may say so here and nowhere else.
      if (error.name === 'NotSupportedError' && audio.error === null)
        failed(NOT_SUPPORTED, String(error))
      if (error.name !== 'NotAllowedError') return
      window.clearTimeout(silentTimer)
      events.onNote('play refused: NotAllowedError')
      events.onRefused()
    })
  }

  audio.addEventListener('playing', () => {
    if (loaded) onSounding()
  })
  audio.addEventListener('pause', () => {
    // The end of a song and a stop pause it too, and are no one's pause.
    if (loaded && sounded && !audio.ended) events.onPaused()
  })
  audio.addEventListener('ended', () => {
    if (loaded) events.onEnded()
  })
  audio.addEventListener('waiting', () => events.onNote('song is loading'))
  audio.addEventListener('error', () => {
    if (audio.error !== null) failed(audio.error.code, errorText(audio.error))
  })

  return {
    load(from) {
      letGo()
      loaded = true
      paused = false
      firstCode = null
      read = null
      if (typeof from === 'string') {
        song = null
        left = []
        way = 'web'
        startElement(from)
        return
      }
      song = from
      left = [best].concat(WAYS.filter((each) => each !== best))
      tryNext()
    },
    play() {
      paused = false
      if (pieces !== null) pieces.play()
      else if (!changing) playElement()
    },
    pause() {
      paused = true
      audio.pause()
      if (pieces === null) return
      pieces.pause()
      events.onPaused()
    },
    stop() {
      loaded = false
      song = null
      read = null
      letGo()
    },
    seconds,
    position: () => (pieces === null ? audio.currentTime : pieces.position()),
    isOn: () => loaded && !isPaused() && !isOver(),
    isRunning: () =>
      pieces === null
        ? !audio.paused && !audio.ended && audio.readyState >= 3
        : pieces.isRunning(),
    isPaused,
    isWaiting: () =>
      way === 'web' && pieces === null && !audio.paused && audio.readyState < 3,
    setLevel(next) {
      if (next === level) return
      level = next
      audio.volume = next
      pieces?.setLevel(next)
    },
    context: () => (pieces === null ? null : pieces.context),
    describe: () => {
      const at = pieces === null ? audio.currentTime : pieces.position()
      return `${way} t=${at.toFixed(1)}/${Math.round(seconds())}s ready=${audio.readyState}`
    },
  }
}
