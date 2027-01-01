// ============================================================
// One song: its sound
// ============================================================
//
// Six loops of twenty seconds, started on the same sample and never stopped
// while the visitor walks: a room only changes how loud each of them is. So
// the song has no gap between rooms, and the part that goes quiet goes quiet
// in time. Single sounds (a piano note, a strum, a drum) come from one more
// file, cut by the numbers in one-song.json.
//
// Easy to break:
//
// - The files are fetched here and nowhere earlier. They are 0.8 MB, and this
//   module is loaded only once the visitor reaches One song.
// - MP3 decoders do not agree where a file starts: some keep the encoder's
//   silence at its head, some cut it. Every file therefore opens with a click,
//   and its place says where the loop begins in what this browser decoded. The
//   click itself is never played.
// - Nothing starts or stops bare (.claude/memory/audio-pop-free-playback.md).
//   The song opens from silence on `out` and closes on it, and the clock stops
//   only after the release. A fade never cuts into the one before it: it
//   begins when that one is over, however fast somebody taps.
// - A file that is lost is fetched again, by itself and with the next tap. Six
//   of seven are no song.
// - `now()` is the picture's clock too. It runs before there is any sound, so
//   the lanes move from the first frame, and the sound comes in at the place
//   the picture has reached.

import { PRESS_LEAD_SECS } from '@/lib/audio-press-lead'
import { installAudioUnlock, unlockForPlayback } from '@/lib/audio-unlock'
import type { Levels } from './rooms'
import type { Part, ShotName } from './song'
import { LOOP_SEC, PARTS, SHOTS, SOUND_LEAD_SEC, SOUND_MARK_SEC, wrap, } from './song'
import bandUrl from './sound/band.mp3'
import bassUrl from './sound/bass.mp3'
import crowdUrl from './sound/crowd.mp3'
import guitarUrl from './sound/guitar.mp3'
import pianoUrl from './sound/piano.mp3'
import shotsUrl from './sound/shots.mp3'
import voiceUrl from './sound/voice.mp3'

type FileName = Part | 'shots'

const FILES: Readonly<Record<FileName, string>> = {
  voice: voiceUrl,
  piano: pianoUrl,
  guitar: guitarUrl,
  band: bandUrl,
  bass: bassUrl,
  crowd: crowdUrl,
  shots: shotsUrl,
}

const FLOOR = 1e-4
const OPEN_SEC = 0.09
const CLOSE_SEC = 0.18
/** After a release has ended, a little more: then the clock may stop. */
const CLOSED_AFTER_MS = 40
/** A file that did not come is asked for again after these. */
const AGAIN_AFTER_MS = [500, 1500]
/** No output is later than this; a larger answer is a wrong one. */
const MOST_LATENCY_SEC = 0.25
/** The click stands within the first third of a second. */
const MARK_WITHIN_SEC = 0.32
/** A little ahead, so that six sources start on the same sample. */
const START_AHEAD_SEC = 0.06

/** The three piano notes and the three plucks there are; others are bent. */
const PIANO_SHOTS = [62, 67, 72] as const
const PLUCK_SHOTS = [50, 55, 60] as const

/**
 * - `asleep`: no tap yet, and the browser keeps the sound back.
 * - `awake`: the song is heard, or will be as soon as its files are here.
 * - `lost`: a file could not be fetched. The next `start` tries again.
 */
export type SoundState = 'asleep' | 'awake' | 'lost'

export interface SongSound {
  /** Fetch the files. Nothing is heard yet, and nothing needs a tap. */
  load: () => void
  /** From inside a tap or a key: the song is heard as soon as it is here. */
  start: () => void
  /** Seconds of the song so far, as they are heard; it never turns back. */
  now: () => number
  /** How loud each part is from now on, and how fast it gets there. */
  setLevels: (levels: Levels, tauSec?: number) => void
  setMuted: (muted: boolean) => void
  /** Stop the picture's clock where it is, before there is any sound. */
  hold: (on: boolean) => void
  /** One sound of its own: a strum or a drum. */
  play: (shot: ShotName, gain: number, rate?: number) => void
  playKey: (midi: number) => void
  playPluck: (midi: number) => void
  /** Whether the song is heard, or would be if it were not muted. */
  isPlaying: () => boolean
  /** Fade out and let everything go. Nothing starts again after it. */
  leave: () => void
}

/** Where the click stands in what this browser made of a file, seconds. */
export function findMark(samples: Float32Array, sampleRate: number): number {
  let loudest = 0
  let at = 0
  const end = Math.min(samples.length, Math.floor(MARK_WITHIN_SEC * sampleRate))
  for (let index = 0; index < end; index++) {
    const size = Math.abs(samples[index])
    if (size > loudest) {
      loudest = size
      at = index
    }
  }
  return at / sampleRate
}

const nearest = (midi: number, notes: readonly number[]): number =>
  notes.reduce((best, note) =>
    Math.abs(note - midi) < Math.abs(best - midi) ? note : best,
  )

async function fetchOnce(url: string): Promise<ArrayBuffer> {
  const response = await fetch(url)
  if (!response.ok) throw new Error(`${response.status} for ${url}`)
  return response.arrayBuffer()
}

async function fetchSound(url: string): Promise<ArrayBuffer> {
  for (const wait of AGAIN_AFTER_MS) {
    try {
      return await fetchOnce(url)
    } catch {
      await new Promise((resolve) => setTimeout(resolve, wait))
    }
  }
  return fetchOnce(url)
}

interface Playing {
  /** The clock's time at which the song was at its first second. */
  zero: number
  gains: ReadonlyMap<Part, GainNode>
  shots: AudioBuffer
  /** How much later this browser has everything in `shots`, seconds. */
  shotsOff: number
}

export function createSongSound(
  onState: (state: SoundState) => void = () => undefined,
): SongSound {
  let born = performance.now()
  let heldAt: number | null = null
  let files: Promise<ReadonlyMap<FileName, ArrayBuffer>> | null = null
  let ctx: AudioContext | null = null
  let out: GainNode | null = null
  let playing: Playing | null = null
  let levels: Levels = {}
  let muted = false
  let preparing = false
  let lost = false
  let left = false
  /** The output is open, or opening; and when the last fade is over. */
  let isUp = false
  let freeAt = 0
  let uninstall: (() => void) | null = null
  let parkTimer: ReturnType<typeof setTimeout> | undefined

  const wallClock = (): number => ((heldAt ?? performance.now()) - born) / 1000

  const hold = (on: boolean): void => {
    if (on) heldAt ??= performance.now()
    else if (heldAt !== null) {
      born += performance.now() - heldAt
      heldAt = null
    }
  }

  const now = (): number => {
    if (playing === null || ctx === null) return wallClock()
    const late = ctx.outputLatency || ctx.baseLatency || 0
    return ctx.currentTime - Math.min(MOST_LATENCY_SEC, late) - playing.zero
  }

  const load = (): void => {
    if (files !== null || left) return
    const names = Object.keys(FILES) as FileName[]
    files = Promise.all(
      names.map(async (name) => [name, await fetchSound(FILES[name])] as const),
    ).then((entries) => new Map(entries))
    lost = false
    files.catch((error: unknown) => {
      console.warn('[one song] a sound could not be fetched', error)
      files = null
      lost = true
      say()
    })
  }

  const say = (): void => {
    if (left) return
    if (lost) onState('lost')
    else onState(ctx?.state === 'running' ? 'awake' : 'asleep')
  }

  /** Open the output from silence, or close it, once the last fade is over. */
  const fade = (up: boolean): void => {
    if (ctx === null || out === null || up === isUp) return
    isUp = up
    const from = Math.max(ctx.currentTime + PRESS_LEAD_SECS, freeAt)
    if (up) {
      out.gain.setValueAtTime(FLOOR, from)
      out.gain.exponentialRampToValueAtTime(1, from + OPEN_SEC)
      freeAt = from + OPEN_SEC
    } else {
      out.gain.setTargetAtTime(0, from, CLOSE_SEC / 5)
      freeAt = from + CLOSE_SEC
    }
  }

  /** How long until the last fade is over, in milliseconds. */
  const fadesFor = (clock: AudioContext): number =>
    Math.max(0, freeAt - clock.currentTime) * 1000 + CLOSED_AFTER_MS

  const makeClock = (): AudioContext | null => {
    if (ctx !== null) return ctx
    if (typeof AudioContext === 'undefined') return null
    const clock = new AudioContext({ latencyHint: 'interactive' })
    const limiter = clock.createDynamicsCompressor()
    limiter.threshold.value = -7
    limiter.ratio.value = 8
    limiter.attack.value = 0.004
    limiter.release.value = 0.16
    out = clock.createGain()
    out.gain.value = FLOOR
    out.connect(limiter)
    limiter.connect(clock.destination)
    clock.addEventListener('statechange', () => {
      say()
      void begin()
    })
    ctx = clock
    return clock
  }

  /** Set the six loops going, once the clock runs and the files are here. */
  async function begin(): Promise<void> {
    if (ctx === null || out === null || playing !== null || preparing) return
    if (left || files === null || ctx.state !== 'running') return
    preparing = true
    try {
      const clock = ctx
      const output = out
      const raw = await files
      const decoded = await Promise.all(
        [...raw].map(
          async ([name, bytes]) =>
            // A copy: decoding takes the bytes away, and a second try needs them.
            [name, await clock.decodeAudioData(bytes.slice(0))] as const,
        ),
      )
      const sounds = new Map(decoded)
      const shots = sounds.get('shots')
      if (left || ctx !== clock || shots === undefined) return
      const at = clock.currentTime + START_AHEAD_SEC
      const into = wallClock() + START_AHEAD_SEC
      const gains = new Map<Part, GainNode>()
      for (const part of PARTS) {
        const buffer = sounds.get(part)
        if (buffer === undefined) continue
        gains.set(part, startLoop(clock, output, buffer, at, into))
      }
      playing = {
        zero: at - into,
        gains,
        shots,
        shotsOff:
          findMark(shots.getChannelData(0), shots.sampleRate) - SOUND_MARK_SEC,
      }
      say()
      setLevels(levels, 0.01)
      fade(!muted)
    } catch (error) {
      console.warn('[one song] no sound', error)
      // It may have arrived broken: the next tap fetches it anew.
      files = null
      lost = true
      say()
    } finally {
      preparing = false
    }
  }

  function startLoop(
    clock: AudioContext,
    output: GainNode,
    buffer: AudioBuffer,
    at: number,
    into: number,
  ): GainNode {
    const off =
      findMark(buffer.getChannelData(0), buffer.sampleRate) - SOUND_MARK_SEC
    const source = clock.createBufferSource()
    const gain = clock.createGain()
    source.buffer = buffer
    source.loop = true
    source.loopStart = off + SOUND_LEAD_SEC
    source.loopEnd = source.loopStart + LOOP_SEC
    gain.gain.value = 0
    source.connect(gain)
    gain.connect(output)
    source.start(at, source.loopStart + wrap(into))
    return gain
  }

  function setLevels(next: Levels, tauSec = 0.2): void {
    levels = next
    if (ctx === null || playing === null) return
    const from = ctx.currentTime + PRESS_LEAD_SECS
    for (const [part, gain] of playing.gains) {
      gain.gain.setTargetAtTime(next[part] ?? 0, from, tauSec)
    }
  }

  const play = (shot: ShotName, gain: number, rate = 1): void => {
    if (ctx === null || out === null || playing === null) return
    const [start, length] = SHOTS[shot]
    const source = ctx.createBufferSource()
    const level = ctx.createGain()
    source.buffer = playing.shots
    source.playbackRate.value = rate
    level.gain.value = gain
    source.connect(level)
    level.connect(out)
    source.onended = () => level.disconnect()
    // At once, without the press lead: each of these sounds opens from
    // silence in the file, and a drum 40 ms late is a drum played late.
    source.start(0, Math.max(0, playing.shotsOff + start - 0.002), length)
  }

  const bend = (midi: number, from: number): number => 2 ** ((midi - from) / 12)

  /** A hidden page is a silent one; the song waits where it was. */
  const handleVisibility = (): void => {
    clearTimeout(parkTimer)
    if (ctx === null || left) return
    const clock = ctx
    if (document.visibilityState === 'hidden') {
      fade(false)
      parkTimer = setTimeout(
        () => void clock.suspend().catch(() => undefined),
        fadesFor(clock),
      )
      return
    }
    void clock.resume().catch(() => undefined)
    if (playing !== null) fade(!muted)
  }

  const start = (): void => {
    if (left || (playing !== null && ctx?.state === 'running')) return
    load()
    // The clip and the clock inside the gesture: with the ring switch on
    // silent an iPhone plays Web Audio only beside a playing element.
    const clock = ctx?.state === 'running' ? ctx : unlockForPlayback(makeClock)
    if (clock === null) return
    if (uninstall === null) {
      uninstall = installAudioUnlock(() => ctx)
      document.addEventListener('visibilitychange', handleVisibility)
    }
    say()
    void begin()
  }

  const leave = (): void => {
    if (left) return
    left = true
    clearTimeout(parkTimer)
    uninstall?.()
    document.removeEventListener('visibilitychange', handleVisibility)
    if (ctx === null) return
    const clock = ctx
    fade(false)
    setTimeout(() => void clock.close().catch(() => undefined), fadesFor(clock))
  }

  return {
    load,
    start,
    now,
    hold,
    setLevels,
    setMuted(next) {
      muted = next
      if (playing !== null) fade(!next)
    },
    play,
    playKey(midi) {
      const from = nearest(midi, PIANO_SHOTS)
      play(`p${from}` as ShotName, 0.95, bend(midi, from))
    },
    playPluck(midi) {
      const from = nearest(midi, PLUCK_SHOTS)
      play(`n${from}` as ShotName, 1, bend(midi, from))
    },
    isPlaying: () => playing !== null && ctx?.state === 'running',
    leave,
  }
}
