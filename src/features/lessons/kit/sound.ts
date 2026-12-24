// ============================================================
// Lesson sound — every example synthesised at its exact frequency
// ============================================================
//
// One AudioContext, made on the first tap that asks for sound; nothing plays
// before a play button is pressed. A page that listens through the
// microphone hands the same context to its analysis (`Sound.context()`),
// and holds every sound off while a take is open (`Sound.hush`), bar one
// drone a page started before it, which sounds under the take until its
// own release (Lesson 24's drone, held under each hold). The page
// boots no framework, so it keeps its own small graph rather than the app's
// audio engine, and follows the
// house envelope rules (.claude/memory/audio-pop-free-playback.md): every
// start is an exponential rise from the 1e-4 floor, every stop a
// setTargetAtTime decay (time constant release / 5) with the oscillators
// stopped only after the release plus 60 ms of slack.
//
// A sung line (Merc's slide, a scale) is one voice along a contour: points
// of pitch and level, held where two points share a pitch and glided
// exponentially between them, all scheduled on the audio clock so the
// glides land on time whatever the main thread is doing. Its release is
// scheduled at the contour's last point, and an early stop releases from
// wherever the voice is.
//
// Noise is the one sound with no pitch (`playNoise`): band-passed, the air
// of an "h" before a note; white and 3 ms long, the click of a catch. It
// stops like every other voice, from where it stands.

import { toast } from './toast'

export type SoundState = 'unset' | 'on' | 'off'

/**
 * A voice's vibrato: a pure sine on its pitch at `rate` swings a second,
 * `extent` cents either side, its depth grown in linearly from 0 at the
 * voice's start over `growIn` seconds, its phase 0 there, in the demo
 * voice's form (src/lib/demo-voice.ts). A figure that draws a voice's line
 * draws it from these same numbers, so the drawing and the sound share one
 * clock (Lesson 22 WEB-SPEC, Audio).
 */
export interface Vibrato {
  readonly rate: number
  readonly extent: number
  readonly growIn: number
}

/** Merc's "ooh" as every lesson has heard it: 5.5 swings a second, ±14 cents, grown in over 0.35 s. */
export const MERC_VIBRATO: Vibrato = { rate: 5.5, extent: 14, growIn: 0.35 }

/** Seconds a sounding voice's vibrato takes to glide to a new rate and extent (`Voice.setVibrato`). */
export const VIBRATO_GLIDE = 0.05

/** A single soft note's level, the soft tone's own: a tapped bead, a root, a scale's note (Lesson 12 FACTS 74). */
export const NOTE_GAIN = 0.13
/** Each voice of a chord heard alone (Lesson 12 FACTS 74). */
export const CHORD_GAIN = 0.075
/** Each voice of a four-note chord heard alone: four at 0.056 sum as three at 0.075 do, so a seventh adds a note, not loudness (Lesson 27 FACTS 73). */
export const CHORD4_GAIN = 0.056
/** Each voice of a chord under Merc's "ooh" or under the guide, so the tune or the root stands clear of it (Lesson 12 FACTS 74). */
export const UNDER_GAIN = 0.05
/** Merc's "ooh", its own level. */
export const MERC_GAIN = 0.2

export interface VoiceOptions {
  /** 'merc' is Merc's "ooh": brighter partials and his vibrato, `MERC_VIBRATO`. */
  kind?: 'soft' | 'merc'
  /**
   * The voice's vibrato. Absent, a voice keeps its own: Merc's "ooh" his
   * `MERC_VIBRATO`, the soft tone none. Null, a straight note, with no
   * modulator built. Set, that rate, extent and grow-in, on either kind.
   */
  vibrato?: Vibrato | null
  /** Its level: `MERC_GAIN` for Merc's "ooh" and `NOTE_GAIN` for the soft tone unless given. */
  gain?: number
  /** Attack and release, seconds. */
  attack?: number
  release?: number
  /** Stop by itself after this many seconds. */
  dur?: number
  /**
   * Start this many seconds from now, on the audio clock (default now): a
   * note that begins under a burst of air (Lesson 5's three starts).
   */
  at?: number
  /** Shapes the voice as it is built: Lesson 7's "ng" and lip trill (kit/timbre.ts). */
  timbre?: Timbre
  /**
   * The partials, whatever the kind: a Merc voice that takes the soft
   * tone's keeps its vibrato, its envelope and its level (Lesson 11's upper
   * gear). Without it, the kind picks them, as it always has.
   */
  wave?: 'soft' | 'merc'
}

/**
 * A timbre shapes a voice as it is built: it takes the voice's lowpass,
 * which it may retune, and routes the filtered tone to the envelope itself,
 * through nodes of its own, adding to `parts` any source it starts at `at`
 * (a wobble, breath noise), so each stops with the voice; `parts[0]` is the
 * voice's oscillator, which it may give a wave of its own (Lesson 13's
 * vowels, lesson-13/vowel-voice.ts). This hook is all a first paint carries
 * of a timbre; without one, a voice is built exactly as before.
 */
export type Timbre = (
  filter: BiquadFilterNode,
  envelope: GainNode,
  at: number,
  parts: AudioScheduledSourceNode[],
) => void

export interface Voice {
  readonly alive: boolean
  setFreq(f: number, timeConstant?: number): void
  setGain(v: number, timeConstant?: number): void
  /**
   * Glides the voice's vibrato to a new rate and extent over
   * `VIBRATO_GLIDE`, without restarting it: a slider moved during a play
   * (Lesson 22's Steps 2 and 3). A voice built with none, a straight note,
   * keeps none; a voice that never swings, as a burst of noise, leaves the
   * setter out.
   */
  setVibrato?(v: { readonly rate: number; readonly extent: number }): void
  stop(release?: number): void
}

const FLOOR = 1e-4
const SLACK = 0.06

type AudioContextClass = typeof AudioContext

let ctx: AudioContext | null = null
let master: GainNode | null = null
let state: SoundState = 'unset'
// While a microphone take is open nothing may sound, or the take would hear
// the page instead of the singer (`Sound.hush`); nothing but the one voice
// the take keeps, a drone the page started before it (`kept`), which its
// own stop ends.
let hushed = false
let kept: Voice | null = null
const waves: { soft?: PeriodicWave; merc?: PeriodicWave } = {}
/**
 * Merc's "ooh": each harmonic's level against the first, the timbre every
 * note sung or set against a drone sounds in; the drone chart's beats are
 * worked out from the same levels (kit/drone-beats.ts).
 */
export const MERC_PARTIALS: readonly number[] = [
  1, 0.62, 0.38, 0.24, 0.14, 0.08, 0.045, 0.025,
]
const listeners = new Set<(s: SoundState) => void>()
const live = new Set<Voice>()
// What else stops with every voice (`onStopAll`): kit/sound-ahead.ts's buses, kit/run.ts's runs.
const stoppers = new Set<() => void>()

function periodicWave(context: AudioContext, amps: number[]): PeriodicWave {
  const real = new Float32Array(amps.length + 1)
  const imag = new Float32Array(amps.length + 1)
  amps.forEach((a, i) => {
    imag[i + 1] = a
  })
  return context.createPeriodicWave(real, imag)
}

function ensure(): AudioContext | null {
  if (ctx === null || ctx.state === 'closed') {
    const Ctor: AudioContextClass | undefined =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: AudioContextClass })
        .webkitAudioContext
    if (Ctor === undefined) return null
    try {
      ctx = new Ctor()
    } catch {
      return null
    }
    master = ctx.createGain()
    master.gain.value = 0.9
    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -16
    comp.knee.value = 12
    comp.ratio.value = 3
    comp.attack.value = 0.004
    comp.release.value = 0.25
    master.connect(comp)
    comp.connect(ctx.destination)
    // a soft, triangle-ish tone, and Merc's "ooh"
    waves.soft = periodicWave(ctx, [1, 0.3, 0.11, 0.05, 0.024, 0.012])
    waves.merc = periodicWave(ctx, [...MERC_PARTIALS])
  }
  if (ctx.state === 'suspended') void ctx.resume().catch(() => undefined)
  return ctx
}

function emit(): void {
  listeners.forEach((fn) => fn(state))
}

/** Stops every voice, run and bus, but `spare`: the drone a take keeps. */
function stopAll(spare: Voice | null = null): void {
  live.forEach((v) => {
    if (v !== spare) v.stop(0.06)
  })
  stoppers.forEach((fn) => fn())
}

/** Exponential rise from the floor to `peak`, as the house envelopes do. */
function rise(
  param: AudioParam,
  at: number,
  peak: number,
  seconds: number,
): void {
  param.setValueAtTime(FLOOR, at)
  param.exponentialRampToValueAtTime(Math.max(FLOOR, peak), at + seconds)
}

/** One voice's nodes: oscillator, envelope, level, and everything to stop. */
interface Graph {
  readonly context: AudioContext
  readonly osc: OscillatorNode
  readonly env: GainNode
  readonly level: GainNode
  readonly parts: AudioScheduledSourceNode[]
  /** The vibrato's modulator and its depth in cents, where the voice has one. */
  readonly vibrato: {
    readonly lfo: OscillatorNode
    readonly depth: GainNode
  } | null
  /** When it started, on the audio clock. */
  readonly t: number
  readonly merc: boolean
  /** Attack and release, seconds. */
  readonly attack: number
  readonly release: number
}

/** Builds and starts a voice at `freq`, opening on the house attack; null while sound is not on. */
function build(freq: number, o: VoiceOptions): Graph | null {
  if (ctx === null || master === null || state !== 'on' || hushed) return null
  const context = ctx
  const t = context.currentTime + Math.max(0, o.at ?? 0)
  const merc = o.kind === 'merc'
  const osc = context.createOscillator()
  const wave = waves[o.wave ?? (merc ? 'merc' : 'soft')]
  if (wave !== undefined) osc.setPeriodicWave(wave)
  osc.frequency.setValueAtTime(freq, t)
  const lp = context.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = merc ? 2600 : 3400
  lp.Q.value = 0.5
  const env = context.createGain()
  const level = context.createGain()
  level.gain.value = o.gain ?? (merc ? MERC_GAIN : NOTE_GAIN)
  const parts: AudioScheduledSourceNode[] = [osc]
  osc.connect(lp)
  if (o.timbre) o.timbre(lp, env, t, parts)
  else lp.connect(env)
  env.connect(level)
  level.connect(master)
  // the vibrato: a sine on the oscillator's detune, its depth grown in from
  // 0 at the voice's start, so its phase is 0 there
  const vib = o.vibrato === undefined ? (merc ? MERC_VIBRATO : null) : o.vibrato
  let vibrato: Graph['vibrato'] = null
  if (vib !== null) {
    const lfo = context.createOscillator()
    const depth = context.createGain()
    lfo.frequency.value = vib.rate
    depth.gain.setValueAtTime(0, t)
    depth.gain.linearRampToValueAtTime(vib.extent, t + vib.growIn)
    lfo.connect(depth)
    depth.connect(osc.detune)
    lfo.start(t)
    parts.push(lfo)
    vibrato = { lfo, depth }
  }
  const attack = o.attack ?? (merc ? 0.09 : 0.035)
  rise(env.gain, t, 1, attack)
  osc.start(t)
  const release = o.release ?? (merc ? 0.34 : 0.22)
  return { context, osc, env, level, parts, vibrato, t, merc, attack, release }
}

/** Stops every part of the voice once a release of `rel` from `at` has died away. */
function stopParts(g: Graph, at: number, rel: number): void {
  g.parts.forEach((p) => {
    try {
      p.stop(at + rel + SLACK)
    } catch {
      // already stopped
    }
  })
}

/** A voice's handle, and `retire` for a voice that has ended by itself. */
interface Live {
  readonly handle: Voice
  retire(): void
}

function handleOf(g: Graph): Live {
  const { context, osc, env, level } = g
  let alive = true
  const handle: Voice = {
    get alive() {
      return alive
    },
    setFreq(f, timeConstant = 0.02) {
      if (alive)
        osc.frequency.setTargetAtTime(f, context.currentTime, timeConstant)
    },
    setGain(v, timeConstant = 0.04) {
      if (alive)
        level.gain.setTargetAtTime(v, context.currentTime, timeConstant)
    },
    setVibrato({ rate, extent }) {
      if (!alive || g.vibrato === null) return
      const now = context.currentTime
      const end = now + VIBRATO_GLIDE
      for (const [param, to] of [
        [g.vibrato.lfo.frequency, rate],
        [g.vibrato.depth.gain, extent],
      ] as const) {
        param.cancelScheduledValues(now)
        param.setValueAtTime(param.value, now)
        param.linearRampToValueAtTime(to, end)
      }
    },
    stop(release) {
      if (!alive) return
      alive = false
      live.delete(handle)
      const rel = release ?? g.release
      const now = context.currentTime
      env.gain.cancelScheduledValues(now)
      env.gain.setValueAtTime(env.gain.value, now)
      env.gain.setTargetAtTime(0, now, rel / 5)
      stopParts(g, now, rel)
    },
  }
  live.add(handle)
  return {
    handle,
    retire() {
      if (!alive) return
      alive = false
      live.delete(handle)
    },
  }
}

function voice(freq: number, o: VoiceOptions = {}): Voice | null {
  const g = build(freq, o)
  if (g === null) return null
  const { handle } = handleOf(g)
  if (o.dur !== undefined) setTimeout(() => handle.stop(), o.dur * 1000)
  return handle
}

/** A point of a sung line: the centre pitch, and the level, that the voice reaches at `t`. */
export interface ContourPoint {
  /** Seconds from the start of the line; the points run in time order. */
  readonly t: number
  /** Centre pitch, Hz (Merc's vibrato swings around it). */
  readonly hz: number
  /** Level, 0 to 1 of the voice's gain (default 1). */
  readonly level?: number
}

/** A stretch of a contour: hold the pitch for `hold` seconds, or glide to `to` Hz in `glide` seconds. */
export type ContourStep =
  | { readonly hold: number; readonly level?: number }
  | { readonly glide: number; readonly to: number; readonly level?: number }

/**
 * Holds and glides as contour points, from `hz` at time 0. Lesson 2's slide
 * on A3 (FACTS 50) is `contourOf(220, [{ hold: 1.2 }, { glide: 0.5, to:
 * 233.08 }, { hold: 1 }, { glide: 0.5, to: 220 }, { hold: 1 }])`.
 */
export function contourOf(
  hz: number,
  steps: readonly ContourStep[],
  level = 1,
): ContourPoint[] {
  const points: ContourPoint[] = [{ t: 0, hz, level }]
  let t = 0
  let f = hz
  let l = level
  for (const s of steps) {
    if ('glide' in s) {
      t += s.glide
      f = s.to
    } else t += s.hold
    l = s.level ?? l
    points.push({ t, hz: f, level: l })
  }
  return points
}

/** Seconds from a contour's start to its last point. */
export const contourLength = (points: readonly ContourPoint[]): number =>
  points.length === 0 ? 0 : points[points.length - 1].t

/**
 * One voice along `points`: pitch and level glide exponentially from point
 * to point (two points on one pitch hold it), all on the audio clock. It
 * opens on the house attack, and its release starts at the last point, the
 * oscillators stopping once the release has died away. Null while sound is
 * not on; `playContour` is the version that asks, for a play button.
 */
export function contourVoice(
  points: readonly ContourPoint[],
  o: VoiceOptions = {},
): Voice | null {
  const first = points[0]
  if (first === undefined) return null
  const g = build(first.hz, o)
  if (g === null) return null
  const { osc, env, level, t } = g
  const peak = level.gain.value
  const levelAt = (p: ContourPoint): number =>
    Math.max(FLOOR, peak * (p.level ?? 1))
  level.gain.setValueAtTime(levelAt(first), t)
  for (const p of points.slice(1)) {
    osc.frequency.exponentialRampToValueAtTime(p.hz, t + p.t)
    level.gain.exponentialRampToValueAtTime(levelAt(p), t + p.t)
  }
  const { handle, retire } = handleOf(g)
  // the release is part of the schedule, so the line ends on the audio clock
  const end = t + Math.max(contourLength(points), g.attack)
  env.gain.setValueAtTime(1, end)
  env.gain.setTargetAtTime(0, end, g.release / 5)
  stopParts(g, end, g.release)
  const settle = end - g.context.currentTime + g.release + SLACK
  setTimeout(retire, settle * 1000)
  return handle
}

/** A plucked string: harmonic n at sin(n pi p) / n^2 for a pluck at p, the higher ones dying faster. */
function pluck(freq: number, gain = 0.3): void {
  if (ctx === null || master === null || state !== 'on' || hushed) return
  const t = ctx.currentTime
  const out = ctx.createGain()
  const lp = ctx.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 4200
  out.gain.value = gain
  out.connect(lp)
  lp.connect(master)
  const amps: number[] = []
  let norm = 0
  for (let n = 1; n <= 10; n++) {
    const a = Math.abs(Math.sin(n * Math.PI * 0.22)) / (n * n)
    amps.push(a)
    norm += a
  }
  amps.forEach((a, i) => {
    if (ctx === null) return
    const n = i + 1
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.value = freq * n * (1 + 0.0004 * n * n)
    rise(g.gain, t, a / norm, 0.004)
    g.gain.setTargetAtTime(0, t + 0.004, 0.55 / (1 + 0.45 * (n - 1)))
    osc.connect(g)
    g.connect(out)
    osc.start(t)
    osc.stop(t + 3.2)
  })
}

/** When a tick sounds, and where it goes. */
export interface TickOptions {
  /** A time on the audio clock (default now): a beat the beat clock booked ahead. */
  readonly when?: number
  /** A bus of the caller's (kit/sound-ahead.ts, `openBus`), in place of the master. */
  readonly to?: AudioNode
}

function tick(freq = 1500, gain = 0.09, o: TickOptions = {}): void {
  if (ctx === null || master === null || state !== 'on' || hushed) return
  const t = Math.max(ctx.currentTime, o.when ?? 0)
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.value = freq
  rise(g.gain, t, gain, 0.003)
  g.gain.exponentialRampToValueAtTime(FLOOR, t + 0.07)
  osc.connect(g)
  g.connect(o.to ?? master)
  osc.start(t)
  osc.stop(t + 0.1)
}

/** A burst of noise: how long, how loud, its band and its envelope. */
export interface NoiseOptions {
  /** Seconds from its start to the start of its release. */
  readonly dur: number
  /** Peak level (default 0.06). */
  readonly gain?: number
  /** A band-pass around `hz` (an "h" is breath through an open mouth); white noise without one. */
  readonly band?: { readonly hz: number; readonly q: number }
  /** Attack and release, seconds (default 0.02 and 0.08). */
  readonly attack?: number
  readonly release?: number
  /** Seconds from now, on the audio clock (default now). */
  readonly at?: number
}

// One second of white noise per context, from a fixed seed, looped as long as a burst needs.
let noiseBuf: AudioBuffer | null = null

function noiseBuffer(context: AudioContext): AudioBuffer {
  if (noiseBuf !== null && noiseBuf.sampleRate === context.sampleRate)
    return noiseBuf
  const length = Math.round(context.sampleRate)
  const buf = context.createBuffer(1, length, context.sampleRate)
  const data = buf.getChannelData(0)
  let seed = 0x2f6b
  for (let i = 0; i < length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    data[i] = seed / 2147483648 - 1
  }
  noiseBuf = buf
  return buf
}

/**
 * Noise on the house envelope: an exponential attack from the floor, a
 * setTargetAtTime release, and the source stopped only once the release has
 * died away. The air of an "h" before a note, or a 3 ms click. Silent while
 * sound is not on or a take is open, like every other sound here. It hands
 * back a voice like every other sound, so a page can cut it short (an
 * in-breath when the viewer leaves a step), and every sound stopping stops
 * it too; null when it played nothing.
 */
export function playNoise(o: NoiseOptions): Voice | null {
  if (ctx === null || master === null || state !== 'on' || hushed) return null
  const context = ctx
  const t = context.currentTime + Math.max(0, o.at ?? 0)
  const attack = o.attack ?? 0.02
  const release = o.release ?? 0.08
  const peak = o.gain ?? 0.06
  const held = Math.max(attack, o.dur)
  const src = context.createBufferSource()
  src.buffer = noiseBuffer(context)
  src.loop = true
  const env = context.createGain()
  rise(env.gain, t, peak, attack)
  env.gain.setValueAtTime(peak, t + held)
  env.gain.setTargetAtTime(0, t + held, release / 5)
  let out: AudioNode = src
  if (o.band !== undefined) {
    const bp = context.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = o.band.hz
    bp.Q.value = o.band.q
    src.connect(bp)
    out = bp
  }
  out.connect(env)
  env.connect(master)
  src.start(t)
  src.stop(t + held + release + SLACK)
  let alive = true
  const handle: Voice = {
    get alive() {
      return alive
    },
    setFreq: () => undefined,
    setGain(v, timeConstant = 0.04) {
      if (alive) env.gain.setTargetAtTime(v, context.currentTime, timeConstant)
    },
    stop(rel = release) {
      if (!alive) return
      alive = false
      live.delete(handle)
      const now = context.currentTime
      env.gain.cancelScheduledValues(now)
      env.gain.setValueAtTime(env.gain.value, now)
      env.gain.setTargetAtTime(0, now, rel / 5)
      try {
        src.stop(now + rel + SLACK)
      } catch {
        // already stopped
      }
    },
  }
  live.add(handle)
  const settle = held + release + SLACK + Math.max(0, o.at ?? 0)
  setTimeout(() => {
    alive = false
    live.delete(handle)
  }, settle * 1000)
  return handle
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopAll()
})

// The parts kit/sound-ahead.ts books ahead with. Only Lesson 8 imports that
// module, so its buses and notes stay off every other lesson's first paint.

/** The context and the master while sound is on and no take is open; null otherwise. */
export function openMaster(): {
  context: AudioContext
  master: GainNode
} | null {
  return ctx !== null && master !== null && state === 'on' && !hushed
    ? { context: ctx, master }
    : null
}

/** Calls `fn` each time every sound stops: the Sound switch turned off, the hush, a hidden page. */
export function onStopAll(fn: () => void): void {
  stoppers.add(fn)
}

export type { Graph, Live }
export { build, handleOf, SLACK, stopParts }

export const Sound = {
  get state(): SoundState {
    return state
  },
  set(next: SoundState): void {
    state = next
    if (next === 'on') ensure()
    if (next === 'off') stopAll()
    emit()
  },
  /**
   * Whether a tap may sound. The first tap turns sound on; with sound off it
   * says so, offering to turn it on; the visuals play silently, unless `needsSound`.
   */
  canPlay(o: CanPlayOptions = {}): boolean {
    if (hushed) return false
    if (state === 'off') {
      soundOffToast(o)
      return false
    }
    if (state === 'unset') Sound.set('on')
    return ensure() !== null
  },
  /**
   * The page's one AudioContext, made now if no tap has made it yet, for a
   * consumer that listens rather than plays: the microphone's analysis runs
   * on the same clock as every note the page sings (kit/listen.ts). It is
   * made whatever the sound switch says, since listening plays nothing, and
   * must be asked for inside a tap. Null where the browser has no Web Audio.
   */
  context(): AudioContext | null {
    return ensure()
  },
  /**
   * Holds every sound off while `on`: a microphone take is open, and the
   * page must play nothing into it. Anything sounding stops at once; plays
   * meanwhile run their visuals silently, as with sound off, but say nothing.
   * A take may keep one voice sounding (`keep`): a drone the page started
   * before the take opened, left playing under it while everything else
   * stops, until its own stop releases it (Lesson 24 WEB-SPEC, What the kit
   * and the app still need, item 5). Only one: while a kept voice still
   * sounds, a hush that would keep another is refused, false, and changes
   * nothing. The Sound switch turned off and a hidden page stop the kept
   * voice with the rest.
   */
  hush(on: boolean, keep: Voice | null = null): boolean {
    if (on && keep !== null && kept !== null && kept !== keep && kept.alive)
      return false
    hushed = on
    kept = on && keep?.alive === true ? keep : null
    if (on) stopAll(kept)
    return true
  },
  get hushed(): boolean {
    return hushed
  },
  voice,
  pluck,
  tick,
  /** Stops everything sounding: every voice, run and bus. */
  stopAll: (): void => stopAll(),
  subscribe(fn: (s: SoundState) => void): void {
    listeners.add(fn)
    fn(state)
  },
}

export interface ToneOptions extends VoiceOptions {
  /** Decided once by the caller, so a sequence is all sound or all silent. */
  audible?: boolean
}

/** A timed note whose visuals run even when sound is off; resolves when it ends. */
export function playTone(
  freq: number,
  dur: number,
  o: ToneOptions = {},
): Promise<Voice | null> {
  const audible = o.audible ?? Sound.canPlay()
  const v = audible ? voice(freq, { ...o, dur }) : null
  return new Promise((resolve) => setTimeout(() => resolve(v), dur * 1000))
}

/**
 * A sung line whose visuals run even when sound is off; resolves at its
 * last point, as its release begins.
 */
export function playContour(
  points: readonly ContourPoint[],
  o: ToneOptions = {},
): Promise<Voice | null> {
  const audible = o.audible ?? Sound.canPlay()
  const v = audible ? contourVoice(points, o) : null
  return new Promise((resolve) =>
    setTimeout(() => resolve(v), contourLength(points) * 1000),
  )
}

/** How a play asks whether it may sound (`Sound.canPlay`). */
export interface CanPlayOptions {
  /**
   * The play cannot run without sound, as Lesson 8's take and its groove
   * cannot: with sound off its toast says it can't play, rather than that it
   * will be seen but not heard, and the caller runs nothing. Off by default.
   */
  readonly needsSound?: boolean
}

/** The toast for a play with sound off, with its Turn on button. */
function soundOffToast(o: CanPlayOptions): void {
  toast(
    o.needsSound === true
      ? "Sound is off, so this one can't play. Turn it on to start."
      : "Sound is off, so you'll see this one but not hear it.",
    true,
  )
}
