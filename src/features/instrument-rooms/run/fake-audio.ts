// ============================================================
// A stand-in for the browser's audio, for the rooms' own tests
// ============================================================
//
// It has the clock and the nodes the rooms use, and writes down when each
// source starts. The clock follows vitest's fake timers, so a test that lets
// a second pass hears a second of the song.

export interface StartedSource {
  readonly kind: 'tone' | 'sample'
  readonly at: number
  readonly pitch: number
}

class FakeParam {
  value = 1
  setValueAtTime(value: number): this {
    this.value = value
    return this
  }
  linearRampToValueAtTime(value: number): this {
    this.value = value
    return this
  }
  exponentialRampToValueAtTime(): this {
    return this
  }
  setTargetAtTime(): this {
    return this
  }
  cancelScheduledValues(): this {
    return this
  }
}

export class FakeAudio {
  readonly started: StartedSource[] = []
  readonly destination = this.node()
  readonly sampleRate = 48_000
  readonly baseLatency = 0
  state: AudioContextState = 'suspended'
  private readonly from = Date.now()

  get currentTime(): number {
    return this.state === 'running' ? (Date.now() - this.from) / 1000 : 0
  }

  resume(): Promise<void> {
    this.state = 'running'
    return Promise.resolve()
  }

  close(): Promise<void> {
    this.state = 'closed'
    return Promise.resolve()
  }

  addEventListener(): void {}
  removeEventListener(): void {}

  private node(): Record<string, unknown> {
    const params = new Map<string, FakeParam>()
    const own: Record<string, unknown> = { context: this }
    return new Proxy(own, {
      get: (target, key: string) => {
        if (key in target) return target[key]
        if (['connect', 'disconnect', 'stop'].includes(key))
          return () => undefined
        if (key === 'then') return undefined
        if (!params.has(key)) params.set(key, new FakeParam())
        return params.get(key)
      },
    })
  }

  private source(kind: StartedSource['kind']): Record<string, unknown> {
    const node = this.node()
    node.start = (at = 0) => {
      const pitch = kind === 'tone' ? (node.frequency as FakeParam).value : 0
      this.started.push({ kind, at, pitch })
    }
    node.addEventListener = () => undefined
    return node
  }

  /** The gains made, in order: a run's own comes first. */
  readonly gains: { readonly gain: { value: number } }[] = []
  createGain = (): unknown => {
    const node = this.node()
    this.gains.push(node as unknown as (typeof this.gains)[number])
    return node
  }
  createBiquadFilter = (): unknown => this.node()
  createStereoPanner = (): unknown => this.node()
  createDynamicsCompressor = (): unknown => this.node()
  createWaveShaper = (): unknown => this.node()
  createOscillator = (): unknown => this.source('tone')
  createBufferSource = (): unknown => this.source('sample')
  createPeriodicWave = (): unknown => ({})
  createBuffer = (channels: number, length: number): unknown => ({
    length,
    numberOfChannels: channels,
    getChannelData: () => new Float32Array(length),
  })
}
