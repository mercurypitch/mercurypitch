// The key shift graph routes each bus through the shifter, or straight past it.
import type { Mock } from 'vitest'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PRESS_LEAD_SECS } from '@/lib/audio-press-lead'
import { PlayedGain } from '@/tests/helpers/played-gain'
import { seeded } from '@/tests/helpers/seeded'
import type { KeyShiftGraph, KeyShiftState } from './key-shift-graph'
import { createKeyShiftGraph } from './key-shift-graph'
import type { PitchShifter, PitchShifterOptions } from './pitch-shift-node'

// ── Stateful fakes: nodes remember their edges, params their automation ──

type ParamEvent =
  | ['set', number, number]
  | ['ramp', number, number]
  | ['cancel', number]

class FakeParam {
  readonly events: ParamEvent[] = []
  constructor(public value: number) {}
  setValueAtTime(value: number, time: number) {
    this.events.push(['set', value, time])
    return this
  }
  linearRampToValueAtTime(value: number, time: number) {
    this.events.push(['ramp', value, time])
    return this
  }
  cancelScheduledValues(time: number) {
    this.events.push(['cancel', time])
    return this
  }
  /** The value the automation settles on once every event has run. */
  settled(): number {
    let value = this.value
    for (const event of this.events) if (event[0] !== 'cancel') value = event[1]
    return value
  }
}

class FakeNode {
  readonly outputs = new Set<FakeNode>()
  constructor(readonly name: string) {}
  connect(target: FakeNode) {
    this.outputs.add(target)
    return target
  }
  disconnect(target?: FakeNode) {
    if (target === undefined) {
      this.outputs.clear()
      return
    }
    // A real node throws InvalidAccessError here; the graph must not.
    if (!this.outputs.has(target))
      throw new Error(`${this.name} is not connected to ${target.name}`)
    this.outputs.delete(target)
  }
}

class FakeGain extends FakeNode {
  readonly gain = new FakeParam(1)
}

class FakeDelay extends FakeNode {
  readonly delayTime = new FakeParam(0)
  channelCount = 2
  channelCountMode: ChannelCountMode = 'max'
  constructor(readonly maxDelayTime: number) {
    super('delay')
  }
}

interface FakeContext {
  currentTime: number
  readonly gains: FakeGain[]
  readonly delays: FakeDelay[]
  readonly audioWorklet: { addModule: () => Promise<void> }
  createGain(): FakeGain
  createDelay(max: number): FakeDelay
}

function fakeContext(): FakeContext {
  const gains: FakeGain[] = []
  const delays: FakeDelay[] = []
  return {
    currentTime: 10,
    gains,
    delays,
    audioWorklet: { addModule: () => Promise.resolve() },
    createGain() {
      const gain = new FakeGain(`gain${gains.length}`)
      gains.push(gain)
      return gain
    },
    createDelay(max: number) {
      const delay = new FakeDelay(max)
      delays.push(delay)
      return delay
    },
  }
}

interface FakeShifter extends PitchShifter {
  readonly fakeNode: FakeNode
  readonly options: PitchShifterOptions
  readonly semitones: number[]
  readonly dispose: Mock<() => void>
}

const LATENCY = 0.12
/** The end of 15 ms down or up that a press at `at` asked for. */
const dippedAt = (at: number) => at + PRESS_LEAD_SECS + 0.015

function fakeFactory() {
  const made: FakeShifter[] = []
  const create = vi.fn(
    (_ctx: BaseAudioContext, options: PitchShifterOptions) => {
      const fakeNode = new FakeNode(
        options.formantCompensation ? 'vocal-shifter' : 'pitched-shifter',
      )
      const semitones: number[] = []
      const shifter: FakeShifter = {
        fakeNode,
        node: fakeNode as unknown as AudioNode,
        latencySec: LATENCY,
        options,
        semitones,
        setSemitones: (value: number) => {
          semitones.push(value)
        },
        dispose: vi.fn<() => void>(),
      }
      made.push(shifter)
      return Promise.resolve(shifter as PitchShifter)
    },
  )
  const byBus = (formant: boolean) => {
    const found = made.find((s) => s.options.formantCompensation === formant)
    if (found === undefined) throw new Error('shifter was never made')
    return found
  }
  return {
    create,
    made,
    pitched: () => byBus(false),
    vocal: () => byBus(true),
  }
}

// ── Topology helpers ──

function reaches(from: FakeNode, to: FakeNode, seen = new Set<FakeNode>()) {
  if (from === to) return true
  if (seen.has(from)) return false
  seen.add(from)
  for (const next of from.outputs) if (reaches(next, to, seen)) return true
  return false
}

function passesThrough(from: FakeNode, via: FakeNode, to: FakeNode) {
  return reaches(from, via) && reaches(via, to)
}

const still = (semitones: number, vocalAudible = true): KeyShiftState => ({
  semitones,
  vocalAudible,
  playing: false,
})

describe('stem key graph', () => {
  let ctx: FakeContext
  let destination: FakeNode
  let factory: ReturnType<typeof fakeFactory>
  let onError: Mock<(error: unknown) => void>
  let graph: KeyShiftGraph

  const bus = (name: 'pitched' | 'vocal' | 'unpitched') =>
    graph.input(name) as unknown as FakeNode
  const output = () => {
    const out = ctx.gains.find((gain) => gain.outputs.has(destination))
    if (out === undefined) throw new Error('nothing reaches the destination')
    return out
  }

  beforeEach(() => {
    vi.stubGlobal('AudioWorkletNode', vi.fn())
    ctx = fakeContext()
    destination = new FakeNode('destination')
    factory = fakeFactory()
    onError = vi.fn<(error: unknown) => void>()
    graph = createKeyShiftGraph(
      ctx as unknown as AudioContext,
      destination as unknown as AudioNode,
      { preset: 'default', onError, createShifter: factory.create },
    )
  })

  afterEach(() => {
    graph.dispose()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('starts bypassed: every bus goes straight to the output, with no latency', () => {
    for (const name of ['pitched', 'vocal', 'unpitched'] as const)
      expect(bus(name).outputs).toEqual(new Set([output()]))
    expect(graph.latencySec()).toBe(0)
    expect(graph.available()).toBe(true)
    expect(factory.create).not.toHaveBeenCalled()
  })

  it('shifts the pitched bus, parks a silent vocal and delays drums by the latency', async () => {
    await graph.apply(still(2, false))

    const pitched = factory.pitched()
    expect(passesThrough(bus('pitched'), pitched.fakeNode, output())).toBe(true)
    expect(bus('pitched').outputs.has(output())).toBe(false)
    expect(pitched.semitones.at(-1)).toBe(2)
    expect(reaches(bus('vocal'), output())).toBe(false)
    expect(ctx.delays[0].delayTime.value).toBe(LATENCY)
    expect(passesThrough(bus('unpitched'), ctx.delays[0], output())).toBe(true)
    expect(graph.latencySec()).toBe(LATENCY)
  })

  it('holds the drums at two channels ahead of their delay, so a stereo stem plays its last milliseconds when the song ends', async () => {
    // Arrange
    await graph.apply(still(2))
    const [delay, hold] = ctx.delays

    // Act: back to the bypass and shifted again, which re-routes the drums.
    await graph.apply(still(0))
    await graph.apply(still(3))

    // Assert
    expect(ctx.delays).toHaveLength(2)
    expect(bus('unpitched').outputs).toEqual(new Set([hold]))
    expect(hold.outputs).toEqual(new Set([delay]))
    expect(delay.outputs).toEqual(new Set([output()]))
    expect(hold.delayTime.value).toBe(0)
    expect([hold.channelCount, hold.channelCountMode]).toEqual([2, 'explicit'])
    // Enabled for as long as the delay can hold anything.
    expect(hold.maxDelayTime).toBeGreaterThanOrEqual(delay.maxDelayTime)
  })

  it('makes the guide vocal shifter with formant compensation', async () => {
    await graph.apply(still(-3, true))

    const vocal = factory.vocal()
    expect(vocal.options).toMatchObject({
      formantCompensation: true,
      formantBaseHz: 0,
      preset: 'default',
    })
    expect(factory.pitched().options).toMatchObject({
      formantCompensation: false,
      preset: 'default',
    })
    expect(passesThrough(bus('vocal'), vocal.fakeNode, output())).toBe(true)
    expect(vocal.semitones.at(-1)).toBe(-3)
  })

  it('goes back to the bypass at 0 without making new shifters', async () => {
    await graph.apply(still(2))
    await graph.apply(still(0))

    for (const name of ['pitched', 'vocal', 'unpitched'] as const)
      expect(bus(name).outputs).toEqual(new Set([output()]))
    expect(graph.latencySec()).toBe(0)

    await graph.apply(still(1))
    expect(factory.create).toHaveBeenCalledTimes(2)
  })

  it('reports the shift the audio is under right now', async () => {
    expect(graph.shiftSemitones()).toBe(0)

    await graph.apply(still(2.5))
    expect(graph.shiftSemitones()).toBe(2.5)

    await graph.apply(still(0))
    expect(graph.shiftSemitones()).toBe(0)
  })

  it('moves the shift in place while already shifted', async () => {
    await graph.apply(still(2))
    const eventsBefore = output().gain.events.length

    await graph.apply({ semitones: -1, vocalAudible: true, playing: true })

    expect(factory.pitched().semitones.at(-1)).toBe(-1)
    expect(factory.vocal().semitones.at(-1)).toBe(-1)
    expect(output().gain.events.length).toBe(eventsBefore)
    expect(factory.create).toHaveBeenCalledTimes(2)
  })

  it('settles on the latest request when several arrive at once', async () => {
    void graph.apply(still(2))
    void graph.apply(still(4))
    await graph.apply(still(3))

    expect(factory.create).toHaveBeenCalledTimes(2)
    expect(factory.pitched().semitones.at(-1)).toBe(3)
    expect(graph.latencySec()).toBe(LATENCY)
  })

  it('dips the output around a re-route while playing, then comes back up', async () => {
    vi.useFakeTimers()
    const playing: KeyShiftState = {
      semitones: 2,
      vocalAudible: true,
      playing: true,
    }

    const applied = graph.apply(playing)
    await vi.advanceTimersByTimeAsync(0)

    // Still on the old route while the gain ramps down.
    expect(bus('pitched').outputs.has(output())).toBe(true)
    expect(output().gain.events).toContainEqual(['ramp', 0, dippedAt(10)])

    ctx.currentTime = 10.07
    await vi.advanceTimersByTimeAsync(70)
    await applied

    expect(bus('pitched').outputs.has(output())).toBe(false)
    const last = output().gain.events.at(-1)
    expect(last?.[0]).toBe('ramp')
    expect(last?.[1]).toBe(1)
    // Held silent until the shifter's first fresh output, then 15 ms up.
    expect(last?.[2]).toBeCloseTo(dippedAt(10.07) + LATENCY, 6)
    expect(output().gain.settled()).toBe(1)
  })

  // A pause fades the stems upstream of the shifter, which plays on for its
  // latency after them. A re-route in that tail (the key back to 0 straight
  // after Pause, or a playlist's next entry) cut the tail off at its level.
  it('still dips a re-route that comes straight after a pause', async () => {
    await graph.apply({ semitones: 2, vocalAudible: true, playing: true })
    ctx.currentTime = 11
    await graph.apply(still(2))
    vi.useFakeTimers()

    const applied = graph.apply(still(0))
    await vi.advanceTimersByTimeAsync(0)
    // Still shifted while the gain ramps down.
    expect(bus('pitched').outputs.has(output())).toBe(false)
    expect(output().gain.events.at(-1)).toEqual(['ramp', 0, dippedAt(11)])

    ctx.currentTime = 11.07
    await vi.advanceTimersByTimeAsync(70)
    await applied

    expect(bus('pitched').outputs).toEqual(new Set([output()]))
    expect(output().gain.settled()).toBe(1)
  })

  it('re-routes at once once the pause has played out', async () => {
    await graph.apply({ semitones: 2, vocalAudible: true, playing: true })
    await graph.apply(still(2))
    ctx.currentTime = 11

    await graph.apply(still(0))

    expect(bus('pitched').outputs).toEqual(new Set([output()]))
    expect(output().gain.events).not.toContainEqual(['ramp', 0, dippedAt(11)])
  })

  it('holds a returning guide vocal silent until the shifter has flushed', async () => {
    await graph.apply(still(2, false))
    ctx.currentTime = 20

    await graph.apply(still(2, true))

    const vocal = factory.vocal()
    expect(passesThrough(bus('vocal'), vocal.fakeNode, output())).toBe(true)
    const vocalOut = [...vocal.fakeNode.outputs][0] as FakeGain
    expect(vocalOut.gain.events).toContainEqual(['set', 0, 20])
    const [kind, level, at] = vocalOut.gain.events.at(-1)!
    expect([kind, level]).toEqual(['ramp', 1])
    expect(at).toBeCloseTo(dippedAt(20) + LATENCY, 6)
  })

  it('keeps the original key when the engine will not load, and says so once', async () => {
    const failing = vi.fn(() => Promise.reject(new Error('no wasm')))
    graph.dispose()
    graph = createKeyShiftGraph(
      ctx as unknown as AudioContext,
      destination as unknown as AudioNode,
      { preset: 'default', onError, createShifter: failing },
    )

    await graph.apply(still(3))
    await graph.apply(still(-2))

    for (const name of ['pitched', 'vocal', 'unpitched'] as const)
      expect(bus(name).outputs).toEqual(new Set([output()]))
    expect(graph.available()).toBe(false)
    expect(graph.latencySec()).toBe(0)
    expect(graph.shiftSemitones()).toBe(0)
    expect(onError).toHaveBeenCalledTimes(1)
    expect(failing).toHaveBeenCalledTimes(2)
  })

  it('is unavailable from the start without AudioWorklet', async () => {
    vi.stubGlobal('AudioWorkletNode', undefined)
    graph.dispose()
    graph = createKeyShiftGraph(
      ctx as unknown as AudioContext,
      destination as unknown as AudioNode,
      { preset: 'default', onError, createShifter: factory.create },
    )

    expect(graph.available()).toBe(false)
    await graph.apply(still(2))
    expect(factory.create).not.toHaveBeenCalled()
    expect(bus('pitched').outputs).toEqual(new Set([output()]))
  })

  // ── Drums left out of the key, at a speed other than 1x ──
  //
  // A speed is a playbackRate, which moves every stem's pitch. The pitched
  // shifter undoes that along with the key; drums kept out of the key went
  // through the latency delay alone, so at 0.75x they played five semitones
  // low. They get the speed's correction and nothing else.

  /** The shift that undoes 0.75x: about +4.98. */
  const SLOWER = -12 * Math.log2(0.75)

  const atSpeed = (
    semitones: number,
    unpitchedSemitones: number,
    playing = false,
  ): KeyShiftState => ({
    semitones,
    unpitchedSemitones,
    vocalAudible: true,
    playing,
  })

  /** The third shifter, made for the drums after the pitched and the vocal. */
  const drums = () => {
    const made = factory.made[2]
    if (made === undefined) throw new Error('no drum shifter was made')
    return made
  }

  it('gives drums left out of the key the speed correction alone', async () => {
    await graph.apply(atSpeed(2 + SLOWER, SLOWER))

    expect(factory.made).toHaveLength(3)
    expect(drums().options).toMatchObject({
      formantCompensation: false,
      preset: 'default',
    })
    expect(passesThrough(bus('unpitched'), drums().fakeNode, output())).toBe(
      true,
    )
    expect(reaches(bus('unpitched'), factory.pitched().fakeNode)).toBe(false)
    expect(drums().semitones.at(-1)).toBeCloseTo(SLOWER, 9)
    expect(factory.pitched().semitones.at(-1)).toBeCloseTo(2 + SLOWER, 9)
  })

  it('sends the drums through the pitched shifter when only the speed moves', async () => {
    await graph.apply(atSpeed(SLOWER, SLOWER))

    expect(factory.made).toHaveLength(2)
    expect(
      passesThrough(bus('unpitched'), factory.pitched().fakeNode, output()),
    ).toBe(true)
    expect(reaches(bus('unpitched'), ctx.delays[0])).toBe(false)
  })

  it('puts the drums back on the delay at 1x', async () => {
    await graph.apply(atSpeed(2 + SLOWER, SLOWER))

    await graph.apply(atSpeed(2, 0))

    expect(passesThrough(bus('unpitched'), ctx.delays[0], output())).toBe(true)
    expect(reaches(bus('unpitched'), drums().fakeNode)).toBe(false)
  })

  it('moves the drum shift in place when the speed changes again', async () => {
    await graph.apply(atSpeed(2 + SLOWER, SLOWER, true))
    const eventsBefore = output().gain.events.length

    await graph.apply(atSpeed(2 + 12, 12, true))

    expect(drums().semitones.at(-1)).toBe(12)
    expect(factory.pitched().semitones.at(-1)).toBe(14)
    expect(output().gain.events.length).toBe(eventsBefore)
    expect(factory.made).toHaveLength(3)
  })

  it('dips the output while the drums change their path during play', async () => {
    await graph.apply(atSpeed(SLOWER, SLOWER))
    ctx.currentTime = 11
    vi.useFakeTimers()

    const applied = graph.apply(atSpeed(2 + SLOWER, SLOWER, true))
    await vi.advanceTimersByTimeAsync(0)
    // Still on the old path while the gain ramps down.
    expect(reaches(bus('unpitched'), factory.pitched().fakeNode)).toBe(true)
    expect(output().gain.events).toContainEqual(['ramp', 0, dippedAt(11)])

    ctx.currentTime = 11.07
    await vi.advanceTimersByTimeAsync(70)
    await applied

    expect(passesThrough(bus('unpitched'), drums().fakeNode, output())).toBe(
      true,
    )
    expect(output().gain.events.at(-1)?.[2]).toBeCloseTo(
      dippedAt(11.07) + LATENCY,
      6,
    )
    expect(output().gain.settled()).toBe(1)
  })

  it('keeps the key, and the drums in time, when the drum engine will not load', async () => {
    let made = 0
    const thirdFails = vi.fn(
      (context: BaseAudioContext, options: PitchShifterOptions) => {
        made += 1
        return made === 3
          ? Promise.reject(new Error('no third engine'))
          : factory.create(context, options)
      },
    )
    graph.dispose()
    graph = createKeyShiftGraph(
      ctx as unknown as AudioContext,
      destination as unknown as AudioNode,
      { preset: 'default', onError, createShifter: thirdFails },
    )

    await graph.apply(atSpeed(2 + SLOWER, SLOWER))

    expect(graph.available()).toBe(true)
    expect(onError).not.toHaveBeenCalled()
    expect(factory.pitched().semitones.at(-1)).toBeCloseTo(2 + SLOWER, 9)
    expect(passesThrough(bus('unpitched'), ctx.delays[0], output())).toBe(true)
  })

  it('releases the drum shifter on dispose', async () => {
    await graph.apply(atSpeed(2 + SLOWER, SLOWER))

    graph.dispose()

    expect(drums().dispose).toHaveBeenCalledTimes(1)
  })

  // A song or a room left while its engine was still loading: an engine that
  // then fails belongs to nobody, and a notice about it would describe a
  // song no longer on screen.
  it('says nothing of an engine that fails after the graph was let go', async () => {
    const refusals: ((error: Error) => void)[] = []
    const late = vi.fn(
      () =>
        new Promise<PitchShifter>((_resolve, reject) => {
          refusals.push(reject)
        }),
    )
    graph.dispose()
    graph = createKeyShiftGraph(
      ctx as unknown as AudioContext,
      destination as unknown as AudioNode,
      { preset: 'default', onError, createShifter: late },
    )

    const applied = graph.apply(still(3))
    await vi.waitFor(() => {
      expect(late).toHaveBeenCalled()
    })
    graph.dispose()
    for (const refuse of refusals) refuse(new Error('no wasm'))
    await applied

    expect(onError).not.toHaveBeenCalled()
  })

  it('releases the shifters on dispose', async () => {
    await graph.apply(still(2))
    const out = output()

    graph.dispose()
    graph.dispose()

    for (const shifter of factory.made)
      expect(shifter.dispose).toHaveBeenCalledTimes(1)
    expect(out.outputs.size).toBe(0)
  })
})

// ── Heard, not scheduled ──

// What a press asks for is heard at once, a buffer later, or in Firefox when
// the press's work is done (audio-press-lead.ts). So each is played at all three.
describe.each([
  ['at once', 0],
  ['a buffer of 512 frames later', 512 / 48_000],
  ['after 35 ms of work', 0.035],
])('a change of key heard %s', (_when, lateBy) => {
  // 15 ms down or up moves a gain by 0.0014 a sample.
  const STEP = 0.003
  let clock = 10
  let graph: KeyShiftGraph
  let output: PlayedGain
  let vocalOut: PlayedGain
  /** When sound was last sent another way. */
  let rerouted = 0
  let told: [number, number | undefined][] = []

  const run = async (ms: number) => {
    for (let i = 0; i < ms; i++) {
      await vi.advanceTimersByTimeAsync(1)
      clock += 0.001
    }
  }
  const press = (semitones: number, vocalAudible = true) => {
    void graph.apply({ semitones, vocalAudible, playing: true })
    return clock
  }

  beforeEach(async () => {
    vi.stubGlobal('AudioWorkletNode', vi.fn())
    vi.useFakeTimers()
    clock = 10
    told = []
    const gains: PlayedGain[] = []
    const node = () => ({
      connect: () => {
        rerouted = clock
      },
      disconnect: () => undefined,
    })
    const ctx = {
      get currentTime() {
        return clock
      },
      audioWorklet: { addModule: () => Promise.resolve() },
      createGain: () => {
        const gain = new PlayedGain(() => clock, lateBy)
        gains.push(gain)
        return { gain, ...node() }
      },
      createDelay: () => ({ delayTime: { value: 0 }, ...node() }),
    }
    graph = createKeyShiftGraph(
      ctx as unknown as AudioContext,
      node() as unknown as AudioNode,
      {
        preset: 'default',
        createShifter: () =>
          Promise.resolve({
            node: node(),
            latencySec: LATENCY,
            setSemitones: (value: number, at?: number) =>
              told.push([value, at]),
            dispose: () => undefined,
          } as unknown as PitchShifter),
      },
    )
    press(2)
    await run(400)
    // The three buses and the output, and the vocal's own as the engine loads.
    output = gains[3]
    vocalOut = gains[4]
    expect(output.level(clock)).toBe(1)
  })

  afterEach(() => {
    graph.dispose()
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('a vocal turned off and on again makes no step', async () => {
    const off = press(2, false)
    await run(200)
    expect(vocalOut.largestStep(off, 1)).toBeLessThan(STEP)
    expect(vocalOut.level(clock)).toBe(0)

    const on = press(2, true)
    await run(200)
    expect(vocalOut.largestStep(on, 0)).toBeLessThan(STEP)
    expect(vocalOut.level(clock)).toBe(1)
  })

  it.each<[string, number[], number]>([
    ['back to the original', [0], 0],
    ['back and up again before it is there', [0, 3], 30],
    ['back and up again as it comes in', [0, 3], 90],
  ])('the key %s makes no step', async (_name, keys, apart) => {
    const at = clock
    for (const key of keys) {
      press(key)
      await run(apart)
    }
    const last = clock
    await run(400)

    expect(output.largestStep(at, 1)).toBeLessThan(STEP)
    expect(output.largestStep(last)).toBeLessThan(STEP)
    expect(output.level(clock)).toBe(1)
  })

  it('a row of quick presses makes no jump and ends as the last one asks', async () => {
    const random = seeded(25)
    const start = clock
    for (let row = 0; row < 40; row++) {
      let key = 0
      let vocalAudible = true
      for (let left = 2 + Math.floor(random() * 4); left > 0; left--) {
        key = [0, 2, 3][Math.floor(random() * 3)]
        vocalAudible = random() < 0.6
        press(key, vocalAudible)
        await run(Math.round(5 + random() * random() * 200))
      }
      await run(400)

      expect(output.level(clock), `row ${row}`).toBe(1)
      // In the original key the vocal does not pass through here.
      if (key !== 0)
        expect(vocalOut.level(clock), `row ${row}`).toBe(vocalAudible ? 1 : 0)
    }
    expect(output.largestJump(start)).toBeLessThan(0.01)
    expect(vocalOut.largestJump(start, output)).toBeLessThan(0.01)
  })

  it('two changes of key in a row are one silence, with no blip between', async () => {
    const at = press(0)
    await run(30)
    press(3)
    await run(400)

    const between = Array.from({ length: 120 }, (_, i) =>
      output.level(at + 0.06 + lateBy + i / 1000),
    )
    expect(Math.max(...between)).toBe(0)
    expect(output.level(clock)).toBe(1)
  })

  it('opens again only when the new way is heard', async () => {
    press(0)
    await run(400)
    expect(output.level(rerouted + lateBy)).toBeLessThan(0.01)

    press(2)
    await run(400)
    // The shifter's first sound comes its latency after the first that went in.
    expect(output.level(rerouted + lateBy + LATENCY)).toBeLessThan(0.01)
    expect(output.level(clock)).toBe(1)
  })

  it('corrects the pitch as the sources of the new speed set off', async () => {
    told = []
    const at = press(-3)
    await run(100)

    // The mixer's new sources start PRESS_LEAD_SECS after the press.
    expect(told.map(([, when]) => when)).toEqual([
      at + PRESS_LEAD_SECS + LATENCY,
      at + PRESS_LEAD_SECS + LATENCY,
    ])
  })
})
