// ============================================================
// Room run: one song played through, from the count to the last note
// ============================================================
//
// The clock is Piano Night's: a beat read off the AudioContext through the
// song's own tempo map, at any speed (piano-audio-clock-transport.ts), and
// its scheduler puts the notes on that clock. The room adds what a run is:
// a count before it, a place it is paused at, and an end.
//
// On a phone the context is the app's, lent for as long as the room is open
// (NativeAudioLease); it is never closed here. On the web the run owns one.
//
// `beat()` is read off the clock on every frame and tracks nothing. What a
// screen draws in words follows `phase`, `count` and `speed`, which change a
// few times in a song.

import type { Accessor } from 'solid-js'
import { batch, createSignal, onCleanup, untrack } from 'solid-js'
import type { PianoInstrumentPort } from '@/features/piano/instrument/piano-instrument-port'
import { createPianoAudioClockTransport } from '@/features/piano/runtime/piano-audio-clock-transport'
import { createPianoFallbackSynth } from '@/features/piano/runtime/piano-fallback-synth'
import { createPianoPerformanceScheduler } from '@/features/piano/runtime/piano-performance-scheduler'
import { compilePianoTempoMap } from '@/features/piano/runtime/piano-tempo-map'
import { COUNT_IN_LEAD_SECONDS, countInRemainingAt, planCountIn, } from '@/features/piano-night/piano-night-count-in'
import type { AudioContextLease } from '@/lib/audio-context-lease'
import type { RoomScore } from './room-score'
import { createRoomVoices } from './room-voices'

/**
 * `ready` at the start of a song, `counting` before it sounds, `playing`,
 * `paused` somewhere in it, `over` when it ran out or was stopped.
 */
export type RunPhase = 'ready' | 'counting' | 'playing' | 'paused' | 'over'

export interface RoomRun {
  phase: Accessor<RunPhase>
  /** The number to show before the song, or null. */
  count: Accessor<number | null>
  speed: Accessor<number>
  /** The audio could not be started. Cleared by the next press of play. */
  silent: Accessor<boolean>
  /** Where the song is, off the audio clock. */
  beat(): number
  /** Seconds into the song as written, for the time on the transport. */
  secondsAt(beat: number): number
  /** Put a song on, ready at its start or paused at a place in it. */
  load(score: RoomScore, atBeat?: number): void
  /** The parts that sound changed; the song goes on where it is. */
  replaceScore(score: RoomScore): void
  /** Count, then play from where the song is, or from `atBeat`. */
  play(atBeat?: number): Promise<void>
  pause(): void
  /** End the run here. */
  stop(): void
  setSpeed(speed: number): void
  /** The instrument under the player's own fingers. */
  readonly piano: PianoInstrumentPort
  /** Open the sound inside a tap, before anything has to sound. */
  wake(): Promise<boolean>
  /** The clock it plays on, once there is one. */
  context(): AudioContext | null
  /** The song fades before the clock stops; how long it takes, in ms. */
  prepareToSuspend(): number
}

export interface RoomRunOptions {
  readonly lease: AudioContextLease | null
  /** Called once when the last note is over; never for a stop. */
  readonly onEnd: () => void
  /** Test seam. */
  readonly createContext?: () => AudioContext
}

/** Before a song is loaded. */
const EMPTY_MAP = compilePianoTempoMap([])
const CLICK_S = 0.09
const FADE_S = 0.06
const TICK_MS = 16

function click(
  context: AudioContext,
  output: AudioNode,
  at: number,
  first: boolean,
): OscillatorNode {
  const tone = context.createOscillator()
  const level = context.createGain()
  tone.type = 'triangle'
  tone.frequency.value = first ? 1320 : 880
  level.gain.setValueAtTime(0.28, at)
  level.gain.exponentialRampToValueAtTime(0.001, at + CLICK_S)
  tone.connect(level)
  level.connect(output)
  tone.start(at)
  tone.stop(at + CLICK_S)
  return tone
}

export function createRoomRun(options: RoomRunOptions): RoomRun {
  const { lease } = options
  const [phase, setPhase] = createSignal<RunPhase>('ready')
  const [count, setCount] = createSignal<number | null>(null)
  const [speed, setSpeedSignal] = createSignal(1)
  const [silent, setSilent] = createSignal(false)
  let score: RoomScore | null = null
  let disposed = false
  /** A press of play that something later has overtaken gives up. */
  let press = 0
  let clicks: OscillatorNode[] = []

  const transport = createPianoAudioClockTransport({
    totalBeats: () => score?.totalBeats ?? 0,
    tempoMap: () => score?.tempoMap ?? EMPTY_MAP,
    contextFactory: () => {
      const lent = lease?.ensure()
      if (lent !== null && lent !== undefined) return lent
      return (
        options.createContext?.() ??
        new AudioContext({ latencyHint: 'interactive' })
      )
    },
    ...(lease === null
      ? {}
      : {
          activateContext: async () => {
            if (!(await lease.unlock())) throw new Error('No sound')
          },
        }),
    closeContextOnDispose: lease === null,
  })

  // One node everything of the room goes through, rebuilt with the context:
  // the iOS app plays on under a new one when the output changes.
  let bus: GainNode | null = null
  const output = (): GainNode | null => {
    const context = transport.getAudioContext()
    if (context === null) return null
    if (bus === null || bus.context !== context) {
      bus = context.createGain()
      bus.connect(context.destination)
    }
    return bus
  }

  const piano = createPianoFallbackSynth({
    getAudioContext: () => transport.getAudioContext(),
    getOutput: output,
  })
  const voices = createRoomVoices({
    context: () => transport.getAudioContext(),
    output,
    piano,
    soundOf: (id) => score?.soundOf.get(id.slice(0, id.lastIndexOf('/'))),
  })
  const scheduler = createPianoPerformanceScheduler({
    transport,
    notes: () => score?.sounding ?? [],
    synth: voices,
  })

  const hush = (): void => {
    scheduler.stop()
    voices.silence()
    for (const tone of clicks) {
      try {
        tone.stop()
      } catch {
        // It had already sounded.
      }
    }
    clicks = []
  }

  // The transport says it is complete the first time anybody asks where the
  // song is after its end, and the scheduler asks ten times a second.
  const unsubscribe = transport.subscribe(() => {
    if (phase() !== 'playing' || transport.phase() !== 'complete') return
    press += 1
    scheduler.stop()
    setPhase('over')
    options.onEnd()
  })

  const beat = (): number => untrack(transport.timeline.playheadBeat)

  /** Resolves false when a later press, or a pause, came first. */
  const countIn = (own: number, context: AudioContext): Promise<boolean> => {
    const from = beat()
    const bar = score?.countAt(from) ?? { counts: 4, beats: 1 }
    const plan = planCountIn(
      transport.effectiveTempoBpmAtBeat(from) / bar.beats,
      bar.counts,
    )
    const origin = context.currentTime + COUNT_IN_LEAD_SECONDS
    const node = output()
    if (node !== null) {
      clicks = plan.offsetsSeconds.map((offset, index) =>
        click(context, node, origin + offset, index === 0),
      )
    }
    setCount(plan.counts)
    return new Promise((resolve) => {
      const tick = (): void => {
        if (disposed || own !== press) {
          resolve(false)
          return
        }
        const elapsed = context.currentTime - origin
        if (elapsed >= plan.totalSeconds) {
          resolve(true)
          return
        }
        setCount(countInRemainingAt(plan, elapsed))
        const left = (plan.totalSeconds - elapsed) * 1000
        setTimeout(tick, Math.min(TICK_MS, Math.max(1, left)))
      }
      tick()
    })
  }

  const openSound = (): void => {
    const context = transport.getAudioContext()
    const node = output()
    if (context === null || node === null) return
    node.gain.cancelScheduledValues(context.currentTime)
    node.gain.setValueAtTime(1, context.currentTime)
  }

  const run: RoomRun = {
    phase,
    count,
    speed,
    silent,
    beat,
    secondsAt: (at) => transport.playbackSecondsAtBeat(at) * speed(),
    piano,

    load(next, atBeat = 0) {
      press += 1
      hush()
      score = next
      transport.stop()
      transport.setTempoBpm(next.tempoMap.initialTempoBpm)
      transport.seekToBeat(atBeat)
      batch(() => {
        setCount(null)
        setSilent(false)
        setPhase(atBeat > 0 ? 'paused' : 'ready')
      })
    },

    replaceScore(next) {
      score = next
      if (phase() === 'playing') {
        voices.silence()
        scheduler.refresh()
      }
    },

    async play(atBeat) {
      if (score === null || disposed) return
      press += 1
      const own = press
      hush()
      transport.pause()
      if (atBeat !== undefined) transport.seekToBeat(atBeat)
      else if (phase() === 'over') transport.seekToBeat(0)
      batch(() => {
        setSilent(false)
        setPhase('counting')
      })
      const open = await transport.activate()
      if (disposed || own !== press) return
      const context = transport.getAudioContext()
      if (!open || context === null) {
        batch(() => {
          setSilent(true)
          setPhase(beat() > 0 ? 'paused' : 'ready')
        })
        return
      }
      openSound()
      if (!(await countIn(own, context))) return
      clicks = []
      await transport.play()
      if (disposed || own !== press) return
      batch(() => {
        setCount(null)
        setPhase('playing')
      })
      scheduler.start()
    },

    pause() {
      if (phase() !== 'playing' && phase() !== 'counting') return
      press += 1
      transport.pause()
      hush()
      batch(() => {
        setCount(null)
        setPhase('paused')
      })
    },

    stop() {
      press += 1
      transport.pause()
      hush()
      batch(() => {
        setCount(null)
        setPhase('over')
      })
    },

    setSpeed(next) {
      setSpeedSignal(next)
      transport.setSpeed(next)
      if (phase() === 'playing') {
        voices.silence()
        scheduler.refresh()
      }
      // A count at the old speed would lead into a song at the new one.
      if (phase() === 'counting') void run.play()
    },

    async wake() {
      const open = await transport.activate()
      // It was faded out when the app was left, and a key may sound first.
      if (open && !disposed) openSound()
      return open
    },
    context: () => transport.getAudioContext(),

    prepareToSuspend() {
      const context = transport.getAudioContext()
      const node = bus
      const sounding = phase() === 'playing' || phase() === 'counting'
      if (!sounding || context === null || node === null) return 0
      const now = context.currentTime
      node.gain.setValueAtTime(1, now)
      node.gain.linearRampToValueAtTime(0, now + FADE_S)
      run.pause()
      return FADE_S * 1000
    },
  }

  onCleanup(() => {
    disposed = true
    press += 1
    unsubscribe()
    hush()
    scheduler.dispose()
    piano.dispose()
    bus?.disconnect()
    void transport.dispose()
  })
  return run
}
