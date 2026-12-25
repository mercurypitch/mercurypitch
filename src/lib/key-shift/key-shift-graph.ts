// ============================================================
// Key shift graph — routes audio buses through the key shifter
// ============================================================
//
// Three buses:
//   - pitched:   everything that moves with the key → shifter P;
//   - vocal:     a guide vocal → shifter V (formant compensation), only
//                while it is audible; a muted guide's shifter idles on
//                silence, which the engine skips;
//   - unpitched: what stays out of the key (drums, when the setting says so).
//                It still plays at the speed's rate, so it is shifted by the
//                speed's correction alone (`unpitchedSemitones`): at 1x, a
//                DelayNode of the shifter latency keeps it in time; when the
//                key is 0 its shift is the pitched one, and it rides shifter
//                P; otherwise it gets a shifter of its own, D, made the
//                first time it is needed. D failing to load leaves the drums
//                on the delay, in time and uncorrected, and the key working.
// At 0 semitones every bus goes straight to the output: no shifter, no delay.
// The delay is held at two channels ahead of it (src/lib/audio/stereo-hold.ts):
// Chromium resets a DelayNode when its input drops to one channel, which a
// stereo stem's does a render quantum after it ends, and the delay then
// dropped the stem's last L seconds. A stereo burst rendered offline lost
// its last 50 ms at -6.0 dBFS (Chromium 148); a mono one lost nothing.
// The karaoke mixer feeds it its stems (see stem-key-control.ts); a Jam room
// its backing track and guide vocal.
//
// De-click. A re-route while playing ramps the output to 0 over 15 ms,
// switches, holds it silent for the shifter latency, then ramps back over
// 15 ms, each due a little ahead of now (audio-press-lead.ts). Just after a
// pause the song is still heard (the stems' fade, then the shifter's latency),
// so a re-route then dips too. The hold matters even when paused: a worklet
// that was disconnected may not have been pulled since (browsers differ) and
// can still hold its last L seconds of old audio, which would otherwise come
// out first. A guide vocal that returns is held the same way on its own bus
// gain, so the rest of the mix keeps playing.
//
// Moving the shift while already shifted goes straight to the engine: its
// overlap-add already crossfades between frames, and a dip there would drop
// the whole mix for 150 ms on every key press.

import { createStereoHold } from '@/lib/audio/stereo-hold'
import { PRESS_LEAD_SECS } from '@/lib/audio-press-lead'
import type { PitchShifter, PitchShiftPreset } from './pitch-shift-node'
import { canShiftPitch, createPitchShifter } from './pitch-shift-node'

export type KeyShiftBus = 'pitched' | 'vocal' | 'unpitched'

export interface KeyShiftState {
  /** What the shifter must do: the key shift, speed compensation included. */
  semitones: number
  /**
   * What the unpitched bus must be shifted by: the speed's correction alone,
   * 0 at 1x. Left out, 0: the bus is only delayed into time.
   */
  unpitchedSemitones?: number
  vocalAudible: boolean
  playing: boolean
}

export interface KeyShiftGraph {
  input(bus: KeyShiftBus): AudioNode
  /** Never rejects; an engine failure leaves the graph bypassed. */
  apply(state: KeyShiftState): Promise<void>
  /** 0 while bypassed. */
  latencySec(): number
  /** The shift the audio is under right now; 0 while bypassed. */
  shiftSemitones(): number
  /** False without AudioWorklet, or once the engine failed to load. */
  available(): boolean
  dispose(): void
}

export interface KeyShiftGraphOptions {
  preset: PitchShiftPreset
  formantBaseHz?: () => number
  onError?: (error: unknown) => void
  createShifter?: typeof createPitchShifter
}

const DIP_SEC = 0.015
/**
 * How long the stems take to fall silent after a pause, upstream of the
 * shifter (useStemMixerAudioController): the press's lead, what is left of a
 * fade in, their 50 ms fade out and its slack. The shifter's latency comes on
 * top.
 */
const STOP_TAIL_SEC = PRESS_LEAD_SECS + 0.11
// setTimeout runs on the main thread's clock, not the audio clock.
const SWITCH_SLACK_MS = 10
const MAX_DELAY_SEC = 1
const SHIFT_EPSILON = 1e-6

interface Shifters {
  pitched: PitchShifter
  vocal: PitchShifter
  vocalOut: GainNode
  /** The unpitched bus's way into `delay`. */
  hold: DelayNode
  delay: DelayNode
  latencySec: number
}

/** Where the unpitched bus goes while the graph is shifted. */
type DrumRoute =
  | { path: 'delay' }
  | { path: 'shared' }
  | { path: 'own'; semitones: number }

type DrumEdges = 'none' | DrumRoute['path']

type Route =
  | { shifted: false }
  | { shifted: true; semitones: number; vocal: boolean; drums: DrumRoute }

interface Sleeper {
  timer: ReturnType<typeof setTimeout>
  resolve: () => void
}

export function createKeyShiftGraph(
  ctx: AudioContext,
  destination: AudioNode,
  options: KeyShiftGraphOptions,
): KeyShiftGraph {
  const pitchedIn = ctx.createGain()
  const vocalIn = ctx.createGain()
  const unpitchedIn = ctx.createGain()
  const output = ctx.createGain()
  const inputs = [pitchedIn, vocalIn, unpitchedIn]
  output.connect(destination)
  for (const input of inputs) input.connect(output)

  let route: Route = { shifted: false }
  let bypassEdges = true
  let shiftedEdges = false
  let vocalEdges = false
  let drumEdges: DrumEdges = 'none'
  let shifters: Shifters | null = null
  // The drums' own shifter, made the first time the key and the speed both
  // move. One that would not load is not asked for again.
  let drumShifter: PitchShifter | null = null
  let drumShifterFailed = false
  let failed = !canShiftPitch(ctx)
  let disposed = false
  let desired: KeyShiftState = {
    semitones: 0,
    vocalAudible: true,
    playing: false,
  }
  let chain: Promise<void> = Promise.resolve()
  const sleepers = new Set<Sleeper>()
  // Until when a song that stopped is still heard: its stems fade after the
  // pause, and the shifter plays on for its latency after them. A re-route
  // before then still dips, as it does while playing.
  let soundingUntil = 0
  const sounding = (state: KeyShiftState): boolean =>
    state.playing || ctx.currentTime < soundingUntil

  function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => {
      const sleeper: Sleeper = {
        timer: setTimeout(() => {
          sleepers.delete(sleeper)
          resolve()
        }, ms),
        resolve,
      }
      sleepers.add(sleeper)
    })
  }

  // Waits until the audio clock has passed `time`; a suspended context
  // (where nothing is audible anyway) gives up after a few tries.
  async function waitForContextTime(time: number): Promise<void> {
    for (let tries = 0; tries < 10 && ctx.currentTime < time; tries++) {
      await sleep(
        Math.max(1, (time - ctx.currentTime) * 1000) + SWITCH_SLACK_MS,
      )
      if (disposed) return
    }
  }

  function setBypassEdges(on: boolean): void {
    if (on === bypassEdges) return
    for (const input of inputs) {
      if (on) input.connect(output)
      else input.disconnect(output)
    }
    bypassEdges = on
  }

  function setShiftedEdges(on: boolean, set: Shifters): void {
    if (on === shiftedEdges) return
    if (on) {
      pitchedIn.connect(set.pitched.node)
      set.pitched.node.connect(output)
    } else {
      pitchedIn.disconnect(set.pitched.node)
      set.pitched.node.disconnect(output)
    }
    shiftedEdges = on
  }

  // The unpitched bus's way to the output while shifted; 'none' while not.
  function setDrumEdges(next: DrumEdges, set: Shifters): void {
    if (next === drumEdges) return
    const own = drumShifter
    if (drumEdges === 'delay') {
      unpitchedIn.disconnect(set.hold)
      set.delay.disconnect(output)
    } else if (drumEdges === 'shared') {
      unpitchedIn.disconnect(set.pitched.node)
    } else if (drumEdges === 'own' && own !== null) {
      unpitchedIn.disconnect(own.node)
      own.node.disconnect(output)
    }
    drumEdges = 'none'
    if (next === 'delay') {
      unpitchedIn.connect(set.hold)
      set.delay.connect(output)
    } else if (next === 'shared') {
      unpitchedIn.connect(set.pitched.node)
    } else if (next === 'own') {
      if (own === null) return
      unpitchedIn.connect(own.node)
      own.node.connect(output)
    }
    drumEdges = next
  }

  // Out of the path, the shifter can still be run -- Chromium keeps pulling
  // a worklet whose output is disconnected -- but with nothing coming in it
  // is fed silence, which the engine skips (workers/pitch-shift-live-input.ts).
  function setVocalEdges(on: boolean, set: Shifters): void {
    if (on === vocalEdges) return
    if (on) {
      vocalIn.connect(set.vocal.node)
      set.vocal.node.connect(set.vocalOut)
    } else {
      vocalIn.disconnect(set.vocal.node)
      set.vocal.node.disconnect(set.vocalOut)
    }
    vocalEdges = on
  }

  // When each gain was last told to come up, and when it is there. Everything
  // here is due a little ahead, because it is heard late (audio-press-lead.ts),
  // and no gain is read back: one that moves is somewhere else by then.
  const openings = new Map<AudioParam, { from: number; to: number }>()

  // Silent now, silent until what goes in from here on has been through
  // (`holdSec`), then up over 15 ms.
  function holdThenOpen(param: AudioParam, holdSec: number): void {
    const now = ctx.currentTime
    const from = now + PRESS_LEAD_SECS + holdSec
    param.cancelScheduledValues(now)
    param.setValueAtTime(0, now)
    param.setValueAtTime(0, from)
    param.linearRampToValueAtTime(1, from + DIP_SEC)
    openings.set(param, { from, to: from + DIP_SEC })
  }

  /** Down over 15 ms, once a gain on its way up is there. */
  async function fadeOut(param: AudioParam): Promise<void> {
    const due = ctx.currentTime + PRESS_LEAD_SECS
    const opening = openings.get(param)
    if (opening !== undefined && due <= opening.from) {
      // Not coming up yet: it stays down.
      param.cancelScheduledValues(due)
      return
    }
    const from = Math.max(due, opening?.to ?? 0)
    param.setValueAtTime(1, from)
    param.linearRampToValueAtTime(0, from + DIP_SEC)
    await waitForContextTime(from + DIP_SEC)
  }

  // `atContextTime` is when the change should be HEARD. Audio entering the
  // shifter now comes out L later, so a change scheduled at now + L lands on
  // the audio that was played after it. After a speed change that is the first
  // audio at the new rate, whose sources set off PRESS_LEAD_SECS from the press.
  function setSemitones(
    set: Shifters,
    semitones: number,
    atContextTime?: number,
  ): void {
    set.pitched.setSemitones(semitones, atContextTime)
    set.vocal.setSemitones(semitones, atContextTime)
  }

  async function switchVocal(
    set: Shifters,
    on: boolean,
    playing: boolean,
  ): Promise<void> {
    if (on) {
      setVocalEdges(true, set)
      holdThenOpen(set.vocalOut.gain, set.latencySec)
      return
    }
    if (playing) await fadeOut(set.vocalOut.gain)
    if (!disposed) setVocalEdges(false, set)
  }

  async function reroute(next: Route, playing: boolean): Promise<void> {
    if (playing) await fadeOut(output.gain)
    if (disposed) return
    const set = shifters
    if (next.shifted && set !== null) {
      setSemitones(set, next.semitones)
      if (next.drums.path === 'own')
        drumShifter?.setSemitones(next.drums.semitones)
      setShiftedEdges(true, set)
      setDrumEdges(next.drums.path, set)
      setVocalEdges(next.vocal, set)
      set.vocalOut.gain.cancelScheduledValues(ctx.currentTime)
      // Shut while the vocal is off: it is connected before it is let in.
      set.vocalOut.gain.setValueAtTime(next.vocal ? 1 : 0, ctx.currentTime)
      openings.delete(set.vocalOut.gain)
      setBypassEdges(false)
      route = next
      holdThenOpen(output.gain, set.latencySec)
      return
    }
    setBypassEdges(true)
    if (set !== null) {
      setShiftedEdges(false, set)
      setDrumEdges('none', set)
      setVocalEdges(false, set)
    }
    route = { shifted: false }
    holdThenOpen(output.gain, 0)
  }

  async function transition(next: Route, playing: boolean): Promise<void> {
    const from = route
    const set = shifters
    if (from.shifted && next.shifted && set !== null) {
      // The drums changing their way to the output re-route under a dip: a
      // delay or a shifter put back in the path may still hold old audio.
      if (from.drums.path !== next.drums.path) {
        await reroute(next, playing)
        return
      }
      const at = ctx.currentTime + PRESS_LEAD_SECS + set.latencySec
      if (from.semitones !== next.semitones)
        setSemitones(set, next.semitones, at)
      if (
        next.drums.path === 'own' &&
        from.drums.path === 'own' &&
        from.drums.semitones !== next.drums.semitones
      )
        drumShifter?.setSemitones(next.drums.semitones, at)
      route = next
      if (from.vocal !== next.vocal) await switchVocal(set, next.vocal, playing)
      return
    }
    if (from.shifted === next.shifted) return
    await reroute(next, playing)
  }

  async function loadShifters(): Promise<Shifters> {
    const create = options.createShifter ?? createPitchShifter
    const [pitched, vocal] = await Promise.allSettled([
      create(ctx, { formantCompensation: false, preset: options.preset }),
      create(ctx, {
        formantCompensation: true,
        formantBaseHz: options.formantBaseHz?.() ?? 0,
        preset: options.preset,
      }),
    ])
    if (pitched.status === 'fulfilled' && vocal.status === 'fulfilled') {
      const vocalOut = ctx.createGain()
      vocalOut.connect(output)
      const delay = ctx.createDelay(MAX_DELAY_SEC)
      const latencySec = pitched.value.latencySec
      delay.delayTime.value = latencySec
      // Enabled for as long as the delay can hold anything.
      const hold = createStereoHold(ctx, MAX_DELAY_SEC)
      hold.connect(delay)
      return {
        pitched: pitched.value,
        vocal: vocal.value,
        vocalOut,
        hold,
        delay,
        latencySec,
      }
    }
    // One engine without the other is no use: release whichever started.
    if (pitched.status === 'fulfilled') pitched.value.dispose()
    if (vocal.status === 'fulfilled') vocal.value.dispose()
    throw pitched.status === 'rejected'
      ? pitched.reason
      : vocal.status === 'rejected'
        ? vocal.reason
        : new Error('The key-change engine did not start.')
  }

  function release(set: Shifters): void {
    set.pitched.dispose()
    set.vocal.dispose()
    set.vocalOut.disconnect()
    set.hold.disconnect()
    set.delay.disconnect()
  }

  const unpitchedOf = (state: KeyShiftState): number =>
    state.unpitchedSemitones ?? 0

  function wantsShift(state: KeyShiftState): boolean {
    return (
      !failed &&
      (Math.abs(state.semitones) > SHIFT_EPSILON ||
        Math.abs(unpitchedOf(state)) > SHIFT_EPSILON)
    )
  }

  /** The drums need a shift of their own: neither none nor the pitched one. */
  function wantsOwnDrumShift(state: KeyShiftState): boolean {
    const drums = unpitchedOf(state)
    return (
      Math.abs(drums) > SHIFT_EPSILON &&
      Math.abs(drums - state.semitones) > SHIFT_EPSILON
    )
  }

  function drumRouteFor(state: KeyShiftState): DrumRoute {
    const drums = unpitchedOf(state)
    if (Math.abs(drums) <= SHIFT_EPSILON) return { path: 'delay' }
    if (!wantsOwnDrumShift(state)) return { path: 'shared' }
    // No shifter of their own (it would not load): in time, uncorrected.
    if (drumShifter === null) return { path: 'delay' }
    return { path: 'own', semitones: drums }
  }

  async function loadDrumShifter(): Promise<void> {
    const create = options.createShifter ?? createPitchShifter
    try {
      const made = await create(ctx, {
        formantCompensation: false,
        preset: options.preset,
      })
      if (disposed) {
        made.dispose()
        return
      }
      drumShifter = made
    } catch {
      drumShifterFailed = true
    }
  }

  // A graph let go while its engine loaded belongs to nobody: an engine that
  // fails after dispose() is not this song's news, and its owner (a mixer
  // or a Jam stage already gone) must not hear about it.
  function fail(error: unknown): void {
    if (failed || disposed) return
    failed = true
    options.onError?.(error)
  }

  async function step(): Promise<void> {
    if (disposed) return
    if (wantsShift(desired) && shifters === null) {
      try {
        const loaded = await loadShifters()
        if (disposed) {
          release(loaded)
          return
        }
        shifters = loaded
      } catch (error) {
        fail(error)
      }
    }
    if (
      shifters !== null &&
      drumShifter === null &&
      !drumShifterFailed &&
      wantsShift(desired) &&
      wantsOwnDrumShift(desired)
    ) {
      await loadDrumShifter()
      if (disposed) return
    }
    // Re-read: requests that arrived while the engine loaded win.
    const want = desired
    const heard = sounding(want)
    const next: Route =
      wantsShift(want) && shifters !== null
        ? {
            shifted: true,
            semitones: want.semitones,
            vocal: want.vocalAudible,
            drums: drumRouteFor(want),
          }
        : { shifted: false }
    await transition(next, heard)
  }

  return {
    input(bus) {
      if (bus === 'vocal') return vocalIn
      if (bus === 'unpitched') return unpitchedIn
      return pitchedIn
    },
    apply(state) {
      if (desired.playing && !state.playing) {
        const latency =
          route.shifted && shifters !== null ? shifters.latencySec : 0
        soundingUntil = ctx.currentTime + STOP_TAIL_SEC + latency
      }
      desired = state
      const run = chain.then(step).catch((error: unknown) => {
        fail(error)
        if (!disposed) void reroute({ shifted: false }, false)
      })
      chain = run
      return run
    },
    latencySec() {
      return route.shifted && shifters !== null ? shifters.latencySec : 0
    },
    shiftSemitones() {
      return route.shifted ? route.semitones : 0
    },
    available() {
      return !failed
    },
    dispose() {
      if (disposed) return
      disposed = true
      for (const sleeper of sleepers) {
        clearTimeout(sleeper.timer)
        sleeper.resolve()
      }
      sleepers.clear()
      for (const input of inputs) input.disconnect()
      output.disconnect()
      if (shifters !== null) release(shifters)
      shifters = null
      drumShifter?.dispose()
      drumShifter = null
    },
  }
}
