// ============================================================
// Audio Engine — Web Audio API playback and microphone input
// ============================================================

import { showNotification } from '@/stores/notifications-store'
import type { CharacterName } from '@/stores/settings-store'
import type { EffectType, MelodyItem, MelodyNote } from '@/types'
import { CHORD_INTERVALS } from '@/types'
import { APP_NOTICES } from './app-notices.messages'
import { droneLevel, droneWaveTerms } from './drone-voice'
import { drumVoiceForMidi } from './drum-lanes'
import type { DrumVoiceId } from './drum-voices'
import { triggerDrumVoice } from './drum-voices'
import { createBassVoice, createGuitarVoice } from './guitar/guitar-synth'
import { lowNoteOctaveLevel, lowNotePeakBoost } from './low-note-reinforcement'
import { publishMicLevel, resetMicLevel } from './mic-level'
import { micManager } from './mic-manager'
import { UvrProcessor } from './uvr-processor'

export interface AudioEngineCallbacks {
  onNoteComplete?: (item: MelodyItem, time: number) => void
  onPlaybackEnd?: () => void
  onRecordingStart?: () => void
  onRecordingEnd?: () => void
  onMicStateChange?: (active: boolean, error?: string) => void
  onNoteChange?: (note: MelodyNote, noteIndex: number) => void
}

export type InstrumentType =
  | 'sine'
  | 'piano'
  | 'organ'
  | 'strings'
  | 'synth'
  | 'guitar-acoustic'
  | 'guitar-electric'
  | 'bass'

export const CHARACTER_PROFILES: Record<
  CharacterName,
  {
    instrument: InstrumentType
    volumeMultiplier: number
    chordIntervals?: number[]
    effectType?: EffectType
    vibratoAmplitude?: number
  }
> = {
  aria: {
    instrument: 'piano',
    volumeMultiplier: 1.3,
  },
  echo: {
    instrument: 'piano',
    volumeMultiplier: 0.3,
  },
  harmony: {
    instrument: 'piano',
    volumeMultiplier: 1.0,
    chordIntervals: [0, 4],
  },
  nova: {
    instrument: 'strings',
    volumeMultiplier: 1.0,
    chordIntervals: [0, -12],
  },
  spark: {
    instrument: 'synth',
    volumeMultiplier: 1.0,
    effectType: 'staccato',
  },
  blaze: {
    instrument: 'synth',
    volumeMultiplier: 0.9,
    effectType: 'vibrato',
    vibratoAmplitude: 0.6,
  },
  flux: {
    instrument: 'organ',
    volumeMultiplier: 0.8,
  },
  luna: {
    instrument: 'strings',
    volumeMultiplier: 0.9,
  },
  glint: {
    instrument: 'sine',
    volumeMultiplier: 0.8,
  },
}

interface ActiveVoice {
  oscillators: (OscillatorNode | AudioBufferSourceNode)[]
  gains: GainNode[]
  /** Fundamental (Hz) — release lengths scale to whole cycles of it. */
  frequency?: number
  stopTime: number
  lfos?: OscillatorNode[]
  lfoGains?: GainNode[]
  autoStopTimer?: ReturnType<typeof setTimeout>
}

/** One member of a chord playing now: its own level stage, its
 *  sources and its modulators, released together. */
interface ChordVoice {
  gain: GainNode
  oscillators: (OscillatorNode | AudioBufferSourceNode)[]
  lfos: OscillatorNode[]
}

/** How long the clock may take to run again once the mic is open, ms. An
 *  iPhone's audio session can take a second (output-keeper.ts). */
const CLOCK_BACK_MS = 3000

export class AudioEngine {
  audioCtx: AudioContext | null = null
  private mainGain: GainNode | null = null
  private metronomeGain: GainNode | null = null
  private drumGain: GainNode | null = null
  private uvrOutput: GainNode | null = null
  // Microphone
  private micStream: MediaStream | null = null
  private micSource: MediaStreamAudioSourceNode | null = null
  private micStartInFlight: Promise<boolean> | null = null
  private readonly micOwners = new Set<string>()
  private static readonly DEFAULT_MIC_OWNER = 'audio-engine-default'
  private readonly micLostCallbacks = new Set<() => void>()
  private unsubscribeMicManager: (() => void) | null = null
  // Unique per-instance id for the shared MicManager. Several AudioEngine
  // instances exist (EngineContext, pitch canvases, etc.); each must hold the
  // shared device under its own id so releases are ref-counted correctly.
  // Public so a reader of MicManager's consumers can tell this engine's hold
  // from another feature's (usePracticeController's frame loop does).
  private static micSeq = 0
  readonly micConsumerId = `audio-engine-${(AudioEngine.micSeq += 1)}`
  // Shared analyser used for both mic input and pitch detection (mirrors old JS behavior)
  private analyser: AnalyserNode | null = null
  private playbackAnalyser: AnalyserNode | null = null
  private micGain: GainNode | null = null
  // Legacy aliases for compatibility
  private micAnalyser: AnalyserNode | null = null
  private toneOscillator: AudioBufferSourceNode | OscillatorNode | null = null
  /** Voices of the chord playing now; stopTone() releases them too. */
  private chordVoices = new Set<ChordVoice>()
  private toneGain: GainNode | null = null
  private toneCleanupTimer: ReturnType<typeof setTimeout> | null = null
  /** Invalidates playTone calls that are still awaiting AudioContext startup. */
  private playToneGeneration = 0
  private isRecording = false
  private isPlaying = false
  private callbacks: AudioEngineCallbacks = {}
  private volume = 0.8
  /** A surface's own level on top of the user's volume (the Ear Lab's
   *  stage volume). 1 is no trim; playTone multiplies it in. */
  private toneTrim = 1
  private metronomeVolume = 0.8
  private currentInstrument: InstrumentType = 'sine'
  private bufferSize = 2048
  private characterSoundsEnabled = false
  private selectedCharacter: CharacterName = 'aria'
  private _frequencyData = new Float32Array(0)
  private _timeData = new Float32Array(0)
  private _playbackTimeData = new Float32Array(0)
  private _frequencyByteData = new Uint8Array(0)
  private _activeVoices = new Map<number, ActiveVoice>()
  /**
   * Invalidates playNote calls that are still awaiting AudioContext startup
   * when a transport stop happens.
   */
  private playNoteGeneration = 0
  /** Simultaneous playNote voices allowed before the oldest is stolen. */
  private static readonly MAX_POLY_VOICES = 24
  /** Manual pause/stop release. Long enough to avoid a step, short enough to feel immediate. */
  private static readonly NOTE_RELEASE_SECONDS = 0.075
  /**
   * Slack between a release's nominal end and the source's stop. A release
   * scheduled with setTargetAtTime only approaches zero; stopping the source
   * exactly at the nominal end cuts the tail at around -26 dB, which is the
   * truncation pop this engine kept regressing into. releaseSeconds is
   * treated as five time constants, so by stop time the tail sits below
   * -40 dB and the extra slack buries it for good.
   */
  private static readonly RELEASE_STOP_SLACK_SECONDS = 0.06
  /** How long a plucked string rings on past its note. */
  private static readonly PLUCK_TAIL_SECONDS = 1.2
  /** Exponential ramps cannot reach zero; this is the house floor. */
  private static readonly ENVELOPE_FLOOR = 0.0001
  /**
   * Envelope times must span whole waveform cycles: a time constant
   * shorter than one period moves the gain ~63% inside a single cycle,
   * which below ~C3 reads as a bassy thump on every note edge even though
   * the same numbers are clean at 440 Hz (period 2.3 ms vs 15.3 ms at
   * C2). Two cycles is the floor; higher pitches keep the short house
   * constants because their periods already fit many times over.
   */
  private static readonly MIN_ENVELOPE_CYCLES = 2

  /** Lengthen `base` so its tau (base/5) spans MIN_ENVELOPE_CYCLES periods. */
  private static releaseSecondsFor(
    frequency: number | undefined,
    base: number,
  ): number {
    if (frequency === undefined || !(frequency > 0)) return base
    return Math.max(base, (AudioEngine.MIN_ENVELOPE_CYCLES * 5) / frequency)
  }

  // BPM state (used for timing calculations)
  private _bpm = 120

  // ADSR Envelope configuration (default values)
  private adsrAttack = 0.01 // seconds (10ms)
  private adsrDecay = 0.1 // seconds (100ms)
  private adsrSustain = 0.7 // 0-1 level (70%)
  private adsrRelease = 0.2 // seconds (200ms)

  // Reverb configuration
  private reverbNode: ConvolverNode | null = null
  private reverbSendGain: GainNode | null = null
  private reverbReturnGain: GainNode | null = null
  private currentReverbWetness = 0.3

  // Soft limiter on the polyphonic synth bus. Dense songs stack 10-24 voices
  // whose summed amplitude far exceeds 1.0 — without this the sum hard-clips
  // at the destination and every overlap crackles. Scoped to the note bus
  // (mainGain): the metronome and UVR stem playback are already level-managed
  // and must not be pumped by other voices.
  private noteBusLimiter: DynamicsCompressorNode | null = null

  // UVR Vocal Separation
  private uvrProcessor: UvrProcessor = new UvrProcessor()
  private uvrInitialized = false
  private uvrEnabled = false
  private uvrMainGain: GainNode | null = null

  // Throttle AudioContext resume-failure notifications (once per init cycle)
  private _resumeFailedNotified = false

  // ============================================================
  // Lifecycle
  // ============================================================

  async init(): Promise<void> {
    if (this.audioCtx && this.audioCtx.state !== 'closed') return
    this.letGoOfClosed()

    this.audioCtx = new AudioContext({ latencyHint: 'interactive' })
    this._resumeFailedNotified = false
    // Playback analyser for pitch track visualization (mirrors old JS)
    this.playbackAnalyser = this.audioCtx.createAnalyser()
    this.playbackAnalyser.fftSize = this.bufferSize
    this.playbackAnalyser.smoothingTimeConstant = 0.0
    if (
      this.audioCtx.destination !== null &&
      this.audioCtx.destination !== undefined &&
      typeof this.playbackAnalyser.connect === 'function'
    ) {
      this.playbackAnalyser.connect(this.audioCtx.destination)
    }
    this.mainGain = this.audioCtx.createGain()
    this.mainGain.gain.value = this.volume

    // Dedicated metronome/precount gain — bypasses mainGain so
    // click volume stays audible regardless of the note volume slider.
    this.metronomeGain = this.audioCtx.createGain()
    this.metronomeGain.gain.value = this.metronomeVolume

    // Percussion bus for the compose drum kit — feeds the note bus so the
    // volume slider and the note-bus limiter apply to drums too.
    this.drumGain = this.audioCtx.createGain()
    this.drumGain.gain.value = 1.0
    if (typeof this.drumGain.connect === 'function') {
      this.drumGain.connect(this.mainGain)
    }

    // Reverb send/return gain nodes for dry/wet mix
    this.reverbSendGain = this.audioCtx.createGain()
    this.reverbReturnGain = this.audioCtx.createGain()
    this.reverbSendGain.gain.value = 0
    this.reverbReturnGain.gain.value = 0

    // UVR processing node - inserted between mainGain and downstream effects
    if (
      this.playbackAnalyser !== null &&
      this.playbackAnalyser !== undefined &&
      typeof this.mainGain.connect === 'function'
    ) {
      // Create UVR output gain for vocal/instrumental separation
      this.uvrOutput = this.audioCtx.createGain()
      this.uvrOutput.gain.value = 1.0

      // Limiter (fast attack, high ratio = brick-wall-ish) between the note
      // bus and everything downstream, so polyphony can't clip the output.
      if (typeof this.audioCtx.createDynamicsCompressor === 'function') {
        this.noteBusLimiter = this.audioCtx.createDynamicsCompressor()
        this.noteBusLimiter.threshold.value = -10
        this.noteBusLimiter.knee.value = 6
        this.noteBusLimiter.ratio.value = 20
        this.noteBusLimiter.attack.value = 0.003
        this.noteBusLimiter.release.value = 0.25
      }
      const noteBusOut = this.noteBusLimiter ?? this.mainGain

      // Main flow: mainGain → limiter → uvrOutput (UVR processing)
      if (this.noteBusLimiter) this.mainGain.connect(this.noteBusLimiter)
      noteBusOut.connect(this.uvrOutput)
      // Playback analyser: connects to uvrOutput for visualization
      this.uvrOutput.connect(this.playbackAnalyser)
      // Wet send for reverb: limited note bus → reverbSendGain (separate
      // from UVR)
      noteBusOut.connect(this.reverbSendGain)

      // Metronome/precount bypasses mainGain so click volume is
      // independent of the note volume slider.
      if (this.metronomeGain !== null) {
        this.metronomeGain.connect(this.playbackAnalyser)
      }
    }

    // Create shared analyser for mic input and pitch detection (mirrors old JS)
    this.analyser = this.audioCtx.createAnalyser()
    this.analyser.fftSize = this.bufferSize
    this.analyser.smoothingTimeConstant = 0.1
    // Alias for compatibility
    this.micAnalyser = this.analyser

    // Initialize frequency data array with default size for visualizer
    if (this._frequencyData.length === 0) {
      this._frequencyData = new Float32Array(this.analyser.frequencyBinCount)
      this._timeData = new Float32Array(this.analyser.fftSize)
      this._playbackTimeData = new Float32Array(this.playbackAnalyser.fftSize)
      this._frequencyByteData = new Uint8Array(this.analyser.frequencyBinCount)
    }

    this.hearOpenMic(this.audioCtx, this.analyser)

    // Initialize UVR processor
    await this.uvrProcessor.initAudio(this.audioCtx)
    this.uvrInitialized = true
  }

  /** Enable UVR vocal separation processing */
  enableUvr(): void {
    if (!this.uvrInitialized || !this.uvrOutput) return
    this.uvrEnabled = true
  }

  /** Disable UVR vocal separation processing */
  disableUvr(): void {
    this.uvrEnabled = false
  }

  /** Toggle UVR processing */
  toggleUvr(): void {
    if (this.uvrEnabled) {
      this.disableUvr()
    } else {
      this.enableUvr()
    }
  }

  /** Check if UVR is enabled */
  isUvrEnabled(): boolean {
    return this.uvrEnabled
  }

  /** Apply UVR processing to audio output */
  private _applyUvrProcessing(source: AudioNode): AudioNode[] {
    if (!this.uvrEnabled || !this.uvrInitialized || !this.audioCtx) {
      return [source]
    }

    // Use UVR processor to process the source
    return this.uvrProcessor.processSegment(source, 0, this.audioCtx)
  }

  /** Get UVR processor instance */
  getUvrProcessor(): UvrProcessor {
    return this.uvrProcessor
  }

  /** Check if UVR is initialized */
  isUvrInitialized(): boolean {
    return this.uvrInitialized
  }

  /** Get UVR mode */
  getUvrMode(): 'separate' | 'instrumental' | 'vocal' | 'duo' {
    return this.uvrProcessor.getMode()
  }

  /** Set UVR mode */
  setUvrMode(mode: 'separate' | 'instrumental' | 'vocal' | 'duo'): void {
    this.uvrProcessor.setMode(mode)
  }

  /** Get UVR settings */
  getUvrSettings(): {
    mode: 'separate' | 'instrumental' | 'vocal' | 'duo'
    vocalIntensity: number
    instrumentalIntensity: number
    smoothing: number
  } {
    const settings = this.uvrProcessor.getSettings()
    return {
      mode: settings.mode,
      vocalIntensity: settings.vocalIntensity,
      instrumentalIntensity: settings.instrumentalIntensity,
      smoothing: settings.smoothing,
    }
  }

  /** Set UVR settings */
  setUvrSettings(settings: {
    mode?: 'separate' | 'instrumental' | 'vocal' | 'duo'
    vocalIntensity?: number
    instrumentalIntensity?: number
    smoothing?: number
  }): void {
    this.uvrProcessor.setSettings(settings)
  }

  /** Resume a suspended or WebKit-interrupted context after a user gesture. */
  async resume(): Promise<void> {
    if (!this.audioCtx) return
    // Closed for a new output (see init): the engine builds its graph on it.
    if (this.audioCtx.state === 'closed') await this.init()
    if (this.audioCtx.state === 'running') return
    await this.audioCtx.resume()
  }

  /** Get the AudioContext */
  getAudioContext(): AudioContext | null {
    return this.audioCtx
  }

  /** Get the sample rate */
  getSampleRate(): number {
    return this.audioCtx?.sampleRate ?? 44100
  }

  /** Get the analyser buffer size (fftSize) */
  getBufferSize(): number {
    return this.bufferSize
  }

  /** Update the analyser buffer size (fftSize) at runtime.
   *  This must be kept in sync with the PitchDetector's bufferSize
   *  so the time-domain data array matches what the detector expects. */
  setBufferSize(size: number): void {
    if (size === this.bufferSize) return
    this.bufferSize = size

    if (this.analyser) {
      this.analyser.fftSize = size
    }
    if (this.playbackAnalyser) {
      this.playbackAnalyser.fftSize = size
    }

    // Reallocate typed arrays to match the new fftSize
    const binCount = this.analyser?.frequencyBinCount ?? size / 2
    this._frequencyData = new Float32Array(binCount)
    this._timeData = new Float32Array(size)
    this._playbackTimeData = new Float32Array(size)
    this._frequencyByteData = new Uint8Array(binCount)
  }

  // ============================================================
  // Volume
  // ============================================================

  /**
   * Write a live bus level as a short ramp, not an instantaneous jump. A
   * direct `.value =` write on a bus carrying signal is a step in the
   * waveform — a click that tracks the volume slider. 15 ms linear is the
   * seek-dip length from the pop-free doc: inside continuous material a
   * short LINEAR dip is fine (the program masks it) — it is only the
   * silence boundary where shape must be asymptotic.
   */
  private _rampBusLevel(param: AudioParam, value: number): void {
    if (!this.audioCtx) {
      param.value = value
      return
    }
    const now = this.audioCtx.currentTime
    try {
      param.cancelScheduledValues(now)
      param.setValueAtTime(param.value, now)
      param.linearRampToValueAtTime(value, now + 0.015)
    } catch {
      param.value = value
    }
  }

  /** Trim every tone from here on by a surface's own level (0-1). The
   *  Ear Lab sets its stage volume through this and resets it to 1 on
   *  the way out, so the slider in Settings keeps meaning what it says. */
  setToneTrim(value: number): void {
    this.toneTrim = Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 1
  }

  getToneTrim(): number {
    return this.toneTrim
  }

  setVolume(value: number): void {
    this.volume = Math.max(0, Math.min(1, value))
    if (this.mainGain) {
      this._rampBusLevel(this.mainGain.gain, this.volume)
    }
  }

  setCharacterSoundsEnabled(enabled: boolean): void {
    this.characterSoundsEnabled = enabled
  }

  setSelectedCharacter(character: CharacterName): void {
    this.selectedCharacter = character
  }

  /** Set metronome/precount click volume (0-1), independent of note volume */
  setMetronomeVolume(value: number): void {
    const clamped = Math.max(0, Math.min(1, value))
    this.metronomeVolume = clamped
    if (this.metronomeGain !== null) {
      this._rampBusLevel(this.metronomeGain.gain, clamped)
    }
  }

  getMetronomeVolume(): number {
    // The stored value, not gain.value: a ramped write means the live
    // param lags the setting by up to 15 ms.
    return this.metronomeVolume
  }

  // ============================================================
  // Reverb / Effects
  // ============================================================

  /**
   * Set the reverb wet mix (0–100). The dry signal always goes through at
   * full volume; this only controls how much of the signal is fed into reverb.
   */
  setReverbWetness(wetness: number): void {
    this.currentReverbWetness = Math.max(0, Math.min(100, wetness)) / 100
    if (this.reverbSendGain && this.reverbReturnGain) {
      this._rampBusLevel(this.reverbSendGain.gain, this.currentReverbWetness)
      this._rampBusLevel(this.reverbReturnGain.gain, this.currentReverbWetness)
    }
  }

  /**
   * Set the reverb type and generate the corresponding impulse response.
   */
  async setReverbType(
    type: 'off' | 'room' | 'hall' | 'cathedral',
  ): Promise<void> {
    if (!this.audioCtx) return

    if (type === 'off') {
      this.reverbNode = null
      this._connectReverbChain()
      return
    }

    const sampleRate = this.audioCtx.sampleRate
    const ir = this._generateImpulseResponse(type, sampleRate)
    const irBuffer = this.audioCtx.createBuffer(2, ir[0].length, sampleRate)
    irBuffer.copyToChannel(Float32Array.from(ir[0]), 0)
    irBuffer.copyToChannel(Float32Array.from(ir[1]), 1)
    this.reverbNode = this.audioCtx.createConvolver()
    this.reverbNode.buffer = irBuffer
    this._connectReverbChain()
    // Re-apply wetness now that the convolver exists
    this.setReverbWetness(this.currentReverbWetness * 100)
  }

  /**
   * Generate a stereo impulse response buffer for a given reverb type.
   * Uses exponential-decay noise — no external files required.
   */
  private _generateImpulseResponse(
    type: 'room' | 'hall' | 'cathedral',
    sampleRate: number,
  ): [Float32Array, Float32Array] {
    const durations: Record<string, number> = {
      room: 0.15,
      hall: 0.6,
      cathedral: 2.0,
    }
    const decayRates: Record<string, number> = {
      room: 8,
      hall: 4,
      cathedral: 2,
    }
    const duration = durations[type] ?? 0.5
    const decayRate = decayRates[type] ?? 5
    const length = Math.floor(sampleRate * duration)
    const left = new Float32Array(length)
    const right = new Float32Array(length)

    for (let i = 0; i < length; i++) {
      // Exponential decay with random noise for natural reverb tail
      const decay = Math.exp(-i / ((sampleRate * duration) / decayRate))
      left[i] = (Math.random() * 2 - 1) * decay
      right[i] = (Math.random() * 2 - 1) * decay
    }

    // Normalize to prevent clipping
    let maxAmp = 0
    for (let i = 0; i < length; i++) {
      const a = Math.abs(left[i])
      if (a > maxAmp) maxAmp = a
      const b = Math.abs(right[i])
      if (b > maxAmp) maxAmp = b
    }
    if (maxAmp > 0) {
      const norm = 0.9 / maxAmp
      for (let i = 0; i < length; i++) {
        left[i] *= norm
        right[i] *= norm
      }
    }

    return [left, right]
  }

  /**
   * Connect the reverb chain: send → convolver → return → playbackAnalyser.
   * Disconnects old chain first to avoid duplicate connections.
   */
  private _connectReverbChain(): void {
    if (!this.audioCtx) return

    // Disconnect any existing reverb connections
    if (this.reverbSendGain && this.reverbNode) {
      try {
        this.reverbSendGain.disconnect(this.reverbNode)
      } catch {
        /* empty */
      }
    }
    if (this.reverbNode && this.reverbReturnGain) {
      try {
        this.reverbNode.disconnect(this.reverbReturnGain)
      } catch {
        /* empty */
      }
    }

    if (!this.reverbNode || !this.reverbSendGain || !this.reverbReturnGain)
      return
    if (!this.playbackAnalyser) return

    // Wire: mainGain → reverbSendGain → reverbNode → reverbReturnGain → playbackAnalyser
    try {
      this.reverbSendGain.connect(this.reverbNode)
    } catch {
      /* empty */
    }
    try {
      this.reverbNode.connect(this.reverbReturnGain)
    } catch {
      /* empty */
    }
    try {
      this.reverbReturnGain.connect(this.playbackAnalyser)
    } catch {
      /* empty */
    }
  }

  getVolume(): number {
    return this.volume
  }

  // ============================================================
  // Instrument selection
  // ============================================================

  /** Set the instrument for note playback */
  setInstrument(type: InstrumentType): void {
    const validInstruments = this.getInstruments()
    if (validInstruments.includes(type)) {
      this.currentInstrument = type
    }
    // Invalid instruments are silently ignored
  }

  /** Get the current instrument */
  getInstrument(): InstrumentType {
    return this.currentInstrument
  }

  /** Get available instrument names */
  getInstruments(): InstrumentType[] {
    return [
      'sine',
      'piano',
      'organ',
      'strings',
      'synth',
      'guitar-acoustic',
      'guitar-electric',
      'bass',
    ]
  }

  /** Set BPM (clamped 40–280) */
  setBpm(bpm: number): void {
    this._bpm = Math.max(40, Math.min(280, bpm))
  }

  /** Get current BPM */
  getBpm(): number {
    return this._bpm
  }

  // ============================================================
  // ADSR Envelope
  // ============================================================

  /** Set ADSR envelope parameters (values in ms) */
  setADSR(
    attack: number,
    decay: number,
    sustain: number,
    release: number,
  ): void {
    this.adsrAttack = Math.max(0.001, attack / 1000) // ms to seconds, min 1ms
    this.adsrDecay = Math.max(0.001, decay / 1000)
    this.adsrSustain = Math.max(0, Math.min(1, sustain / 100)) // percentage to 0-1
    this.adsrRelease = Math.max(0.001, release / 1000)
  }

  /** Get current ADSR values (returns ms and percentage) */
  getADSR(): {
    attack: number
    decay: number
    sustain: number
    release: number
  } {
    return {
      attack: Math.round(this.adsrAttack * 1000),
      decay: Math.round(this.adsrDecay * 1000),
      sustain: Math.round(this.adsrSustain * 100),
      release: Math.round(this.adsrRelease * 1000),
    }
  }

  /** Sync ADSR settings from appStore (call on init and when ADSR changes) */
  syncFromAppStore(adsrConfig: {
    attack: number
    decay: number
    sustain: number
    release: number
  }): void {
    this.adsrAttack = adsrConfig.attack / 1000
    this.adsrDecay = adsrConfig.decay / 1000
    this.adsrSustain = adsrConfig.sustain / 100
    this.adsrRelease = adsrConfig.release / 1000
  }

  // ============================================================
  // Count-in and metronome clicks
  // ============================================================

  /**
   * Play a short click sound for count-in beat
   */
  playClick(): void {
    if (!this.audioCtx || this.metronomeGain === null) return
    // Ensure AudioContext is ready
    this.resume().catch((err) => {
      console.warn('AudioContext resume failed:', err)
      if (!this._resumeFailedNotified) {
        this._resumeFailedNotified = true
        showNotification(APP_NOTICES.audioBlocked, 'warning')
      }
    })

    const osc = this.audioCtx.createOscillator()
    const gain = this.audioCtx.createGain()

    osc.type = 'sine'
    osc.frequency.value = 800 // 800 Hz click (matches old app)

    gain.gain.value = 0.3
    gain.gain.setValueAtTime(0, this.audioCtx.currentTime)
    gain.gain.linearRampToValueAtTime(0.3, this.audioCtx.currentTime + 0.005)
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      this.audioCtx.currentTime + 0.05,
    )

    osc.connect(gain)
    gain.connect(this.metronomeGain)

    osc.start(this.audioCtx.currentTime)
    osc.stop(this.audioCtx.currentTime + 0.05)
  }

  /**
   * Play metronome click - high frequency for downbeat, lower for other beats
   */
  playMetronomeClick(isDownbeat: boolean): void {
    if (!this.audioCtx || this.metronomeGain === null) return
    this.resume().catch((err) => {
      console.warn('AudioContext resume failed:', err)
      if (!this._resumeFailedNotified) {
        this._resumeFailedNotified = true
        showNotification(APP_NOTICES.audioBlocked, 'warning')
      }
    })

    const osc = this.audioCtx.createOscillator()
    const gain = this.audioCtx.createGain()

    osc.type = 'triangle'
    // Downbeat gets a higher pitch (880Hz = A5), other beats lower (440Hz = A4)
    osc.frequency.value = isDownbeat ? 880 : 440

    const now = this.audioCtx.currentTime
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(0.4, now + 0.005)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08)

    osc.connect(gain)
    gain.connect(this.metronomeGain)

    osc.start(this.audioCtx.currentTime)
    osc.stop(this.audioCtx.currentTime + 0.08)
  }

  // ============================================================
  // Microphone
  // ============================================================

  async startMic(
    owner: string = AudioEngine.DEFAULT_MIC_OWNER,
  ): Promise<boolean> {
    this.micOwners.add(owner)
    // Re-entrant calls (toggle + nudge + auto-calibrate can race) share one
    // start — a second concurrent run used to wire a duplicate, orphaned
    // source graph into the analyser.
    if (this.micStartInFlight === null) {
      const run = (async (): Promise<boolean> => {
        try {
          return await this.doStartMic()
        } finally {
          this.micStartInFlight = null
        }
      })()
      this.micStartInFlight = run
    }

    const ok = await this.micStartInFlight
    if (!ok) this.micOwners.delete(owner)
    return ok && this.micOwners.has(owner)
  }

  private async doStartMic(): Promise<boolean> {
    try {
      await this.init()
      await this.resume()

      // Every logical caller may have left while AudioContext startup was in
      // flight. Do not open the device when nobody still wants capture.
      if (this.micOwners.size === 0) return false

      if (this.isRecording) {
        console.info('[AudioEngine] Mic already active, returning true')
        return true
      }

      console.info('[AudioEngine] Requesting microphone access...')

      // The shared MicManager owns the device (ref-counted across features) and
      // captures with the raw analysis profile — echoCancellation /
      // noiseSuppression / autoGainControl all off (ANALYSIS_CONSTRAINTS in
      // mic-manager.ts), exactly the constraints this engine requested before.
      // We just borrow its stream and wire it into our analyser graph.
      const stream = await micManager.acquire(this.micConsumerId)
      const waited = this.micOwners.size > 0 && (await this.clockBack())

      // Permission prompts may outlive their initiating surface. A different
      // logical owner can adopt the same in-flight acquisition; with no owner
      // left, release the manager hold before wiring a hidden graph. A mic can
      // also be taken away while the clock came back, or changed for another.
      const live = waited ? micManager.getStream() : stream
      if (this.micOwners.size === 0 || live === null) {
        micManager.release(this.micConsumerId)
        return false
      }

      // Every failure past this point MUST release the hold, or the manager
      // keeps the device open forever with every UI reporting off (the
      // phantom-hold leak from the mic postmortem).
      const ctx = this.audioCtx
      if (!ctx || !this.analyser) {
        console.error('[AudioEngine] AudioContext or analyser not available')
        micManager.release(this.micConsumerId)
        return false
      }

      try {
        this.wireMic(ctx, this.analyser, live)
      } catch (wireErr) {
        console.error('[AudioEngine] Mic graph wiring failed:', wireErr)
        this.micSource?.disconnect()
        this.micSource = null
        this.micGain = null
        micManager.release(this.micConsumerId)
        return false
      }

      this.micStream = live
      this.isRecording = true
      // From here on the shared stream can die under us (OS revoke, device
      // switch) — reconcile instead of reporting a live mic over dead tracks.
      this.watchSharedStream()
      console.info('[AudioEngine] Microphone started successfully')
      return true
    } catch (err) {
      // acquire() itself rejected — the manager already dropped this
      // consumer's hold; nothing to release.
      console.error('[AudioEngine] Microphone access denied:', err)
      return false
    }
  }

  /**
   * The clock, running again once the mic is open. The phone's question for
   * the mic can stop it, and so can its audio session changing for the mic:
   * nothing would be heard, and the singer would have to tap again. A page
   * that hears the singer may start its clock without a tap. One that will
   * not start in time is left as it is: each caller looks for itself. Says
   * whether it was waited for.
   */
  private async clockBack(): Promise<boolean> {
    if (this.audioCtx?.state === 'running') return false
    let timer: ReturnType<typeof setTimeout> | undefined
    await Promise.race([
      this.resume().catch(() => undefined),
      new Promise((resolve) => {
        timer = setTimeout(resolve, CLOCK_BACK_MS)
      }),
    ])
    clearTimeout(timer)
    return true
  }

  /** A mic that stayed open through a new graph is heard on it again. */
  private hearOpenMic(ctx: AudioContext, analyser: AnalyserNode): void {
    if (this.isRecording && this.micStream !== null) {
      this.wireMic(ctx, analyser, this.micStream)
    }
  }

  /** Connect the mic stream to the shared analyser (mirrors old JS). */
  private wireMic(
    ctx: AudioContext,
    analyser: AnalyserNode,
    stream: MediaStream,
  ): void {
    this.micSource = ctx.createMediaStreamSource(stream)
    this.micGain = ctx.createGain()
    this.micGain.gain.value = 1.0

    this.micSource.connect(this.micGain)
    this.micGain.connect(analyser)
  }

  /**
   * Register a callback for when the mic is lost OUTSIDE stopMic — the OS
   * revoked the device, or a device switch tore the shared stream down. The
   * engine has already reset its own state when this fires; wrappers use it
   * to reset their UI signals. Returns an unsubscribe function.
   */
  onMicLost(cb: () => void): () => void {
    this.micLostCallbacks.add(cb)
    return () => this.micLostCallbacks.delete(cb)
  }

  private watchSharedStream(): void {
    if (this.unsubscribeMicManager !== null) return
    this.unsubscribeMicManager = micManager.subscribe(() => {
      if (!this.isRecording) return
      if (micManager.getStream() !== null) return
      // We believe the mic is on, but the shared device is gone.
      console.warn(
        '[AudioEngine] Shared mic stream was torn down — resetting mic state',
      )
      this.isRecording = false
      this.micSource?.disconnect()
      this.micSource = null
      this.micGain?.disconnect()
      this.micGain = null
      this.micStream = null
      this.micOwners.clear()
      // Drop the stale hold so the manager doesn't count us forever.
      micManager.release(this.micConsumerId)
      for (const cb of this.micLostCallbacks) cb()
    })
  }

  stopMic(owner: string = AudioEngine.DEFAULT_MIC_OWNER): void {
    if (!this.micOwners.delete(owner)) return
    if (this.micOwners.size > 0) return
    this.stopPhysicalMic()
  }

  stopAllMic(): void {
    this.micOwners.clear()
    this.stopPhysicalMic()
  }

  private stopPhysicalMic(): void {
    if (!this.isRecording) {
      console.info('[AudioEngine] Mic already stopped')
      return
    }

    this.isRecording = false
    console.info('[AudioEngine] Stopping microphone...')

    // Disconnect mic chain but keep analyser for visualization
    if (this.micSource) {
      this.micSource.disconnect()
      this.micSource = null
    }
    if (this.micGain) {
      this.micGain.disconnect()
      this.micGain = null
    }
    // Release our hold on the shared device; the MicManager stops the tracks
    // once no other feature is using them (after a short linger).
    if (this.micStream) {
      this.micStream = null
      micManager.release(this.micConsumerId)
    }
    // The meter must drop to the floor the instant we let go, not linger on
    // the last frame we happened to read.
    resetMicLevel()
    console.info('[AudioEngine] Microphone stopped')
    // Note: analyser stays active for visualization
  }

  /** True when the AudioContext can route output to a chosen device. */
  outputDeviceSupported(): boolean {
    const ctx = this.audioCtx as
      | (AudioContext & { setSinkId?: (id: string) => Promise<void> })
      | null
    return ctx !== null && typeof ctx.setSinkId === 'function'
  }

  /** Route playback to a specific output device ('' / null = system default).
   *  No-op (returns false) where AudioContext.setSinkId is unsupported. */
  async setOutputDevice(deviceId: string | null): Promise<boolean> {
    await this.init()
    const ctx = this.audioCtx as
      | (AudioContext & { setSinkId?: (id: string) => Promise<void> })
      | null
    if (ctx === null || typeof ctx.setSinkId !== 'function') return false
    try {
      await ctx.setSinkId(deviceId ?? '')
      return true
    } catch (err) {
      console.warn('[AudioEngine] setOutputDevice failed:', err)
      return false
    }
  }

  isMicActive(): boolean {
    return this.isRecording
  }

  isMicRecording(): boolean {
    return this.isRecording
  }

  getMicStream(): MediaStream | null {
    return this.micStream
  }

  /**
   * Publish the level of the buffer we just filled from the mic analyser.
   *
   * The meter and the silence watchdog both need a number every frame, and
   * every live surface already pulls this buffer every frame — so taking the
   * RMS here covers all of them at once instead of threading a publish call
   * through a dozen render loops. Gated on `isRecording` because the analyser
   * deliberately stays connected after `stopMicrophone` for visualisation,
   * and a released mic must read as silence rather than as history.
   */
  private publishLevel(): void {
    if (!this.isRecording) return
    const data = this._timeData
    let sumSquares = 0
    for (let i = 0; i < data.length; i++) sumSquares += data[i] * data[i]
    publishMicLevel(Math.sqrt(sumSquares / data.length))
  }

  /** Get waveform data from microphone (for live visualization) */
  getWaveformData(): Float32Array {
    if (this.micAnalyser) {
      this.micAnalyser.getFloatTimeDomainData(this._timeData)
      this.publishLevel()
    }
    return this._timeData
  }

  /** Get frequency data from microphone (for pitch detection) */
  getFrequencyData(): Float32Array {
    if (this.micAnalyser) {
      this.micAnalyser.getFloatFrequencyData(this._frequencyData)
    }
    return this._frequencyData
  }

  /** Get frequency-domain byte data from microphone (Uint8Array, 0-255 per bin) */
  getFrequencyDataBytes(): Uint8Array {
    if (this.micAnalyser) {
      this.micAnalyser.getByteFrequencyData(this._frequencyByteData)
    }
    return this._frequencyByteData
  }

  /** Get time-domain data from microphone */
  getTimeData(): Float32Array {
    if (this.micAnalyser) {
      this.micAnalyser.getFloatTimeDomainData(this._timeData)
      this.publishLevel()
    }
    return this._timeData
  }

  /** Get playback time-domain buffer for pitch track visualization */
  getPlaybackTimeData(): Float32Array {
    if (this.playbackAnalyser) {
      this.playbackAnalyser.getFloatTimeDomainData(this._playbackTimeData)
    }
    return this._playbackTimeData
  }

  // ============================================================
  // Tone / Oscillator playback
  // ============================================================

  /** Play a tone at the given frequency */
  async playTone(
    frequency: number,
    duration?: number,
    effectType?: EffectType,
    targetFreq?: number,
    vibratoAmplitude?: number,
    tremoloRate?: number,
    tremoloDepth?: number,
    trillInterval?: number,
    trillRate?: number,
    staccatoRatio?: number,
    chordIntervals?: number[],
  ): Promise<void> {
    const generation = this.playToneGeneration
    await this.init()
    if (generation !== this.playToneGeneration) return
    await this.resume()
    if (
      generation !== this.playToneGeneration ||
      !this.audioCtx ||
      !this.mainGain
    ) {
      return
    }

    this._replaceTone()

    // Use the instrument-aware voice builder so the note timbre matches
    // the currentInstrument selection (sine/piano/organ/strings/synth).
    // Previously this method hardcoded oscillator.type='sine', which is
    // why changing the instrument dropdown didn't audibly affect live
    // playback even though WAV export (which uses _createVoice) did.
    // Default to one beat at current BPM when no duration is provided
    // so the per-instrument envelopes inside _createVoice have a sensible
    // stop time; stopTone() can still cut the note early.
    const effectiveDurationMs =
      duration !== undefined && duration > 0
        ? duration
        : (60 / this.getBpm()) * 1000
    const voice = this._createVoice(
      frequency,
      effectiveDurationMs,
      effectType,
      targetFreq,
      vibratoAmplitude,
      undefined,
      tremoloRate,
      tremoloDepth,
      trillInterval,
      trillRate,
      staccatoRatio,
      chordIntervals,
    )
    // Plucked voices release via their gain envelope — stop the source
    // late enough that the ring-out isn't audibly truncated. Everything
    // else still needs the release-tail slack: the envelope only
    // approaches zero, and stopping exactly at note end cuts it audibly.
    const tailSeconds = this._isPluckedInstrument()
      ? AudioEngine.PLUCK_TAIL_SECONDS
      : AudioEngine.RELEASE_STOP_SLACK_SECONDS
    this._startToneVoice(voice, duration, tailSeconds)
  }

  /**
   * Drone Intonation's drone: a held note with the harmonics a sung
   * interval beats against, whatever the instrument (drone-voice.ts). One
   * oscillator on a wave of eight harmonics, at the loudness of the
   * engine's own tone, held level between a pop-free attack and release.
   * It takes the tone's place as playTone does, so the next tone and
   * stopTone() release it, and like playTone it resolves once scheduled.
   */
  async playDrone(frequency: number, durationMs: number): Promise<void> {
    const generation = this.playToneGeneration
    await this.init()
    if (generation !== this.playToneGeneration) return
    await this.resume()
    if (
      generation !== this.playToneGeneration ||
      !this.audioCtx ||
      !this.mainGain
    ) {
      return
    }
    this._replaceTone()
    const ctx = this.audioCtx
    const { real, imag } = droneWaveTerms()
    const oscillator = ctx.createOscillator()
    oscillator.setPeriodicWave(ctx.createPeriodicWave(real, imag))
    oscillator.frequency.value = frequency
    const gain = ctx.createGain()
    oscillator.connect(gain)
    this._scheduleSustainEnvelope(
      gain.gain,
      ctx.currentTime,
      durationMs / 1000,
      {
        frequency,
        // The default sine's peak: the drone is as loud as it was.
        peak: Math.min(1, droneLevel(0.7)),
        attack: 0.08,
        release: 0.12,
      },
    )
    this._startToneVoice(
      { allOscillators: [oscillator], lfos: [], gain },
      durationMs,
      AudioEngine.RELEASE_STOP_SLACK_SECONDS,
    )
  }

  /**
   * Make way for a new tone. A new note must replace the previous note
   * immediately at the note boundary: lingering release tails here make
   * the previous pitch sound over the next note. 80ms lets sustained
   * instruments (guitar, piano) fade smoothly; the quick attack on the new
   * voice prevents audible overlap.
   */
  private _replaceTone(): void {
    if (this.toneOscillator !== null) {
      this.releaseCurrentTone(80)
    }
    this.releaseChordVoices(80)

    if (this.toneCleanupTimer !== null) {
      clearTimeout(this.toneCleanupTimer)
      this.toneCleanupTimer = null
    }
  }

  /**
   * Sound a built voice as the tone: through the user's volume and the
   * UVR chain to the note bus, its sources started now and, for a timed
   * tone, stopped `tailSeconds` after its end, and tracked so the next
   * tone and stopTone() can release it.
   */
  private _startToneVoice(
    voice: {
      allOscillators: (OscillatorNode | AudioBufferSourceNode)[]
      lfos: OscillatorNode[]
      gain: GainNode
    },
    duration: number | undefined,
    tailSeconds: number,
  ): void {
    if (!this.audioCtx || !this.mainGain) return
    const startTime = this.audioCtx.currentTime
    const masterGain = voice.gain

    let activeVolumeMultiplier = 1.0
    if (this.characterSoundsEnabled) {
      const profile = CHARACTER_PROFILES[this.selectedCharacter]
      activeVolumeMultiplier = profile.volumeMultiplier
    }

    // Apply user volume on top of the per-instrument envelope by
    // chaining via an extra gain node. This keeps each instrument's
    // built-in envelope intact while still respecting the global slider.
    // Quick ramp from 0 to prevent a click when the gain node enters the
    // signal chain with an instantaneous value.
    const userGain = this.audioCtx.createGain()
    userGain.gain.setValueAtTime(0, startTime)
    userGain.gain.linearRampToValueAtTime(
      this.volume * activeVolumeMultiplier * this.toneTrim,
      startTime + 0.003,
    )
    masterGain.connect(userGain)

    // Apply UVR processing if enabled
    const processedNodes = this._applyUvrProcessing(userGain)
    processedNodes.forEach((node) =>
      node.connect(this.uvrMainGain ?? this.mainGain!),
    )

    // Start every oscillator. Some instrument voices (guitar, bass)
    // already start their oscillators internally, so we skip those.
    // LFOs are already started inside _applyEffectModulation.
    for (const osc of voice.allOscillators) {
      try {
        osc.start(startTime)
      } catch {
        /* already started by the instrument factory */
      }
    }

    // Track the primary oscillator/gain so stopTone() can release it.
    const primaryOsc = voice.allOscillators[0] ?? null
    this.toneOscillator = primaryOsc
    this.toneGain = userGain

    this.isPlaying = true

    const cleanup = (): void => {
      for (const osc of voice.allOscillators) {
        try {
          osc.disconnect()
        } catch {
          /* already disconnected */
        }
      }
      for (const lfo of voice.lfos) {
        try {
          lfo.stop()
        } catch {
          /* already stopped */
        }
        try {
          lfo.disconnect()
        } catch {
          /* already disconnected */
        }
      }
      try {
        masterGain.disconnect()
      } catch {
        /* already disconnected */
      }
      try {
        userGain.disconnect()
      } catch {
        /* already disconnected */
      }
      if (this.toneOscillator === primaryOsc) {
        this.toneOscillator = null
      }
      if (this.toneGain === userGain) {
        this.toneGain = null
      }
      this.isPlaying = false
    }

    primaryOsc.onended = cleanup

    if (duration !== undefined) {
      const durationSeconds = Math.max(0.001, duration / 1000)
      const stopTime = startTime + durationSeconds + tailSeconds
      for (const osc of voice.allOscillators) {
        try {
          osc.stop(stopTime)
        } catch {
          /* already stopped */
        }
      }
      for (const lfo of voice.lfos) {
        try {
          lfo.stop(stopTime)
        } catch {
          /* already stopped */
        }
      }
    }
  }

  /**
   * Several notes as one chord: every member a full voice of the current
   * instrument, started on the same clock tick and ended together.
   * playTone is monophonic by design — a new note releases the one before
   * it — so a chord built from parallel playTone calls collapses to its
   * last member. Chord voices are tracked apart from the tone voice and
   * released by stopTone() and by the next playTone(). Like playTone,
   * this resolves once the chord is scheduled, not when it ends.
   */
  async playChord(frequencies: number[], durationMs: number): Promise<void> {
    if (frequencies.length === 0) return
    const generation = this.playToneGeneration
    await this.init()
    if (generation !== this.playToneGeneration) return
    await this.resume()
    if (generation !== this.playToneGeneration) return
    if (!this.audioCtx || !this.mainGain) return
    const ctx = this.audioCtx
    const startTime = ctx.currentTime
    const durationSeconds = Math.max(0.001, durationMs / 1000)
    const tailSeconds = this._isPluckedInstrument()
      ? AudioEngine.PLUCK_TAIL_SECONDS
      : AudioEngine.RELEASE_STOP_SLACK_SECONDS
    const stopTime = startTime + durationSeconds + tailSeconds

    let activeVolumeMultiplier = 1.0
    if (this.characterSoundsEnabled) {
      activeVolumeMultiplier =
        CHARACTER_PROFILES[this.selectedCharacter].volumeMultiplier
    }
    // The chord sits at one tone's level: each member at 1/sqrt(n), so
    // the sum of n uncorrelated voices lands near a single voice.
    const memberLevel =
      (this.volume * activeVolumeMultiplier * this.toneTrim) /
      Math.sqrt(frequencies.length)

    // A chord replaces what was sounding, as a new note does.
    if (this.toneOscillator !== null) this.releaseCurrentTone(80)
    this.releaseChordVoices(80)

    for (const frequency of frequencies) {
      const voice = this._createVoice(frequency, durationMs)
      const userGain = ctx.createGain()
      userGain.gain.setValueAtTime(0, startTime)
      userGain.gain.linearRampToValueAtTime(memberLevel, startTime + 0.003)
      voice.gain.connect(userGain)
      this._applyUvrProcessing(userGain).forEach((node) =>
        node.connect(this.uvrMainGain ?? this.mainGain!),
      )
      for (const osc of voice.allOscillators) {
        try {
          osc.start(startTime)
        } catch {
          /* already started by the instrument factory */
        }
      }
      const member: ChordVoice = {
        gain: userGain,
        oscillators: voice.allOscillators,
        lfos: voice.lfos,
      }
      this.chordVoices.add(member)
      const cleanup = (): void => {
        this.chordVoices.delete(member)
        if (this.chordVoices.size === 0 && this.toneOscillator === null) {
          this.isPlaying = false
        }
        for (const node of [...voice.allOscillators, ...voice.lfos]) {
          try {
            node.stop()
          } catch {
            /* already stopped */
          }
          try {
            node.disconnect()
          } catch {
            /* already disconnected */
          }
        }
        try {
          voice.gain.disconnect()
        } catch {
          /* already disconnected */
        }
        try {
          userGain.disconnect()
        } catch {
          /* already disconnected */
        }
      }
      const primary = voice.allOscillators[0] ?? null
      if (primary !== null) primary.onended = cleanup
      for (const node of [...voice.allOscillators, ...voice.lfos]) {
        try {
          node.stop(stopTime)
        } catch {
          /* already stopped */
        }
      }
    }
    this.isPlaying = true
  }

  /** Stop the current tone with release envelope */
  stopTone(releaseMs: number = 50): void {
    // Also cancel playTone calls still awaiting AudioContext init/resume.
    this.playToneGeneration += 1
    this.releaseCurrentTone(releaseMs)
    this.releaseChordVoices(releaseMs)
  }

  /** Release every chord voice the way a tone is released: anchor,
   *  decay, then stop the sources once the tail is inaudible. */
  private releaseChordVoices(releaseMs: number): void {
    if (this.chordVoices.size === 0) return
    const ctx = this.audioCtx
    const members = [...this.chordVoices]
    this.chordVoices.clear()
    if (!ctx) return
    const now = ctx.currentTime
    const releaseSeconds = Math.max(0.001, releaseMs / 1000)
    for (const member of members) {
      let stopTime =
        now + releaseSeconds + AudioEngine.RELEASE_STOP_SLACK_SECONDS
      try {
        stopTime = this._releaseParam(member.gain.gain, now, releaseSeconds)
      } catch {
        /* the param is already torn down */
      }
      for (const osc of member.oscillators) {
        try {
          osc.stop(stopTime)
        } catch {
          /* already stopped */
        }
      }
      for (const lfo of member.lfos) {
        try {
          lfo.stop(stopTime)
        } catch {
          /* already stopped */
        }
      }
    }
  }

  /**
   * The house release (docs/agent/MISTAKES.md, "Pop-free audio"): anchor the
   * param at its CURRENT value, then decay asymptotically with
   * setTargetAtTime. Shape matters as much as length — loudness is
   * logarithmic, so a linear ramp packs its perceived drop into its last
   * milliseconds and reads as a "squeezed" pop at a silence boundary
   * (user-confirmed on a PA, 2026-07-30). Returns the earliest time the
   * source may stop: nominal release plus the stop slack.
   */
  private _releaseParam(
    param: AudioParam,
    now: number,
    releaseSeconds: number,
  ): number {
    // Read the anchor BEFORE cancelling: cancelScheduledValues may step the
    // param, and anchoring the stepped value is itself a click.
    const held = param.value
    if (typeof param.cancelAndHoldAtTime === 'function') {
      param.cancelAndHoldAtTime(now)
    } else {
      param.cancelScheduledValues(now)
      param.setValueAtTime(held, now)
    }
    param.setTargetAtTime(0, now, releaseSeconds / 5)
    return now + releaseSeconds + AudioEngine.RELEASE_STOP_SLACK_SECONDS
  }

  /** Release an active tone without cancelling a newer pending playTone call. */
  private releaseCurrentTone(releaseMs: number): void {
    if (!this.audioCtx || !this.toneGain || !this.toneOscillator) return

    const now = this.audioCtx.currentTime
    const oscillator = this.toneOscillator
    const gain = this.toneGain
    const releaseSeconds = Math.max(0.001, releaseMs / 1000)

    if (this.toneCleanupTimer !== null) {
      clearTimeout(this.toneCleanupTimer)
      this.toneCleanupTimer = null
    }

    // Apply release envelope to fade out smoothly. The old τ = len/3 decay
    // was hard-stopped at exactly len — a -26 dB truncation on every tone
    // end, audible as a tick on every note change.
    let stopTime = now + releaseSeconds + AudioEngine.RELEASE_STOP_SLACK_SECONDS
    try {
      stopTime = this._releaseParam(gain.gain, now, releaseSeconds)
    } catch {
      // Gain may already be disconnected or at zero
    }
    try {
      oscillator.stop(stopTime)
    } catch {
      // already stopped
    }

    if (this.toneOscillator === oscillator) {
      this.toneOscillator = null
    }
    if (this.toneGain === gain) {
      this.toneGain = null
    }

    // Clean up after release completes
    this.toneCleanupTimer = setTimeout(
      () => {
        try {
          oscillator.disconnect()
        } catch {
          // already stopped
        }
        try {
          gain.disconnect()
        } catch {
          // already disconnected
        }
        this.toneCleanupTimer = null
      },
      Math.ceil((stopTime - now) * 1000) + 30,
    )
    this.isPlaying = false
  }

  /** Change the frequency of the current tone smoothly */
  setToneFrequency(frequency: number): void {
    if (
      this.toneOscillator &&
      this.audioCtx &&
      'frequency' in this.toneOscillator
    ) {
      this.toneOscillator.frequency.setTargetAtTime(
        frequency,
        this.audioCtx.currentTime,
        0.005,
      )
    }
  }

  isTonePlaying(): boolean {
    return this.isPlaying
  }

  // ============================================================
  // Note / melody playback
  // ============================================================

  /** Play a single note for a given duration (ms) */
  async playNote(
    frequency: number,
    durationMs: number,
    effectType?: EffectType,
    targetFreq?: number,
    vibratoAmplitude?: number,
    tremoloRate?: number,
    tremoloDepth?: number,
    trillInterval?: number,
    trillRate?: number,
    staccatoRatio?: number,
    chordIntervals?: number[],
    /** Per-voice loudness scale (0..1, default 1) on top of master volume. */
    gain?: number,
  ): Promise<number | undefined> {
    const generation = this.playNoteGeneration
    await this.init()
    await this.resume()
    if (
      generation !== this.playNoteGeneration ||
      !this.audioCtx ||
      !this.mainGain
    ) {
      return undefined
    }

    // Dense multi-track songs (the play-along games fire a voice per note,
    // across every audible track) can stack far more simultaneous voices
    // than anything musically useful — steal the oldest so oscillator count
    // and CPU stay bounded. The map preserves insertion order; stopNote
    // removes a voice from the active map immediately while its audio-clock
    // release finishes in the background.
    while (this._activeVoices.size >= AudioEngine.MAX_POLY_VOICES) {
      const oldest = this._activeVoices.keys().next().value
      if (oldest === undefined) break
      this.stopNote(oldest)
    }

    const now = this.audioCtx.currentTime
    const noteId = Date.now() + Math.random()

    // Create oscillators based on instrument
    const {
      oscillatorsToStart,
      allOscillators,
      gain: mainGain,
      lfos,
      lfoGains,
      hasCustomEnvelope,
    } = this._createVoice(
      frequency,
      durationMs,
      effectType,
      targetFreq,
      vibratoAmplitude,
      undefined,
      tremoloRate,
      tremoloDepth,
      trillInterval,
      trillRate,
      staccatoRatio,
      chordIntervals,
    )

    let activeVolumeMultiplier = 1.0
    if (this.characterSoundsEnabled) {
      const profile = CHARACTER_PROFILES[this.selectedCharacter]
      activeVolumeMultiplier = profile.volumeMultiplier
    }

    if (!hasCustomEnvelope) {
      mainGain.gain.setValueAtTime(0, now)
      mainGain.gain.linearRampToValueAtTime(this.volume, now + 0.015)
    }

    for (const osc of oscillatorsToStart) {
      osc.start(now)
      osc.stop(now + durationMs / 1000 + 0.1)
    }

    const voiceVolumeGain = this.audioCtx.createGain()
    voiceVolumeGain.gain.setValueAtTime(
      activeVolumeMultiplier * (gain ?? 1),
      now,
    )
    mainGain.connect(voiceVolumeGain)
    voiceVolumeGain.connect(this.mainGain)

    // Store voice reference (with optional LFOs)
    const voice: ActiveVoice = {
      oscillators: allOscillators,
      gains: [mainGain, voiceVolumeGain],
      frequency,
      stopTime: now + durationMs / 1000,
      lfos,
      lfoGains,
    }
    this._activeVoices.set(noteId, voice)

    // Auto-stop after duration. Plucked instruments get extra tail time so
    // their natural Karplus-Strong decay rings out past the note boundary
    // (the release envelope in _createVoice has already faded them by then).
    if (durationMs) {
      const tailMs = this._isPluckedInstrument() ? 1500 : 0
      voice.autoStopTimer = setTimeout(() => {
        this.stopNote(noteId)
      }, durationMs + tailMs)
    }

    return noteId
  }

  /**
   * Short, quieter UI preview of a note (target-note pickers etc.) — a plain
   * playNote at reduced per-voice gain so it never startles at full volume.
   */
  async previewNote(
    frequency: number,
    durationMs: number,
    gain = 0.45,
  ): Promise<number | undefined> {
    return this.playNoteWithGain(frequency, durationMs, gain)
  }

  /**
   * Play an unprocessed note at an explicit per-voice level.
   * Keeps callers that only need loudness from passing an error-prone run of
   * optional effect arguments.
   */
  async playNoteWithGain(
    frequency: number,
    durationMs: number,
    gain: number,
  ): Promise<number | undefined> {
    return this.playNote(
      frequency,
      durationMs,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      gain,
    )
  }

  /**
   * Trigger a one-shot synthesized percussion voice on the drum bus.
   * Routed through mainGain so the compose volume slider and the note-bus
   * limiter apply, like melodic voices.
   */
  async playDrum(voice: DrumVoiceId, opts?: { gain?: number }): Promise<void> {
    const generation = this.playNoteGeneration
    await this.init()
    try {
      await this.resume()
    } catch (err) {
      console.warn('AudioContext resume failed:', err)
      if (!this._resumeFailedNotified) {
        this._resumeFailedNotified = true
        showNotification(APP_NOTICES.audioBlocked, 'warning')
      }
    }
    if (generation !== this.playNoteGeneration || !this.audioCtx) return
    triggerDrumVoice(
      voice,
      this.audioCtx,
      this.audioCtx.currentTime,
      opts?.gain ?? 0.8,
      this.drumGain ?? this.audioCtx.destination,
    )
  }

  /** Whether the current instrument is a plucked-string voice with its own natural decay */
  private _isPluckedInstrument(instrument = this.currentInstrument): boolean {
    return (
      instrument === 'guitar-acoustic' ||
      instrument === 'guitar-electric' ||
      instrument === 'bass'
    )
  }

  /**
   * Create oscillators for an instrument. Returns oscillators and a master gain node.
   * The returned `hasCustomEnvelope` flag indicates whether this instrument already
   * schedules its own gain envelope — if so, callers should NOT apply the default ADSR.
   */
  private _createVoice(
    freq: number,
    durationMs: number,
    effectType?: EffectType,
    targetFreq?: number,
    vibratoAmplitude?: number,
    audioContext?: BaseAudioContext,
    tremoloRate?: number,
    tremoloDepth?: number,
    trillInterval?: number,
    trillRate?: number,
    staccatoRatio?: number,
    chordIntervals?: number[],
    /** When the note begins, on `audioContext`'s clock. Now, unless the caller schedules ahead. */
    startAt?: number,
  ): {
    oscillatorsToStart: (OscillatorNode | AudioBufferSourceNode)[]
    allOscillators: (OscillatorNode | AudioBufferSourceNode)[]
    gain: GainNode
    lfos: OscillatorNode[]
    lfoGains: GainNode[]
    hasCustomEnvelope: boolean
  } {
    const ctx = audioContext ?? this.audioCtx!
    const now = startAt ?? ctx.currentTime
    const dur = durationMs / 1000

    const mainGain = ctx.createGain()
    const oscillatorsToStart: (OscillatorNode | AudioBufferSourceNode)[] = []
    const allOscillators: (OscillatorNode | AudioBufferSourceNode)[] = []
    let hasCustomEnvelope = false

    let activeInstrument = this.currentInstrument
    let activeChordIntervals = chordIntervals
    let activeEffectType = effectType
    let activeVibratoAmplitude = vibratoAmplitude

    if (this.characterSoundsEnabled) {
      const profile = CHARACTER_PROFILES[this.selectedCharacter]
      activeInstrument = profile.instrument
      if (
        profile.chordIntervals &&
        (!chordIntervals || chordIntervals.length === 0)
      ) {
        activeChordIntervals = profile.chordIntervals
      }
      if (profile.effectType && !effectType) {
        activeEffectType = profile.effectType
        if (
          profile.vibratoAmplitude !== undefined &&
          vibratoAmplitude === undefined
        ) {
          activeVibratoAmplitude = profile.vibratoAmplitude
        }
      }
    }

    switch (activeInstrument) {
      case 'piano': {
        // Piano: fundamental + harmonics (additive synthesis)
        const harmonics = [1, 2, 3, 4, 5, 6]
        const amplitudes = [1, 0.5, 0.3, 0.2, 0.1, 0.05]
        harmonics.forEach((h, i) => {
          const osc = ctx.createOscillator()
          const gain = ctx.createGain()
          osc.type = 'sine'
          osc.frequency.value = freq * h
          gain.gain.value = amplitudes[i] * 0.15
          osc.connect(gain)
          gain.connect(mainGain)
          oscillatorsToStart.push(osc)
          allOscillators.push(osc)
        })
        this._schedulePianoEnvelope(mainGain.gain, now, dur)
        hasCustomEnvelope = true
        break
      }
      case 'organ': {
        // Organ: fundamental + 5th + octave (drawbar style)
        const ratios = [1, 1.5, 2, 3, 4]
        const levels = [0.5, 0.3, 0.4, 0.2, 0.15]
        ratios.forEach((r, i) => {
          const osc = ctx.createOscillator()
          const gain = ctx.createGain()
          osc.type = 'sine'
          osc.frequency.value = freq * r
          gain.gain.value = levels[i] * 0.2
          osc.connect(gain)
          gain.connect(mainGain)
          oscillatorsToStart.push(osc)
          allOscillators.push(osc)
        })
        this._scheduleSustainEnvelope(mainGain.gain, now, dur, {
          frequency: freq,
          peak: 0.7,
          attack: 0.015,
          release: 0.1,
        })
        hasCustomEnvelope = true
        break
      }
      case 'strings': {
        // Strings: three detuned oscillators for warmth and richness
        const detunes = [0, -8, 8]
        const levels = [0.4, 0.3, 0.3]
        detunes.forEach((detune, i) => {
          const osc = ctx.createOscillator()
          const gain = ctx.createGain()
          osc.type = 'sawtooth'
          osc.frequency.value = freq
          osc.detune.value = detune
          gain.gain.value = levels[i] * 0.1
          osc.connect(gain)
          gain.connect(mainGain)
          oscillatorsToStart.push(osc)
          allOscillators.push(osc)
        })
        this._scheduleSustainEnvelope(mainGain.gain, now, dur, {
          frequency: freq,
          peak: 0.6,
          attack: 0.1,
          release: 0.1,
        })
        hasCustomEnvelope = true
        break
      }
      case 'synth': {
        // Synth: square + sawtooth blend
        const osc1 = ctx.createOscillator()
        osc1.type = 'square'
        osc1.frequency.value = freq
        const gain1 = ctx.createGain()
        gain1.gain.value = 0.08
        osc1.connect(gain1)
        gain1.connect(mainGain)
        oscillatorsToStart.push(osc1)
        allOscillators.push(osc1)

        const osc2 = ctx.createOscillator()
        osc2.type = 'sawtooth'
        osc2.frequency.value = freq
        const gain2 = ctx.createGain()
        gain2.gain.value = 0.05
        osc2.connect(gain2)
        gain2.connect(mainGain)
        oscillatorsToStart.push(osc2)
        allOscillators.push(osc2)
        this._scheduleSustainEnvelope(mainGain.gain, now, dur, {
          frequency: freq,
          peak: 1,
          attack: 0.015,
          release: 0.1,
        })
        hasCustomEnvelope = true
        break
      }
      case 'guitar-acoustic':
      case 'guitar-electric':
      case 'bass': {
        const voice =
          this.currentInstrument === 'bass'
            ? createBassVoice(ctx, freq, durationMs, now)
            : createGuitarVoice(
                ctx,
                freq,
                durationMs,
                this.currentInstrument === 'guitar-electric'
                  ? 'electric'
                  : 'acoustic',
                now,
              )
        allOscillators.push(...voice.oscillators)
        // The Karplus-Strong buffer carries its own natural decay — keep
        // mainGain at unity for the note duration, then release gently so
        // the string rings out instead of being chopped at the note edge.
        mainGain.gain.setValueAtTime(1, now)
        mainGain.gain.setTargetAtTime(0, now + dur, 0.25)
        voice.gain.connect(mainGain)
        hasCustomEnvelope = true
        break
      }
      default: {
        // Sine (default) — smooth ADSR to prevent clicks/pops.
        const osc = ctx.createOscillator()
        osc.type = 'sine'
        osc.frequency.value = freq
        osc.connect(mainGain)
        oscillatorsToStart.push(osc)
        allOscillators.push(osc)

        // Bottom-octave reinforcement: an octave-up partial under the same
        // envelope, fading in below C3 (low-note-reinforcement.ts). It is
        // what makes a D2 audible on a speaker that cannot move 73 Hz.
        const octaveLevel = lowNoteOctaveLevel(freq)
        if (octaveLevel > 0) {
          const partial = ctx.createOscillator()
          partial.type = 'sine'
          partial.frequency.value = freq * 2
          const partialGain = ctx.createGain()
          partialGain.gain.value = octaveLevel
          partial.connect(partialGain)
          partialGain.connect(mainGain)
          oscillatorsToStart.push(partial)
          allOscillators.push(partial)
        }

        this._scheduleSustainEnvelope(mainGain.gain, now, dur, {
          frequency: freq,
          peak: 0.7 * lowNotePeakBoost(freq),
          attack: 0.015,
          release: 0.05,
        })
        hasCustomEnvelope = true
        break
      }
    }

    // Chord: create additional oscillators for each chord member pitch.
    // Chord member oscillators are simple sines sharing the mainGain envelope.
    if (activeChordIntervals && activeChordIntervals.length > 0) {
      for (const interval of activeChordIntervals) {
        if (interval === 0) continue // root already created
        const memberFreq = freq * Math.pow(2, interval / 12)
        const osc = ctx.createOscillator()
        osc.type = 'sine'
        osc.frequency.value = memberFreq
        const memberGain = ctx.createGain()
        memberGain.gain.value = 0.12
        osc.connect(memberGain)
        memberGain.connect(mainGain)
        oscillatorsToStart.push(osc)
        allOscillators.push(osc)
      }
    }

    // Apply effect modulation to the primary oscillator (index 0)
    let lfos: OscillatorNode[] = []
    let lfoGains: GainNode[] = []
    if (activeEffectType && oscillatorsToStart.length > 0) {
      const result = this._applyEffectModulation(
        oscillatorsToStart[0],
        activeEffectType,
        freq,
        durationMs,
        now,
        targetFreq,
        activeVibratoAmplitude,
        audioContext,
        trillInterval,
        trillRate,
      )
      if (result) {
        lfos = result.lfos
        lfoGains = result.lfoGains
      }
    }

    // Tremolo: LFO modulates amplitude via a gain node inserted after mainGain
    let tremoloGain: GainNode | null = null
    if (activeEffectType === 'tremolo') {
      const rate = tremoloRate ?? 8
      const depth = tremoloDepth ?? 0.5
      const lfo = ctx.createOscillator()
      const lfoGain = ctx.createGain()
      tremoloGain = ctx.createGain()
      lfo.type = 'sine'
      lfo.frequency.value = rate
      // LFO ranges 0..1, we want gain from (1-depth) to 1
      lfoGain.gain.value = depth / 2
      tremoloGain.gain.value = 1 - depth / 2
      lfo.connect(lfoGain)
      lfoGain.connect(tremoloGain.gain)
      lfo.start(now)
      lfo.stop(now + dur)
      lfos.push(lfo)
      lfoGains.push(lfoGain)
    }

    // Staccato: shorten the effective envelope to staccatoRatio * duration
    if (activeEffectType === 'staccato') {
      const ratio = staccatoRatio ?? 0.4
      const shortDur = dur * ratio
      // Overwrite the envelope: quick attack, sustain at full for shortDur, quick release
      mainGain.gain.cancelScheduledValues(now)
      mainGain.gain.setValueAtTime(0, now)
      mainGain.gain.linearRampToValueAtTime(0.7, now + 0.005)
      mainGain.gain.setValueAtTime(0.7, now + shortDur)
      // Asymptotic release (30 ms nominal): the linear-to-zero tail this
      // replaces is the squeezed-pop shape. The source stops at full note
      // duration, well past this tail.
      mainGain.gain.setTargetAtTime(0, now + shortDur, 0.03 / 5)
      hasCustomEnvelope = true
    }

    // Apply configurable ADSR envelope only for instruments without a custom envelope
    if (!hasCustomEnvelope) {
      this._applyADSREnvelope(mainGain, now, dur)
    }

    // Chain tremoloGain after mainGain so tremolo modulates the final output
    const finalGain = tremoloGain ?? mainGain
    if (tremoloGain) {
      mainGain.connect(tremoloGain)
    }

    return {
      oscillatorsToStart,
      allOscillators,
      gain: finalGain,
      lfos,
      lfoGains,
      hasCustomEnvelope,
    }
  }

  /**
   * Schedule a click-free attack/hold/release whose events always fit inside
   * the note. Capping each phase matters for the 50ms notes produced by dense
   * imported MIDI; fixed 100ms attacks otherwise continue after note-off.
   */
  private _scheduleSustainEnvelope(
    param: AudioParam,
    now: number,
    duration: number,
    options: {
      peak: number
      attack: number
      release: number
      /** When given, attack and release stretch to whole cycles of it. */
      frequency?: number
    },
  ): void {
    const safeDuration = Math.max(0.001, duration)
    // Whole-cycle floors (see MIN_ENVELOPE_CYCLES); the duration clamps
    // below still win on very short notes so release can never overlap
    // attack.
    const minSpan =
      options.frequency !== undefined && options.frequency > 0
        ? AudioEngine.MIN_ENVELOPE_CYCLES / options.frequency
        : 0
    const releaseDuration = Math.min(
      Math.max(options.release, minSpan * 5),
      safeDuration * 0.4,
    )
    const attackDuration = Math.min(
      Math.max(options.attack, minSpan),
      safeDuration - releaseDuration,
    )
    const attackEnd = now + attackDuration
    const releaseStart = now + safeDuration - releaseDuration

    // Attack rises exponentially from the floor: even the perceived
    // loudness growth a linear ramp lacks. Release decays asymptotically —
    // the linear-to-zero ramp this replaces put most of its audible drop
    // in its last milliseconds, a tick at every note end. The source stops
    // at noteEnd + slack (playTone adds it), so the tail is buried.
    param.setValueAtTime(AudioEngine.ENVELOPE_FLOOR, now)
    param.exponentialRampToValueAtTime(options.peak, attackEnd)
    if (releaseStart > attackEnd) {
      param.setValueAtTime(options.peak, releaseStart)
    }
    param.setTargetAtTime(0, releaseStart, releaseDuration / 5)
  }

  /**
   * Piano needs attack and decay character, but the phase lengths must shrink
   * for short notes so no later automation can reopen the gain after release.
   */
  private _schedulePianoEnvelope(
    param: AudioParam,
    now: number,
    duration: number,
  ): void {
    const safeDuration = Math.max(0.001, duration)
    const releaseDuration = Math.min(0.06, safeDuration * 0.35)
    const releaseStart = now + safeDuration - releaseDuration
    const attackDuration = Math.min(this.adsrAttack, safeDuration * 0.2)
    const attackEnd = now + attackDuration
    const decayDuration = Math.min(
      this.adsrDecay,
      Math.max(0, releaseStart - attackEnd),
    )
    const decayEnd = attackEnd + decayDuration

    param.setValueAtTime(0, now)
    param.linearRampToValueAtTime(0.8, attackEnd)
    if (decayEnd > attackEnd) {
      param.exponentialRampToValueAtTime(0.4, decayEnd)
    }
    if (releaseStart > decayEnd) {
      param.linearRampToValueAtTime(0.3, releaseStart)
    }
    // Asymptotic release, not linear-to-zero (the squeezed-pop shape).
    param.setTargetAtTime(0, releaseStart, releaseDuration / 5)
  }

  /**
   * Apply ADSR envelope to a gain node. Override in subclasses for custom envelopes.
   */
  protected _applyADSREnvelope(
    gainNode: GainNode,
    now: number,
    duration: number,
  ): void {
    // Override per-instrument in _createVoice or use this default for sine/synth
    const attackTime = this.adsrAttack
    const decayTime = this.adsrDecay
    const sustainLevel = this.adsrSustain

    gainNode.gain.setValueAtTime(0, now)
    gainNode.gain.linearRampToValueAtTime(1.0, now + attackTime)
    gainNode.gain.exponentialRampToValueAtTime(
      sustainLevel,
      now + attackTime + decayTime,
    )
    // Sustain until release phase (near end of note)
    gainNode.gain.setValueAtTime(
      sustainLevel,
      Math.max(now, now + duration - this.adsrRelease),
    )
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration)
  }

  /**
   * Apply effect modulation (vibrato, slide, ease)
   */
  private _applyEffectModulation(
    osc: AudioBufferSourceNode | OscillatorNode,
    effectType: EffectType | undefined,
    freq: number,
    durationMs: number,
    now: number,
    targetFreq?: number,
    vibratoAmplitude?: number,
    audioContext?: BaseAudioContext,
    trillInterval?: number,
    trillRate?: number,
  ): { lfos: OscillatorNode[]; lfoGains: GainNode[] } | null {
    if (!effectType) return null
    // AudioBufferSourceNode (e.g. Karplus-Strong guitar) has no frequency
    // control; effects like vibrato/slide do not apply.
    if (!('frequency' in osc)) return null

    const dur = durationMs / 1000
    const lfos: OscillatorNode[] = []
    const lfoGains: GainNode[] = []

    switch (effectType) {
      case 'vibrato': {
        // Vibrato: LFO modulates oscillator frequency for a wobble effect.
        // amplitude is specified in semitones (default 0.5 ≈ 50 cents).
        const ctx = audioContext ?? this.audioCtx!
        const lfo = ctx.createOscillator()
        const lfoGain = ctx.createGain()
        lfo.type = 'sine'
        lfo.frequency.value = 5
        const ampSemitones = vibratoAmplitude ?? 0.5
        const deviationFactor = Math.pow(2, ampSemitones / 12) - 1
        lfoGain.gain.value = freq * deviationFactor
        lfo.connect(lfoGain)
        lfoGain.connect(osc.frequency)
        lfo.start(now)
        lfo.stop(now + dur)
        lfos.push(lfo)
        lfoGains.push(lfoGain)
        break
      }
      case 'slide-up':
      case 'slide-down': {
        // Slide from source note to linked target note. Falls back to
        // a sensible default if targetFreq is missing.
        const dest =
          targetFreq ?? (effectType === 'slide-up' ? freq * 1.5 : freq * 0.75)
        osc.frequency.setValueAtTime(freq, now)
        osc.frequency.exponentialRampToValueAtTime(dest, now + dur)
        break
      }
      case 'ease-in': {
        // Bend into the target note — start below source, ramp up to target
        const dest = targetFreq ?? freq * 1.5
        osc.frequency.setValueAtTime(freq, now)
        osc.frequency.exponentialRampToValueAtTime(dest, now + dur)
        break
      }
      case 'ease-out': {
        // Bend out from source toward target
        const dest = targetFreq ?? freq * 1.25
        osc.frequency.setValueAtTime(freq, now)
        osc.frequency.exponentialRampToValueAtTime(dest, now + dur)
        break
      }
      case 'trill': {
        // Trill: square-wave LFO alternates pitch between source and target
        const interval = trillInterval ?? 2
        const rate = trillRate ?? 10
        const deviationFactor = Math.pow(2, interval / 12) - 1
        const ctx = audioContext ?? this.audioCtx!
        const lfo = ctx.createOscillator()
        const lfoGain = ctx.createGain()
        lfo.type = 'square'
        lfo.frequency.value = rate
        lfoGain.gain.value = freq * deviationFactor
        lfo.connect(lfoGain)
        lfoGain.connect(osc.frequency)
        lfo.start(now)
        lfo.stop(now + dur)
        lfos.push(lfo)
        lfoGains.push(lfoGain)
        break
      }
      case 'tremolo':
      case 'staccato':
        // Handled at the gain/envelope level in _createVoice, not on the oscillator
        break
    }

    return { lfos, lfoGains }
  }

  /** Play a beep sound */
  playBeep(type: 'start' | 'stop' = 'start'): void {
    if (!this.audioCtx || !this.mainGain) {
      this.init().then(() => {
        this._doPlayBeep(type)
      })
      return
    }
    this._doPlayBeep(type)
  }

  private _doPlayBeep(type: 'start' | 'stop'): void {
    if (!this.audioCtx || !this.mainGain) return

    const osc = this.audioCtx.createOscillator()
    const gain = this.audioCtx.createGain()

    osc.type = 'square'
    osc.frequency.value = type === 'start' ? 600 : 400
    gain.gain.setValueAtTime(0, this.audioCtx.currentTime)
    gain.gain.linearRampToValueAtTime(0.2, this.audioCtx.currentTime + 0.005)
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      this.audioCtx.currentTime + 0.1,
    )

    osc.connect(gain)
    gain.connect(this.mainGain)
    osc.start()
    osc.stop(this.audioCtx.currentTime + 0.1)
  }

  // ============================================================
  // Callbacks
  // ============================================================

  /**
   * Stop a specific note by ID (called automatically by setTimeout in playNote).
   */
  stopNote(noteId: number): void {
    const voice = this._activeVoices.get(noteId)
    if (!voice) return
    // A voice is no longer active as soon as release begins. This makes
    // repeated stop calls idempotent and keeps polyphony accounting honest
    // while the tail finishes.
    this._activeVoices.delete(noteId)
    if (voice.autoStopTimer !== undefined) {
      clearTimeout(voice.autoStopTimer)
      voice.autoStopTimer = undefined
    }

    const ctx = this.audioCtx
    if (!ctx) return

    const now = ctx.currentTime
    // At 65-260 Hz the 75 ms house release has a tau of one period or
    // less — the "bassy pop" the dial kept at low octaves. Stretch it to
    // whole cycles of the voice's fundamental; 440 Hz+ is unchanged.
    const releaseSeconds = AudioEngine.releaseSecondsFor(
      voice.frequency,
      AudioEngine.NOTE_RELEASE_SECONDS,
    )
    let stopTime = now + releaseSeconds + AudioEngine.RELEASE_STOP_SLACK_SECONDS

    // Release envelope (GH #130 fix: guard for voices with no/null gains,
    // e.g. metronome). The 75 ms LINEAR ramp that lived here was the
    // NoteDial pop: a preview spin retriggers ~30x/s and every voice was
    // cut with the exact "squeezed" shape the pop-free doc forbids. Commit
    // c6371ba8 had prescribed setTargetAtTime; it regressed to linear —
    // and the old test pinned the regression as correct.
    const firstGain = voice.gains[0]
    if (firstGain != null) {
      try {
        stopTime = this._releaseParam(firstGain.gain, now, releaseSeconds)
      } catch {
        /* gain may be disconnected */
      }
    }

    // Schedule source stops on the audio clock. A delayed JavaScript cleanup
    // timer can no longer turn note-off into an abrupt waveform cut.
    for (const osc of voice.oscillators) {
      try {
        osc.stop(stopTime)
      } catch {
        /* already stopped */
      }
    }
    for (const lfo of voice.lfos ?? []) {
      try {
        lfo.stop(stopTime)
      } catch {
        /* already stopped */
      }
    }

    // Disconnect only after the audio-clock release has completed.
    setTimeout(
      () => {
        for (const osc of voice.oscillators) {
          try {
            osc.disconnect()
          } catch {
            /* already stopped */
          }
        }
        ;(voice.lfos || []).forEach((lfo) => {
          try {
            lfo.disconnect()
          } catch {
            /* already stopped */
          }
        })
        ;(voice.lfoGains || []).forEach((g) => {
          try {
            g.disconnect()
          } catch {
            /* already stopped */
          }
        })
        // Only disconnect if gains exist (GH #130 fix)
        for (const g of voice.gains) {
          if (g != null) {
            try {
              g.disconnect()
            } catch {
              /* already stopped */
            }
          }
        }
      },
      // AFTER the scheduled osc.stop, never before: this timer used to
      // fire at release+25 ms while the sources stopped at release+slack,
      // so the graph was disconnected 35 ms early — a hard step at
      // -70 dBFS, inaudible at 440 Hz but a full-period cut at bass.
      Math.ceil(
        (releaseSeconds + AudioEngine.RELEASE_STOP_SLACK_SECONDS) * 1000,
      ) + 25,
    )
  }

  /**
   * Get all active voice IDs.
   */
  getActiveVoices(): Set<number> {
    return new Set(this._activeVoices.keys())
  }

  /**
   * Stop all active notes.
   */
  stopAllNotes(): void {
    // Also cancel playNote calls still awaiting AudioContext init/resume.
    this.playNoteGeneration += 1
    for (const noteId of [...this._activeVoices.keys()]) {
      this.stopNote(noteId)
    }
  }

  onNoteChange(callback: (note: MelodyNote, noteIndex: number) => void): void {
    this.callbacks.onNoteChange = callback
  }

  onPlaybackEnd(callback: () => void): void {
    this.callbacks.onPlaybackEnd = callback
  }

  protected emitNoteChange(note: MelodyNote, noteIndex: number): void {
    this.callbacks.onNoteChange?.(note, noteIndex)
  }

  protected emitPlaybackEnd(): void {
    this.callbacks.onPlaybackEnd?.()
  }

  // ============================================================
  // Cleanup
  // ============================================================

  destroy(): void {
    this.stopAllMic()
    this.unsubscribeMicManager?.()
    this.unsubscribeMicManager = null
    this.micLostCallbacks.clear()
    this.stopTone()
    this.stopAllNotes()

    // Take the graph apart before closing the context that owns it.
    this.dropGraph()

    if (this.audioCtx) {
      // close() on a context that is already closed rejects, and destroy()
      // runs from several cleanup paths — the second one must not surface
      // that as an unhandled rejection.
      if (this.audioCtx.state !== 'closed') {
        void this.audioCtx.close().catch(() => {})
      }
      this.audioCtx = null
    }
  }

  /**
   * What a context closed under the engine leaves behind: the iOS app builds a
   * new output that way when no restart brings the old one back
   * (output-keeper.ts). What sounded there has gone with it. A note that waits
   * for init() plays, so nothing here counts as a stop.
   */
  private letGoOfClosed(): void {
    if (this.audioCtx === null) return
    this._activeVoices.clear()
    this.chordVoices.clear()
    this.toneOscillator = null
    this.toneGain = null
    this.dropGraph()
  }

  /** Let go of every node of the context's graph. */
  private dropGraph(): void {
    this.uvrProcessor.forgetAudio()

    // One try per node, so a node that has already gone cannot stop the rest
    // from being released.
    const nodes: Array<AudioNode | null> = [
      this.analyser,
      this.playbackAnalyser,
      this.micAnalyser,
      this.micSource,
      this.micGain,
      this.uvrOutput,
      this.metronomeGain,
      this.drumGain,
      this.mainGain,
      this.noteBusLimiter,
      this.reverbNode,
      this.reverbSendGain,
      this.reverbReturnGain,
    ]
    for (const node of nodes) {
      try {
        node?.disconnect()
      } catch {
        // Already gone.
      }
    }
    this.analyser = null
    this.playbackAnalyser = null
    this.micAnalyser = null
    this.micSource = null
    this.micGain = null
    this.uvrOutput = null
    this.metronomeGain = null
    this.drumGain = null
    this.mainGain = null
    this.noteBusLimiter = null
    this.reverbNode = null
    this.reverbSendGain = null
    this.reverbReturnGain = null
  }

  /** Get whether audio context is initialized */
  getIsInitialized(): boolean {
    return this.audioCtx !== null
  }

  // ============================================================
  // WAV Export
  // ============================================================

  /**
   * Render a melody to a WAV file using offline audio rendering.
   * Returns a Blob containing the WAV audio data.
   *
   * @param melody - Array of melody items to render
   * @param bpm - Beats per minute for timing
   * @param instrument - Instrument type to use (defaults to current)
   * @param kind - 'melody' renders pitched voices; 'drums' renders each
   *   item's MIDI lane as a percussion one-shot
   */
  async renderMelodyToWAV(
    melody: MelodyItem[],
    bpm: number,
    instrument?: InstrumentType,
    kind: 'melody' | 'drums' = 'melody',
  ): Promise<Blob | null> {
    if (melody == null || melody.length === 0) return null

    const sampleRate = 44100
    const beatDuration = 60 / bpm // seconds per beat
    // Avoid Math.max(...spread): a large melody (thousands of notes, e.g.
    // from a long MIDI import) can exceed the engine's max call-argument
    // count and throw a RangeError.
    let totalBeats = 4
    for (const item of melody) {
      const end = item.startBeat + item.duration
      if (end > totalBeats) totalBeats = end
    }
    // Tail past the last beat: melodic voices need release time, drum voices
    // ring out on their own (crash decays ~0.9s) and get a full second, and a
    // plucked string rings as long as playTone lets it.
    const tail =
      kind === 'drums'
        ? 1.0
        : this._isPluckedInstrument(instrument)
          ? AudioEngine.PLUCK_TAIL_SECONDS
          : 0.5
    const totalDuration = totalBeats * beatDuration + tail
    const totalSamples = Math.ceil(totalDuration * sampleRate)

    // Create offline context
    const offlineCtx = new OfflineAudioContext(1, totalSamples, sampleRate)
    const offlineGain = offlineCtx.createGain()
    offlineGain.gain.value = this.volume
    offlineGain.connect(offlineCtx.destination)

    if (kind === 'drums') {
      const hits = melody.flatMap((item) => {
        if (item.note == null || item.isRest === true) return []
        const voice = drumVoiceForMidi(item.note.midi)
        return voice === null ? [] : [{ item, voice }]
      })
      if (hits.length === 0) return null
      for (const hit of hits) {
        triggerDrumVoice(
          hit.voice,
          offlineCtx,
          hit.item.startBeat * beatDuration,
          0.8,
          offlineGain,
        )
      }
      const renderedDrums = await offlineCtx.startRendering()
      return this._bufferToWAV(renderedDrums)
    }

    // Filter out rests and items with a missing/non-finite frequency (e.g.
    // from a malformed MIDI import) instead of only gating on whether *any*
    // item in the melody has a valid one — a stray invalid item used to still
    // get scheduled with a garbage frequency.
    const validMelody = melody.filter(
      (item) =>
        item.isRest !== true &&
        item.note != null &&
        Number.isFinite(item.note.freq),
    )
    if (validMelody.length === 0) {
      return null
    }

    // Save current instrument and temporarily switch if needed
    const prevInstrument = this.currentInstrument
    if (instrument) this.currentInstrument = instrument

    // Schedule all notes
    for (const item of validMelody) {
      const freq = item.note.freq
      const startTime = item.startBeat * beatDuration
      const durationMs = item.duration * beatDuration * 1000

      let targetFreq: number | undefined
      if (item.effectType && item.slideInterval !== undefined) {
        targetFreq = item.note.freq * Math.pow(2, item.slideInterval / 12)
      } else if (
        item.effectType === 'trill' &&
        item.trillInterval !== undefined
      ) {
        targetFreq = item.note.freq * Math.pow(2, item.trillInterval / 12)
      }

      const chordIntervals =
        item.effectType === 'chord' && item.chordType
          ? CHORD_INTERVALS[item.chordType]
          : undefined

      // Render each note using the same voice creation logic
      await this._renderNoteToContext(
        offlineCtx,
        offlineGain,
        freq,
        startTime,
        durationMs,
        item.effectType,
        targetFreq,
        item.vibratoAmplitude,
        item.tremoloRate,
        item.tremoloDepth,
        item.trillInterval,
        item.trillRate,
        item.staccatoRatio,
        chordIntervals,
      )
    }

    // Restore instrument
    this.currentInstrument = prevInstrument

    // Render
    const renderedBuffer = await offlineCtx.startRendering()

    // Convert to WAV
    return this._bufferToWAV(renderedBuffer)
  }

  /**
   * Download a melody as a WAV file.
   */
  async downloadMelodyAsWAV(
    melody: MelodyItem[],
    bpm: number,
    filename = 'melody.wav',
    instrument?: InstrumentType,
    kind: 'melody' | 'drums' = 'melody',
  ): Promise<boolean> {
    const blob = await this.renderMelodyToWAV(melody, bpm, instrument, kind)
    if (!blob) return false

    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    return true
  }

  /**
   * Render a single note to an offline context.
   */
  private async _renderNoteToContext(
    ctx: OfflineAudioContext | AudioContext,
    destination: AudioNode,
    freq: number,
    startTime: number,
    durationMs: number,
    effectType?: EffectType,
    targetFreq?: number,
    vibratoAmplitude?: number,
    tremoloRate?: number,
    tremoloDepth?: number,
    trillInterval?: number,
    trillRate?: number,
    staccatoRatio?: number,
    chordIntervals?: number[],
  ): Promise<void> {
    const dur = durationMs / 1000
    const now = startTime

    const { oscillatorsToStart, gain: mainGain } = this._createVoice(
      freq,
      durationMs,
      effectType,
      targetFreq,
      vibratoAmplitude,
      ctx,
      tremoloRate,
      tremoloDepth,
      trillInterval,
      trillRate,
      staccatoRatio,
      chordIntervals,
      now,
    )

    mainGain.connect(destination)

    for (const osc of oscillatorsToStart) {
      osc.start(now)
      osc.stop(now + dur + 0.1)
    }
  }

  /**
   * Encode an AudioBuffer as a WAV Blob.
   */
  private _bufferToWAV(buffer: AudioBuffer): Blob {
    const numChannels = buffer.numberOfChannels
    const sampleRate = buffer.sampleRate
    const format = 1 // PCM
    const bitDepth = 16

    let interleaved: Float32Array
    if (numChannels === 1) {
      interleaved = buffer.getChannelData(0)
    } else {
      // Interleave channels (average stereo to mono if needed)
      const left = buffer.getChannelData(0)
      const right =
        buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : left
      interleaved = new Float32Array(left.length)
      for (let i = 0; i < left.length; i++) {
        interleaved[i] = (left[i] + right[i]) / 2
      }
    }

    const dataLength = interleaved.length * (bitDepth / 8)
    const bufferLength = 44 + dataLength
    const arrayBuffer = new ArrayBuffer(bufferLength)
    const view = new DataView(arrayBuffer)

    // RIFF header
    this._writeString(view, 0, 'RIFF')
    view.setUint32(4, 36 + dataLength, true)
    this._writeString(view, 8, 'WAVE')

    // fmt chunk
    this._writeString(view, 12, 'fmt ')
    view.setUint32(16, 16, true) // chunk size
    view.setUint16(20, format, true)
    view.setUint16(22, 1, true) // mono
    view.setUint32(24, sampleRate, true)
    view.setUint32(28, sampleRate * numChannels * (bitDepth / 8), true) // byte rate
    view.setUint16(32, numChannels * (bitDepth / 8), true) // block align
    view.setUint16(34, bitDepth, true)

    // data chunk
    this._writeString(view, 36, 'data')
    view.setUint32(40, dataLength, true)

    // Notes that sound together add up past full scale, and no limiter stands
    // here as one does live: turn the whole file down by its loudest sample.
    let peak = 1
    for (const sample of interleaved)
      if (Math.abs(sample) > peak) peak = Math.abs(sample)

    // Write PCM samples
    let offset = 44
    for (let i = 0; i < interleaved.length; i++) {
      const sample = interleaved[i] / peak
      const int16 = sample < 0 ? sample * 0x8000 : sample * 0x7fff
      view.setInt16(offset, int16, true)
      offset += 2
    }

    return new Blob([arrayBuffer], { type: 'audio/wav' })
  }

  private _writeString(view: DataView, offset: number, str: string): void {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i))
    }
  }
}
