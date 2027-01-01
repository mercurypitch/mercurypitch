// useDrumNightRuntime — one silent-first owner for live input and transport.
// ============================================================

import { createSignal, onCleanup, onMount } from 'solid-js'
import { soundMayStand, soundPastHelp, soundStandsNotice, } from '@/lib/sound-start'
import type { DrumLatencyCalibrationResult } from '@/lib/timing/input-latency'
import { DrumLatencyCalibration } from '@/lib/timing/input-latency'
import type { DrumMidiEnvironment, DrumMidiMappingStore, DrumMidiState, } from './drum-input'
import type { DrumMidiAccessPort } from './drum-input'
import { createDrumMidiInput, createLocalDrumMidiMappingStore, installDrumKeyboardInput, normalizeDrumInputTimestampMs, } from './drum-input'
import type { EssentialDrumPadId } from './drum-pad-layout'
import { essentialDrumPad, isGeneralMidiDrumKey } from './drum-pad-layout'
import type { DrumHitSource, DrumKitPlayerPort, DrumLiveHit, } from './drum-runtime-types'
import { createSilentDrumKitPlayer } from './drum-runtime-types'
import type { DrumLoopRange, DrumRecordedHit, DrumRuntimeClock, DrumTransportState, } from './drum-transport'
import { createBrowserDrumRuntimeClock, createDrumTransport, } from './drum-transport'

/**
 * How far back from the newest strike the audio still sounds what was struck
 * while it opened. Counted from that strike and not from the opening: a slow
 * phone must not swallow the first tap.
 */
const ACTIVATION_MOMENT_MS = 250

/**
 * A strike made while the audio opens. Opening can hold the page up, so two
 * pads that were touched together arrive far apart, and `eventMs` is the
 * touch's own time. Only the distance between two of them counts: a browser's
 * event clock may run away from the page's, and a pad's strike in a take is
 * timed by the page's.
 */
interface KeptStrike {
  readonly hit: DrumLiveHit
  readonly eventMs: number
}

/** How long before its time a kept strike is handed to the audio clock. */
const HAND_OVER_MS = 25

export interface DrumNightRuntimeOptions {
  readonly player?: DrumKitPlayerPort
  readonly clock?: DrumRuntimeClock
  readonly midiEnvironment?: DrumMidiEnvironment
  readonly midiMappingStore?: DrumMidiMappingStore | null
  readonly keyboardTarget?: Pick<
    Window,
    'addEventListener' | 'removeEventListener'
  > | null
  readonly documentTarget?: Pick<
    Document,
    'addEventListener' | 'removeEventListener' | 'visibilityState'
  > | null
  readonly reducedMotionQuery?: MediaQueryList | null
  /** Test/integration override for the bounded live-take evidence window. */
  readonly maxRecordedHits?: number
}

/** Why the kit is silent. Ask it for its kind; its message is for the player. */
interface DrumRuntimeFault {
  /** `no-sound` is the whole page's: nothing on it is heard (sound-start.ts). */
  readonly kind: 'no-sound' | 'failed'
  readonly message: string
}

const NO_SOUND: DrumRuntimeFault = {
  kind: 'no-sound',
  get message() {
    return soundStandsNotice()
  },
}

const failed = (message: string): DrumRuntimeFault => ({
  kind: 'failed',
  message,
})

/** What the room says of its sound, or null while a kit can be heard. */
export function soundTrouble(
  fault: DrumRuntimeFault | null,
  kit: { readonly fallbackReady: boolean; readonly error: string | null },
): string | null {
  // No sound at all: Mercury Synth doesn't stand in for that.
  if (fault?.kind === 'no-sound') return fault.message
  if (kit.fallbackReady) return null
  return kit.error ?? fault?.message ?? null
}

function browserMidiMappingStore(): DrumMidiMappingStore | null {
  try {
    return typeof localStorage === 'undefined'
      ? null
      : createLocalDrumMidiMappingStore(localStorage)
  } catch {
    return null
  }
}

function browserMidiEnvironment(clock: DrumRuntimeClock): DrumMidiEnvironment {
  const midiNavigator = globalThis.navigator as Navigator & {
    requestMIDIAccess?: () => Promise<MIDIAccess>
  }
  return {
    requestAccess:
      typeof midiNavigator?.requestMIDIAccess === 'function'
        ? async () =>
            (await midiNavigator.requestMIDIAccess!()) as unknown as DrumMidiAccessPort
        : undefined,
    nowMs: clock.nowMs,
    timeOriginMs: () => performance.timeOrigin,
  }
}

function emptyMidiState(): DrumMidiState {
  return {
    status: 'idle',
    inputNames: [],
    availableInputs: [],
    selectedInputId: null,
    selectedInputName: null,
    hasReceivedHit: false,
    learningTargetGmKey: null,
    controllerValues: [],
    lastControllerChange: null,
    lastRawUnmappedNote: null,
    errorMessage: null,
  }
}

/**
 * Headless route controller. Creating it attaches no audio or MIDI resources;
 * those boundaries are crossed only by its user-action methods.
 */
export function useDrumNightRuntime(options: DrumNightRuntimeOptions = {}) {
  const clock = options.clock ?? createBrowserDrumRuntimeClock()
  const player = options.player ?? createSilentDrumKitPlayer()
  const transport = createDrumTransport({
    clock,
    maxRecordedHits: options.maxRecordedHits,
  })
  const calibration = new DrumLatencyCalibration()
  const initialTransportState = transport.state()
  const [transportState, setTransportState] = createSignal<DrumTransportState>(
    initialTransportState,
  )
  const [recordedHits, setRecordedHits] = createSignal<
    readonly DrumRecordedHit[]
  >(transport.recordedHits())
  const [recentHit, setRecentHit] = createSignal<DrumLiveHit | null>(null)
  const [midiState, setMidiState] =
    createSignal<DrumMidiState>(emptyMidiState())
  const [midiMapping, setMidiMapping] = createSignal<
    ReadonlyMap<number, number>
  >(new Map())
  const [runtimeFault, setRuntimeFault] = createSignal<DrumRuntimeFault | null>(
    null,
  )
  const [latencyCompensationMs, setLatencyCompensationMs] = createSignal(0)
  const [latencyCompensationSourceId, setLatencyCompensationSourceId] =
    createSignal<string | null>(null)
  const [calibrationResult, setCalibrationResult] =
    createSignal<DrumLatencyCalibrationResult>(calibration.result())
  const [pageVisible, setPageVisible] = createSignal(
    options.documentTarget?.visibilityState !== 'hidden',
  )
  const [prefersReducedMotion, setPrefersReducedMotion] = createSignal(
    options.reducedMotionQuery?.matches ?? false,
  )
  let calibrationExpected: {
    readonly timestampMs: number
    readonly sourceId: string
  } | null = null
  let calibrationSourceId: string | null = null
  let appliedLatencyMs = 0
  let appliedLatencySourceId: string | null = null
  let playerActivated = false
  let playerActivation: Promise<boolean> | null = null
  let pendingActivationHits: KeptStrike[] = []
  let pendingActivationDrain: Promise<boolean> | null = null
  /** Kept strikes whose turn is still to come, once the audio is open. */
  const strikesToCome = new Set<ReturnType<typeof setTimeout>>()
  /** How often the page went away. */
  let timesAway = 0
  let disposed = false
  let syncedRecordedHitCount = initialTransportState.recordedHitCount
  let syncedRecordedHitOmissionCount =
    initialTransportState.recordedHitOmissionCount

  const syncTransport = (): void => {
    const nextState = transport.state()
    setTransportState(nextState)
    if (
      nextState.recordedHitCount !== syncedRecordedHitCount ||
      nextState.recordedHitOmissionCount !== syncedRecordedHitOmissionCount
    ) {
      syncedRecordedHitCount = nextState.recordedHitCount
      syncedRecordedHitOmissionCount = nextState.recordedHitOmissionCount
      setRecordedHits(transport.recordedHits())
    }
  }

  const resetLatencyCalibration = (): void => {
    calibrationExpected = null
    calibrationSourceId = null
    calibration.reset()
    setCalibrationResult(calibration.result())
    appliedLatencyMs = 0
    appliedLatencySourceId = null
    setLatencyCompensationMs(0)
    setLatencyCompensationSourceId(null)
  }

  const activatePlayer = (): Promise<boolean> => {
    if (disposed) return Promise.resolve(false)
    if (playerActivated) {
      // An activation is not for the life of the route: a context the
      // browser suspended or interrupted afterwards (a call, a lock, a tab
      // put away) stayed suspended, and Play did nothing. activate() is
      // idempotent on a running graph and resumes a suspended one.
      if (player.running?.() ?? true) return Promise.resolve(true)
      // The gate below holds only while an activation is in flight; a
      // settled one from before must not stand in for the new attempt.
      playerActivated = false
      playerActivation = null
    }
    if (playerActivation !== null) return playerActivation
    const awayBefore = timesAway
    try {
      const activationResult = player.activate()
      if (typeof activationResult === 'boolean') {
        playerActivated = activationResult
        setRuntimeFault(
          playerActivated ? null : failed('Drum audio could not be started.'),
        )
        return Promise.resolve(playerActivated)
      }
      playerActivation = Promise.resolve(activationResult)
        .then((result) => {
          if (disposed) return false
          // An iPhone may have taken the sound away meanwhile.
          if (soundMayStand() && timesAway !== awayBefore) return false
          playerActivated = result !== false
          if (!playerActivated) {
            setRuntimeFault(
              soundPastHelp()
                ? NO_SOUND
                : failed('Drum audio could not be started.'),
            )
          } else {
            setRuntimeFault(null)
          }
          return playerActivated
        })
        .catch((error: unknown) => {
          if (disposed) return false
          setRuntimeFault(
            failed(
              error instanceof Error
                ? error.message
                : 'Drum audio could not be started.',
            ),
          )
          return false
        })
        .finally(() => {
          playerActivation = null
        })
      return playerActivation
    } catch (error) {
      setRuntimeFault(
        failed(
          error instanceof Error
            ? error.message
            : 'Drum audio could not be started.',
        ),
      )
      return Promise.resolve(false)
    }
  }

  const retryPlayerActivation = async (): Promise<boolean> => {
    if (disposed) return false
    const pending = playerActivation
    if (pending !== null) {
      const settled = await pending
      if (settled || disposed) return settled && !disposed
    }
    return activatePlayer()
  }

  const triggerLiveHit = (hit: DrumLiveHit, atContextTime?: number): void => {
    player.trigger({
      gmKey: hit.gmKey,
      velocity: hit.velocity,
      sourceId: hit.sourceId ?? hit.source,
      ...(atContextTime === undefined ? {} : { atContextTime }),
    })
  }

  const letStrikesGo = (): void => {
    pendingActivationHits = []
    for (const timer of strikesToCome) clearTimeout(timer)
    strikesToCome.clear()
  }

  /** Sounds a strike now. Any kept one still to come would be out of turn. */
  const soundLiveHit = (hit: DrumLiveHit): void => {
    letStrikesGo()
    triggerLiveHit(hit)
  }

  /** Sounds what was struck while the audio opened, each at its own distance. */
  const drainPendingActivationHits = (): void => {
    const newestMs = Math.max(
      ...pendingActivationHits.map((strike) => strike.eventMs),
    )
    const moment = pendingActivationHits
      .filter((strike) => newestMs - strike.eventMs <= ACTIVATION_MOMENT_MS)
      .sort((left, right) => left.eventMs - right.eventMs)
    pendingActivationHits = []
    const audioNow = player.currentTime?.() ?? null
    for (const { hit, eventMs } of moment) {
      if (audioNow === null) {
        triggerLiveHit(hit)
        continue
      }
      const laterMs = eventMs - moment[0]!.eventMs
      const handOver = (): void =>
        triggerLiveHit(hit, audioNow + laterMs / 1000)
      if (laterMs <= HAND_OVER_MS) {
        handOver()
        continue
      }
      const timer = setTimeout(() => {
        strikesToCome.delete(timer)
        handOver()
      }, laterMs - HAND_OVER_MS)
      strikesToCome.add(timer)
    }
  }

  const deliverHit = (
    rawHit: DrumLiveHit,
    eventMs = rawHit.timestampMs,
  ): void => {
    if (disposed) return
    if (
      rawHit.source === 'midi' &&
      rawHit.sourceId !== undefined &&
      calibrationExpected?.sourceId === rawHit.sourceId
    ) {
      calibration.addStrike(calibrationExpected.timestampMs, rawHit.timestampMs)
      calibrationExpected = null
      setCalibrationResult(calibration.result())
    }

    const hitLatencyMs =
      rawHit.source === 'midi' && rawHit.sourceId === appliedLatencySourceId
        ? appliedLatencyMs
        : 0
    const hit = Object.freeze({
      ...rawHit,
      timestampMs: rawHit.timestampMs - hitLatencyMs,
    })
    setRecentHit(hit)
    transport.captureHit(hit)
    syncTransport()
    // WebMIDI messages are not browser activation gestures. A connected kit
    // may still illuminate the room and contribute timing evidence before
    // audio is armed, but it must never pretend it can unlock Web Audio. Play,
    // touch, and keyboard actions own that boundary.
    if (hit.source === 'midi' && !playerActivated) return

    // On an iPhone a call can take the sound from a page in front.
    const isTaken = soundMayStand() && player.running?.() === false
    if (playerActivated && !isTaken) {
      soundLiveHit(hit)
      return
    }

    const activation = activatePlayer()
    if (playerActivated) {
      soundLiveHit(hit)
      return
    }
    pendingActivationHits.push({ hit, eventMs })
    if (pendingActivationDrain === activation) return
    pendingActivationDrain = activation
    void activation.then((activated) => {
      if (pendingActivationDrain === activation) pendingActivationDrain = null
      if (!activated || disposed) {
        pendingActivationHits = []
        return
      }
      drainPendingActivationHits()
    })
  }

  const midiInput = createDrumMidiInput({
    environment: options.midiEnvironment ?? browserMidiEnvironment(clock),
    mappingStore:
      options.midiMappingStore === undefined
        ? browserMidiMappingStore()
        : options.midiMappingStore,
    onHit: deliverHit,
  })
  setMidiState(midiInput.state())
  setMidiMapping(midiInput.mapping())

  const unsubscribeTransport = transport.subscribe(syncTransport)
  const unsubscribeMidi = midiInput.subscribe(() => {
    const nextState = midiInput.state()
    const nextSourceId =
      nextState.status === 'connected' ? nextState.selectedInputId : null
    if (
      (calibrationSourceId !== null && calibrationSourceId !== nextSourceId) ||
      (appliedLatencySourceId !== null &&
        appliedLatencySourceId !== nextSourceId)
    ) {
      resetLatencyCalibration()
    }
    setMidiState(nextState)
    setMidiMapping(midiInput.mapping())
  })

  const connectMidi = async (): Promise<boolean> => {
    // MIDI permission belongs to this explicit action. Audio remains untouched
    // until Play or a live strike supplies its own activation gesture.
    const connection = midiInput.connect()
    const connected = await connection
    if (disposed) return false
    setMidiState(midiInput.state())
    return connected
  }

  const play = async (): Promise<boolean> => {
    const activated = await activatePlayer()
    if (!activated || disposed) return false
    transport.start()
    syncTransport()
    return true
  }

  const pause = (): void => {
    letStrikesGo()
    transport.pause()
    player.panic()
    syncTransport()
  }

  /** `keepStrikes` when nobody asked for it: another song has come in. */
  const stop = (options: { readonly keepStrikes?: boolean } = {}): void => {
    if (options.keepStrikes !== true) letStrikesGo()
    transport.stop()
    player.panic()
    syncTransport()
  }

  const strikePad = (
    padId: EssentialDrumPadId,
    velocity = 100,
    source: Extract<DrumHitSource, 'touch' | 'keyboard'> = 'touch',
    eventTimeMs?: number,
  ): void => {
    const pad = essentialDrumPad(padId)
    const nowMs = clock.nowMs()
    deliverHit(
      {
        gmKey: pad.gmKey,
        velocity: Math.min(127, Math.max(1, Math.round(velocity))),
        timestampMs: nowMs,
        source,
        sourceId: pad.id,
      },
      eventTimeMs === undefined
        ? nowMs
        : normalizeDrumInputTimestampMs(
            eventTimeMs,
            nowMs,
            performance.timeOrigin,
          ),
    )
  }

  const strikeGeneralMidi = (
    gmKey: number,
    velocity = 100,
    source: Extract<DrumHitSource, 'touch' | 'keyboard'> = 'touch',
  ): boolean => {
    if (!isGeneralMidiDrumKey(gmKey)) return false
    deliverHit({
      gmKey,
      velocity: Math.min(127, Math.max(1, Math.round(velocity))),
      timestampMs: clock.nowMs(),
      source,
    })
    return true
  }

  onMount(() => {
    const keyboardTarget =
      options.keyboardTarget === undefined ? window : options.keyboardTarget
    const uninstallKeyboard =
      keyboardTarget === null
        ? () => undefined
        : installDrumKeyboardInput(deliverHit, {
            target: keyboardTarget,
            nowMs: clock.nowMs,
            timeOriginMs: () => performance.timeOrigin,
          })

    const documentTarget =
      options.documentTarget === undefined ? document : options.documentTarget
    const onVisibilityChange = (): void => {
      const visible = documentTarget?.visibilityState !== 'hidden'
      setPageVisible(visible)
      if (!visible) {
        timesAway += 1
        pause()
        // An iPhone can take the sound from a page behind and leave its clock
        // saying 'running': the next tap starts it over.
        if (soundMayStand()) playerActivated = false
      }
      // Coming back to a context the browser suspended while the page was
      // away: bring it up again before the next Play needs it.
      else if (playerActivated && player.running?.() === false) {
        void activatePlayer()
      }
    }
    documentTarget?.addEventListener('visibilitychange', onVisibilityChange)
    onVisibilityChange()

    const reducedMotionQuery =
      options.reducedMotionQuery === undefined
        ? (window.matchMedia?.('(prefers-reduced-motion: reduce)') ?? null)
        : options.reducedMotionQuery
    const onReducedMotionChange = (): void => {
      setPrefersReducedMotion(reducedMotionQuery?.matches ?? false)
    }
    reducedMotionQuery?.addEventListener?.('change', onReducedMotionChange)
    onReducedMotionChange()

    onCleanup(() => {
      uninstallKeyboard()
      documentTarget?.removeEventListener(
        'visibilitychange',
        onVisibilityChange,
      )
      reducedMotionQuery?.removeEventListener?.('change', onReducedMotionChange)
    })
  })

  onCleanup(() => {
    disposed = true
    letStrikesGo()
    unsubscribeTransport()
    unsubscribeMidi()
    midiInput.dispose()
    transport.dispose()
    try {
      player.panic()
    } catch {
      // Teardown still owns disposal when a player panic implementation fails.
    }
    try {
      void Promise.resolve(player.dispose()).catch(() => undefined)
    } catch {
      // A synchronous disposal failure must not escape Solid cleanup.
    }
  })

  return {
    /** Shared clock/transport port for authored-session consumers. */
    transportPort: transport,
    transportState,
    recordedHits,
    recentHit,
    midiState,
    midiMapping,
    runtimeFault,
    latencyCompensationMs,
    latencyCompensationSourceId,
    calibrationResult,
    pageVisible,
    prefersReducedMotion,
    /**
     * Cross the route's audio boundary from a browser-owned gesture while
     * keeping the runtime's live-input activation state in sync.
     */
    activateAudio: activatePlayer,
    /** Wait out an already-failing attempt, then make one fresh activation. */
    retryAudio: retryPlayerActivation,
    connectMidi,
    disconnectMidi: () => midiInput.disconnect(),
    selectMidiInput: (inputId: string) => midiInput.selectInput(inputId),
    beginMidiLearnForPad: (padId: EssentialDrumPadId) =>
      midiInput.beginLearn(essentialDrumPad(padId).gmKey),
    cancelMidiLearn: () => midiInput.cancelLearn(),
    clearMidiMapping: (sourceMidiKey?: number) =>
      midiInput.clearMapping(sourceMidiKey),
    play,
    pause,
    stop,
    positionSeconds: () =>
      transport.secondsForBeat(transportState().positionBeats),
    durationSeconds: () => {
      transportState()
      return transport.durationSeconds()
    },
    secondsForBeat: (beat: number) => {
      transportState()
      return transport.secondsForBeat(beat)
    },
    beatForSeconds: (seconds: number) => {
      transportState()
      return transport.beatForSeconds(seconds)
    },
    seek: (beat: number) => transport.seek(beat),
    seekSeconds: (seconds: number) => transport.seekSeconds(seconds),
    setTempoBpm: (tempoBpm: number) => transport.setTempoBpm(tempoBpm),
    setSpeedScale: (speedScale: number) => transport.setSpeedScale(speedScale),
    setCountInBeats: (countInBeats: number) =>
      transport.setCountInBeats(countInBeats),
    setLoop: (loop: DrumLoopRange | null) => transport.setLoop(loop),
    setRecording: (recording: boolean) => transport.setRecording(recording),
    clearRecording: () => transport.clearRecording(),
    schedulingWindow: (lookaheadMs?: number) =>
      transport.schedulingWindow(lookaheadMs),
    schedulingWindows: (lookaheadMs?: number) =>
      transport.schedulingWindows(lookaheadMs),
    strikePad,
    strikeGeneralMidi,
    expectCalibrationHit(expectedTimestampMs: number): boolean {
      const selectedInputId = midiState().selectedInputId
      if (!Number.isFinite(expectedTimestampMs) || selectedInputId === null) {
        calibrationExpected = null
        return false
      }
      if (
        calibrationSourceId !== null &&
        calibrationSourceId !== selectedInputId
      ) {
        resetLatencyCalibration()
      }
      calibrationSourceId = selectedInputId
      calibrationExpected = {
        timestampMs: expectedTimestampMs,
        sourceId: selectedInputId,
      }
      return true
    },
    resetLatencyCalibration,
    applyLatencyCalibration(): boolean {
      const result = calibration.result()
      setCalibrationResult(result)
      if (
        result.status !== 'ready' ||
        result.estimateMs === null ||
        calibrationSourceId === null ||
        midiState().selectedInputId !== calibrationSourceId
      ) {
        return false
      }
      appliedLatencyMs = result.estimateMs
      appliedLatencySourceId = calibrationSourceId
      setLatencyCompensationMs(result.estimateMs)
      setLatencyCompensationSourceId(calibrationSourceId)
      return true
    },
  }
}

export type DrumNightRuntimeController = ReturnType<typeof useDrumNightRuntime>
