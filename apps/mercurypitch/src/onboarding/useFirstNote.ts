// ============================================================
// useFirstNote: the first note's controller (S7b beats 2 and 3)
// ============================================================
//
// Merc says hello and asks for one note: drops in and says it, unless he
// said hello in the alley this session (S7b beat 1, alley-greeting.ts),
// when he is there already and asks at once. Until the singer taps, the lane
// plays an example line and nothing is captured: no mic, no prompt
// (REQ-NFL-019, REQ-NFL-020). Guided demos are audible, by the owner's rule:
// a tap on the Example has Merc hum its note (merc-demos.ts), on the clock
// that tap unlocks, and the take's window opens only once his hum, and what he
// was saying (merc-words.ts), have left the speaker, so the mic never hears
// him as the singer; nor does a tap as his last words die away read them as
// the note. The tap opens the
// mic inside itself (room-kit room-mic.ts, REQ-NFL-028), through the room
// kit's capture, so the mic manager and the mic's watchdog own it
// (REQ-NFL-036). Then the take is read once a screen frame (first-note.ts):
// the voice is drawn as it comes, the ring round the mic fills as the note
// is held, and the note is named the moment there is enough of it. The mic
// closes by itself, unless the range follows by itself (`goesOn`): then it
// stays open for the range, which takes it over (`handOn`) once the note has
// had its moment. Closed and opened again it would need a second tap (iOS
// opens a mic only from one), and that tap was a step with nothing in it.
//
// A tap while it listens finishes a note there is enough of to name, so
// nobody who taps when they have sung loses it; before that it stops. So
// does the page hiding, the app going or the mic dying under it: back to
// hello, the mic shut (REQ-NFL-037, REQ-NFL-046). A mic kept for the range
// is shut by the same three, or by KEPT_MS with nothing to take it over, and
// the range then waits for a tap. Half a minute with no voice shuts it too,
// and Merc says he heard none.
//
// A grant here is the Sing room's grant too (sing-room-settings.ts): the
// room under the onboarding then skips its own priming screen and arrives
// live (REQ-NFL-027), and a refusal makes its remembered grant a lie, so
// it is taken back.

import type { Accessor } from 'solid-js'
import { batch, createMemo, createSignal, onCleanup, untrack } from 'solid-js'
import { createFrameLoop } from '@/components/room-kit/frame-loop'
import type { StrokePoint } from '@/components/room-kit/GlideRibbon'
import type { MercMoves } from '@/components/room-kit/merc-moves'
import { createMercMoves } from '@/components/room-kit/merc-moves'
import type { MicState } from '@/components/room-kit/mic-state'
import { prefersReducedMotion } from '@/components/room-kit/reduced-motion'
import { SILENT_VOICE } from '@/components/room-kit/room-constants'
import { createRoomLife } from '@/components/room-kit/room-life'
import { openRoomMic } from '@/components/room-kit/room-mic'
import type { CaptureFailure, ExerciseCapture, } from '@/components/room-kit/useExerciseCapture'
import { useExerciseCapture } from '@/components/room-kit/useExerciseCapture'
import { newestLevel } from '@/components/room-kit/voice-level'
import type { CallVoice } from '@/features/echo/merc-call'
import { MERC_CALL, preloadMercVoice } from '@/features/echo/merc-sampler'
import type { SettledNote } from '@/features/onboarding/settled-note'
import { setSingMicGranted } from '@/features/sing-room/sing-room-settings'
import { heardFrame } from '@/lib/heard-voice'
import type { MercState } from '@/lib/merc/constants'
import type { MercVoice } from '@/lib/merc/sim'
import type { PitchFrame } from '@/lib/pitch-f0-stream'
import { exposeForE2E } from '@/lib/test-utils'
import { alleyGreeted } from './alley-greeting'
import type { TakeReading } from './first-note'
import { noteSoFar, readTake } from './first-note'
import type { NoteEvent, NoteLine, NoteState } from './first-note-machine'
import { FIRST_NOTE_START, firstNoteLine, firstNoteReducer, } from './first-note-machine'
import { createMercDemo, humNotes } from './merc-demos'
import type { MercWords } from './merc-words'
import { createTapGuard, WORTH_PASSING_MS } from './moment'
import type { LaneBox } from './note-lane'
import { DEMO_MIDI, DEMO_SEC, demoClock, demoFrames, laneReference, midiOf, voiceStrokes, } from './note-lane'

/** The capture's owner, to the mic manager, the audio lease and the watchdog. */
export const ONBOARDING_AUDIO_OWNER = 'native-onboarding'

/** Merc's drop lands and settles into his idle breath by then, ms. */
export const LANDED_MS = 1300
/** His hello has its moment, then the ask takes its place, ms. */
export const GREET_MS = 2200
/**
 * The mic kept past a named note is given back after this long, ms. The beat
 * after it takes it in a third of that, but for a question over the layer,
 * which stays up for as long as the singer likes.
 */
export const KEPT_MS = 10_000

/** What the lane is for the controller: its box, and the ribbon on it. */
export interface LaneHost {
  /** The lane's box now, or null before it has a size. */
  readonly box: () => LaneBox | null
  readonly draw: (
    strokes: readonly (readonly StrokePoint[])[],
    scale: number,
  ) => void
}

export interface FirstNoteController {
  readonly state: Accessor<NoteState>
  /** Merc's line, or null (the mic's notice speaks in `blocked`). */
  readonly line: Accessor<NoteLine | null>
  readonly micState: Accessor<MicState>
  /** The singer's loudness, 0..1: read once a frame by the mic. */
  readonly level: () => number
  /** How much of the note is in, 0..1: the ring round the mic. */
  readonly progress: Accessor<number>
  /** The example line is on the lane, and labelled. */
  readonly demo: Accessor<boolean>
  readonly mercState: Accessor<MercState>
  /** Read every frame by Merc's view. */
  readonly mercVoice: () => MercVoice
  /** Nothing moves: the example drawn whole, Merc without his drop. */
  readonly still: () => boolean
  readonly attachLane: (lane: LaneHost) => void
  /**
   * The mic: start in hello or after a miss; while it listens, finish a
   * note there is enough of, else stop. Nothing in the moment after it
   * opened, nor while Merc's last words leave the speaker.
   */
  readonly tapMic: () => void
  /** The mic is tapped and Merc is not done: he is heard out first. */
  readonly mercHas: Accessor<boolean>
  /** What he still has to say or hum, passed over: the singer's turn. */
  readonly myTurn: () => void
  /** The mic's notice's Try again. */
  readonly retry: () => void
  /** The Example tapped: Merc hums its note, the line drawn again with him. */
  readonly hearExample: () => void
  /** The lane changed size: draw what it shows again. */
  readonly redraw: () => void
  /**
   * The beat after this one takes the mic over. True while it is still open
   * from the named note: it is that beat's to close from here.
   */
  readonly handOn: () => boolean
  /** The onboarding is leaving: the mic shut and nothing more drawn. */
  readonly leave: () => void
}

export interface FirstNoteOptions {
  /** Defaults to the room kit's capture under ONBOARDING_AUDIO_OWNER. */
  readonly capture?: ExerciseCapture
  /** Reduced motion; defaults to the phone's own setting. */
  readonly still?: () => boolean
  /**
   * Merc has said hello in the alley this session: no drop, no hello, the
   * ask at once. Defaults to alley-greeting.ts.
   */
  readonly greeted?: boolean
  /**
   * The range follows the named note by itself, on the mic this beat
   * opened: the mic stays open for it (`handOn`).
   */
  readonly goesOn?: boolean
  /** Merc's voice for the Example; his recorded one (MERC_CALL) by default. */
  readonly voice?: CallVoice
  /** Loads Merc's voice; preloadMercVoice by default. */
  readonly preload?: () => Promise<unknown>
  /** What he says aloud; none by default. */
  readonly words?: MercWords
}

export function useFirstNote(
  options: FirstNoteOptions = {},
): FirstNoteController {
  const life = createRoomLife()
  const capture =
    options.capture ?? useExerciseCapture(ONBOARDING_AUDIO_OWNER, 'Onboarding')
  const still = options.still ?? prefersReducedMotion

  const [state, setState] = createSignal<NoteState>(FIRST_NOTE_START)
  const [reading, setReading] = createSignal<TakeReading | null>(null)
  const metInAlley = options.greeted ?? alleyGreeted()
  const [greeted, setGreeted] = createSignal(metInAlley)
  const [demo, setDemo] = createSignal(true)
  const dispatch = (event: NoteEvent): void => {
    setState((now) => firstNoteReducer(now, event))
  }

  const merc: MercMoves = createMercMoves({
    later: life.later,
    still,
    afterCheer: () => 'idle',
  })
  // His voice for the Example, loading once he has landed.
  life.later(LANDED_MS, () => {
    void (options.preload ?? preloadMercVoice)().catch(() => null)
  })
  if (metInAlley) merc.set('idle')
  else {
    life.later(LANDED_MS, () => {
      if (untrack(merc.state) === 'drop') merc.set('idle')
    })
    life.later(GREET_MS, () => {
      const ask = (): void => {
        setGreeted(true)
      }
      // A hello late to start, on a clock slow to run, is heard out.
      const saying = options.words?.clearIn(0) ?? 0
      if (saying > 0) life.later(saying * 1000, ask)
      else ask()
    })
  }

  let level = 0
  let voice: MercVoice = SILENT_VOICE
  /** The Example's hum. */
  const hum = createMercDemo({
    voice: options.voice ?? MERC_CALL,
    later: life.later,
    face: (now) => {
      voice = now
    },
    merc,
    after: () => 'idle',
    words: options.words,
  })

  // ── The lane ───────────────────────────────────────────────
  let lane: LaneHost | null = null
  const scaleOf = (box: LaneBox): number => box.width / 390

  const drawFrames = (
    frames: readonly PitchFrame[],
    now: number,
    ref: number | null,
  ): void => {
    const box = lane?.box() ?? null
    if (lane === null || box === null) return
    lane.draw(
      ref === null ? [] : voiceStrokes(frames, now, box, ref),
      scaleOf(box),
    )
  }

  // The example: drawn on its own clock while it is on the lane, or whole
  // and still under reduced motion.
  const example = demoFrames(DEMO_SEC)
  let demoStarted = 0
  let demoFrame = 0
  const drawExample = (at: number): void => {
    drawFrames(
      example.filter((frame) => frame.t <= at),
      at,
      DEMO_MIDI,
    )
  }
  const exampleTick = (now: number): void => {
    demoFrame = 0
    if (!life.alive() || !untrack(demo)) return
    drawExample(demoClock((now - demoStarted) / 1000))
    demoFrame = requestAnimationFrame(exampleTick)
  }
  const startExample = (): void => {
    setDemo(true)
    if (demoFrame !== 0) cancelAnimationFrame(demoFrame)
    demoFrame = 0
    if (untrack(still)) {
      drawExample(DEMO_SEC)
      return
    }
    demoStarted = performance.now()
    demoFrame = requestAnimationFrame(exampleTick)
  }
  const stopExample = (): void => {
    setDemo(false)
    if (demoFrame !== 0) cancelAnimationFrame(demoFrame)
    demoFrame = 0
    drawFrames([], 0, null)
  }

  // ── The take ───────────────────────────────────────────────
  const running = (): boolean => untrack(state).phase === 'listen'
  const loop = createFrameLoop(screenFrame, { alive: life.alive, running })
  /** The mic is open past the named note, for the beat after it. */
  let keeping = false
  /** The take's window is open: what the mic hears is the singer. */
  const [hearing, setHearing] = createSignal(false)
  /** Tapped over his hello: his ask is still to come. */
  let asks = false
  /** It opened while Merc was not done. */
  const [waiting, setWaiting] = createSignal(false)
  const taps = createTapGuard()

  /** The take over: the loop stopped, Merc and the lane at rest. */
  const quieten = (): void => {
    setHearing(false)
    setWaiting(false)
    hum.cancel()
    loop.stop()
    level = 0
    voice = SILENT_VOICE
    setReading(null)
  }

  /** The same, and the mic shut. */
  const shut = (): void => {
    quieten()
    keeping = false
    capture.release()
  }

  /**
   * Back to hello: the mic shut, the example on the lane again. A named
   * note stays named, and only the mic kept past it goes.
   */
  const stopListening = (): void => {
    const { phase } = untrack(state)
    if (keeping) shut()
    if (phase !== 'starting' && phase !== 'listen') return
    shut()
    dispatch({ type: 'stop' })
    merc.set('idle')
    startExample()
  }

  /** The note is named: Merc cheers, and the mic shuts or is kept. */
  const named = (note: SettledNote): void => {
    if (options.goesOn === true) {
      quieten()
      keeping = true
      life.later(KEPT_MS, () => {
        if (keeping) shut()
      })
    } else shut()
    dispatch({ type: 'heard', note })
    merc.cheer()
  }

  /** A long quiet: the mic goes back, and Merc says he heard no note. */
  const missed = (): void => {
    shut()
    dispatch({ type: 'missed' })
    merc.set('idle')
    startExample()
  }

  function screenFrame(): void {
    if (untrack(state).phase !== 'listen') return
    const frames = capture.peekFrames()
    const newest = frames.length === 0 ? null : frames[frames.length - 1]
    level = newestLevel(frames)
    const ref = laneReference(frames)
    voice =
      newest !== null && heardFrame(newest)
        ? {
            voiced: true,
            cents: 0,
            level,
            steady: 1,
            midi: midiOf(newest.f0),
          }
        : { ...SILENT_VOICE, level }
    drawFrames(frames, newest?.t ?? 0, ref)
    const now = readTake(frames)
    setReading(now)
    if (now.kind === 'done') named(now.note)
    else if (now.kind === 'quiet') missed()
  }

  /** The take's window, once Merc has left the speaker. */
  const openWindow = (): void => {
    const { run } = untrack(state)
    setWaiting(asks || hum.quietIn() > WORTH_PASSING_MS)
    hum.whenQuiet(() => {
      const now = untrack(state)
      if (now.phase !== 'listen' || now.run !== run) return
      if (asks) {
        asks = false
        const clock = capture.runningAudio()
        if (clock !== null && (options.words?.before('ask', clock) ?? 0) > 0) {
          openWindow()
          return
        }
      }
      capture.startWindow()
      // His hum ended meanwhile, and left him standing.
      merc.set('listen')
      setWaiting(false)
      setHearing(true)
      taps.changed()
      loop.start()
    })
  }

  const start = (): void => {
    const { phase } = untrack(state)
    if (phase !== 'hello' && phase !== 'missed' && phase !== 'blocked') return
    taps.changed()
    // He is heard out: a tap skips nothing of his.
    options.words?.finish()
    asks = !untrack(greeted) && capture.runningAudio() !== null
    batch(() => {
      dispatch({ type: 'start' })
      stopExample()
    })
    merc.set('listen')
    openRoomMic({
      capture,
      alive: life.alive,
      state,
      onOpen: (run) => {
        dispatch({ type: 'mic-ready', run })
        setSingMicGranted(true)
        openWindow()
      },
      onFail: (run, block: CaptureFailure) => {
        dispatch({ type: 'mic-failed', run, block })
        if (block === 'denied') setSingMicGranted(false)
        merc.set('idle')
        startExample()
      },
      // The page went while the mic opened.
      onHidden: stopListening,
    })
  }

  // Leaving the page, or the app, or the mic dying: back to hello. The
  // screen stays on while it listens.
  life.watch({
    leave: stopListening,
    listening: () => {
      const { phase } = state()
      return phase === 'starting' || phase === 'listen'
    },
    demo: { on: () => false, playing: () => false },
    mic: {
      exercise: ONBOARDING_AUDIO_OWNER,
      on: () => keeping || untrack(state).phase === 'listen',
      died: stopListening,
    },
  })

  onCleanup(() => {
    hum.stop()
    loop.stop()
    if (demoFrame !== 0) cancelAnimationFrame(demoFrame)
    demoFrame = 0
    capture.release()
    life.dispose()
  })

  // What the take stands on, for the bundle probe's walk (E2E only): a
  // walk that hears no note can then say whether the window had any voice.
  exposeForE2E('mpOnboarding', () => {
    const frames = capture.peekFrames()
    const now = untrack(state)
    return {
      phase: now.phase,
      reading: untrack(reading)?.kind ?? null,
      frames: frames.length,
      voiced: frames.filter((frame) => frame.f0 > 0).length,
      heard: frames.filter(heardFrame).length,
      newest: frames.length === 0 ? 0 : frames[frames.length - 1].t,
    }
  })

  const line = createMemo(() => firstNoteLine(state(), reading(), greeted()))

  const progress = createMemo(() => {
    const now = reading()
    return now?.kind === 'taking' ? now.progress : 0
  })

  const micState = createMemo<MicState>(() => {
    switch (state().phase) {
      case 'starting':
        return 'wait'
      case 'listen':
        return hearing() ? 'sing' : 'wait'
      case 'heard':
        return 'done'
      default:
        return 'ready'
    }
  })

  return {
    state,
    line,
    micState,
    level: () => level,
    progress,
    demo,
    mercState: merc.state,
    mercVoice: () => voice,
    still,
    attachLane: (host) => {
      lane = host
      if (untrack(demo)) startExample()
    },
    tapMic: () => {
      const { phase } = untrack(state)
      // A second tap with the one that opened it, or one while Merc's words
      // leave the speaker: the mic has heard nobody else yet.
      if (taps.settling() || (phase === 'listen' && !untrack(hearing))) return
      const note = phase === 'listen' ? noteSoFar(capture.peekFrames()) : null
      if (note !== null) named(note)
      else if (phase === 'starting' || phase === 'listen') stopListening()
      else start()
    },
    mercHas: waiting,
    myTurn: () => {
      if (!untrack(waiting)) return
      asks = false
      hum.stop()
      openWindow()
    },
    retry: start,
    hearExample: () => {
      if (!untrack(demo)) return
      startExample()
      // He hums now, and says nothing over it: his ask takes the hello's
      // place at once, in the bubble alone.
      setGreeted(true)
      hum.stop()
      void capture.audio().then((clock) => {
        if (clock !== null && life.alive() && untrack(demo)) {
          hum.play(clock, humNotes(DEMO_MIDI))
        }
      })
    },
    redraw: () => {
      if (!untrack(demo)) return
      if (untrack(still)) drawExample(DEMO_SEC)
    },
    handOn: () => {
      const open = keeping && capture.held()
      keeping = false
      return open
    },
    leave: () => {
      // Back to hello as well as quiet: a start still opening the mic then
      // no longer stands, so its answer opens nothing (openRoomMic). Shutting
      // the capture alone left the beat in `starting`, and the late answer
      // brought it back to life under whatever came next.
      const { phase } = untrack(state)
      if (phase === 'starting' || phase === 'listen') dispatch({ type: 'stop' })
      hum.stop()
      shut()
      if (demoFrame !== 0) cancelAnimationFrame(demoFrame)
      demoFrame = 0
    },
  }
}
