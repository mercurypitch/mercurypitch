// ============================================================
// Retro Analog Studio — the Sing tab, as a room (Phase 3)
// ============================================================
//
// Under `IS_NATIVE_BUILD` this replaces `SingingMobileStage` at the Sing
// tab's swap point. It is a full-bleed cover photograph under the kit's
// scrims, a row of glass chips on the top scrim, the pitch trace drawn on a
// TRANSPARENT canvas as the whole middle, and nothing else: the room header
// and the transport are the shell's, and the options sheet and the end card
// are one gesture away. No web chrome, no second transport, no score.
//
// WHAT LIVES WHERE. The maths, the store and the machine are headless
// modules beside this file, each with its own suite; this component is a
// presentation of them and a wiring harness for four things it cannot avoid
// owning — the frame subscription, the microphone effect, the shell
// registration, and the free run's own time axis.
//
// THE FREE RUN'S TIME AXIS. `PitchCanvas` positions a trail by BEAT, which
// is right for a melody and meaningless for a free tracker with no transport
// running. So a free run feeds it a second-based axis: one "beat" is one
// second, `currentBeat` is the elapsed seconds, and the canvas's existing
// sliding-window maths gives an oscilloscope 16 seconds wide for nothing. A
// melody run hands back the app's real beats and the app's own history.
//
// THE TRAIL IS A MUTATED ARRAY, not a signal. `PitchCanvas` repaints from
// its own rAF loop whenever the history has anything in it, and rebuilding a
// 1500-entry array sixty times a second to tell it something it is about to
// read anyway is work nobody sees.

import type { Component, JSX } from 'solid-js'
import { createEffect, createMemo, createSignal, lazy, Match, on, onCleanup, onMount, Show, Suspense, Switch, untrack, } from 'solid-js'
import { Portal } from 'solid-js/web'
import { MIDI_PICKER } from '@/components/shared/midi-picker.messages'
import { MidiSongSelectModal } from '@/components/shared/MidiSongSelectModal'
import { MidiTrackPickerModal } from '@/components/shared/MidiTrackPickerModal'
import type { PracticeFrameListener } from '@/features/practice/usePracticeController'
import { roomName } from '@/features/rooms/room-names'
import { TAB_HOME, TAB_SINGING } from '@/features/tabs/constants'
import { getBackgroundDefinition } from '@/lib/backgrounds/background-catalog'
import { useBackgroundSurfaceController } from '@/lib/backgrounds/background-surface'
import type { PremiumExerciseId } from '@/lib/domain/exercise-contracts'
import { haptics } from '@/lib/haptics'
import { micManager } from '@/lib/mic-manager'
import { PREMIUM_EXERCISES } from '@/lib/native-build'
import { shownMelodyName } from '@/lib/saved-names'
import { buildMultiOctaveScale, scaleDegreeSet } from '@/lib/scale-data'
import { exposeForE2E } from '@/lib/test-utils'
import type { MidiSongPicker } from '@/lib/use-midi-song-picker'
import type { MidiWindow } from '@/lib/voice-window'
import { createVoiceWindowFollower, voiceWindowFor } from '@/lib/voice-window'
import { keyName, scaleType, setActiveTab, setKeyName, setScaleType, } from '@/stores'
import { melodyStore } from '@/stores/melody-store'
import type { LegendCardWords } from '@/stores/native-shell-store'
import { nativeControlsHidden, nativeShellApi, registerRunControls, roomArrivalHeld, singRoomListRequested, takeSingRoomListRequest, } from '@/stores/native-shell-store'
import { roomWordsHeld } from '@/stores/room-words-store'
import { savedMidiSongs } from '@/stores/saved-midi-songs-store'
import { VOCAL_RANGES, vocalRangePreset } from '@/stores/settings-store'
import { keepSingTake, lastSingTake, removeSingTake, singTakes, } from '@/stores/sing-takes-store'
import type { MelodyItem, PitchResult, PitchSample, ScaleDegree } from '@/types'
import { centsToNearestScaleNote, keyChipLabel, noteChipSignal, } from './hud-signals'
import type { SingRoomState } from './room-machine'
import { hasUnsavedTake as takeUndecided, micChipAction, micChipState, micIntent, offersExercises, runIsLive, runIsPaused, startsNewTake, } from './room-machine'
import { createRunOutWatch } from './run-out-watch'
import { loadSingGlass, persistSingGlass, SING_GLASS_VAR } from './sing-glass'
import { SING_ROOM } from './sing-room.messages'
import styles from './sing-room.module.css'
import { setSingCoachMarkSeen, setSingMicGranted, setSingMicOnArrival, setSingPerNoteBurn, SING_COACH_MARK, singCoachMarkSeen, singMicOnArrival, singPerNoteBurn, } from './sing-room-settings'
import { beginTake, clearSingTakeResult, dispatchSingRoom, enterSingRoom, setSingTakeResult, singRoomContext, singTakeClock, singTakePrevious, singTakeRoomLabel, singTakeSummary, takesThisSession, } from './sing-room-store'
import { SingRoomHud } from './SingRoomHud'
import { SingRoomOptions } from './SingRoomOptions'
import { SingRoomPicker } from './SingRoomPicker'
import { SingSongSheet } from './SingSongSheet'
import { SingTakeSheet } from './SingTakeSheet'
import { SingTakesSheet } from './SingTakesSheet'
import { SingPrimingArt, SingTrace } from './SingTrace'
import { singStageView } from './stage-view'
import { recordTakeFrame, startTakeRecording, takeElapsedSeconds, takeRecording, } from './take-recorder'

/** What the room hands the host so the host can build its `PitchCanvas`. */
export interface SingRoomCanvasOptions {
  pitchHistory: () => PitchSample[]
  /** The rows the trace is read against: the melody's, or the voice's own. */
  scale: () => ScaleDegree[]
  /** EMPTY in a free run: there is no melody, and a leftover one would both
   *  draw a target nobody asked for and pull the whole view to its own
   *  octave, dropping the sung line off the top of the canvas as an
   *  out-of-view artifact. */
  melody: () => MelodyItem[]
  currentBeat: () => number
  totalBeats: () => number
  isPlaying: () => boolean
  isPaused: () => boolean
  perNoteBurn: () => boolean
  /** Nothing is moving: draw once and stop. */
  frozen: () => boolean
  /** The two octaves a free run is drawn in, following the voice; null in a
   *  melody run, whose view fits the melody. */
  viewWindow?: () => MidiWindow | null
}

export interface SingRoomStageProps {
  picker: MidiSongPicker
  /** The melody on the stage. A free run draws none of it. */
  melody: () => MelodyItem[]
  /** The app's own transport position, for a melody run. */
  currentBeat: () => number
  totalBeats: () => number
  /** The app's trail, for a melody run. A free run keeps its own. */
  pitchHistory: () => PitchSample[]
  currentPitch: () => PitchResult | null
  targetPitch: () => number | null
  subscribeFrames: (listener: PracticeFrameListener) => () => void
  /** The canvas, built by the host so the room never imports PitchCanvas. */
  renderCanvas: (options: SingRoomCanvasOptions) => JSX.Element

  micActive: () => boolean
  /** How loud the mic hears the singer: RMS, 0..1. Read a frame at a time. */
  micLevel?: () => number
  /** Resolves false on a refusal; `micManager` says why. Must be awaited
   *  inside the gesture that asked, so the audio context resumes with it. */
  startMic: () => Promise<boolean>
  stopMic: () => void
  /**
   * Build and un-suspend the audio context, INSIDE the gesture that called.
   *
   * iOS resumes a context only from a gesture and routes WebAudio through the
   * silent-switch session until a media element has played, so this has to
   * run before the first `await` of the tap that asks for the microphone.
   */
  primeAudio: () => void
  /** Is the audio clock actually running? A capture over a suspended context
   *  is a live device feeding a dead line. */
  audioRunning: () => boolean

  isPlaying: () => boolean
  isPaused: () => boolean
  onPlay: () => void
  onPause: () => void
  onResume: () => void
  onStop: () => void
  isCountingIn: () => boolean
  countInBeat: () => number

  onSessionSkip: () => void
  onSessionEnd: () => void

  speed: () => number
  onSpeedChange: (value: number) => void
  volume: () => number
  onVolumeChange: (value: number) => void
  metronomeEnabled: () => boolean
  onMetronomeToggle: () => void
  onOctaveShift: (delta: number) => void
  onAutoCalibrate: () => void
}

/** The free run's window, in the seconds it uses for beats. */
const FREE_WINDOW_SECONDS = 17

/** One shared empty array: a new one per frame is a new prop every frame. */
const EMPTY_MELODY: MelodyItem[] = []
const EMPTY_HISTORY: PitchSample[] = []

// ── The way in to the premium exercises ──────────────────────
//
// The exercise row and its picker live in the premium-exercises feature
// and load on first draw, on a build that has them. Each island is a
// ternary on PREMIUM_EXERCISES with the dynamic import inside it, so a
// build without them folds both to nothing: the row, the picker and Long
// note's stored signals never reach its graph. A static import would run
// even under a folded branch (MISTAKES.md).
//
// The props are declared here, not imported: a type import from that
// feature would count as a cross-feature import, and assigning the lazy
// component to these types still checks the shape.

interface ExerciseRowProps {
  disabled: boolean
  onOpen: (id: PremiumExerciseId) => void
  onBrowse: () => void
}

interface ExercisePickerProps {
  isOpen: boolean
  close: () => void
  onPick: (id: PremiumExerciseId) => void
  legend?: LegendCardWords | null
  onLegend?: () => void
}

const ExerciseRow: Component<ExerciseRowProps> = PREMIUM_EXERCISES
  ? lazy(async () =>
      import('@/features/premium-exercises/sing-entry').then((module) => ({
        default: module.ExerciseRow,
      })),
    )
  : () => null

const ExercisePicker: Component<ExercisePickerProps> = PREMIUM_EXERCISES
  ? lazy(async () =>
      import('@/features/premium-exercises/sing-entry').then((module) => ({
        default: module.ExercisePicker,
      })),
    )
  : () => null

/** How long the clock may stand once the mic is open, ms. */
const CLOCK_COMES_MS = 1000

export const SingRoomStage: Component<SingRoomStageProps> = (props) => {
  const [optionsOpen, setOptionsOpen] = createSignal(false)
  /** "Your takes", from the pitch pill (R4). */
  const [takesOpen, setTakesOpen] = createSignal(false)
  /** Play again · Change song · Remove, from the song chip (R1). */
  const [songOpen, setSongOpen] = createSignal(false)
  /** The room sheet — which photograph, and the veil over it (R5). */
  const [pickerOpen, setPickerOpen] = createSignal(false)
  /** The premium exercises, one card each: from the row's door, the lone
   *  "Exercises" pill, or the options. */
  const [exercisesOpen, setExercisesOpen] = createSignal(false)
  const [glass, setGlass] = createSignal(loadSingGlass())

  // The premium catalogue is retained only while the picker is open: the room
  // itself is three free public covers and has no business asking a server
  // about supporter art to draw one of them. That is the silent-first
  // contract `useBackgroundSurfaceController` takes this flag for.
  const background = useBackgroundSurfaceController('sing', pickerOpen)

  // The room is named for the cover it draws: with the Choir Room picked it
  // is the Choir Room, not the studio the room first opened on. The header
  // chip says it, the session pill follows it while the run's room is on
  // screen, and a take ends with it (the take card keeps that name). It is
  // the cover drawn, not one still on its way, under the name the picker
  // gives it: a supporter cover's is the server's title, which Studio can
  // change. A cover neither knows keeps the room's own name.
  const roomLabel = createMemo(() => {
    const id = background.resolved().id
    return (
      background.options().find((option) => option.id === id)?.label ??
      getBackgroundDefinition(id)?.label ??
      roomName('sing')
    )
  })

  // The take on the card is the STORE's, not this component's. Both halves of
  // it — the state that says a card is open and the summary the card draws —
  // have to survive a remount or neither may: see `sing-room-store.ts`.
  const summary = singTakeSummary

  const ctx = singRoomContext
  const state = (): SingRoomState => ctx().state

  /** What the middle of the room is showing. One answer, in `stage-view.ts`. */
  const view = createMemo(() => singStageView(ctx()))

  /** A melody run: the app's transport is the thing that is running. */
  const melodyRun = (): boolean => props.isPlaying() || props.isPaused()

  const scalePitchClasses = createMemo(() =>
    scaleDegreeSet(keyName(), scaleType()),
  )

  // ── The take ───────────────────────────────────────────────

  // ── The free run's two octaves ─────────────────────────────
  //
  // Opens on the singer's voice type and follows a voice that settles above
  // or below it (`src/lib/voice-window.ts` has the rules). Component state,
  // not the take recorder's: a room that comes back from another tab opens on
  // the voice type again and finds the voice within a third of a second.
  const homeWindow = createMemo(() =>
    voiceWindowFor(VOCAL_RANGES[vocalRangePreset()]),
  )
  const follower = createVoiceWindowFollower(untrack(homeWindow))
  const [freeWindow, setFreeWindow] = createSignal<MidiWindow>(
    follower.window(),
  )
  const resetFreeWindow = (): void => {
    follower.reset(homeWindow())
    setFreeWindow(follower.window())
  }
  // A new voice type is a new home, at once.
  createEffect(on(homeWindow, resetFreeWindow, { defer: true }))

  const startTake = (): void => {
    startTakeRecording()
    beginTake()
    resetFreeWindow()
  }

  const endTake = (): boolean => {
    const computed = takeRecording.summary.summarize(takesThisSession())
    if (computed === null) {
      clearSingTakeResult()
      return false
    }
    // The previous take is captured BEFORE Keep writes, so the line the
    // singer is reading cannot change into a comparison with the take they
    // are deciding about.
    setSingTakeResult(
      computed,
      lastSingTake(),
      { startedAt: takeRecording.startedAtEpoch, endedAt: Date.now() },
      untrack(roomLabel),
    )
    return true
  }

  /**
   * Store the take on the card and close it.
   *
   * EVERY way out of the card that is not Discard lands here — Keep, Back,
   * the backdrop, leaving the room. Four numbers and two timestamps that stay
   * on this phone are not worth losing to a mis-tap, and a card that silently
   * threw a take away on a Back is the opposite of what its footer promises.
   */
  const keepTake = (): void => {
    const computed = summary()
    if (computed !== null) {
      const clock = singTakeClock()
      keepSingTake({
        id: `${clock.endedAt}-${computed.takeNumber}`,
        startedAt: clock.startedAt,
        endedAt: clock.endedAt,
        durationMs: computed.durationMs,
        takeNumber: computed.takeNumber,
        lowNote: computed.range?.lowLabel ?? null,
        highNote: computed.range?.highLabel ?? null,
        heldWithinCents: computed.heldWithinCents,
      })
    }
    clearSingTakeResult()
    dispatchSingRoom({ type: 'take-decided' })
  }

  // `startsNewTake` is the whole rule, and it lives in the machine because
  // the effect below re-runs on EVERY dispatch: the context is a new object
  // each time, so `on(state)` fires even when the state did not move.
  createEffect(
    on(state, (next, previous) => {
      if (startsNewTake(previous, next)) startTake()
    }),
  )

  // ── The microphone, which nothing else in the room touches ──

  /** One answer for "the device did not open", wherever it was asked from. */
  const micFailed = (): void => {
    const kind = micManager.getError()?.kind
    if (kind === 'permission-denied' || kind === 'no-device') {
      // The remembered grant is how the room skips the priming screen; a
      // refusal makes it a lie, and a room that trusts it keeps reaching for
      // a device it has been told it may not have.
      setSingMicGranted(false)
      dispatchSingRoom({ type: 'mic-denied' })
      return
    }
    dispatchSingRoom({ type: 'mic-unavailable' })
  }

  /**
   * The priming screen's Continue is asking for the mic. The room is not live
   * until the answer is settled, and wants the mic all the same: it used to
   * shut the one the singer had just allowed, and open it again.
   */
  const [asking, setAsking] = createSignal<object | null>(null)
  const wantsMic = (): boolean =>
    micIntent(ctx()) ||
    (asking() !== null && ctx().active && state() === 'priming')
  /** The one on its way, which is let go of where the room wants it no more. */
  const [opening, setOpening] = createSignal<object | null>(null)
  const letMicGo = (): void => {
    if (!props.micActive() && untrack(opening) === null) return
    setOpening(null)
    setAsking(null)
    props.stopMic()
  }

  /** The clock runs, or comes to within CLOCK_COMES_MS while it is wanted. */
  const soundComes = async (): Promise<boolean> => {
    const until = Date.now() + CLOCK_COMES_MS
    while (untrack(wantsMic) && Date.now() < until) {
      if (untrack(props.audioRunning)) return true
      await new Promise((resolve) => setTimeout(resolve, 50))
    }
    return untrack(props.audioRunning)
  }

  /**
   * Did the device open onto a clock that is actually running, for a room
   * that still wants it?
   *
   * A capture over a suspended context is the worst of both: the chip says
   * "Listening", the trace never moves, and nothing says why. The room rests
   * instead and the chip becomes the way back in — a tap on it is a gesture,
   * which is the one thing iOS will resume a context from.
   *
   * Not at the first look: opening the mic has the phone change its audio
   * session, and the clock can stand for a moment as it does. Given up then,
   * the tap that allowed the mic had to be made again.
   */
  const claimLive = async (): Promise<boolean> => {
    const runs = await soundComes()
    // Left, paused or muted meanwhile: the mic went with that.
    if (!untrack(wantsMic)) return false
    if (runs) return true
    // Dispatch BEFORE the stop. The intent effect watches `micIntent`, and
    // while the state still says live a release looks like a device that
    // dropped out — so it opened the microphone again, once, before
    // `mic-suspended` landed and took the intent away.
    dispatchSingRoom({ type: 'mic-suspended' })
    letMicGo()
    return false
  }

  /** The mic, asked for and opened; false where the room rests without it. */
  const openMic = async (): Promise<boolean> => {
    const mine = {}
    setOpening(mine)
    try {
      const granted = await props.startMic()
      // Let go of meanwhile: a later one, if any, has the answer.
      if (untrack(opening) !== mine) return false
      if (!granted) {
        if (untrack(wantsMic)) micFailed()
        return false
      }
      if (untrack(asking) !== null) setSingMicGranted(true)
      return (await claimLive()) && untrack(opening) === mine
    } finally {
      if (untrack(opening) === mine) setOpening(null)
    }
  }

  const requestMic = async (): Promise<void> => {
    const mine = {}
    setAsking(mine)
    try {
      if (await openMic()) dispatchSingRoom({ type: 'mic-granted' })
    } finally {
      if (untrack(asking) === mine) setAsking(null)
    }
  }

  // Behind another tab or app the mic is given back after a while
  // (mic-manager.ts). The room opens it again once the singer is there.
  const pageShows = (): boolean => document.visibilityState !== 'hidden'
  const [singerThere, setSingerThere] = createSignal(pageShows())
  onMount(() => {
    const look = (): void => {
      setSingerThere(pageShows())
    }
    document.addEventListener('visibilitychange', look)
    onCleanup(() => document.removeEventListener('visibilitychange', look))
  })

  createEffect(() => {
    if (!wantsMic()) return letMicGo()
    // The door's own ask is on its way, or one of the room's.
    const coming = asking() !== null || opening() !== null
    if (singerThere() && !props.micActive() && !coming) void openMic()
  })
  onCleanup(() => {
    if (untrack(opening) !== null) letMicGo()
  })

  // ── The frame stream ───────────────────────────────────────

  const onFrame: PracticeFrameListener = (frame) => {
    if (!micIntent(ctx())) return
    const pitch = frame.pitch
    const freq = pitch !== null && pitch.frequency > 0 ? pitch.frequency : 0
    const melody = melodyRun()

    // The reference the end card measures against: the target in a melody
    // run, the nearest note OF THE KEY in a free one (brief §5).
    const target = props.targetPitch()
    const against =
      freq === 0
        ? null
        : melody && target !== null && target > 0
          ? {
              cents: 1200 * Math.log2(freq / target),
              midi: Math.round(69 + 12 * Math.log2(freq / 440)),
            }
          : centsToNearestScaleNote(freq, scalePitchClasses())

    recordTakeFrame({
      atMs: frame.atMs,
      freq,
      cents: against?.cents ?? 0,
      midi: against?.midi ?? 0,
      // A melody run draws from the app's own history, which the app fills
      // only while its transport is running. A free run has none.
      trail: !melody,
    })

    // The fractional note, not the rounded one the end card keeps: a voice
    // a little flat of the bottom row is still on it.
    if (!melody) {
      const next = follower.push(
        frame.atMs,
        freq > 0 ? 69 + 12 * Math.log2(freq / 440) : null,
      )
      if (next !== freeWindow()) setFreeWindow(next)
    }
  }

  // ── The run, and the shell that drives it ──────────────────

  const handlePause = (): void => {
    dispatchSingRoom({ type: 'pause' })
    if (melodyRun() && props.isPlaying()) props.onPause()
  }

  const handleResume = (): void => {
    dispatchSingRoom({ type: 'resume' })
    if (props.isPaused()) props.onResume()
  }

  const handleStop = (): void => {
    if (melodyRun()) props.onStop()
    // The run is over by a decision, so nothing about it can "run out" any
    // more — and the next run has to be seen running again before it can.
    // Without this the latch survived a Stop, and the first frames of the
    // run after it read (live, stopped) with the latch already set — which
    // ends the next take the moment it starts. Load-bearing, not a belt over
    // the settle: `SingRoomStage.test.tsx` ("Stop, then the next melody run")
    // goes red without this line (review N1).
    runOut.cancel()
    dispatchSingRoom({ type: 'stop', hasTake: endTake() })
  }

  /**
   * The melody reached its own end (R1).
   *
   * The same ending as Stop, minus the transport: it has already stopped
   * itself, which is what this is about. The take ends, and the card opens if
   * there was one — the failure it replaces is a run that just vanished,
   * leaving the room in `live` over a transport that had finished.
   *
   * EVERY SHEET GOES FIRST, for the reason a park shuts them. Until this path
   * existed a card could only open from the shell's Stop, and a sheet covers
   * the band the Stop is on; now the pill (R4), the gear and the song sheet
   * are all reachable during a run, and the card opened ON TOP of whichever
   * was open — two `aria-modal` dialogs, two focus traps, and the sheet still
   * there after Keep or Discard (review F4).
   */
  const handleMelodyRanOut = (): void => {
    closeAllRoomSheets()
    dispatchSingRoom({ type: 'stop', hasTake: endTake() })
  }

  /**
   * Is the transport's silence the melody finishing, or something else?
   *
   * The latch and the microtask settle that answer that are in
   * `run-out-watch`, where a run is an array of transport frames instead of a
   * component nothing renders in a test. Both were deleted by the reviewer
   * against a green suite (review F8); both are now a failing test.
   */
  const runOut = createRunOutWatch({
    ctx,
    transport: () => ({
      isPlaying: props.isPlaying(),
      isPaused: props.isPaused(),
    }),
    // A microtask already runs outside the effect that queued it, so these
    // reads are untracked anyway; saying so keeps it that way if the settle
    // ever grows a reader that matters.
    settle: (decide) => queueMicrotask(() => untrack(decide)),
    onRanOut: handleMelodyRanOut,
  })

  createEffect(() => {
    // The three signals the decision reads, read HERE: the watch itself
    // short-circuits, and an effect subscribed to only the signals a given
    // frame happened to reach is an effect that misses the next one.
    void props.isPlaying()
    void props.isPaused()
    void ctx()
    runOut.observe()
  })

  const handlePark = (): void => {
    if (props.isPlaying()) props.onPause()
    // A sheet or a picker left open outlives the park otherwise: the room
    // unmounts with it open and comes back with a modal over a paused run.
    closeAllRoomSheets()
    if (state() === 'priming') dispatchSingRoom({ type: 'priming-cancel' })
    if (takeUndecided(ctx())) keepTake()
    dispatchSingRoom({ type: 'leave' })
    letMicGo()
  }

  /**
   * Does the room offer the premium exercises right now? At rest and in a
   * free run (`offersExercises`), and only when the shell can open one: a
   * build without them registers no `openExercise`.
   */
  const exercisesOffered = (): boolean =>
    offersExercises(ctx()) && nativeShellApi()?.openExercise !== undefined

  /** The picker, over whatever is running: the gear's options leave a run
   *  going too. */
  const openExercises = (): void => {
    haptics.tapLight()
    setExercisesOpen(true)
  }

  /**
   * Open a premium exercise over the room, from the row or the picker.
   *
   * The exercise needs the microphone to itself, so a free run ends first,
   * and its take is kept, as every other way out of the end card keeps it
   * (Back, a park). Then every sheet closes and the room hands the mic
   * back. Unlike a park there is no leave: Back from the exercise returns
   * to this room at rest.
   */
  const leaveForExercise = (id: PremiumExerciseId): void => {
    windDownForRoom()
    nativeShellApi()?.openExercise?.(id)
  }

  /** The running Legend from its card over the exercises, the same way. */
  const leaveForLegend = (): void => {
    windDownForRoom()
    nativeShellApi()?.legend?.open()
  }

  /** What every room pushed over this one is owed: the mic, and no run. */
  const windDownForRoom = (): void => {
    haptics.tapLight()
    if (state() === 'priming') dispatchSingRoom({ type: 'priming-cancel' })
    if (runIsLive(ctx()) || runIsPaused(ctx())) {
      handleStop()
      if (takeUndecided(ctx())) keepTake()
    }
    closeAllRoomSheets()
    letMicGo()
  }

  /**
   * Back, once the shell's own layers have declined it.
   *
   * The room's overlays in the order they are stacked. The end card is last
   * and closes by KEEPING: a summary is four numbers that never leave the
   * phone, and losing one to a Back is worse than storing one nobody wanted.
   */
  /** Shut every sheet and modal the room is holding, topmost first. */
  const closeRoomSheets = (): boolean => {
    if (props.picker.trackModalSong() !== null) {
      props.picker.setTrackModalSong(null)
      return true
    }
    if (props.picker.isModalOpen()) {
      props.picker.setIsModalOpen(false)
      return true
    }
    if (takesOpen()) {
      setTakesOpen(false)
      return true
    }
    if (songOpen()) {
      setSongOpen(false)
      return true
    }
    if (pickerOpen()) {
      setPickerOpen(false)
      return true
    }
    if (exercisesOpen()) {
      setExercisesOpen(false)
      return true
    }
    if (optionsOpen()) {
      setOptionsOpen(false)
      return true
    }
    return false
  }

  /**
   * Shut ALL of them, not just the topmost.
   *
   * A Back closes one thing; leaving the room, or ending a run, has to leave
   * nothing behind. Two of these can be open at once — the song picker's
   * modal with the track modal on top of it — so one step is not enough.
   */
  const closeAllRoomSheets = (): void => {
    // Bounded, because a step that closes nothing returns false and a step
    // that closes something removes one of a fixed list.
    for (let step = 0; step < 8; step += 1) {
      if (!closeRoomSheets()) return
    }
  }

  const closeRoomOverlay = (): boolean => {
    // THE CARD FIRST, because it is the topmost thing the room draws and the
    // comment above has always claimed to go topmost first. It asked the
    // sheets before it, so in the one case where two overlays could coexist
    // Back closed the one underneath and left the card on screen (F4). It
    // closes by KEEPING: a summary is four numbers that never leave the
    // phone, and losing one to a Back is worse than storing one nobody
    // wanted.
    if (takeUndecided(ctx())) {
      keepTake()
      return true
    }
    if (closeRoomSheets()) return true
    // The priming door, below the card and below the sheets. It is a portal
    // with one button on it, so a press that is not Continue has to be able
    // to close it — otherwise `priming` sticks and the room comes back with
    // a door over it and no way past.
    if (state() === 'priming') {
      dispatchSingRoom({ type: 'priming-cancel' })
      return true
    }
    return false
  }

  // The arrival — which, with a remembered grant, is the microphone opening
  // on its own — waits while the shell holds it. The alley's Enter mounts
  // this room UNDER a clone of the door it opened, with that door's ambient
  // still fading (S4 brief §2); the room starts once the clone is gone and
  // the alley is silent. Nothing holds it on the web, or on any other way in,
  // so everywhere else this is the `enterSingRoom()` it always was, run in
  // the same place: before the rest of the mount below.
  let arrived = false
  createEffect(() => {
    if (arrived || roomArrivalHeld()) return
    arrived = true
    untrack(enterSingRoom)
  })

  onMount(() => {
    onCleanup(props.subscribeFrames(onFrame))

    // What the room thinks is happening, for the walk that drives it.
    // A trace that is not drawing has four possible reasons and a
    // screenshot distinguishes none of them; this says which one it is.
    // Written only under `window.E2E_TEST_MODE`, as everything here is.
    //
    // Deliberately NOT a tracked scope: it is polled by a walk, one call at a
    // time, and reading these signals is the whole job. Nothing subscribes.
    // eslint-disable-next-line solid/reactivity
    exposeForE2E('mpSingRoom', () => ({
      state: ctx().state,
      micIntent: micIntent(ctx()),
      melodyRun: melodyRun(),
      melodyLoaded: ctx().melodyLoaded,
      view: singStageView(ctx()),
      trail: takeRecording.trail.length,
      frames: takeRecording.summary.frameCount,
      elapsedSeconds: takeElapsedSeconds(),
      audioRunning: props.audioRunning(),
      chip: micChipState(ctx(), props.micActive()),
      cardOpen: summary() !== null && ctx().state === 'ended',
    }))
    onCleanup(
      registerRunControls({
        tab: TAB_SINGING,
        // A getter, so the header's chip follows a new cover the moment it
        // is drawn: the shell reads it where it tracks. The pill follows it
        // too while this room is registered, and keeps the last name once
        // the room unmounts (run-shell-store.ts).
        get roomLabel() {
          return roomLabel()
        },
        isPlaying: () => runIsLive(ctx()),
        isPaused: () => runIsPaused(ctx()),
        isCountingIn: () => props.isCountingIn(),
        countInBeat: () => props.countInBeat(),
        pause: handlePause,
        resume: handleResume,
        stop: handleStop,
        park: handlePark,
        openOptions: () => {
          dismissCoachMark()
          setOptionsOpen(true)
        },
        // The room name chip in the shell's header. The shell owns no picker,
        // so the chip is a button only because this is here (R5).
        openRoomPicker: () => {
          setPickerOpen(true)
        },
        isRoomOverlayOpen: () =>
          optionsOpen() ||
          takesOpen() ||
          songOpen() ||
          pickerOpen() ||
          exercisesOpen() ||
          props.picker.isModalOpen() ||
          props.picker.trackModalSong() !== null ||
          takeUndecided(ctx()) ||
          state() === 'priming',
        hasError: () => state() === 'denied',
        closeRoomOverlay,
        // The end card IS the decision, so the shell's Keep alert only has
        // something to ask about while that card is open and undecided.
        hasUnsavedTake: () => takeUndecided(ctx()),
      }),
    )
    // Any unmount is a leave: the shell parks a run on its way out, and
    // every other way of leaving the tab still has to release the room.
    // A card still open at that point is kept, never dropped.
    onCleanup(() => {
      // The last frame of a run can have queued a decision; without this it
      // lands a microtask later on a room that is no longer here, dispatching
      // into a store the next arrival will read (review F12).
      runOut.cancel()
      if (takeUndecided(ctx())) keepTake()
      dispatchSingRoom({ type: 'leave' })
    })
  })

  // The sheet's switch and the machine's copy of it, kept in step.
  createEffect(() => {
    dispatchSingRoom({ type: 'set-mic-on-arrival', value: singMicOnArrival() })
  })

  // ── Chips, copy and the coach mark ─────────────────────────

  const dismissCoachMark = (): void => {
    if (!singCoachMarkSeen()) setSingCoachMarkSeen(true)
  }

  /**
   * The melody, but only once one was chosen HERE.
   *
   * `melodyStore` always has one: the app loads a default at boot, so asking
   * it directly drew a song chip on a fresh arrival for a melody nobody
   * picked — a melody run announced to somebody the brief opens as a free
   * tracker with no melody at all (§5).
   */
  const songName = (): string | null => {
    const melody = ctx().melodyLoaded ? melodyStore.currentMelody() : null
    return melody && shownMelodyName(melody.name)
  }

  const changeKey = (next: string): void => {
    setKeyName(next)
    melodyStore.refreshScale(next, melodyStore.getCurrentOctave(), scaleType())
  }

  const changeScale = (next: string): void => {
    setScaleType(next)
    melodyStore.refreshScale(keyName(), melodyStore.getCurrentOctave(), next)
  }

  /**
   * Loading a melody IS starting the melody run (brief §3): there is no
   * second control for it, and a loaded melody sitting silently behind a
   * free tracker is a room that ignored what it was just asked for.
   */
  const startMelodyRun = (): void => {
    dispatchSingRoom({ type: 'melody-play' })
    props.onPlay()
  }

  const openSongPicker = (): void => {
    setOptionsOpen(false)
    setSongOpen(false)
    props.picker.setIsModalOpen(true)
  }

  // A list another screen asked for on its way here: the songs, by "Sing a
  // song" at the end of the Warm-up (DESIGN-warm-up.md N15), or the
  // exercises, by "Start an exercise" on the Progress page. Taken once, as
  // the room shows.
  if (PREMIUM_EXERCISES) {
    createEffect(
      on(singRoomListRequested, (asked) => {
        if (asked === null) return
        const list = takeSingRoomListRequest()
        if (list === 'songs') openSongPicker()
        if (list === 'exercises') setExercisesOpen(true)
      }),
    )
  }

  /**
   * "Remove" on the song sheet: put the melody down (R1).
   *
   * A melody run that is still going ends first, exactly as Stop would end
   * it — the alternative is a trace measured against a target the room has
   * just taken off the screen. The unload follows, so the free tracker is
   * what the room rests into.
   */
  const removeMelody = (): void => {
    setSongOpen(false)
    if (melodyRun() || ctx().melody) handleStop()
    dispatchSingRoom({ type: 'melody-unload' })
  }

  /**
   * The rows the free tracker is read against.
   *
   * NOT the melody's scale. With no melody loaded that scale is one octave
   * somewhere around middle C, and the canvas fits its view to it — so a
   * voice an octave above sat off the top of the canvas and its line was
   * dropped as an out-of-view artifact. The singer's own declared range is
   * the right window for a tracker with nothing to track against, and it is
   * the same answer Zen uses.
   *
   * These rows only NAME the lines now. What the view shows is `freeWindow`:
   * whole octaves made a low voice's view three octaves tall (B1 to B4 on a
   * phone on its side), with every row squeezed to a sliver.
   */
  const freeScale = createMemo(() => {
    const range = VOCAL_RANGES[vocalRangePreset()]
    return buildMultiOctaveScale(
      keyName(),
      range.minOctave,
      Math.max(1, range.maxOctave - range.minOctave + 1),
      scaleType(),
    )
  })

  const canvasOptions: SingRoomCanvasOptions = {
    pitchHistory: () =>
      melodyRun() ? props.pitchHistory() : takeRecording.trail,
    melody: () => (melodyRun() ? props.melody() : EMPTY_MELODY),
    scale: () => (melodyRun() ? melodyStore.currentScale() : freeScale()),
    currentBeat: () =>
      melodyRun() ? props.currentBeat() : takeElapsedSeconds(),
    totalBeats: () =>
      melodyRun()
        ? props.totalBeats()
        : Math.max(FREE_WINDOW_SECONDS, takeElapsedSeconds() + 1),
    // A free run has no transport at all, and telling the canvas it is
    // "playing" would start its arc physics over an empty melody. The head
    // dot rides `traceStyle: 'spectrum'` instead.
    isPlaying: () => melodyRun() && props.isPlaying(),
    isPaused: () => melodyRun() && props.isPaused(),
    perNoteBurn: () => singPerNoteBurn(),
    // Nothing arrives while the mic is not capturing and no transport is
    // running, so the picture cannot change. Without this the canvas cleared
    // and repainted a still trace behind the end card fifty-six times a
    // second, on a phone, for nothing.
    frozen: () => !melodyRun() && !micIntent(ctx()),
    viewWindow: () => (melodyRun() ? null : freeWindow()),
  }

  /**
   * The same canvas, resting: the loaded melody's target line and nothing
   * else (R1). No trail — a run's leftover line under a target it was never
   * measured against is a picture of something that did not happen — and
   * frozen, because nothing here moves until the capsule is pressed.
   */
  const previewOptions: SingRoomCanvasOptions = {
    pitchHistory: () => EMPTY_HISTORY,
    melody: () => props.melody(),
    scale: () => melodyStore.currentScale(),
    currentBeat: () => 0,
    totalBeats: () => props.totalBeats(),
    isPlaying: () => false,
    isPaused: () => false,
    perNoteBurn: () => false,
    frozen: () => true,
  }

  const onCapsule = (): void => {
    // Not until the room has arrived. Under an alley door the room is
    // mounted beneath the growing clone, and a tap in that window started a
    // take whose microphone only opened when the arrival was released.
    if (!ctx().active) return
    haptics.tapLight()
    // Still inside the tap: iOS un-suspends a context, and promotes the page
    // to the audible session, only from a gesture. Before any await.
    props.primeAudio()
    // One acquisition, and it is the effect's: dispatching moves the state,
    // the effect sees the intent change and opens the device inside this same
    // task. A second `startMic()` here asked the engine twice for one tap.
    dispatchSingRoom({ type: 'sing-a-note' })
  }

  return (
    <div
      class={styles.room}
      data-testid="sing-room"
      data-controls-hidden={nativeControlsHidden() ? 'true' : undefined}
      style={{
        ...background.resolvedStyle(),
        [SING_GLASS_VAR]: String(glass()),
      }}
    >
      {/* data-room-background: the picture a door's clone waits on before it
          fades (apps/mercurypitch alley-entry.ts). */}
      <div class={styles.cover} data-testid="sing-cover" data-room-background />
      {/* The veil the room sheet's slider moves (R5). Named for the walk: its
          computed opacity IS the setting, and nothing else on screen says
          what the slider just did. */}
      <div class={styles.scrimDim} data-testid="sing-scrim-dim" />
      <div class={styles.scrimTop} />
      <div class={styles.scrimBottom} />

      {/* Out of sight while the shell holds the room's words: the native
          onboarding is opening over it, and its words flashed under the
          onboarding's first frames (room-words-store.ts).

          The column is drawn over the photograph, which is dark in either
          app theme, so it takes the dark stage's palette (dark-stage.css):
          in light its words were the light theme's dark inks on a dark
          room, 1.3:1. The column, not the room: the room's sheets anchor
          beside it, and a sheet takes the palette at its anchor, so they
          stay in the app's theme as every other sheet does. */}
      <div
        class={`${styles.ui} mp-dark-stage`}
        classList={{ [styles.wordsHeld]: roomWordsHeld() }}
        data-testid="sing-column"
      >
        <SingRoomHud
          note={() => noteChipSignal(props.currentPitch())}
          keyLabel={() => keyChipLabel(keyName(), scaleType())}
          micState={() => micChipState(ctx(), props.micActive())}
          micLevel={props.micLevel}
          micAction={() => micChipAction(ctx())}
          songName={songName}
          onOpenKey={() => {
            dismissCoachMark()
            setOptionsOpen(true)
          }}
          onToggleMic={() => {
            // The chip is the capsule while resting: same rule, same reason.
            if (!ctx().active) return
            dismissCoachMark()
            // Resting: the chip IS the capsule, gesture and all.
            if (micChipAction(ctx()) === 'start') {
              onCapsule()
              return
            }
            haptics.tapLight()
            dispatchSingRoom({ type: 'toggle-mute' })
          }}
          onOpenSong={() => {
            haptics.tapLight()
            setSongOpen(true)
          }}
          onOpenTakes={() => {
            dismissCoachMark()
            haptics.tapLight()
            setTakesOpen(true)
          }}
          coachMark={
            // One coach mark, dismissed by use, about the pitch pill: the
            // HUD hangs it from that pill.
            <Show when={!singCoachMarkSeen() && state() === 'live'}>
              <div class={styles.coach} data-testid="sing-coach-mark">
                <b class={styles.coachTitle}>{SING_COACH_MARK.title}</b>
                {SING_COACH_MARK.body}
              </div>
            </Show>
          }
        />

        {/* THE ROOM'S OWN VISUALLY-HIDDEN CLASS, not `sr-only`: that class is
            defined in no stylesheet this repository ships, so this live
            region rendered as ordinary text right under the HUD — the second
            "No voice" the owner reported under native (R3). */}
        <span class={styles.srOnly} aria-live="polite">
          {noteChipSignal(props.currentPitch()).announce}
        </span>

        {/* Four pictures, one answer, and the answer is `stage-view.ts` —
            the nest of fallbacks this replaces had the melody preview (R1)
            nowhere to go that could be read in one pass. */}
        <div
          classList={{
            [styles.canvasWrap]: true,
            [styles.canvasResting]: view() === 'melody-preview',
          }}
          data-view={view()}
          data-window-low={melodyRun() ? undefined : freeWindow().minMidi}
          data-window-high={melodyRun() ? undefined : freeWindow().maxMidi}
          data-testid="sing-stage"
        >
          <Switch fallback={<SingTrace variant="silent" />}>
            <Match when={view() === 'run'}>
              {props.renderCanvas(canvasOptions)}
            </Match>
            {/* The same canvas, dimmed and still: the chip says a melody is
                loaded, so the staff shows the line it will be sung against
                rather than an empty dashed one. */}
            <Match when={view() === 'melody-preview'}>
              {props.renderCanvas(previewOptions)}
            </Match>
            <Match when={view() === 'demo'}>
              <div class={styles.traceWrap}>
                <span class={styles.demoChip}>{SING_ROOM.demoChip}</span>
                <SingTrace variant="demo" labelled />
              </div>
            </Match>
          </Switch>
        </div>

        {/* The way in to the exercises: the last one, and all of them. One
            line, at rest above the capsule and in a free run between the
            stage and the shell's transport, so the row stays put when rest
            turns into a run. The slot holds the line while the code loads. */}
        {PREMIUM_EXERCISES ? (
          <Show when={exercisesOffered()}>
            <div class={styles.exerciseSlot}>
              <Suspense>
                <ExerciseRow
                  disabled={!ctx().active}
                  onOpen={leaveForExercise}
                  onBrowse={openExercises}
                />
              </Suspense>
            </div>
          </Show>
        ) : null}

        {/* R0/R1 — the silent trace asks for nothing, and one capsule is the
            moment of intent the permission is asked inside. */}
        <Show when={state() === 'resting'}>
          <div class={styles.foot}>
            <Show when={ctx().permission === 'unknown'}>
              <div class={styles.footWords}>
                <p
                  classList={{ [styles.display]: true, [styles.onCover]: true }}
                >
                  {SING_ROOM.restTitle}
                </p>
                <p classList={{ [styles.body]: true, [styles.onCover]: true }}>
                  {SING_ROOM.restBody}
                </p>
              </div>
            </Show>
            <div class={styles.footActions}>
              <button
                type="button"
                class={styles.capsule}
                onClick={onCapsule}
                aria-disabled={ctx().active ? undefined : 'true'}
                data-testid="sing-capsule"
              >
                {ctx().melodyLoaded
                  ? SING_ROOM.continueMelody
                  : SING_ROOM.singNote}
              </button>
            </div>
          </div>
        </Show>

        {/* D — usable and honest: a labelled demo line, Settings one tap
            away, and the rooms still open. */}
        <Show when={state() === 'denied'}>
          <div class={styles.foot} data-testid="sing-denied">
            <div class={styles.footWords}>
              <p classList={{ [styles.head]: true, [styles.onCover]: true }}>
                {SING_ROOM.deniedTitle}
              </p>
              <p classList={{ [styles.body]: true, [styles.onCover]: true }}>
                {SING_ROOM.deniedBody}
              </p>
            </div>
            <div class={styles.footActions}>
              <button
                type="button"
                class={styles.capsule}
                onClick={() => {
                  void nativeShellApi()?.openAppSettings?.()
                }}
                data-testid="sing-open-settings"
              >
                {SING_ROOM.openSettings}
              </button>
              <div class={styles.center}>
                <button
                  type="button"
                  class={styles.linkQuiet}
                  onClick={() => {
                    dispatchSingRoom({ type: 'explore' })
                    setActiveTab(TAB_HOME)
                  }}
                >
                  {SING_ROOM.exploreRooms}
                </button>
              </div>
            </div>
          </div>
        </Show>
      </div>

      {/* 3b — one screen, then the system alert. Full-screen rather than a
          sheet: it is a door, and a door with a stage behind it invites a tap
          on the stage instead of on Continue. */}
      <Show when={state() === 'priming'}>
        <Portal>
          <div class={styles.priming} data-testid="sing-priming">
            <SingPrimingArt />
            <p class={styles.display}>{SING_ROOM.primingTitle}</p>
            <p class={styles.body}>{SING_ROOM.primingBody}</p>
            <div class={styles.grow} />
            <button
              type="button"
              class={styles.capsule}
              onClick={() => {
                dispatchSingRoom({ type: 'priming-continue' })
                void requestMic()
              }}
              data-testid="sing-priming-continue"
            >
              {SING_ROOM.primingContinue}
            </button>
          </div>
        </Portal>
      </Show>

      <SingTakeSheet
        isOpen={state() === 'ended' && summary() !== null}
        summary={summary()}
        previous={singTakePrevious()}
        startedAt={singTakeClock().startedAt}
        endedAt={singTakeClock().endedAt}
        roomLabel={singTakeRoomLabel()}
        onKeep={keepTake}
        onDismiss={keepTake}
        onDiscard={() => {
          clearSingTakeResult()
          dispatchSingRoom({ type: 'take-decided' })
        }}
      />

      <SingRoomPicker
        isOpen={pickerOpen()}
        close={() => setPickerOpen(false)}
        background={background}
        glass={glass}
        onGlassChange={(value) => {
          setGlass(persistSingGlass(value))
        }}
      />

      <SingSongSheet
        isOpen={songOpen()}
        close={() => setSongOpen(false)}
        songName={() => songName() ?? SING_ROOM.theMelody}
        onPlayAgain={() => {
          setSongOpen(false)
          // A run in flight ends first, the same two lines Remove uses.
          // Without them "Play again" dispatched `melody-play` into a room
          // already `live`, which the machine ignores — the button did
          // nothing during a run — and into a `paused` one, where it read as
          // a resume and carried on from where the pause left it instead of
          // starting the melody again (review F5).
          if (melodyRun() || ctx().melody) handleStop()
          startMelodyRun()
        }}
        onChangeSong={openSongPicker}
        onRemove={removeMelody}
      />

      <SingTakesSheet
        isOpen={takesOpen()}
        close={() => setTakesOpen(false)}
        takes={singTakes}
        onRemove={(id) => {
          haptics.tapLight()
          removeSingTake(id)
        }}
      />

      <SingRoomOptions
        isOpen={optionsOpen()}
        close={() => setOptionsOpen(false)}
        songName={() => songName() ?? SING_ROOM.pickSong}
        onOpenSong={openSongPicker}
        onChangeKey={changeKey}
        onChangeScale={changeScale}
        onOctaveShift={(delta) => props.onOctaveShift(delta)}
        speed={props.speed}
        onSpeedChange={props.onSpeedChange}
        volume={props.volume}
        onVolumeChange={props.onVolumeChange}
        metronomeEnabled={props.metronomeEnabled}
        onMetronomeToggle={props.onMetronomeToggle}
        onAutoCalibrate={props.onAutoCalibrate}
        micOnArrival={singMicOnArrival}
        onMicOnArrivalChange={setSingMicOnArrival}
        perNoteBurn={singPerNoteBurn}
        onPerNoteBurnChange={setSingPerNoteBurn}
        onSessionSkip={props.onSessionSkip}
        onSessionEnd={props.onSessionEnd}
        onOpenExercises={
          // The constant first, so a build without the exercises folds the
          // whole way in out of the room, the predicate and the opener with
          // it.
          PREMIUM_EXERCISES && exercisesOffered() ? openExercises : undefined
        }
      />

      {PREMIUM_EXERCISES ? (
        <Suspense>
          <ExercisePicker
            isOpen={exercisesOpen()}
            close={() => setExercisesOpen(false)}
            onPick={leaveForExercise}
            legend={nativeShellApi()?.legend?.card() ?? null}
            onLegend={
              nativeShellApi()?.legend === undefined
                ? undefined
                : leaveForLegend
            }
          />
        </Suspense>
      ) : null}

      {/* The picker modals: the room hosts them, as the mobile stage did —
          but PORTALLED, like the priming screen and for the same reason. The
          room is `position: fixed` with a z-index, which makes it a stacking
          context, so a modal rendered inside it is trapped below the rail
          whatever z-index it asks for. Measured: a tap on the rail behind the
          open picker changed tab, through the backdrop. */}
      <Portal>
        <Show when={props.picker.isModalOpen()}>
          <MidiSongSelectModal
            prefix="fn"
            melodies={props.picker.melodies}
            savedSongs={savedMidiSongs}
            selectedId={props.picker.selectedId}
            onClose={() => props.picker.setIsModalOpen(false)}
            onPickMelody={(id) => {
              props.picker.setSelectedId(id)
              props.picker.loadMelody(id)
              props.picker.setIsModalOpen(false)
              startMelodyRun()
            }}
            onPickSaved={(song) => {
              props.picker.loadSavedSong(song)
              props.picker.setIsModalOpen(false)
              startMelodyRun()
            }}
            onOpenTracks={(song) => props.picker.openTrackModal(song)}
            onDeleteSaved={(id) => props.picker.deleteSong(id)}
          />
        </Show>

        <Show when={props.picker.trackModalSong()}>
          {(song) => (
            <MidiTrackPickerModal
              song={song}
              prefix="fn"
              radioName="sing-room-score-track"
              pendingScoreId={props.picker.pendingScoreId}
              setPendingScoreId={props.picker.setPendingScoreId}
              pendingBackingIds={props.picker.pendingBackingIds}
              setPendingBackingIds={props.picker.setPendingBackingIds}
              onApply={() => {
                props.picker.applyTrackSelection()
                startMelodyRun()
              }}
              onClose={() => props.picker.setTrackModalSong(null)}
              scoreHint={MIDI_PICKER.scoreSing}
            />
          )}
        </Show>
      </Portal>
    </div>
  )
}
