// ============================================================
// Party sound in pieces — a phone's song, decoded by the page itself
// ============================================================
//
// The last way for a TV whose player takes no sound from memory (song-sound.ts).
// A whole song decoded is some 80 MB, so the page decodes a few seconds at a
// time, just before they are heard, and drops them after.

import type { Mp4Sound } from './mp4-sound'

/** One piece, and how far ahead they are ready. */
const PIECE_SEC = 8
const AHEAD_SEC = 16
/** A decoder needs a few frames before the first one it gets right. */
const RUN_UP = 4
const TICK_MS = 250
/** From the first decoded piece to its sound. */
const LEAD_SEC = 0.1
/** A browser that lets the page play does so within this time. */
const START_MS = 1500

interface PiecesEvents {
  onPlaying(): void
  onEnded(): void
  onRefused(): void
  onFailed(why: string): void
}

export interface SoundPieces {
  play(): void
  pause(): void
  stop(): void
  /** Seconds into the song, as heard. */
  position(): number
  /** It sounds, and doesn't wait for a piece. */
  isRunning(): boolean
  hasEnded(): boolean
  /** 0 to 1. */
  setLevel(level: number): void
  /** What it plays in, so that another part can keep to the same clock. */
  readonly context: AudioContext
}

type ContextMaker = new (options: AudioContextOptions) => AudioContext

/** The page's own sound, under either of its names. */
export function contextMaker(): ContextMaker | undefined {
  const names = window as unknown as {
    AudioContext?: ContextMaker
    webkitAudioContext?: ContextMaker
  }
  return names.AudioContext ?? names.webkitAudioContext
}

/** A few seconds of a song, decoded. */
export interface Piece {
  readonly buffer: AudioBuffer
  /** Where it lies in the song, in seconds. */
  readonly starts: number
  readonly ends: number
  /** How much of the buffer comes before that. */
  readonly skip: number
}

/** Decodes frames `from` up to `to`. */
export function decodePiece(
  context: AudioContext,
  sound: Mp4Sound,
  from: number,
  to: number,
): Promise<Piece> {
  const secondsAt = (frame: number): number =>
    frame * sound.frameSeconds - sound.startsAt
  return new Promise<AudioBuffer>((resolve, reject) => {
    const bytes = sound.adts(Math.max(0, from - RUN_UP), to)
    const decoded = context.decodeAudioData(
      bytes.buffer as ArrayBuffer,
      resolve,
      reject,
    ) as Promise<AudioBuffer> | undefined
    // The same failure again; unheard, the page would report it.
    if (decoded !== undefined) decoded.catch(() => undefined)
  }).then((buffer) => {
    const starts = Math.max(0, secondsAt(from))
    const ends = secondsAt(to)
    // What a decoder leaves out, it leaves out at the start.
    const runsUpTo = (to - Math.max(0, from - RUN_UP)) * sound.frameSeconds
    const skip = starts - ends + Math.min(buffer.duration, runsUpTo)
    return { buffer, starts, ends, skip: Math.max(0, skip) }
  })
}

export function playInPieces(
  sound: Mp4Sound,
  events: PiecesEvents,
): SoundPieces {
  const Maker = contextMaker()
  if (Maker === undefined) throw new Error('no AudioContext')
  // At the song's own rate the pieces fit without a seam.
  const context = new Maker({ sampleRate: sound.rate })
  const volume = context.createGain()
  volume.connect(context.destination)
  const inPiece = Math.ceil(PIECE_SEC / sound.frameSeconds)
  const sources: AudioBufferSourceNode[] = []
  /** The next frame to decode, and up to where pieces are lined up. */
  let next = 0
  let linedUp = 0
  /** The context's time at the song's start; null before the first piece. */
  let zero: number | null = null
  let decoding = false
  let paused = false
  let over = false
  let told = false
  let refusedTimer = 0

  function position(): number {
    if (zero === null) return 0
    const at = context.currentTime - zero
    return Math.max(0, Math.min(at, linedUp, sound.seconds))
  }

  const isRunning = (): boolean =>
    zero !== null &&
    !over &&
    !paused &&
    context.state === 'running' &&
    context.currentTime - zero < linedUp

  function lineUp({ buffer, starts, ends, skip }: Piece): void {
    const soonest = context.currentTime + LEAD_SEC
    // The first piece, or one that comes too late: the song waits for it.
    if (zero === null || zero + starts < context.currentTime)
      zero = soonest - starts
    const source = context.createBufferSource()
    source.buffer = buffer
    source.connect(volume)
    source.start(zero + starts, skip, ends - starts)
    source.onended = () => {
      sources.splice(sources.indexOf(source), 1)
      source.disconnect()
    }
    sources.push(source)
    linedUp = ends
  }

  function decodeNext(): void {
    if (decoding || over || next >= sound.frames) return
    if (zero !== null && linedUp - position() > AHEAD_SEC) return
    decoding = true
    const to = Math.min(sound.frames, next + inPiece)
    decodePiece(context, sound, next, to)
      .then((piece) => {
        decoding = false
        if (over) return
        next = to
        lineUp(piece)
        tick()
      })
      .catch((error: unknown) => {
        if (!over) events.onFailed(`decoding: ${String(error)}`)
      })
  }

  function tick(): void {
    if (over) return
    decodeNext()
    if (isRunning() && !told) {
      told = true
      window.clearTimeout(refusedTimer)
      events.onPlaying()
    }
    if (next < sound.frames || position() < sound.seconds - 0.02) return
    finish()
    events.onEnded()
  }

  function finish(): void {
    over = true
    window.clearInterval(timer)
    window.clearTimeout(refusedTimer)
  }

  function play(): void {
    paused = false
    told = false
    void context.resume()
    window.clearTimeout(refusedTimer)
    refusedTimer = window.setTimeout(() => {
      if (!over && !paused && context.state !== 'running') events.onRefused()
    }, START_MS)
    tick()
  }

  const timer = window.setInterval(tick, TICK_MS)
  return {
    play,
    pause() {
      paused = true
      window.clearTimeout(refusedTimer)
      void context.suspend()
    },
    stop() {
      finish()
      for (const source of sources.slice()) source.disconnect()
      void context.close()
    },
    position,
    isRunning,
    hasEnded: () => over,
    setLevel(level) {
      volume.gain.value = level
    },
    context,
  }
}
