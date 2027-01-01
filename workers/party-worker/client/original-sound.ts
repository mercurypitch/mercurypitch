// ============================================================
// Party original sound — the artist's voice, in step with the backing track
// ============================================================
//
// The backing plays as it always did, in whichever way the TV takes it
// (song-sound.ts), and this never touches it. A TV often has one media
// pipeline, so the voice is no second player: the page decodes a few seconds
// of it at a time and starts them where the backing is. Both clocks are read
// all along. Where they part, the voice is moved, never the backing.

import type { Mp4Sound } from './mp4-sound'
import type { Piece } from './sound-pieces'
import { contextMaker, decodePiece } from './sound-pieces'

const PIECE_SEC = 8
/** From the word to the sound. */
const LEAD_SEC = 0.02
/** A voice this far off is moved. Below it, nobody hears two singers. */
const OFF_SEC = 0.03
/** Further off, the backing has jumped, and what was read before is void. */
const JUMP_SEC = 0.25
/** Readings of both clocks: enough to begin with, and as many as count. */
const ENOUGH = 8
const MOST = 40
/** A TV may say where its sound is only now and then, so most readings are a
 * little late. This share of them is taken to be right. */
const RIGHT_SHARE = 0.25
/** A backing that says the same for so long stands still. */
const STANDS_MS = 1200
/** In and out without a click. */
const FADE_SEC = 0.02
/** Somebody who turns it off often wants it back a line later. For so long it
 * keeps up with the backing, and is there at once: to start the TV's sound, read
 * the clocks and decode takes it half a second, and a TV some of its pictures. */
const READY_MS = 20 * 1000

export interface OriginalSound {
  /** Where the backing is, in seconds, or null while it makes no sound. Said
   * some twenty times a second. */
  follow(at: number | null): void
  /** 0 to 1. */
  setLevel(level: number): void
  /** It can be heard now. */
  isSounding(): boolean
  /** Off for now, and told as often where the backing is. After a while, or as
   * soon as the backing stands, it leaves the TV's sound alone. */
  rest(at: number | null): void
  stop(): void
  describe(): string
}

interface Line {
  readonly gain: GainNode
  readonly sources: AudioBufferSourceNode[]
}

/** The moment of the context's time that is heard now: what it works on comes
 * out of the TV a little later. */
function heardNow(context: AudioContext): number {
  const behind =
    (context as { outputLatency?: number }).outputLatency ??
    (context as { baseLatency?: number }).baseLatency ??
    0
  if (typeof context.getOutputTimestamp === 'function') {
    const { contextTime = 0, performanceTime = 0 } =
      context.getOutputTimestamp()
    const at = contextTime + (performance.now() - performanceTime) / 1000
    const off = context.currentTime - at
    // Some engines answer with nothing, or with another clock.
    if (contextTime > 0 && off > -0.05 && off < 1) return at
  }
  return context.currentTime - behind
}

/** `shared`: the backing's own context, where the page decodes that too. Then
 * both run on one clock. */
export function playAlong(
  sound: Mp4Sound,
  shared: AudioContext | null,
  onFailed: (why: string) => void,
): OriginalSound {
  const Maker = contextMaker()
  if (Maker === undefined) throw new Error('no AudioContext')
  const context =
    shared ?? new Maker({ sampleRate: sound.rate, latencyHint: 'playback' })
  const volume = context.createGain()
  volume.gain.value = 0
  volume.connect(context.destination)
  const inPiece = Math.ceil(PIECE_SEC / sound.frameSeconds)
  const count = Math.ceil(sound.frames / inPiece)
  /** The ones near the song's place, by number. */
  let pieces: Record<number, Piece | undefined> = {}
  let decoding = false
  let over = false
  /** What is lined up now, and up to which piece. */
  let line: Line | null = null
  let nextPiece = 0
  /** The context's time at the song's start, as the voice is lined up. */
  let zero = 0
  /** The same, as each reading of the two clocks had it. */
  let readings: number[] = []
  let jumps = 0
  let last = -1
  let lastAt = 0
  /** When it was turned off, or 0. */
  let restsSince = 0
  /** How often it was moved, and the furthest. */
  let moves = 0
  let furthest = 0

  /** The song's start on the context's clock, for all the readings say. */
  function measured(): number {
    const sorted = readings.slice().sort((a, b) => a - b)
    return sorted[Math.floor(sorted.length * RIGHT_SHARE)]
  }

  function read(at: number): void {
    if (at === last) return
    last = at
    lastAt = Date.now()
    const now = shared === null ? heardNow(context) : context.currentTime
    const start = now - at
    const isFar = readings.length > 0 && Math.abs(start - measured()) > JUMP_SEC
    jumps = isFar ? jumps + 1 : 0
    if (isFar && jumps < 3) return
    if (isFar) readings = []
    readings.push(start)
    if (readings.length > MOST) readings.shift()
  }

  function hush(): void {
    if (line === null) return
    const { gain, sources } = line
    line = null
    const now = context.currentTime
    gain.gain.cancelScheduledValues(now)
    gain.gain.setValueAtTime(gain.gain.value, now)
    gain.gain.linearRampToValueAtTime(0, now + FADE_SEC)
    for (const source of sources) source.stop(now + FADE_SEC)
    if (sources.length === 0) gain.disconnect()
  }

  function forget(): void {
    hush()
    readings = []
    jumps = 0
    last = -1
  }

  /** Has the piece the song is in, and the one after it. */
  function fetchPieces(at: number): void {
    const now = Math.floor(
      (at + sound.startsAt) / (inPiece * sound.frameSeconds),
    )
    const near: typeof pieces = {}
    for (const n of [now, now + 1]) near[n] = pieces[n]
    pieces = near
    const missing = [now, now + 1].filter(
      (n) => n >= 0 && n < count && pieces[n] === undefined,
    )[0]
    if (missing === undefined || decoding) return
    decoding = true
    const from = missing * inPiece
    decodePiece(context, sound, from, Math.min(sound.frames, from + inPiece))
      .then((piece) => {
        decoding = false
        pieces[missing] = piece
      })
      .catch((error: unknown) => {
        if (!over) onFailed(`decoding: ${String(error)}`)
      })
  }

  function begin(at: number): Line {
    const now = context.currentTime
    const gain = context.createGain()
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(1, now + LEAD_SEC + FADE_SEC)
    gain.connect(volume)
    nextPiece = Math.max(
      0,
      Math.floor((at + sound.startsAt) / (inPiece * sound.frameSeconds)),
    )
    return { gain, sources: [] }
  }

  function lineUp(at: number): void {
    // The first piece has to be there, or the line would begin with nothing.
    if (line === null) {
      const first = Math.floor(
        (at + sound.startsAt) / (inPiece * sound.frameSeconds),
      )
      if (pieces[Math.max(0, first)] === undefined) return
      zero = measured()
      line = begin(at)
    }
    const { gain, sources } = line
    for (
      let piece = pieces[nextPiece];
      piece !== undefined;
      piece = pieces[nextPiece]
    ) {
      nextPiece += 1
      const soonest = context.currentTime + LEAD_SEC
      const late = Math.max(0, soonest - (zero + piece.starts))
      const lasts = piece.ends - piece.starts - late
      if (lasts <= 0) continue
      const source = context.createBufferSource()
      source.buffer = piece.buffer
      source.connect(gain)
      source.start(zero + piece.starts + late, piece.skip + late, lasts)
      source.onended = () => {
        sources.splice(sources.indexOf(source), 1)
        source.disconnect()
        if (sources.length === 0) gain.disconnect()
      }
      sources.push(source)
    }
  }

  /** Reads the clocks, and has the pieces near the song's place. False while the
   * backing makes no sound, or stands. */
  function keepsUp(at: number | null): at is number {
    if (at === null) {
      if (last !== -1) forget()
      return false
    }
    read(at)
    if (Date.now() - lastAt > STANDS_MS) {
      hush()
      return false
    }
    fetchPieces(at)
    return true
  }

  return {
    follow(at) {
      if (over) return
      restsSince = 0
      if (at !== null && context.state !== 'running') {
        // Only one of its own. The backing's is the backing's to wake.
        if (shared === null) void context.resume()
        return
      }
      if (!keepsUp(at) || readings.length < ENOUGH) return
      // The next piece came too late. It fades in on a line of its own: this
      // one's end is cut off.
      if (line !== null && line.sources.length === 0) hush()
      const off = Math.abs(measured() - zero)
      if (line !== null && off > OFF_SEC) {
        moves += 1
        furthest = Math.max(furthest, off)
        hush()
      }
      lineUp(at)
    },
    setLevel(level) {
      volume.gain.setTargetAtTime(level, context.currentTime, FADE_SEC)
    },
    isSounding: () =>
      line !== null && line.sources.length > 0 && context.state === 'running',
    rest(at) {
      if (over) return
      hush()
      if (restsSince === 0) restsSince = Date.now()
      if (context.state !== 'running') return
      if (Date.now() - restsSince < READY_MS && keepsUp(at)) return
      forget()
      if (shared === null) void context.suspend()
    },
    stop() {
      over = true
      hush()
      if (shared === null) void context.close()
    },
    describe: () => {
      const off = line === null ? 0 : Math.round((measured() - zero) * 1000)
      return `off by ${off} ms, moved ${moves}x (${Math.round(furthest * 1000)} ms at most)`
    },
  }
}
