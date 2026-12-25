// ============================================================
// Room ear: the microphone, as the two rooms listen through it
// ============================================================
//
// Two questions, two paths, as in Guitar Night's listening. When a string or
// a key was struck is found on the audio thread, to the sample; which note
// it was needs a longer window and is read off an analyser. Where the
// worklet cannot load, strikes are found in that window too, coarser.
//
// The microphone is MicManager's, held from the first start of a song until
// the stage is left. A refusal is kept for as long as the song is on, so
// nobody is asked twice in the middle of it.

import type { Accessor } from 'solid-js'
import { createSignal, onCleanup } from 'solid-js'
import type { GuitarInputTap } from '@/lib/guitar/guitar-input-node'
import { connectGuitarInputWorklet } from '@/lib/guitar/guitar-input-node'
import { createGuitarPitchDetector, guitarPitchConfiguration, } from '@/lib/guitar/guitar-pitch-evidence'
import type { GuitarInputPitch } from '@/lib/guitar/input-events'
import type { MicErrorKind } from '@/lib/mic-errors'
import { micManager } from '@/lib/mic-manager'
import { registerMicIndicator } from '@/lib/mic-sentinel'
import { octaveOf } from './chord-fit'

/** What the analyser's window held when it was last read. */
export interface EarReading {
  /** The window, in seconds on the audio clock. */
  readonly from: number
  readonly to: number
  readonly frames: number
  /** How loud it was, 0 to 1. */
  readonly level: number
  /** The note in it, or null where none could be named. */
  readonly pitch: GuitarInputPitch | null
}

export interface EarStrike {
  /** Counted from the audio clock's own start. */
  readonly atFrame: number
  readonly level: number
}

/** An open microphone. */
export interface OpenEar {
  /** The clock it hears on; a room's context can be replaced by another. */
  readonly context: BaseAudioContext
  readonly sampleRate: number
  /** The lowest and highest notes to be read, as MIDI numbers. */
  reach(low: number, high: number): void
  /** Strikes come from the audio thread; otherwise from the readings. */
  readonly exact: boolean
  /** The input that was opened, for the delay measured on it. */
  readonly deviceId: string | null
  now(): number
  /** Reads the window that ends now. */
  read(): EarReading
  /** What rings now, as the strength of the twelve notes, C first. */
  octave(): Float64Array
  /** The strikes heard since the last call, in order. */
  strikes(): readonly EarStrike[]
}

export type EarState = 'off' | 'asking' | 'listening' | 'shut'

export interface RoomEar {
  state: Accessor<EarState>
  /** Why it is shut, while it is. */
  why: Accessor<MicErrorKind | null>
  open: Accessor<OpenEar | null>
  /**
   * Opens the microphone, asking for it if need be. False where it stays
   * shut; a second call does not ask again until `forgive`.
   */
  listen(context: AudioContext): Promise<boolean>
  hush(): void
  /** Another song: a refusal is forgotten and may be asked about again. */
  forgive(): void
}

/** The window a note is read from: 85 ms at 48 kHz. */
export const EAR_WINDOW = 4096
/**
 * Two samples are read as one. A note is named as well at half the rate and
 * in a quarter of the time: 1.2 ms a reading instead of 4.9 on a desktop,
 * the same notes found (the room's own pieces, rendered and read back).
 */
const THIN = 2

function thinned(samples: Float32Array, into: Float32Array): Float32Array {
  for (let index = 0; index < into.length; index += 1)
    into[index] = (samples[index * 2]! + samples[index * 2 + 1]!) / 2
  return into
}

const hertz = (midi: number): number => 440 * 2 ** ((midi - 69) / 12)
/** A little room under the lowest note, for a string that is flat. */
const FLAT = 0.94
/** What Guitar Night reads: a guitar's strings, and up to their overtones. */
const USUAL = { low: 55, high: 1600 }

const loudness = (samples: Float32Array): number => {
  let sum = 0
  for (const sample of samples) sum += sample * sample
  return Math.sqrt(sum / Math.max(1, samples.length))
}

let holds = 0

export function createRoomEar(id: string): RoomEar {
  const [state, setState] = createSignal<EarState>('off')
  const [why, setWhy] = createSignal<MicErrorKind | null>(null)
  const [open, setOpen] = createSignal<OpenEar | null>(null)
  /** What an opened ear has to put back. */
  let letGo: (() => void) | null = null
  /** An opening that something later has overtaken gives up. */
  let attempt = 0

  const hush = (): void => {
    attempt += 1
    letGo?.()
    letGo = null
    setOpen(null)
    if (state() !== 'shut') setState('off')
  }

  const wire = async (
    context: AudioContext,
    stream: MediaStream,
  ): Promise<{ ear: OpenEar; dispose: () => void }> => {
    const source = context.createMediaStreamSource(stream)
    const analyser = context.createAnalyser()
    analyser.fftSize = EAR_WINDOW
    analyser.smoothingTimeConstant = 0
    source.connect(analyser)
    // Twice as long: a chord's low notes lie closer together than one window
    // of the other can tell.
    const wide = context.createAnalyser()
    wide.fftSize = EAR_WINDOW * 2
    wide.smoothingTimeConstant = 0
    source.connect(wide)
    const spectrum = new Float32Array(wide.frequencyBinCount)
    let struck: EarStrike[] = []
    const tap: GuitarInputTap | null = await connectGuitarInputWorklet(
      context,
      source,
      (message) => {
        if (message.type === 'attack')
          struck.push({ atFrame: message.atFrame, level: message.level })
      },
    )
    const samples = new Float32Array(EAR_WINDOW)
    const thin = new Float32Array(EAR_WINDOW / THIN)
    const reader = (low: number, high: number) =>
      createGuitarPitchDetector(
        context.sampleRate / THIN,
        guitarPitchConfiguration('rehearsal', {
          bufferSize: EAR_WINDOW / THIN,
          minFrequency: low,
          maxFrequency: high,
        }),
      )
    let { low, high } = USUAL
    let detector = reader(low, high)
    const device = stream.getAudioTracks()[0]?.getSettings().deviceId
    return {
      ear: {
        context,
        sampleRate: context.sampleRate,
        reach(lowest, highest) {
          const next = {
            low: Math.min(USUAL.low, hertz(lowest) * FLAT),
            high: Math.max(USUAL.high, hertz(highest) / FLAT),
          }
          if (next.low === low && next.high === high) return
          ;({ low, high } = next)
          detector = reader(low, high)
        },
        exact: tap !== null,
        deviceId: device === undefined || device === '' ? null : device,
        now: () => context.currentTime,
        read() {
          analyser.getFloatTimeDomainData(samples)
          const to = context.currentTime
          return {
            from: to - EAR_WINDOW / context.sampleRate,
            to,
            frames: EAR_WINDOW,
            level: loudness(samples),
            pitch: pitchIn(detector.detect(thinned(samples, thin))),
          }
        },
        octave() {
          wide.getFloatFrequencyData(spectrum)
          return octaveOf(spectrum, context.sampleRate)
        },
        strikes() {
          const heard = struck
          struck = []
          return heard
        },
      },
      dispose() {
        tap?.dispose()
        source.disconnect()
        analyser.disconnect()
        wide.disconnect()
      },
    }
  }

  const listen = async (context: AudioContext): Promise<boolean> => {
    if (state() === 'listening') return true
    if (state() !== 'off') return false
    attempt += 1
    const own = attempt
    holds += 1
    const hold = `${id}-${holds}`
    setState('asking')
    let stream: MediaStream
    try {
      stream = await micManager.acquire(hold)
    } catch (error) {
      if (own !== attempt) return false
      setWhy((error as { kind?: MicErrorKind }).kind ?? 'unknown')
      setState('shut')
      return false
    }
    if (own !== attempt) {
      micManager.release(hold)
      return false
    }
    let wired: Awaited<ReturnType<typeof wire>>
    try {
      wired = await wire(context, stream)
    } catch {
      micManager.release(hold)
      if (own !== attempt) return false
      setWhy('unknown')
      setState('shut')
      return false
    }
    const putBack = (): void => {
      wired.dispose()
      micManager.release(hold)
    }
    if (own !== attempt) {
      putBack()
      return false
    }
    // Another tab, or the app away for a while, takes the microphone back; one
    // that was unplugged is still held and hears nothing.
    const unsubscribe = micManager.subscribe((now) => {
      if (open() !== null && !(now.active && now.consumers.includes(hold)))
        hush()
    })
    letGo = () => {
      unsubscribe()
      putBack()
    }
    setOpen(wired.ear)
    setState('listening')
    return true
  }

  onCleanup(registerMicIndicator(id, () => state() === 'listening', hush))
  onCleanup(hush)

  return {
    state,
    why,
    open,
    listen,
    hush,
    forgive() {
      if (state() !== 'shut') return
      setWhy(null)
      setState('off')
    },
  }
}

/** Below this the detector names what is not a note. */
const NAMED_FROM = 0.38

function pitchIn(
  found: ReturnType<ReturnType<typeof createGuitarPitchDetector>['detect']>,
): GuitarInputPitch | null {
  if (found.frequency <= 0 || found.clarity < NAMED_FROM) return null
  return {
    midi: Math.round(69 + 12 * Math.log2(found.frequency / 440)),
    noteName: `${found.noteName}${found.octave}`,
    cents: found.cents,
    clarity: found.clarity,
  }
}
