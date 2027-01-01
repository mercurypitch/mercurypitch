// ============================================================
// Party TV audio cues — studio-grade pop-free Web Audio game & crowd synth
// ============================================================
//
// Follows MercuryPitch audible-envelope rules: exponential attack from 1e-4
// floor, release via setTargetAtTime(0, end, release / 5), and oscillator/source
// stop only after release tail + slack so TV speakers never pop.
// Chrome 53 / Safari 12 safe (standard Web Audio nodes only, no AudioWorklet).
// audio-output.ts keeps the context alive across app switches.

import { createAudioOutput } from './audio-output'

export type CheerSoundKind = 'applause' | 'fire' | 'nonsense'

const FLOOR = 0.0001
const STOP_SLACK = 0.04

export interface AudioCueOptions {
  /** needsPress() has changed. */
  onChange?(): void
}

export interface AudioCues {
  /** For every press: a browser may let sound start only there. */
  unlock(): void
  /** The next press starts the sound. */
  isLocked(): boolean
  /** Sound was tried and won't come without a press. */
  needsPress(): boolean
  /** It had such a press since the page is in front, and still doesn't come. */
  hasPressFailed(): boolean
  setMuted(muted: boolean): void
  isMuted(): boolean
  tick(): void
  urgentTick(): void
  startChime(): void
  buzzer(): void
  twistHit(): void
  votePop(): void
  revealFanfare(): void
  cheer(kind: CheerSoundKind): void
  cheerApplause(): void
  cheerFire(): void
  cheerNonsense(): void
}

/** What the cues play into. */
interface CueGraph {
  audio: AudioContext
  bus: GainNode
  wet: GainNode | null
  noise: AudioBuffer
}

/** Deterministic-free white noise buffer, reused across all claps/whooshes. */
function makeNoiseBuffer(audio: AudioContext, seconds: number): AudioBuffer {
  const length = Math.max(1, Math.floor(audio.sampleRate * seconds))
  const buf = audio.createBuffer(1, length, audio.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < length; i += 1) {
    data[i] = Math.random() * 2 - 1
  }
  return buf
}

/** Short warm room impulse (0.24s) so claps and brass sit in a live room. */
function makeRoomImpulse(audio: AudioContext): AudioBuffer {
  const seconds = 0.24
  const length = Math.max(1, Math.floor(audio.sampleRate * seconds))
  const buf = audio.createBuffer(2, length, audio.sampleRate)
  for (let ch = 0; ch < 2; ch += 1) {
    const data = buf.getChannelData(ch)
    let prev = 0
    for (let i = 0; i < length; i += 1) {
      const t = i / length
      const env = Math.pow(1 - t, 2.7)
      // Gentle one-pole lowpass so the room tail stays warm, never fizzy.
      const white = Math.random() * 2 - 1
      prev = prev * 0.52 + white * 0.48
      data[i] = prev * env * 0.55
    }
  }
  return buf
}

function buildGraph(audio: AudioContext): CueGraph {
  const bus = audio.createGain()
  bus.gain.value = 0.88
  let wet: GainNode | null = null
  try {
    const comp = audio.createDynamicsCompressor()
    comp.threshold.value = -14
    comp.knee.value = 18
    comp.ratio.value = 6
    comp.attack.value = 0.003
    comp.release.value = 0.16
    bus.connect(comp)
    comp.connect(audio.destination)
    try {
      const conv = audio.createConvolver()
      conv.buffer = makeRoomImpulse(audio)
      const send = audio.createGain()
      send.gain.value = 0.24
      send.connect(conv)
      conv.connect(comp)
      wet = send
    } catch {
      wet = null
    }
  } catch {
    bus.connect(audio.destination)
  }
  return { audio, bus, wet, noise: makeNoiseBuffer(audio, 1.6) }
}

/** A cue that fails costs a sound, never the screen it belongs to. */
function safely(cue: () => void): () => void {
  return () => {
    try {
      cue()
    } catch {
      // The context closed under it.
    }
  }
}

export function createAudioCues(opts: AudioCueOptions = {}): AudioCues {
  const lastCheerAt: Record<CheerSoundKind, number> = {
    applause: 0,
    fire: 0,
    nonsense: 0,
  }
  const output = createAudioOutput<CueGraph>({
    build(audio) {
      // A new context counts its time from zero again.
      lastCheerAt.applause = 0
      lastCheerAt.fire = 0
      lastCheerAt.nonsense = 0
      return buildGraph(audio)
    },
    onChange: opts.onChange,
  })

  function routeOut(
    node: AudioNode,
    bus: GainNode,
    wet: GainNode | null,
    wetAmount = 0.7,
  ): void {
    node.connect(bus)
    if (wet !== null && wetAmount > 0) {
      if (wetAmount >= 0.99) {
        node.connect(wet)
      } else {
        const send = node.context.createGain()
        send.gain.value = wetAmount
        node.connect(send)
        send.connect(wet)
      }
    }
  }

  function tone(
    freq: number,
    delay: number,
    hold: number,
    release: number,
    gainPeak: number,
    type: OscillatorType = 'triangle',
    endFreq?: number,
    filterHz?: number,
    wetAmount = 0.65,
  ): void {
    const g = output.graph()
    if (g === null) return
    const { audio, bus, wet } = g
    const start = audio.currentTime + delay
    const attack = 0.01
    const releaseAt = start + attack + hold
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, start)
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, endFreq),
        releaseAt,
      )
    }
    gain.gain.setValueAtTime(FLOOR, start)
    gain.gain.exponentialRampToValueAtTime(
      Math.max(FLOOR, gainPeak),
      start + attack,
    )
    gain.gain.setValueAtTime(Math.max(FLOOR, gainPeak), releaseAt)
    gain.gain.setTargetAtTime(0, releaseAt, Math.max(0.008, release / 5))

    if (filterHz !== undefined) {
      const lp = audio.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.setValueAtTime(filterHz, start)
      osc.connect(lp)
      lp.connect(gain)
    } else {
      osc.connect(gain)
    }
    routeOut(gain, bus, wet, wetAmount)
    osc.start(start)
    osc.stop(releaseAt + release + STOP_SLACK)
  }

  /** Single realistic palm-clap: 3 staggered micro-bursts + dual bandpass body. */
  function scheduleHandClap(
    audio: AudioContext,
    bus: GainNode,
    wet: GainNode | null,
    noise: AudioBuffer,
    at: number,
    strength: number,
    palmHz: number,
  ): void {
    const src = audio.createBufferSource()
    src.buffer = noise
    src.loop = true
    const offset = Math.random() * 1.1

    const palm = audio.createBiquadFilter()
    palm.type = 'bandpass'
    palm.frequency.setValueAtTime(palmHz, at)
    palm.Q.setValueAtTime(1.7 + Math.random() * 0.9, at)

    const snap = audio.createBiquadFilter()
    snap.type = 'bandpass'
    snap.frequency.setValueAtTime(palmHz * 1.95, at)
    snap.Q.setValueAtTime(1.3, at)

    const env = audio.createGain()
    env.gain.setValueAtTime(FLOOR, at)
    // Multi-slap micro-envelope (fingers -> palm -> tail) mimics real hands.
    const t1 = at + 0.007 + Math.random() * 0.004
    const t2 = t1 + 0.008 + Math.random() * 0.004
    env.gain.exponentialRampToValueAtTime(strength * 0.65, at + 0.0025)
    env.gain.exponentialRampToValueAtTime(
      Math.max(FLOOR, strength * 0.14),
      t1 - 0.001,
    )
    env.gain.exponentialRampToValueAtTime(strength * 0.9, t1 + 0.002)
    env.gain.exponentialRampToValueAtTime(
      Math.max(FLOOR, strength * 0.2),
      t2 - 0.001,
    )
    env.gain.exponentialRampToValueAtTime(strength, t2 + 0.0025)
    env.gain.setTargetAtTime(0, t2 + 0.004, 0.015)

    const snapGain = audio.createGain()
    snapGain.gain.value = 0.45

    src.connect(palm)
    src.connect(snap)
    palm.connect(env)
    snap.connect(snapGain)
    snapGain.connect(env)
    routeOut(env, bus, wet, 0.95)

    src.start(at, offset)
    src.stop(at + 0.13)
  }

  /** Rich multi-person room applause (~1.2s): 14 staggered claps + room swell. */
  function cheerApplause(): void {
    const g = output.graph()
    if (g === null) return
    const { audio, bus, wet, noise } = g
    const now = audio.currentTime
    // Keep dense spam additive rather than identical phase-stacked.
    const baseAt = Math.max(now, lastCheerAt.applause + 0.06)
    lastCheerAt.applause = baseAt

    // 14 staggered hand claps across 0.0 -> 0.88s with organic rise & taper.
    const clapCount = 14
    for (let i = 0; i < clapCount; i += 1) {
      const progress = i / (clapCount - 1)
      const jitter = (Math.random() - 0.5) * 0.048
      const at = Math.max(baseAt, baseAt + progress * 0.84 + jitter)
      const arc = Math.sin(Math.min(1, progress * 1.05 + 0.08) * Math.PI)
      const strength = (0.095 + 0.115 * arc) * (0.78 + Math.random() * 0.4)
      const palmHz = 960 + Math.random() * 680
      scheduleHandClap(audio, bus, wet, noise, at, strength, palmHz)
    }

    // Soft warm room crowd bed underneath so claps blend into a room ovation.
    const bed = audio.createBufferSource()
    bed.buffer = noise
    bed.loop = true
    const bp = audio.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.setValueAtTime(1180, baseAt)
    bp.Q.setValueAtTime(0.75, baseAt)

    const bedEnv = audio.createGain()
    bedEnv.gain.setValueAtTime(FLOOR, baseAt)
    bedEnv.gain.exponentialRampToValueAtTime(0.065, baseAt + 0.16)
    bedEnv.gain.setValueAtTime(0.065, baseAt + 0.52)
    bedEnv.gain.setTargetAtTime(0, baseAt + 0.52, 0.14)

    bed.connect(bp)
    bp.connect(bedEnv)
    routeOut(bedEnv, bus, wet, 0.9)
    bed.start(baseAt, Math.random() * 0.8)
    bed.stop(baseAt + 1.25)
  }

  /** Hype flare + stadium brass power chord + ember crackle (~0.95s). */
  function cheerFire(): void {
    const g = output.graph()
    if (g === null) return
    const { audio, bus, wet, noise } = g
    const now = audio.currentTime
    const start = Math.max(now, lastCheerAt.fire + 0.14)
    lastCheerAt.fire = start

    // 1. Flame ignite rising whoosh (260 Hz -> 2700 Hz)
    const whoosh = audio.createBufferSource()
    whoosh.buffer = noise
    whoosh.loop = true
    const wf = audio.createBiquadFilter()
    wf.type = 'bandpass'
    wf.Q.setValueAtTime(1.4, start)
    wf.frequency.setValueAtTime(260, start)
    wf.frequency.exponentialRampToValueAtTime(2700, start + 0.13)
    wf.frequency.exponentialRampToValueAtTime(680, start + 0.44)

    const wg = audio.createGain()
    wg.gain.setValueAtTime(FLOOR, start)
    wg.gain.exponentialRampToValueAtTime(0.16, start + 0.09)
    wg.gain.setTargetAtTime(0, start + 0.14, 0.09)

    whoosh.connect(wf)
    wf.connect(wg)
    routeOut(wg, bus, wet, 0.75)
    whoosh.start(start, Math.random() * 0.6)
    whoosh.stop(start + 0.62)

    // 2. Crisp spark crackles in the tail
    for (let i = 0; i < 6; i += 1) {
      const sparkAt = start + 0.11 + i * 0.055 + Math.random() * 0.03
      const sp = audio.createBufferSource()
      sp.buffer = noise
      const hp = audio.createBiquadFilter()
      hp.type = 'highpass'
      hp.frequency.setValueAtTime(3800 + Math.random() * 1400, sparkAt)
      const sg = audio.createGain()
      sg.gain.setValueAtTime(FLOOR, sparkAt)
      sg.gain.exponentialRampToValueAtTime(
        0.055 + Math.random() * 0.04,
        sparkAt + 0.002,
      )
      sg.gain.setTargetAtTime(0, sparkAt + 0.004, 0.007)
      sp.connect(hp)
      hp.connect(sg)
      routeOut(sg, bus, wet, 0.5)
      sp.start(sparkAt, Math.random() * 1.1)
      sp.stop(sparkAt + 0.06)
    }

    // 3. Punchy hype brass chord stab (quick grace pickup + resonant flare)
    const roots = [293.66, 311.13, 329.63] // D4, Eb4, E4 variety
    const root = roots[Math.floor(Math.random() * roots.length)] ?? 293.66
    const chord = [root, root * 1.498, root * 2, root * 2.52] // 1, 5, 8, 10 (maj3)

    const playStab = (
      at: number,
      hold: number,
      rel: number,
      vol: number,
    ): void => {
      const brassFilter = audio.createBiquadFilter()
      brassFilter.type = 'lowpass'
      brassFilter.Q.setValueAtTime(2.1, at)
      brassFilter.frequency.setValueAtTime(420, at)
      brassFilter.frequency.exponentialRampToValueAtTime(3400, at + 0.045)
      brassFilter.frequency.exponentialRampToValueAtTime(
        1150,
        at + hold + rel * 0.7,
      )

      const env = audio.createGain()
      env.gain.setValueAtTime(FLOOR, at)
      env.gain.exponentialRampToValueAtTime(vol, at + 0.014)
      env.gain.setValueAtTime(vol, at + 0.014 + hold)
      env.gain.setTargetAtTime(0, at + 0.014 + hold, rel / 5)

      brassFilter.connect(env)
      routeOut(env, bus, wet, 0.85)

      for (let i = 0; i < chord.length; i += 1) {
        const hz = chord[i] as number
        const osc = audio.createOscillator()
        osc.type = i === 0 ? 'triangle' : 'sawtooth'
        osc.frequency.setValueAtTime(hz, at)
        osc.detune.setValueAtTime((i % 2 === 0 ? -1 : 1) * (4 + i * 2), at)
        const voiceGain = audio.createGain()
        voiceGain.gain.value = i === 0 ? 0.34 : 0.22
        osc.connect(voiceGain)
        voiceGain.connect(brassFilter)
        osc.start(at)
        osc.stop(at + 0.014 + hold + rel + STOP_SLACK)
      }
    }

    playStab(start + 0.04, 0.055, 0.07, 0.18)
    playStab(start + 0.135, 0.24, 0.38, 0.27)
  }

  /** Comedic muted-trombone "wah-wah-waaah" disbelief bend (~0.92s). */
  function cheerNonsense(): void {
    const g = output.graph()
    if (g === null) return
    const { audio, bus, wet } = g
    const now = audio.currentTime
    const start = Math.max(now, lastCheerAt.nonsense + 0.26)
    lastCheerAt.nonsense = start

    const transpose = 0.96 + Math.random() * 0.08

    const playWahNote = (
      at: number,
      freqStart: number,
      freqEnd: number,
      dur: number,
      rel: number,
      peakHz: number,
      withVibrato: boolean,
    ): void => {
      const f0 = freqStart * transpose
      const f1 = freqEnd * transpose

      const saw = audio.createOscillator()
      saw.type = 'sawtooth'
      saw.frequency.setValueAtTime(f0, at)
      if (f1 !== f0) {
        saw.frequency.setValueAtTime(f0, at + dur * 0.22)
        saw.frequency.exponentialRampToValueAtTime(f1, at + dur)
      }

      const sub = audio.createOscillator()
      sub.type = 'triangle'
      sub.frequency.setValueAtTime(f0 * 0.5, at)
      if (f1 !== f0) {
        sub.frequency.setValueAtTime(f0 * 0.5, at + dur * 0.22)
        sub.frequency.exponentialRampToValueAtTime(f1 * 0.5, at + dur)
      }

      let lfo: OscillatorNode | null = null
      if (withVibrato) {
        lfo = audio.createOscillator()
        lfo.type = 'sine'
        lfo.frequency.setValueAtTime(5.6, at)
        const lfoGain = audio.createGain()
        lfoGain.gain.setValueAtTime(0, at)
        lfoGain.gain.linearRampToValueAtTime(6.5, at + dur * 0.5)
        lfo.connect(lfoGain)
        lfoGain.connect(saw.frequency)
      }

      // Plunger-mute brass vocal formant sweep ("waaaah")
      const muteFilter = audio.createBiquadFilter()
      muteFilter.type = 'bandpass'
      muteFilter.Q.setValueAtTime(2.6, at)
      muteFilter.frequency.setValueAtTime(480, at)
      muteFilter.frequency.exponentialRampToValueAtTime(peakHz, at + 0.045)
      muteFilter.frequency.exponentialRampToValueAtTime(
        390,
        at + dur + rel * 0.6,
      )

      const warmLp = audio.createBiquadFilter()
      warmLp.type = 'lowpass'
      warmLp.frequency.setValueAtTime(1950, at)

      const subGain = audio.createGain()
      subGain.gain.value = 0.42

      const env = audio.createGain()
      env.gain.setValueAtTime(FLOOR, at)
      env.gain.exponentialRampToValueAtTime(0.32, at + 0.018)
      env.gain.setValueAtTime(0.3, at + dur)
      env.gain.setTargetAtTime(0, at + dur, rel / 5)

      saw.connect(muteFilter)
      sub.connect(subGain)
      subGain.connect(muteFilter)
      muteFilter.connect(warmLp)
      warmLp.connect(env)
      routeOut(env, bus, wet, 0.8)

      const stopAt = at + dur + rel + STOP_SLACK
      saw.start(at)
      sub.start(at)
      if (lfo !== null) lfo.start(at)
      saw.stop(stopAt)
      sub.stop(stopAt)
      if (lfo !== null) lfo.stop(stopAt)
    }

    // D4 -> C#4 -> C4 sliding down to Bb3 with plunger vibrato
    playWahNote(start, 293.66, 288, 0.14, 0.07, 1480, false)
    playWahNote(start + 0.185, 277.18, 271, 0.14, 0.07, 1340, false)
    playWahNote(start + 0.37, 261.63, 228, 0.36, 0.24, 1220, true)
  }

  return {
    unlock: output.unlock,
    isLocked: output.isLocked,
    needsPress: output.needsPress,
    hasPressFailed: output.hasPressFailed,
    setMuted: output.setMuted,
    isMuted: output.isMuted,
    tick: safely(() => {
      tone(740, 0, 0.018, 0.045, 0.085, 'triangle', 680, 2200, 0.35)
    }),
    urgentTick: safely(() => {
      tone(987.77, 0, 0.028, 0.055, 0.14, 'triangle', 932, 2800, 0.45)
      tone(
        1479.98,
        0.035,
        0.018,
        0.05,
        0.075,
        'sine',
        undefined,
        undefined,
        0.4,
      )
    }),
    startChime: safely(() => {
      tone(523.25, 0, 0.07, 0.2, 0.13, 'triangle', undefined, 2600, 0.85)
      tone(659.25, 0.075, 0.08, 0.22, 0.13, 'triangle', undefined, 2800, 0.85)
      tone(783.99, 0.15, 0.12, 0.3, 0.15, 'triangle', undefined, 3200, 0.9)
      tone(1174.66, 0.21, 0.12, 0.36, 0.08, 'sine', undefined, undefined, 0.95)
    }),
    buzzer: safely(() => {
      tone(220, 0, 0.22, 0.24, 0.15, 'sawtooth', 165, 920, 0.65)
      tone(146.83, 0, 0.25, 0.26, 0.15, 'triangle', 110, 720, 0.65)
    }),
    twistHit: safely(() => {
      // Low sub punch + dramatic rising tension stab
      tone(110, 0, 0.12, 0.28, 0.22, 'sine', 62, undefined, 0.5)
      tone(311.13, 0.02, 0.07, 0.16, 0.14, 'sawtooth', undefined, 1800, 0.8)
      tone(466.16, 0.1, 0.09, 0.2, 0.14, 'triangle', undefined, 2400, 0.85)
      tone(622.25, 0.18, 0.16, 0.36, 0.17, 'triangle', undefined, 3200, 0.9)
    }),
    votePop: safely(() => {
      tone(740, 0, 0.02, 0.06, 0.07, 'sine', 920, undefined, 0.4)
    }),
    revealFanfare: safely(() => {
      tone(523.25, 0, 0.08, 0.2, 0.13, 'triangle', undefined, 2800, 0.85)
      tone(659.25, 0.085, 0.08, 0.2, 0.13, 'triangle', undefined, 2900, 0.85)
      tone(783.99, 0.17, 0.1, 0.24, 0.14, 'triangle', undefined, 3200, 0.9)
      tone(1046.5, 0.26, 0.26, 0.5, 0.17, 'triangle', undefined, 3600, 0.95)
      tone(1567.98, 0.27, 0.22, 0.46, 0.07, 'sine', undefined, undefined, 0.95)
    }),
    cheer(kind: CheerSoundKind): void {
      if (kind === 'fire') safely(cheerFire)()
      else if (kind === 'nonsense') safely(cheerNonsense)()
      else safely(cheerApplause)()
    },
    cheerApplause: safely(cheerApplause),
    cheerFire: safely(cheerFire),
    cheerNonsense: safely(cheerNonsense),
  }
}
