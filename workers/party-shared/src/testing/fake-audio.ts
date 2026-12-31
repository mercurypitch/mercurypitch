// ============================================================
// Fake TV speakers — Web Audio contexts whose device another app can take
// ============================================================
//
// What the page sees is modelled on Chromium 94: a context says "running" from
// the start, nobody tells it that its audio device is gone, and after 30 s of
// silence a stand-in moves its clock instead of the device.

export type FakeAudioState = 'suspended' | 'interrupted' | 'running' | 'closed'

/** Fainter than this, nobody hears it. */
const AUDIBLE = 0.0001

class FakeParam {
  value = 0
  setValueAtTime(): void {}
  exponentialRampToValueAtTime(): void {}
  linearRampToValueAtTime(): void {}
  setTargetAtTime(): void {}
}

class FakeBuffer {
  private readonly channels: Float32Array[] = []
  constructor(channels: number, length: number) {
    for (let i = 0; i < channels; i += 1) {
      this.channels.push(new Float32Array(length))
    }
  }
  getChannelData(channel: number): Float32Array {
    return this.channels[channel] as Float32Array
  }
  peak(): number {
    let peak = 0
    for (const samples of this.channels) {
      for (const sample of samples) peak = Math.max(peak, Math.abs(sample))
    }
    return peak
  }
}

class FakeNode {
  type = ''
  loop = false
  buffer: FakeBuffer | null = null
  gain = new FakeParam()
  frequency = new FakeParam()
  detune = new FakeParam()
  Q = new FakeParam()
  threshold = new FakeParam()
  knee = new FakeParam()
  ratio = new FakeParam()
  attack = new FakeParam()
  release = new FakeParam()
  constructor(readonly context: FakeAudioContext) {}
  connect(): void {}
  start(when = 0): void {
    this.context.play(this.buffer === null ? 1 : this.buffer.peak(), when)
  }
  stop(): void {}
}

export class FakeAudioContext {
  state: FakeAudioState = 'suspended'
  onstatechange: (() => void) | null = null
  /** Low, so that the noise buffers cost the tests nothing. */
  readonly sampleRate = 3000
  readonly destination = new FakeNode(this)
  /** When each audible sound starts, on this context's own clock. */
  readonly sounds: number[] = []
  /** resume() never answers, as when the system holds on to the device. */
  isHeld = false
  resumes = 0
  private mayStart: boolean
  private hasDevice: boolean
  private hasStandIn = false
  private seconds = 0
  private countedAt: number

  constructor(private readonly tv: FakeTv) {
    this.countedAt = Date.now() + tv.openingMs
    this.mayStart = tv.letsStart()
    this.hasDevice = tv.isDeviceFree
    if (this.mayStart) this.state = 'running'
    tv.contexts.push(this)
  }

  get currentTime(): number {
    this.count()
    return this.seconds
  }

  resume(): Promise<void> {
    this.resumes += 1
    if (this.state === 'closed') return Promise.reject(new Error('closed'))
    this.mayStart = this.mayStart || this.tv.letsStart()
    if (this.isHeld || !this.mayStart) return new Promise(() => undefined)
    return Promise.resolve().then(() => this.turn('running'))
  }

  close(): Promise<void> {
    if (this.state === 'closed') return Promise.reject(new Error('closed'))
    this.turn('closed')
    return Promise.resolve()
  }

  /** The system, or the page, changes the state. */
  turn(state: FakeAudioState): void {
    if (this.state === state || this.state === 'closed') return
    this.count()
    this.state = state
    this.onstatechange?.()
  }

  loseDevice(): void {
    this.count()
    this.hasDevice = false
  }

  /** 30 s of silence have passed. */
  fallSilent(): void {
    this.count()
    this.hasStandIn = true
  }

  play(peak: number, when: number): void {
    if (peak === 0) return
    this.count()
    this.hasStandIn = false
    if (peak < AUDIBLE) return
    this.sounds.push(when)
    if (this.state === 'running' && this.hasDevice) this.tv.heard += 1
  }

  private count(): void {
    const now = Date.now()
    if (now < this.countedAt) return
    const isDriven = this.hasDevice || this.hasStandIn
    if (this.state === 'running' && isDriven) {
      this.seconds += (now - this.countedAt) / 1000
    }
    this.countedAt = now
  }

  private assertOpen(): void {
    if (this.state === 'closed') throw new Error('AudioContext is closed')
  }

  createGain(): FakeNode {
    this.assertOpen()
    return new FakeNode(this)
  }
  createOscillator = this.createGain
  createBiquadFilter = this.createGain
  createDynamicsCompressor = this.createGain
  createConvolver = this.createGain
  createBufferSource = this.createGain
  createBuffer(channels: number, length: number): FakeBuffer {
    return new FakeBuffer(channels, length)
  }
}

/** One TV: its browser's rules, its speakers, and every context of the page. */
export class FakeTv {
  readonly contexts: FakeAudioContext[] = []
  /** Whether the browser lets sound start without a press. */
  isAutoplayOn = true
  isDeviceFree = true
  /** How long the audio device of a new context takes to open. */
  openingMs = 0
  /** Sounds that came out of the speakers. */
  heard = 0
  private isPressed = false

  get context(): FakeAudioContext {
    return this.contexts[this.contexts.length - 1] as FakeAudioContext
  }

  letsStart(): boolean {
    return this.isAutoplayOn || this.isPressed
  }

  press(handler: () => void): void {
    this.isPressed = true
    handler()
    this.isPressed = false
  }

  /** Another app takes the speakers. The contexts that had them aren't told,
   * and don't get them back. */
  takeSpeakers(): void {
    this.isDeviceFree = false
    for (const context of this.contexts) context.loseDevice()
  }
}

/** What `new AudioContext()` makes in a page on this TV. */
export function audioContextOf(tv: FakeTv): new () => FakeAudioContext {
  return class extends FakeAudioContext {
    constructor() {
      super(tv)
    }
  }
}
