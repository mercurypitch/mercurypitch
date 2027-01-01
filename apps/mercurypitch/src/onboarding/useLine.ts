// ============================================================
// useLine: the sung line's controller (S7b beat 8)
// ============================================================
//
// Merc goes first. The earlier beats left the audio clock running, so he
// says what to do, the once (merc-words.ts), and sings the line as the singer
// comes to it, the mic shut, in his recorded voice (merc-call.ts, as Echo's
// calls), the words lighting as he goes. Then the mic is the singer's, and so
// is hearing it again, as often as they like, or three notes instead of ten
// (sung-line.ts): a new singer is told so. A tap on the mic opens it inside
// that tap, counts four beats in, seen and heard (line-count.ts), and it is
// their line, the words lighting under the cursor and the voice drawn over
// the notes (line-trace.ts). Once it is over the mic shuts and the Karaoke
// engine scores it (line-score.ts): "8 of 10 notes on pitch", and Merc says
// how it went (onboarding-copy.ts lineVerdict).
//
// With no clock running as they come (the app was left, and the clock
// parked), nothing plays until a tap, and the first tap on the mic has him
// sing first, on the clock it unlocked. Once more has him sing first too, so
// one tap is a whole round. A tap on the mic while he speaks or sings skips
// nothing, in any hearing, as in the range (useRange.ts): the mic is not the
// singer's yet, and looks it. One who would rather go now has a button of its
// own for that, away from the mic: My turn (`myTurn`). A tap while he says a
// line at rest ("Tap the mic and sing it back") is taken, and he finishes it
// before the count.
//
// CALL AND RESPONSE, NOT A SING-ALONG. The mic is raw (echo cancellation
// would bend the pitch), so whatever the phone plays while the singer
// sings reaches the mic, and a line sung over Merc's voice would be scored
// on his. So the singer hears the line first and sings it alone: the turn
// plays nothing, and the last count is over before the first note is due.
// Singing along with his call is fine; it is not scored.
//
// ONE WINDOW, ONE CLOCK. The capture window opens as the call, or the
// count, is scheduled, so the frames' clock and the audio clock meet there
// (scheduleCall). The call's notes, its end, the count-in and the line are
// all times on that clock, and each screen frame moves on by the newest
// frame's time. The count starts RESPONSE_GATE_SECONDS after the call ends
// (Merc's voice reaching the mic, as in Echo). With the mic shut there are
// no frames, and the audio clock itself moves his singing on.
//
// A tap in the singer's turn stops, and so does the page hiding, the app
// going, or the mic dying: back to ready, the mic shut (REQ-NFL-037,
// REQ-NFL-046).

import type { Accessor } from 'solid-js'
import { batch, createMemo, createSignal, onCleanup, untrack } from 'solid-js'
import { createFrameLoop } from '@/components/room-kit/frame-loop'
import type { MercMoves } from '@/components/room-kit/merc-moves'
import { createMercMoves } from '@/components/room-kit/merc-moves'
import type { MicState } from '@/components/room-kit/mic-state'
import { prefersReducedMotion } from '@/components/room-kit/reduced-motion'
import { SILENT_VOICE } from '@/components/room-kit/room-constants'
import { createRoomLife } from '@/components/room-kit/room-life'
import { openRoomMic } from '@/components/room-kit/room-mic'
import { createRoomTones } from '@/components/room-kit/room-tones'
import { outputLatency } from '@/components/room-kit/round-voice'
import type { CaptureFailure, ExerciseCapture, } from '@/components/room-kit/useExerciseCapture'
import { useExerciseCapture } from '@/components/room-kit/useExerciseCapture'
import { newestLevel } from '@/components/room-kit/voice-level'
import { CALL_LEAD_SECONDS } from '@/features/echo/echo-controller-contract'
import type { CallVoice } from '@/features/echo/merc-call'
import { scheduleCall } from '@/features/echo/merc-call'
import { MERC_CALL, preloadMercVoice } from '@/features/echo/merc-sampler'
import { setSingMicGranted } from '@/features/sing-room/sing-room-settings'
import { heardFrame } from '@/lib/heard-voice'
import type { MercState } from '@/lib/merc/constants'
import type { MercVoice } from '@/lib/merc/sim'
import { RESPONSE_GATE_SECONDS } from '@/lib/sequence/sequence-engine'
import { exposeForE2E } from '@/lib/test-utils'
import type { LineCursor } from './line-count'
import { COUNT_IN_SEC, COUNT_LEAD_SEC, countNow, soundCount, } from './line-count'
import type { LineEvent, LineSays, LineState } from './line-machine'
import { LINE_START, lineListening, lineReducer, lineSays, lineUnderWay, } from './line-machine'
import { heardInLine, MAX_LAG_SEC, scoreLine } from './line-score'
import type { TracePoint } from './line-trace'
import { createLineTrace } from './line-trace'
import type { MercWords } from './merc-words'
import { createTapGuard, WORTH_PASSING_MS } from './moment'
import type { TimedNote, Tune, TuneId } from './sung-line'
import { lineNotes, linePhrase, TUNES } from './sung-line'
import { ONBOARDING_AUDIO_OWNER } from './useFirstNote'

/** The line's id to the app's mic watchdog (mic-sentinel.ts). */
export const LINE_MIC_ID = 'native-onboarding-line'

/**
 * Merc is asked to sing this long after the singer comes to the line, ms:
 * the screen has settled by then (beat-swap.ts), and they have seen where he
 * is. No sooner than his voice has loaded, and no later than VOICE_WAIT_MS:
 * the synth sings what his recordings cannot. The first time he says what to
 * do meanwhile, and sings once he has said it.
 */
export const ARRIVE_MS = 600
export const VOICE_WAIT_MS = 2500

/**
 * After the line's last note, the mic listens on while a late answer can
 * still end (MAX_LAG_SEC), and a little more, s.
 */
export const TURN_TAIL_SEC = MAX_LAG_SEC + 0.1

/**
 * How far the frames' clock may fall behind the wall clock before the wall
 * clock moves the line on, s: a mic that went quiet under the page still
 * ends the turn, and the line is scored on what came.
 */
export const LATE_FRAMES_SEC = 3

export interface LineController {
  readonly state: Accessor<LineState>
  /** Which of Merc's lines, or null (the mic's notice speaks in `blocked`). */
  readonly says: Accessor<LineSays | null>
  readonly micState: Accessor<MicState>
  /** The singer's loudness, 0..1: read once a frame by the mic. */
  readonly level: () => number
  /** What is sung: the whole line, or three notes. */
  readonly tune: Accessor<Tune>
  /** The tonic it is sung from, MIDI. */
  readonly tonic: Accessor<number>
  readonly cursor: Accessor<LineCursor | null>
  /** The count-in's beat now, four to one, or null outside it. */
  readonly count: Accessor<number | null>
  /** The singer's voice over the line, in the turn and after it. */
  readonly trace: Accessor<readonly TracePoint[]>
  readonly mercState: Accessor<MercState>
  /** Read every frame by Merc's view. */
  readonly mercVoice: () => MercVoice
  readonly still: () => boolean
  /** The beat has come: Merc sings it, if the clock is running. */
  readonly arrive: () => void
  /**
   * The mic: the singer's turn when it is down, stop in their turn, and
   * nothing while Merc has the line. One who has not heard it yet hears it
   * first.
   */
  readonly tapMic: () => void
  /** Merc says what to do, or sings it: the mic is not the singer's yet. */
  readonly mercHas: Accessor<boolean>
  /** His part passed over: the count, and the singer's turn. */
  readonly myTurn: () => void
  /** Hear it: Merc sings it, the mic shut. */
  readonly hear: () => void
  /** The other tune: Merc sings it. */
  readonly choose: (id: TuneId) => void
  /** Once more, and the mic's notice's Try again: Merc first. */
  readonly again: () => void
  /** The onboarding is leaving: the mic shut and nothing more read. */
  readonly leave: () => void
}

export interface LineOptions {
  /** Defaults to the room kit's capture under ONBOARDING_AUDIO_OWNER. */
  readonly capture?: ExerciseCapture
  /** The tonic to sing from, read as each start begins (sung-line.ts lineTonic). */
  readonly tonic: () => number
  /** Reduced motion; defaults to the phone's own setting. */
  readonly still?: () => boolean
  /** Merc's voice; his recorded one (MERC_CALL) by default. */
  readonly voice?: CallVoice
  /** Loads Merc's voice; preloadMercVoice by default. */
  readonly preload?: () => Promise<unknown>
  /** What he says aloud; none by default. */
  readonly words?: MercWords
}

/** Merc's call under way, on the frames' clock, or the listen's own. */
interface LiveCall {
  readonly notes: readonly TimedNote[]
  readonly endsAt: number
  readonly stop: () => void
}

/** Merc singing with the mic shut: the audio clock, and its time as he was asked. */
interface Listen {
  readonly clock: AudioContext
  readonly from: number
}

/** A window about to open: its clock, and whether Merc sings first in it. */
interface Opening {
  readonly clock: AudioContext | null
  readonly first: boolean
}

export function useLine(options: LineOptions): LineController {
  const life = createRoomLife()
  const capture =
    options.capture ?? useExerciseCapture(ONBOARDING_AUDIO_OWNER, 'Onboarding')
  const still = options.still ?? prefersReducedMotion
  const voiceOfMerc = options.voice ?? MERC_CALL
  const preload = options.preload ?? preloadMercVoice

  const [state, setState] = createSignal<LineState>(LINE_START)
  const tune = (): Tune => TUNES[state().tune]
  const [tonic, setTonic] = createSignal(untrack(options.tonic))
  const [cursor, setCursor] = createSignal<LineCursor | null>(null)
  const trace = createLineTrace()
  const count = createMemo(() => countNow(cursor()))
  /** The count is over, and the first note due. */
  const due = createMemo(() => (cursor()?.at ?? -1) >= 0)
  const dispatch = (event: LineEvent): void => {
    setState((now) => lineReducer(now, event))
  }

  const merc: MercMoves = createMercMoves({
    later: life.later,
    still,
    afterCheer: () => 'idle',
  })

  let level = 0
  let voice: MercVoice = SILENT_VOICE
  let call: LiveCall | null = null
  /** Merc singing with the mic shut. */
  let listen: Listen | null = null
  /** The start under way's audio clock, and its time as the window opened. */
  let audio: AudioContext | null = null
  let audioFrom = 0
  /** The count-in's tones. */
  const tones = createRoomTones()
  /** The singer's line on the frames' clock, once the turn is set. */
  let turn: readonly TimedNote[] | null = null
  /** He is saying what to do until then, audio clock s: he sings no sooner. */
  let singsFrom = 0
  /** The wall clock as the window opened, performance.now() ms. */
  let windowAt = 0
  /** When his singing was last asked for with the mic shut, likewise. */
  let askedAt = 0
  const taps = createTapGuard()
  /** The mic is open, and its window waits: he is saying what he was at the tap. */
  let waiting: Opening | null = null
  const [finishing, setFinishing] = createSignal(false)
  /** The mic was tapped while he sings: the turn comes once he is done. */
  let kept = false
  /** The frames' clock as the last screen frame read it, s. */
  let clockAt = 0

  /** The mic hears: Merc's call, or the singer's turn. */
  const hearing = (): boolean => {
    const { phase } = untrack(state)
    return phase === 'call' || phase === 'turn'
  }
  const loop = createFrameLoop(screenFrame, {
    alive: life.alive,
    running: () => hearing() || untrack(state).phase === 'listen',
  })

  /** His words off the speaker, and his singing no longer after them. */
  const hushWords = (): void => {
    options.words?.hush()
    singsFrom = 0
  }

  /** Merc's singing and the count off the speaker, and neither to come. */
  const halt = (): void => {
    loop.stop()
    waiting = null
    kept = false
    setFinishing(false)
    singsFrom = 0
    call?.stop()
    call = null
    listen = null
    tones.stop()
    level = 0
    voice = SILENT_VOICE
  }

  /** And what he says with them. */
  const quiet = (): void => {
    options.words?.hush()
    halt()
  }

  /** The mic shut, Merc and the count stopped, and the loop with them. */
  const shut = (): void => {
    quiet()
    capture.release()
  }

  /** Back to ready: Merc quiet and the mic shut. */
  const stopAll = (): void => {
    if (!lineUnderWay(untrack(state).phase)) return
    shut()
    turn = null
    dispatch({ type: 'stop' })
    merc.set('idle')
    setCursor(null)
    trace.clear()
  }

  /** The singer's turn is over: a score, or no voice heard in it. */
  const finish = (): void => {
    const notes = turn
    const frames = capture.takeFrames()
    shut()
    setCursor(null)
    if (notes === null) return
    if (!heardInLine(frames, notes)) {
      dispatch({ type: 'unheard' })
      merc.set('idle')
      return
    }
    const score = scoreLine(frames, notes)
    dispatch({ type: 'scored', score })
    if (score.hit / score.total >= 0.7) merc.cheer()
    else merc.set('idle')
  }

  /** Merc's face on the note sounding at `now`, and the cursor with him. */
  const followMerc = (live: LiveCall, now: number): void => {
    const sounding = live.notes.find(
      (note) => now >= note.from && now < note.to,
    )
    voice =
      sounding === undefined
        ? SILENT_VOICE
        : { voiced: true, cents: 0, level: 0.6, steady: 1, midi: sounding.midi }
    const first = live.notes[0]
    setCursor(
      first === undefined ? null : { pass: 'call', at: now - first.from },
    )
  }

  /** Merc has sung it, the mic shut: it is the singer's to start. */
  const listened = (): void => {
    const tapped = kept
    // Not stopped: his last note is on its release.
    call = null
    quiet()
    setCursor(null)
    // Together: what he says at rest isn't begun to somebody who wants to sing.
    batch(() => {
      dispatch({ type: 'listened' })
      merc.set('idle')
      if (tapped) start(false)
    })
  }

  /** The singer's turn from `now`, frames' clock: the count, then the tune. */
  const beginTurn = (now: number): void => {
    taps.changed()
    // The count is put down on the audio clock, and the speaker plays it a
    // little behind that; the newest frame may be behind both.
    const heard =
      audio === null ? 0 : audio.currentTime - audioFrom + outputLatency(audio)
    const start = Math.max(now, heard) + COUNT_LEAD_SEC + COUNT_IN_SEC
    const notes = lineNotes(untrack(tonic), start, untrack(tune))
    if (audio !== null) soundCount(tones, audio, notes[0].midi)
    turn = notes
    voice = SILENT_VOICE
    setCursor({ pass: 'turn', at: now - notes[0].from })
    merc.set('listen')
  }

  function screenFrame(): void {
    const { phase } = untrack(state)
    // The clock's time; the wall clock, LATE_FRAMES_SEC behind, only when
    // the clock has stopped (a mic gone quiet under the page).
    const late = (performance.now() - windowAt) / 1000 - LATE_FRAMES_SEC
    if (phase === 'listen') {
      if (call === null || listen === null) return
      const now = Math.max(listen.clock.currentTime - listen.from, late)
      if (now >= call.endsAt) listened()
      else followMerc(call, now)
      return
    }
    if (phase !== 'call' && phase !== 'turn') return
    const frames = capture.peekFrames()
    const newest = frames.length === 0 ? 0 : frames[frames.length - 1].t
    const now = Math.max(newest, late)
    clockAt = now
    level = newestLevel(frames)

    if (phase === 'call') {
      if (call === null) return
      followMerc(call, now)
      if (now < call.endsAt + RESPONSE_GATE_SECONDS) return
      dispatch({ type: 'turn' })
      beginTurn(now)
      return
    }

    const notes = turn
    if (notes === null) return
    voice = { ...SILENT_VOICE, level }
    trace.follow(frames, notes)
    setCursor({ pass: 'turn', at: now - notes[0].from })
    if (now >= notes[notes.length - 1].to + TURN_TAIL_SEC) finish()
  }

  /** The key and the lane, read afresh for a pass to come. */
  const clear = (): void => {
    setTonic(untrack(options.tonic))
    setCursor(null)
    trace.clear()
  }

  /** He says what to do, the once, and sings after it. */
  const tell = (clock: AudioContext): void => {
    const said = options.words?.before('line-ask', clock) ?? 0
    singsFrom = clock.currentTime + said
  }

  /**
   * Merc's call on `clock`, `lead` from now and never over his own words;
   * drawn unheard without a clock.
   */
  const callOn = (clock: AudioContext | null, lead: number): LiveCall => {
    const key = untrack(tonic)
    const sung = untrack(tune)
    if (clock === null) {
      const notes = lineNotes(key, lead, sung)
      return {
        notes,
        endsAt: notes[notes.length - 1].to,
        stop: () => undefined,
      }
    }
    const scheduled = scheduleCall(
      voiceOfMerc,
      clock,
      linePhrase(key, sung),
      Math.max(lead, singsFrom - clock.currentTime),
    )
    return {
      notes: scheduled.notes.map((note, index) => ({ ...note, index })),
      endsAt: scheduled.endsAt,
      stop: () => scheduled.sound.stop(),
    }
  }

  /** The mic's window opens: Merc's call, or the singer's turn at once. */
  const openWindow = (clock: AudioContext | null, first: boolean): void => {
    capture.startWindow()
    windowAt = performance.now()
    clockAt = 0
    audio = clock
    audioFrom = clock?.currentTime ?? 0
    trace.clear()
    turn = null
    if (first) {
      if (clock !== null) tell(clock)
      call = callOn(clock, CALL_LEAD_SECONDS)
      merc.set('sing')
    } else {
      beginTurn(0)
    }
    loop.start()
  }

  /** The window, once he has said what he was saying at the tap. */
  const openOnceSaid = (opening: Opening): void => {
    const gate = opening.first ? 0 : RESPONSE_GATE_SECONDS
    const ms = (options.words?.clearIn(gate) ?? 0) * 1000
    waiting = ms === 0 ? null : opening
    if (waiting === null) {
      setFinishing(false)
      openWindow(opening.clock, opening.first)
      return
    }
    setFinishing(ms > WORTH_PASSING_MS)
    life.later(ms, () => {
      if (waiting !== opening) return
      waiting = null
      setFinishing(false)
      openWindow(opening.clock, opening.first)
    })
  }

  /**
   * The mic, opened inside this tap; `first`: Merc sings it before them;
   * `heardOut`: a line he says at rest is his to finish.
   */
  const start = (first: boolean, heardOut = false): void => {
    if (lineListening(untrack(state).phase)) return
    taps.changed()
    if (heardOut) options.words?.finish()
    // Merc, singing with the mic shut, gives way.
    if (heardOut) halt()
    else quiet()
    clear()
    dispatch({ type: 'start', first })
    merc.set('listen')
    openRoomMic({
      capture,
      alive: life.alive,
      state,
      clock: true,
      onOpen: (run, clock) => {
        dispatch({ type: 'mic-ready', run })
        setSingMicGranted(true)
        openOnceSaid({ clock, first })
      },
      onFail: (run, block: CaptureFailure) => {
        // It may be open, with no clock to sing on.
        capture.release()
        dispatch({ type: 'mic-failed', run, block })
        if (block === 'denied') setSingMicGranted(false)
        merc.set('idle')
      },
      // The page went while the mic opened.
      onHidden: stopAll,
    })
  }

  /** Merc sings on `clock`, the mic shut. */
  const singOn = (clock: AudioContext): void => {
    listen = { clock, from: clock.currentTime }
    windowAt = performance.now()
    call = callOn(clock, CALL_LEAD_SECONDS)
    merc.set('sing')
    loop.start()
  }

  /** The same once `clock` answers, for the listen under way as it was asked. */
  const singOnce = (clock: Promise<AudioContext | null>): void => {
    const { run } = untrack(state)
    askedAt = performance.now()
    void clock
      .catch(() => null)
      .then((found) => {
        const now = untrack(state)
        if (!life.alive() || now.phase !== 'listen' || now.run !== run) return
        if (found === null) stopAll()
        else singOn(found)
      })
  }

  /**
   * Hear it, or the tune picked, inside a tap: on the clock if it runs, else
   * on the one the tap unlocks.
   */
  const hear = (picked?: TuneId): void => {
    if (lineListening(untrack(state).phase)) return
    quiet()
    clear()
    dispatch({ type: 'listen', tune: picked })
    const clock = capture.runningAudio()
    if (clock === null) singOnce(capture.audio())
    else singOn(clock)
  }

  const pause = async (ms: number): Promise<void> =>
    new Promise((resolve) => {
      life.later(ms, resolve)
    })

  /** The singer has come to the line: Merc sings it, where he can by himself. */
  const arrive = (): void => {
    const loaded = preload().catch(() => null)
    merc.set('idle')
    const { phase, heard } = untrack(state)
    const running = capture.runningAudio()
    if (phase !== 'ready' || heard || running === null) return
    clear()
    dispatch({ type: 'listen' })
    // At once: his voice loads, and the screen settles, while he talks.
    tell(running)
    const settled = Promise.all([loaded, pause(ARRIVE_MS)])
    singOnce(
      Promise.race([settled, pause(VOICE_WAIT_MS)]).then(() =>
        capture.runningAudio(),
      ),
    )
  }

  /**
   * Merc has the line: saying what to do, singing it, or about to. Not once
   * his voice, or the clock he sings on, has failed to come: a tap then
   * starts it over.
   */
  const hisPart = (): boolean => {
    const { phase } = untrack(state)
    if (phase === 'call' || waiting !== null) return true
    const late = performance.now() - askedAt > VOICE_WAIT_MS + ARRIVE_MS
    return phase === 'listen' && (listen !== null || !late)
  }

  /** The mic, tapped. */
  const tapMic = (): void => {
    const { phase, heard } = untrack(state)
    if (taps.settling()) return
    if (hisPart()) {
      // With the mic open his turn goes over into theirs by itself.
      kept = phase === 'listen'
      return
    }
    if (phase === 'starting' || phase === 'turn') stopAll()
    else start(!heard, true)
  }

  /** My turn, tapped: Merc's part is passed over. */
  const myTurn = (): void => {
    const { phase } = untrack(state)
    if (waiting !== null) {
      const { clock } = waiting
      hushWords()
      if (phase === 'call') dispatch({ type: 'turn' })
      openOnceSaid({ clock, first: false })
    } else if (phase === 'listen') start(false)
    else if (phase === 'call' && call !== null && call.notes.length > 0) {
      // He sings with the mic open: he stops, and the count comes once the
      // last of him has left the speaker.
      hushWords()
      call.stop()
      call = { ...call, notes: [], endsAt: clockAt }
      merc.set('listen')
    }
  }

  // Leaving the page, or the app, or the mic dying: back to ready. The
  // screen stays on while Merc sings or it listens.
  life.watch({
    leave: stopAll,
    listening: () => lineUnderWay(state().phase),
    demo: { on: () => false, playing: () => false },
    mic: {
      exercise: LINE_MIC_ID,
      on: hearing,
      died: stopAll,
    },
  })

  onCleanup(() => {
    shut()
    life.dispose()
  })

  // Where the line stands, for the bundle probe's walk (E2E only).
  exposeForE2E('mpOnboardingLine', () => {
    const frames = capture.peekFrames()
    const now = untrack(state)
    return {
      phase: now.phase,
      tune: untrack(tune).id,
      count: untrack(count),
      tonic: untrack(tonic),
      frames: frames.length,
      heard: frames.filter(heardFrame).length,
      newest: frames.length === 0 ? 0 : frames[frames.length - 1].t,
      hit: now.score?.hit ?? null,
      total: now.score?.total ?? null,
      lag: now.score?.lag ?? null,
    }
  })

  const micState = createMemo<MicState>(() => {
    switch (state().phase) {
      case 'listen':
      case 'starting':
      case 'call':
        return 'wait'
      // Open through the count, and lit on the first note: now.
      case 'turn':
        return due() ? 'sing' : 'wait'
      case 'done':
        return 'done'
      default:
        return 'ready'
    }
  })

  const mercHas = createMemo(() => {
    const { phase } = state()
    return phase === 'listen' || phase === 'call' || finishing()
  })

  const says = createMemo(() => lineSays(state()))

  return {
    state,
    says,
    micState,
    level: () => level,
    tune,
    tonic,
    cursor,
    count,
    trace: trace.points,
    mercState: merc.state,
    mercVoice: () => voice,
    still,
    arrive,
    tapMic,
    mercHas,
    myTurn,
    hear: () => hear(),
    choose: (id) => hear(id),
    again: () => start(true),
    // Back to ready as well as quiet, so a start still opening the mic no
    // longer stands: its answer neither opens the mic nor plays Merc's call
    // under whatever came next (openRoomMic).
    leave: () => {
      if (lineUnderWay(untrack(state).phase)) stopAll()
      else shut()
    },
  }
}
