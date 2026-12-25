// ============================================================
// Stem Mixer sound: no press on a playing song leaves a click
// ============================================================
//
// A gain that jumps cuts into the waveform, and the cut is heard as a pop,
// loudest over a low note. A recording made while the song plays would hear
// it, and would hear a busy machine too. So this logs what each press
// schedules on the stems' own gains, plays the same calls over a low tone in
// an OfflineAudioContext of the same browser, and measures what is left where
// the tone itself has nothing.

import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'
import { openSeededSong, songPosition } from './helpers/mixer-song'

type GainCall =
  | 'setValueAtTime'
  | 'linearRampToValueAtTime'
  | 'exponentialRampToValueAtTime'
  | 'setTargetAtTime'
  | 'cancelScheduledValues'

interface StemGain {
  /** What was asked of the gain, in order, on the audio clock. */
  calls: { name: GainCall; args: number[] }[]
  /** When the stem's own source starts and stops. */
  starts: number
  stops: number | null
}

declare global {
  interface Window {
    __stemGains?: { clock: () => number; gains: StemGain[] }
  }
}

/** Logs every gain a buffer source plays into: a stem's. */
const LOG_STEM_GAINS = () => {
  const gains: StemGain[] = []
  const logs = new WeakMap<AudioParam, StemGain>()
  const stemOf = new WeakMap<AudioBufferSourceNode, StemGain>()
  let context: BaseAudioContext | null = null
  window.__stemGains = { clock: () => context?.currentTime ?? 0, gains }

  const createGain = BaseAudioContext.prototype.createGain
  BaseAudioContext.prototype.createGain = function () {
    const node = createGain.call(this)
    logs.set(node.gain, { calls: [], starts: 0, stops: null })
    return node
  }
  const connect = AudioNode.prototype.connect as (
    this: AudioNode,
    ...args: unknown[]
  ) => unknown
  AudioNode.prototype.connect = function (this: AudioNode, ...args: unknown[]) {
    const [to] = args
    if (this instanceof AudioBufferSourceNode && to instanceof GainNode) {
      const stem = logs.get(to.gain)
      if (stem !== undefined && !gains.includes(stem)) {
        context = to.context
        gains.push(stem)
        stemOf.set(this, stem)
      }
    }
    return connect.apply(this, args)
  } as typeof AudioNode.prototype.connect

  const param = AudioParam.prototype as unknown as Record<
    GainCall,
    (this: AudioParam, ...args: number[]) => AudioParam
  >
  const names: GainCall[] = [
    'setValueAtTime',
    'linearRampToValueAtTime',
    'exponentialRampToValueAtTime',
    'setTargetAtTime',
    'cancelScheduledValues',
  ]
  for (const name of names) {
    const original = param[name]
    param[name] = function (...args) {
      logs.get(this)?.calls.push({ name, args })
      return original.apply(this, args)
    }
  }
  // A plain write is a set at the clock's own time, as the spec has it.
  const value = Object.getOwnPropertyDescriptor(AudioParam.prototype, 'value')!
  Object.defineProperty(AudioParam.prototype, 'value', {
    ...value,
    set(this: AudioParam, to: number) {
      logs.get(this)?.calls.push({
        name: 'setValueAtTime',
        args: [to, context?.currentTime ?? 0],
      })
      value.set!.call(this, to)
    },
  })

  const { start, stop } = AudioBufferSourceNode.prototype
  AudioBufferSourceNode.prototype.start = function (when = 0, ...rest) {
    const stem = stemOf.get(this)
    if (stem !== undefined) stem.starts = when
    start.call(this, when, ...rest)
  }
  AudioBufferSourceNode.prototype.stop = function (when = 0) {
    const stem = stemOf.get(this)
    if (stem !== undefined) stem.stops = when
    stop.call(this, when)
  }
}

interface Press {
  name: string
  /** The audio clock just before it. */
  from: number
}

/**
 * What each press leaves above 1.5 kHz, in dB under the tone it was made on:
 * a cut straight to silence is about 0, and -40 is what the engine's own
 * tests call inaudible.
 */
function clicks(page: Page, presses: Press[]): Promise<Record<string, number>> {
  return page.evaluate(async (presses) => {
    const { clock, gains } = window.__stemGains!
    const rate = 48_000
    const origin = Math.max(0, presses[0].from - 0.1)
    const frames = Math.ceil((clock() - origin) * rate)
    const offline = new OfflineAudioContext(1, frames, rate)
    // The tone alone comes out of these 180 dB down.
    let into: AudioNode = offline.destination
    for (let i = 0; i < 4; i++) {
      const highpass = offline.createBiquadFilter()
      highpass.type = 'highpass'
      highpass.frequency.value = 1500
      highpass.connect(into)
      into = highpass
    }
    // A cosine, so a stem that starts without a fade starts at its peak.
    const cosine = offline.createPeriodicWave([0, 1], [0, 0])
    for (const { calls, starts, stops } of gains) {
      const gain = offline.createGain()
      for (const { name, args } of calls) {
        // Every call but a cancel names its value before its time.
        const at = name === 'cancelScheduledValues' ? 0 : 1
        const moved = args.map((arg, i) =>
          i === at ? Math.max(0, arg - origin) : arg,
        )
        ;(gain.gain[name] as (...values: number[]) => AudioParam)(...moved)
      }
      const tone = offline.createOscillator()
      tone.setPeriodicWave(cosine)
      tone.frequency.value = 110
      tone.connect(gain).connect(into)
      tone.start(Math.max(0, starts - origin))
      if (stops !== null) tone.stop(Math.max(0, stops - origin))
    }
    const heard = (await offline.startRendering()).getChannelData(0)
    const levels: Record<string, number> = {}
    presses.forEach(({ name, from }, index) => {
      const next = presses[index + 1]?.from ?? clock()
      const first = Math.floor((from - origin) * rate)
      const last = Math.min(frames, Math.floor((next - origin) * rate))
      let peak = 1e-9
      for (let i = first; i < last; i++)
        peak = Math.max(peak, Math.abs(heard[i]))
      levels[name] = Math.round(20 * Math.log10(peak))
    })
    return levels
  }, presses)
}

test('plays, mutes, solos, fades, seeks, pauses and stops a song without a click @smoke', async ({
  page,
}) => {
  await page.addInitScript(LOG_STEM_GAINS)
  await openSeededSong(page, { width: 1440, height: 900 })

  const presses: Press[] = []
  const clock = () => page.evaluate(() => window.__stemGains!.clock())
  /** Presses, and gives the sound a quarter of a second to follow. */
  const press = async (name: string, act: () => Promise<void>) => {
    const from = await clock()
    presses.push({ name, from })
    await act()
    const done = await clock()
    await expect.poll(clock).toBeGreaterThan(done + 0.25)
  }
  const click = (name: string) => () =>
    page.getByRole('button', { name, exact: true }).click()
  const fader = page.getByRole('slider', { name: 'Vocal volume' })

  await press('play', click('Play'))
  await press('mute', click('Mute Vocal'))
  await press('unmute', click('Mute Vocal'))
  await press('solo', click('Solo Vocal'))
  await press('solo off', click('Solo Vocal'))
  await press('fader', () => fader.fill('30'))
  await press('seek', () => songPosition(page).fill('12'))
  await press('pause', click('Pause'))
  await press('resume', click('Play'))
  await press('stop', click('Stop'))

  const levels = await clicks(page, presses)
  const heard = Object.entries(levels).filter(([, level]) => level > -36)
  expect(heard, JSON.stringify(levels)).toEqual([])
})
