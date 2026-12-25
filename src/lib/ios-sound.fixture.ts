// ============================================================
// An iPhone's sound, for tests: one output under every clock
// ============================================================
//
// A browser and the iOS simulator both play on where an iPhone goes silent,
// so the suites that keep the app's sound alive run on this instead. It is
// the iPhone the owner's audio record of 24 Dec 2026 shows (iOS 27), read
// beside WebKit's own source:
//
//   - every AudioContext of a rate shares ONE output. It starts for real as
//     the first of them comes in and stops as the last goes out. A clock that
//     joins one already started changes nothing about it. WebKit lets the
//     output go, and builds another, only once every one of them is closed,
//     those at rest included;
//   - iOS lets that output run only while the page may make sound. It may
//     from a moment after something sounds (an element that is not muted, a
//     microphone, a clock that can be heard) until TAIL_MS after the last of
//     it, and no longer once the app was put to sleep, which happens behind
//     another app as soon as it may not;
//   - started without that, the output says it runs and does not: its clocks
//     are 'running', and their time stands, whatever joins them later;
//   - the page's first sound waits until iOS turns its audio session on,
//     which can take a second, and everything asked for meanwhile waits in the
//     same line. Clocks let in from it as the page's element is, and not after
//     it was heard, run and are not heard: their time moves, in silence (the
//     record of 25 Dec 2026, 1 ms after the session came on, where the starts
//     that were heard came 100 ms after it and more);
//   - WebKit starts a clock by itself, a moment after it is made;
//   - WebKit stops a page's clocks behind another app ('interrupted'), and
//     starts them again on the way back, unless the page itself had them
//     rest.
//
// The records' real starts of the output are the first tests of
// output-keeper.test.ts: this phone answers each of them as the owner's did.
// What ends that silence on a real phone is not known. Here only another
// start of the output does.
// Time is Vitest's fake timers', `performance` included.

import { vi } from 'vitest'

/** How long after the last sound iOS lets the page make another. */
export const TAIL_MS = 10_000
/** How long after something starts to sound the page may. */
const GRANT_MS = 20
/** An element's play(), asked, to its sound. */
const ELEMENT_START_MS = 20
/** A clock's resume or suspend, asked, to its state. */
const CONTROL_MS = 5
interface Output {
  readonly clocks: Set<FakeClock>
  /** Its clocks' time moves. */
  alive: boolean
  /** And what they play is heard. */
  heard: boolean
  /** Past help: it stands however it is started. */
  broken: boolean
}

type Sounding = object & { readonly muted?: boolean }

const later = async (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms)
  })

/** Any node: whatever is asked of it is there, and does nothing. */
function anyNode(clock: FakeClock): unknown {
  const params = new Map<string, unknown>()
  const methods = new Map<string, unknown>()
  const values: Record<string, unknown> = {
    fftSize: 2048,
    frequencyBinCount: 1024,
    context: clock,
  }
  const param = {
    value: 0,
    setValueAtTime: () => param,
    linearRampToValueAtTime: () => param,
    exponentialRampToValueAtTime: () => param,
    setTargetAtTime: () => param,
    cancelScheduledValues: () => param,
    cancelAndHoldAtTime: () => param,
  }
  const PARAMS =
    /^(gain|frequency|detune|Q|delayTime|playbackRate|pan|threshold|knee|ratio|attack|release|offset)$/
  return new Proxy(values, {
    get(target, name) {
      if (typeof name !== 'string') return undefined
      if (name in target) return target[name]
      if (PARAMS.test(name)) {
        if (!params.has(name)) params.set(name, { ...param })
        return params.get(name)
      }
      if (name === 'connect') return (to: unknown) => to
      if (name === 'then') return undefined
      if (!methods.has(name)) methods.set(name, () => undefined)
      return methods.get(name)
    },
    set(target, name, value) {
      target[String(name)] = value
      return true
    },
  })
}

export class FakeClock extends EventTarget {
  state = 'suspended'
  /** Its sound can be heard, for what iOS lets the page do. */
  loud = false
  /** The page had it rest: WebKit leaves it so. */
  byPage = false
  readonly sampleRate: number
  readonly baseLatency = 0.003
  readonly outputLatency = 0
  readonly destination: unknown
  private ran = 0
  private joinedAt: number | null = null
  private started = false
  private ranBefore = false
  private queue: Promise<void> = Promise.resolve()

  constructor(
    readonly phone: FakePhone,
    options: { sampleRate?: number } = {},
  ) {
    super()
    this.sampleRate = options.sampleRate ?? 48_000
    this.destination = anyNode(this)
    phone.clocks.push(this)
    setTimeout(() => {
      this.startByItself()
    }, 0)
  }

  get currentTime(): number {
    return this.ran + this.sinceJoined()
  }

  /** Whether its output really runs now, which no page can ask. */
  get sounds(): boolean {
    return this.joinedAt !== null && this.phone.output(this.sampleRate).alive
  }

  /** Whether the owner hears what it plays, which its time does not say. */
  get heard(): boolean {
    return this.sounds && this.phone.output(this.sampleRate).heard
  }

  resume(): Promise<void> {
    if (this.state === 'closed') {
      return Promise.reject(new DOMException('closed', 'InvalidStateError'))
    }
    this.byPage = false
    this.started = true
    return this.control(() => {
      // Closed meanwhile: asked right after close(), as WebKit answers it.
      if (this.state === 'closed') {
        throw new DOMException('closed', 'InvalidStateError')
      }
      if (this.byPage || this.state === 'running') return
      if (!this.phone.visible && !this.phone.playsBehind) return
      this.comeIn()
    }, this.starts(this.phone.startsIn))
  }

  suspend(): Promise<void> {
    if (this.state === 'closed') {
      return Promise.reject(new DOMException('closed', 'InvalidStateError'))
    }
    this.byPage = true
    return this.control(() => {
      if (!this.byPage || this.state !== 'running') return
      this.goOut('suspended')
    })
  }

  close(): Promise<void> {
    if (this.state === 'closed') {
      return Promise.reject(new DOMException('closed', 'InvalidStateError'))
    }
    return this.control(
      () => {
        if (this.state !== 'closed') this.goOut('closed')
        this.phone.letGo(this.sampleRate)
      },
      async () => later(this.phone.closesIn),
    )
  }

  // The first node starts it at once, where nothing has yet.
  createGain = (): unknown => this.node()
  createOscillator = (): unknown => this.node()
  createBufferSource = (): unknown => this.node()
  createAnalyser = (): unknown => this.node()
  createDynamicsCompressor = (): unknown => this.node()
  createWaveShaper = (): unknown => this.node()
  createBiquadFilter = (): unknown => this.node()
  createConvolver = (): unknown => this.node()
  createDelay = (): unknown => this.node()
  createStereoPanner = (): unknown => this.node()
  createMediaStreamSource = (): unknown => this.node()
  createMediaStreamDestination = (): unknown => this.node()
  createMediaElementSource = (): unknown => this.node()
  createPeriodicWave = (): unknown => ({})
  createBuffer = (channels: number, length: number, rate: number): unknown => {
    const data = Array.from(
      { length: channels },
      () => new Float32Array(length),
    )
    return {
      numberOfChannels: channels,
      length,
      sampleRate: rate,
      duration: length / rate,
      getChannelData: (channel: number) => data[channel],
      copyToChannel: () => undefined,
    }
  }

  /** The system stopping it, as the app goes or for a call: one at rest says
   *  so too. */
  interrupt(): void {
    if (this.state === 'closed' || this.state === 'interrupted') return
    if (!this.started) return
    this.ranBefore = this.state === 'running'
    if (this.ranBefore) this.goOut('interrupted')
    else this.goes('interrupted')
  }
  /** Behind it no longer: at rest, and started again if it ran, unless the
   *  page said so meanwhile, or the call ended without a word to go on. */
  release(goOn = true): void {
    if (this.state !== 'interrupted') return
    this.goes('suspended')
    if (goOn && this.ranBefore && !this.byPage) this.comeIn()
  }

  /** The output stops under it: it stands where it is, and says 'running'. */
  stand(): void {
    if (this.joinedAt === null) return
    this.ran += this.sinceJoined()
    this.joinedAt = performance.now()
  }

  private node(): unknown {
    this.startByItself()
    return anyNode(this)
  }

  /** WebKit's lazyInitialize(): a task after the constructor, or sooner. */
  private startByItself(): void {
    if (this.started || this.byPage || !this.phone.visible) return
    this.started = true
    void this.control(() => {
      if (!this.byPage && this.state === 'suspended' && this.phone.visible) {
        this.comeIn()
      }
    }, this.starts())
  }

  private sinceJoined(): number {
    if (!this.sounds || this.joinedAt === null) return 0
    return (performance.now() - this.joinedAt) / 1000
  }

  private comeIn(): void {
    this.phone.join(this)
    this.joinedAt = performance.now()
    this.goes('running')
  }

  private goOut(state: string): void {
    this.ran += this.sinceJoined()
    this.joinedAt = null
    this.phone.leaveOutput(this)
    this.goes(state)
  }

  private goes(state: string): void {
    if (this.state === state) return
    this.state = state
    this.dispatchEvent(new Event('statechange'))
  }

  /** What a start waits for: a moment, and the audio session. */
  private starts(ms = CONTROL_MS): () => Promise<void> {
    return async () => {
      await later(ms)
      await this.phone.sessionOn()
    }
  }

  /** Asked one after the other, each a moment later, as WebKit answers. */
  private control(
    run: () => void,
    waits: () => Promise<void> = async () => later(CONTROL_MS),
  ): Promise<void> {
    const done = this.queue.then(waits).then(run)
    this.queue = done.catch(() => undefined)
    return done
  }
}

export class FakePhone {
  visible = true
  /** The app may start sound behind another app: its lock screen's play. */
  playsBehind = false
  /** A clock's resume, asked, to its state: long with a speaker asleep. */
  startsIn = CONTROL_MS
  /** A clock's close(), asked, to its state. */
  closesIn = CONTROL_MS
  /** What iOS takes to turn the page's audio session on, the next time. */
  sessionTakes = 0
  readonly clocks: FakeClock[] = []
  /** Every element played, by its source, for what a test asks of it. */
  readonly played: string[] = []
  private readonly sounding = new Set<Sounding>()
  private readonly outputs = new Map<number, Output>()
  private mayFrom: number | null = null
  private lastHeard = Number.NEGATIVE_INFINITY
  private sleep: ReturnType<typeof setTimeout> | undefined
  /** Each element's last play(), until a pause() takes it back. */
  private readonly plays = new Map<Sounding, symbol>()
  private turningOn: Promise<void> | null = null
  private sessionOnAt = Number.NEGATIVE_INFINITY

  /** Whether iOS lets the page make sound, now. */
  get may(): boolean {
    const at = performance.now()
    if (this.mayFrom === null || at < this.mayFrom) return false
    return this.heard() || at - this.lastHeard <= TAIL_MS
  }

  output(rate: number): Output {
    let output = this.outputs.get(rate)
    if (output === undefined) {
      output = { clocks: new Set(), alive: false, heard: false, broken: false }
      this.outputs.set(rate, output)
    }
    return output
  }

  /** iOS turns the audio session on: whatever is to start waits for it, and
   *  all of it is let in at once. */
  async sessionOn(): Promise<void> {
    if (this.sessionTakes === 0) return
    this.turningOn ??= later(this.sessionTakes).then(() => {
      this.sessionTakes = 0
      this.turningOn = null
      this.sessionOnAt = performance.now()
    })
    return this.turningOn
  }

  join(clock: FakeClock): void {
    const output = this.output(clock.sampleRate)
    // The one moment that decides it, for every clock to come.
    if (output.clocks.size === 0) {
      const justOn =
        performance.now() - this.sessionOnAt < ELEMENT_START_MS + GRANT_MS
      output.heard = this.may && !output.broken
      output.alive = output.heard || (justOn && !output.broken)
    }
    output.clocks.add(clock)
    if (clock.loud && output.alive) this.begin(clock)
  }

  leaveOutput(clock: FakeClock): void {
    this.output(clock.sampleRate).clocks.delete(clock)
    this.end(clock)
  }

  /** A clock was closed: with the last of its rate, the output goes. */
  letGo(rate: number): void {
    const left = this.clocks.some(
      (clock) => clock.sampleRate === rate && clock.state !== 'closed',
    )
    if (!left) this.outputs.delete(rate)
  }

  /** The output dies under the clocks that run on it. */
  kill(rate = 48_000): void {
    const output = this.output(rate)
    for (const clock of output.clocks) clock.stand()
    output.alive = false
  }

  /** And no start brings it back: only another output plays. */
  wreck(rate = 48_000): void {
    this.kill(rate)
    this.output(rate).broken = true
  }

  /** Something the page plays starts to sound. */
  begin(what: Sounding): void {
    const at = performance.now()
    const lapsed = !this.heard() && at - this.lastHeard > TAIL_MS
    this.sounding.add(what)
    if (this.mayFrom === null || lapsed) this.mayFrom = at + GRANT_MS
  }

  end(what: Sounding): void {
    if (this.sounding.delete(what) && !this.heard()) {
      this.lastHeard = performance.now()
    }
  }

  /** The microphone opens (true) or closes. */
  readonly microphone = {}
  capture(on: boolean): void {
    if (on) this.begin(this.microphone)
    else this.end(this.microphone)
  }

  /** An element's play(), for `seconds`. */
  async play(element: Sounding, seconds: number): Promise<void> {
    const mine = Symbol('play')
    this.plays.set(element, mine)
    await this.sessionOn()
    await later(ELEMENT_START_MS)
    if (this.plays.get(element) !== mine) {
      // Paused before it was heard, or played once more.
      if (this.plays.has(element)) return
      throw new DOMException('Paused before it played.', 'AbortError')
    }
    if (element.muted === true) return
    this.begin(element)
    setTimeout(() => {
      this.end(element)
      if (element instanceof EventTarget) {
        element.dispatchEvent(new Event('ended'))
      }
    }, seconds * 1000)
  }

  /** And its pause(), which a play() not heard yet hears of. */
  pause(element: Sounding): void {
    this.plays.delete(element)
    this.end(element)
  }

  /** The app goes behind another one. */
  leave(): void {
    this.visible = false
    if (!this.playsBehind) {
      for (const clock of [...this.clocks]) clock.interrupt()
    }
    this.tell('hidden')
    this.sleepWhenQuiet()
  }

  /** And comes back in front. */
  comeBack(): void {
    clearTimeout(this.sleep)
    this.visible = true
    for (const clock of [...this.clocks]) clock.release()
    this.tell('visible')
  }

  /** A tap, as the document hears one. */
  tap(): void {
    for (const type of ['pointerdown', 'pointerup', 'touchend', 'click']) {
      document.dispatchEvent(new Event(type, { bubbles: true }))
    }
  }

  private heard(): boolean {
    return [...this.sounding].some((what) => what.muted !== true)
  }

  /** iOS puts the app to sleep once it may make no sound. */
  private sleepWhenQuiet(): void {
    if (this.visible) return
    if (!this.may) {
      this.mayFrom = null
      return
    }
    this.sleep = setTimeout(
      () => {
        this.sleepWhenQuiet()
      },
      this.heard() ? 100 : TAIL_MS - (performance.now() - this.lastHeard) + 1,
    )
  }

  private tell(state: DocumentVisibilityState): void {
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => state,
    })
    document.dispatchEvent(new Event('visibilitychange'))
  }
}

/** The length of a WAV made by the page, in its object URL. */
const URL_SECONDS = /^blob:([\d.]+)s$/

/**
 * A phone in the page's place: its AudioContext, its elements and its
 * visibility. `vi.useFakeTimers` with `performance` first; `vi.unstubAllGlobals`
 * and `vi.restoreAllMocks` put the page back.
 */
export function usePhone(): FakePhone {
  const phone = new FakePhone()
  vi.stubGlobal(
    'AudioContext',
    class extends FakeClock {
      constructor(options?: { sampleRate?: number }) {
        super(phone, options)
      }
    },
  )
  vi.stubGlobal('webkitAudioContext', undefined)
  URL.createObjectURL = (blob: Blob | MediaSource) =>
    // 16 bits at 8 kHz after a 44 byte header, as audio-unlock.ts makes it.
    `blob:${blob instanceof Blob ? (blob.size - 44) / 16_000 : 0}s`
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(
    async function play(this: HTMLMediaElement) {
      phone.played.push(this.src)
      return phone.play(this, Number(URL_SECONDS.exec(this.src)?.[1] ?? 1))
    },
  )
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(
    function pause(this: HTMLMediaElement) {
      phone.pause(this)
    },
  )
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    get: () => 'visible',
  })
  return phone
}

/** The clocks a test runs on: everything but the microtasks. */
export const PHONE_TIMERS = {
  toFake: [
    'setTimeout',
    'clearTimeout',
    'setInterval',
    'clearInterval',
    'Date',
    'performance',
  ] as const,
}
