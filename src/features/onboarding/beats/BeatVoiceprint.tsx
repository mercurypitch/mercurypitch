// ============================================================
// Beat 4 — Voiceprint
// ============================================================
//
// The Voice Mirror's three tasks, restaged in the sky: glide up, glide
// down, hold, then match five notes. The maths is entirely the
// Mirror's (`computeMirrorResult`) — this beat owns only the script
// and the staging.
//
// Each task opens on its own intro: the looping TaskDemo animation,
// its audible guide cue, the instruction, and an "I'm ready" gate.
// Nothing records until the singer says so. That makes the flow
// longer, and it is the right trade — someone who has never done a
// vocal glide cannot be rushed into one. The demo is deliberately
// audible as well as animated: an animation alone does not tell you
// what your VOICE should do, so each intro pairs the drawing with a
// synthesized siren, or for the hold, the singer's own note.
//
// One sound at a time (owner testing, iPhone, 11 Oct 2026). The hold
// used to play the demo's fixed note on arrival while "Hear a note"
// played a different one over it. Every sound in this beat now goes
// through one lane (../sound-lane.ts): a new sound stops the one before,
// "Hear a note" waits while anything plays, and "I'm ready" silences the
// lane before a take can record. TaskDemo draws, and plays nothing.
//
// Every await is followed by an alive() check before the next side
// effect. Without it, a visitor who backs out mid-take leaves a
// running script that dispatches into a torn-down session — the same
// generation-guard the Mirror's runFlow uses, and for the same reason.
//
// One run, one counter (owner decision V7, 11 Oct 2026). The four steps
// are counted in one place, the step track at the top, and nowhere else:
// the briefs between steps used to say "That was 1 of 3" under an eyebrow
// that said "Step 1 of 4". The first screen says how long the whole run
// takes, and the five-note match counts its notes as it goes.

import type { Component } from 'solid-js'
import { createSignal, For, onCleanup, onMount, Show } from 'solid-js'
import { planDemoCue, playDemoCue } from '@/features/mirror/demo-cue'
import type { LiveVizMode } from '@/features/mirror/LiveViz'
import { LiveViz } from '@/features/mirror/LiveViz'
import { MIRROR_RUN } from '@/features/mirror/mirror-run.messages'
import { TaskDemo } from '@/features/mirror/TaskDemo'
import { runCountIn, waitAbortable } from '@/lib/count-in'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { registerMicIndicator } from '@/lib/mic-sentinel'
import type { DemoKind } from '@/lib/mirror/demo-timeline'
import { buildDemoTimeline } from '@/lib/mirror/demo-timeline'
import type { F0Frame, MatchTake, MirrorResult, RangeResult, } from '@/lib/mirror/metrics'
import { computeMirrorResult, computeRange, pickMatchTargets, } from '@/lib/mirror/metrics'
import { midiToNoteNameOctave } from '@/lib/note-utils'
import { startReferenceTone } from '@/lib/reference-tone'
import type { VoiceSession } from '@/lib/voice-session'
import { createVoiceSession } from '@/lib/voice-session'
import styles from '../onboarding.module.css'
import { createSoundLane } from '../sound-lane'
import { VOICEPRINT_RUN } from './voiceprint-run.messages'

const GLIDE_SEC = 8
const HOLD_SEC = 6
/** 2*PI*r for the countdown ring's r=31 circle in its 72 viewBox. */
const RING_CIRCUMFERENCE = 194.8
const MATCH_TAKE_SEC = 3
const REFERENCE_SEC = 1.4
/** How long a note cut short needs before its context can close: the
 *  reference tone's 180 ms release and 60 ms of slack (reference-tone.ts),
 *  with a margin. The demo cues' own stop is shorter. */
const CLOSE_AFTER_RELEASE_MS = 300
const MATCH_COUNT = 5

/**
 * The four steps, in the order the script runs them. The step track and
 * its counter are drawn from this list, so the count cannot drift from
 * the script again.
 *
 * The first screen also says how long the whole run takes, "about 90
 * seconds" (`firstStep` in voiceprint-run.messages.ts). The timed stages
 * come to 79 seconds (37 of them singing, plus four-second count-ins); the
 * four "I'm ready" gates are the singer's own pace. The Fork promises the
 * same number.
 */
export const VOICEPRINT_STEPS: readonly DemoKind[] = [
  'glide-up',
  'glide-down',
  'hold',
  'match',
]

/** Which screen is up. What it says is looked up as it is drawn
 *  (`screenTitle` and `screenLine` below). */
type Stage =
  | { kind: 'waking' }
  | { kind: 'intro'; task: DemoKind }
  /** Between two steps, or in place of the last: what is behind the singer. */
  | { kind: 'pause'; after: Exclude<DemoKind, 'match'> | 'no-slides' }
  /** `note` is the match's: the one to sing. */
  | { kind: 'take'; phase: 'count' | 'record'; task: DemoKind; note: string }
  | { kind: 'listen'; note: string }
  | { kind: 'done' }

function screenTitle(screen: Stage): string {
  switch (screen.kind) {
    case 'waking':
      return VOICEPRINT_RUN.gettingReady
    case 'intro':
      return VOICEPRINT_RUN.explainTitle(screen.task)
    case 'pause':
      return screen.after === 'no-slides'
        ? VOICEPRINT_RUN.noSlides
        : VOICEPRINT_RUN.doneTitle(screen.after)
    case 'take':
      if (screen.task === 'hold') return VOICEPRINT_RUN.holdTitle
      if (screen.task === 'match') {
        return VOICEPRINT_RUN.matchTitle({ note: screen.note })
      }
      return MIRROR_RUN.task(screen.task)
    case 'listen':
      return VOICEPRINT_RUN.listen
    case 'done':
      return VOICEPRINT_RUN.reading
  }
}

/** The line under the title; nothing under the last screen's. */
function screenLine(screen: Stage): string {
  switch (screen.kind) {
    case 'waking':
      return VOICEPRINT_RUN.waking
    case 'intro':
      return VOICEPRINT_RUN.explain(screen.task)
    case 'pause':
      return screen.after === 'no-slides'
        ? VOICEPRINT_RUN.noSlidesWhy
        : VOICEPRINT_RUN.next(screen.after)
    case 'take':
      return VOICEPRINT_RUN.sing(screen.task)
    case 'listen':
      return VOICEPRINT_RUN.thisIs({ note: screen.note })
    case 'done':
      return ''
  }
}

export interface BeatVoiceprintProps {
  onComplete: (result: MirrorResult, glides: F0Frame[][]) => void
  /** Mic died mid-run — route onward rather than stall on a dead take. */
  onDenied: () => void
  /**
   * The range the run will end on, said before the last step while the
   * singer reads what to do and nothing is recorded: the time for work that
   * would disturb a take.
   */
  onRange?: (range: RangeResult) => void
}

export const BeatVoiceprint: Component<BeatVoiceprintProps> = (props) => {
  const [stage, setStage] = createSignal<Stage>({ kind: 'waking' })
  const [countBeat, setCountBeat] = createSignal<number | null>(null)
  const [remaining, setRemaining] = createSignal(0)
  const [step, setStep] = createSignal(1)
  /**
   * True when the glides gave no range: the five notes are pitched from
   * it, so step 4 is skipped rather than run, and the counter says so
   * instead of waiting on the hold while the result is read.
   */
  const [matchSkipped, setMatchSkipped] = createSignal(false)
  /** Where the five-note match stands; null outside it. */
  const [matchNote, setMatchNote] = createSignal<{
    index: number
    total: number
  } | null>(null)

  /**
   * The countdown ring sweeps once, across the whole take, rather than
   * stepping with the number.
   *
   * Stepping it per second could never close the circle: each step targeted
   * the fill for the START of that second while the 1s transition spent the
   * whole second getting there, so the ring ran a step behind and stalled a
   * third short on a 3-2-1. The last tick could not rescue it either — the
   * take resolves and the stage unmounts on the same beat as remaining
   * hitting zero. So: mount empty, arm on the next frame, and let one
   * transition of exactly the take's length carry it 0 to 360.
   */
  const [ringArmed, setRingArmed] = createSignal(false)
  let ringFrame = 0

  /**
   * Live feedback for the take being recorded — the Mirror's own canvas
   * (trace for glides, tightening ring for the hold, target line for
   * matches). Null outside a take. The singer watching their pitch draw
   * itself is the payoff that a bare countdown number never delivered
   * (owner testing: "no pitch tracker like in voice mirror").
   */
  const [viz, setViz] = createSignal<{
    mode: LiveVizMode
    target: number | null
  } | null>(null)
  const [vizReset, setVizReset] = createSignal(0)
  /** Length of the current take, so the countdown ring can fill. */
  const [recordTotal, setRecordTotal] = createSignal(1)

  /**
   * A note from the middle of the measured range: the hold task's intro
   * plays it on arrival, and "Hear a note" plays it again. Null outside
   * that task. The tone must never be available while a take is
   * recording, or the mic captures it.
   */
  const [suggestedMidi, setSuggestedMidi] = createSignal<number | null>(null)

  /** Every sound this beat makes, one at a time. */
  const lane = createSoundLane()

  /**
   * The hold's note lasts as long as the hold demo's sing window (3.3 s),
   * so the note on arrival sounds while the animation holds its line.
   * "Hear a note" replays the same note for the same time.
   */
  const holdNoteSec =
    planDemoCue('hold', buildDemoTimeline('hold'))?.seconds ?? 3.3

  let session: VoiceSession | null = null

  const audioContext = (): AudioContext | null => {
    const context = session?.context() ?? null
    if (context === null || context.state === 'closed') return null
    if (context.state === 'suspended') {
      void context.resume().catch(() => undefined)
    }
    return context
  }

  /** The singer's own note for the hold, through the lane. */
  const playHoldNote = (midi: number): Promise<void> => {
    const context = audioContext()
    if (context === null) return Promise.resolve()
    return lane.play(
      () => startReferenceTone(context, midi, holdNoteSec),
      holdNoteSec,
    )
  }

  /**
   * The sound that goes with a task's demo, once, as its intro opens. The
   * hold plays the singer's own note when the glides gave one; otherwise
   * every task plays the demo's own cue (the match has none: it plays its
   * notes one by one).
   */
  const playIntroCue = (demo: DemoKind): void => {
    const midi = suggestedMidi()
    if (demo === 'hold' && midi !== null) {
      void playHoldNote(midi)
      return
    }
    const plan = planDemoCue(demo, buildDemoTimeline(demo))
    const context = audioContext()
    if (plan === null || context === null) return
    void lane.play(() => playDemoCue(context, plan), plan.seconds)
  }

  /** "Hear a note": the hold's note again, only when nothing is playing. */
  const hearNote = (): void => {
    const midi = suggestedMidi()
    if (midi === null || lane.busy()) return
    void playHoldNote(midi)
  }
  let cancelled = false
  let micReady = false
  const abort = new AbortController()
  let timer = 0
  let readyResolve: (() => void) | null = null

  const alive = (): boolean => !cancelled

  /**
   * Let go of the "I'm ready" promise so `run()` can unwind and bail. The
   * lane goes quiet first: a take follows, and the mic must not hear a
   * note still ringing.
   */
  const releaseGate = (): void => {
    lane.stop()
    readyResolve?.()
    readyResolve = null
  }

  // Mic sentinel: the session stays open across all four tasks and this
  // beat shows no persistent mic icon, so without an indicator the
  // watchdog reported live-without-ui for the whole run.
  const unregisterIndicator = registerMicIndicator(
    'first-light-voiceprint',
    () => session?.isOpen() ?? false,
    () => {
      session?.close()
      session = null
    },
  )

  onCleanup(() => {
    unregisterIndicator()
    cancelled = true
    micReady = false
    abort.abort()
    clearInterval(timer)
    cancelAnimationFrame(ringFrame)
    // Without this an unmount during an intro leaves run() parked on a
    // promise nobody will ever resolve, holding the session with it. It
    // also silences the lane, so no note outlives the beat.
    //
    // A note cut short ("Not now" mid-note) fades over its release, on
    // the session's context. Closing that context at once cut the fade
    // off where it stood: a pop. Close it once the tail is quiet, on a
    // timer that does not depend on this component, so it always closes.
    const sounding = lane.busy()
    releaseGate()
    const leaving = session
    session = null
    if (leaving === null) return
    if (sounding) setTimeout(() => leaving.close(), CLOSE_AFTER_RELEASE_MS)
    else leaving.close()
  })

  /**
   * Show a task's demo and instruction, and wait. The pacing of the
   * whole beat rests on this: it never resolves on a timer, only when
   * the singer says they are ready.
   */
  const taskIntro = (task: DemoKind): Promise<void> => {
    if (!alive()) return Promise.resolve()
    setStage({ kind: 'intro', task })
    playIntroCue(task)
    return new Promise<void>((resolve) => {
      readyResolve = resolve
    })
  }

  /** Brief acknowledgement or notice between steps, with no countdown. */
  const pause = async (
    after: Extract<Stage, { kind: 'pause' }>['after'],
    seconds = 1,
  ): Promise<void> => {
    setStage({ kind: 'pause', after })
    await waitAbortable(seconds * 1000, abort.signal)
  }

  /**
   * One take screen from start to finish: what to sing and its live canvas
   * stay mounted through the 4-3-2-1 count-in and straight into recording,
   * with no intermediate view swap. Never counts before the mic is ready.
   */
  const take = async (
    task: DemoKind,
    seconds: number,
    live: { mode: LiveVizMode; target?: number } | null = null,
    note = '',
  ): Promise<F0Frame[]> => {
    // Never a sound under a count-in or take. "I'm ready" already silenced
    // the lane; this is the guarantee for every other way into a take.
    lane.stop()
    if (session === null || !micReady) return []
    setViz(
      live === null ? null : { mode: live.mode, target: live.target ?? null },
    )
    setVizReset((k) => k + 1)
    // The ring stands on the screen from the count on, empty and unseen.
    setRingArmed(false)
    setRecordTotal(seconds)
    setRemaining(seconds)
    setStage({ kind: 'take', phase: 'count', task, note })

    const counted = await runCountIn({
      micReady: () => micReady && session !== null,
      alive,
      signal: abort.signal,
      onBeat: (beat) => setCountBeat(beat),
    })
    if (!counted || !alive() || session === null) {
      setViz(null)
      return []
    }

    setStage({ kind: 'take', phase: 'record', task, note })
    // TWO frames, not one. requestAnimationFrame runs BEFORE the paint of
    // the frame that showed the ring, so a single rAF flips the offset
    // while the browser has still never rendered the empty state — it
    // coalesces both values, renders the full ring, and there is nothing to
    // transition from. Measured in Chromium: with one frame the ring is 100%
    // filled 1.2s into a 3s take; with two it is 40%, which is the sweep.
    // The inner rAF is what guarantees a paint has happened in between.
    cancelAnimationFrame(ringFrame)
    ringFrame = requestAnimationFrame(() => {
      ringFrame = requestAnimationFrame(() => setRingArmed(true))
    })
    clearInterval(timer)
    timer = window.setInterval(() => {
      setRemaining((r) => Math.max(0, r - 1))
    }, 1000)
    const frames = await session.record(seconds)
    clearInterval(timer)
    setViz(null)
    return frames
  }

  const run = async (): Promise<void> => {
    session = createVoiceSession('first-light-voiceprint')
    // The mic was granted at beat 2, so a failure here is a device that
    // went away (unplugged, stolen by another tab). Nothing to ask —
    // route onward rather than stall on a dead take.
    const opened = await session.open()
    if (!alive()) return
    if (!opened.ok) {
      props.onDenied()
      return
    }
    // 'quiet' is not a failure here either: the probe runs before the
    // first task brief, so the room is quiet because we haven't asked
    // for anything yet. Only a graph carrying literally nothing is a
    // reason to abandon a run the singer opted into.
    const probe = await session.probe()
    if (!alive()) return
    if (probe === 'silent' || probe === 'no-session') {
      props.onDenied()
      return
    }
    micReady = true

    // ── Task A: glide up, then down. Their union is the range. ──
    setStep(1)
    await taskIntro('glide-up')
    if (!alive()) return
    const glideUp = await take('glide-up', GLIDE_SEC, { mode: 'glide' })
    if (!alive()) return
    // A beat of acknowledgement between tasks: without it the flow jumps
    // straight to the next instruction and singers can't tell whether the
    // take even registered (owner testing). It says what comes next, not
    // a count: the step track at the top is the one counter.
    await pause('glide-up')
    if (!alive()) return

    setStep(2)
    await taskIntro('glide-down')
    if (!alive()) return
    const glideDown = await take('glide-down', GLIDE_SEC, { mode: 'glide' })
    if (!alive()) return
    await pause('glide-down')
    if (!alive()) return

    // ── Task B: hold. ──
    //
    // The glides are already in, so we know their range and can offer a
    // note from the middle of it. This is SAFE for the measurement:
    // computeSteadiness detrends against the singer's own mean and slope
    // (see metrics.ts), so which note they choose has no effect on the
    // score whatsoever. It would NOT be safe on the match task, which
    // scores deviation from a target.
    setStep(3)
    const glideRange = computeRange([glideUp, glideDown])
    if (glideRange !== null) {
      setSuggestedMidi(
        Math.round((glideRange.lowMidi + glideRange.highMidi) / 2),
      )
    }
    // Picked now rather than at step 4, so the pause after the hold can say
    // whether a match is coming at all. No usable range means both glides
    // were silent: there is nothing to pitch the targets against, so the
    // run finishes on what it has rather than firing arbitrary notes at
    // someone we evidently cannot hear.
    const targets =
      glideRange === null
        ? []
        : pickMatchTargets(glideRange.lowMidi, glideRange.highMidi).slice(
            0,
            MATCH_COUNT,
          )
    await taskIntro('hold')
    if (!alive()) return
    const hold = await take('hold', HOLD_SEC, { mode: 'hold' })
    if (!alive()) return
    if (targets.length > 0) {
      await pause('hold')
    } else {
      // The Fork promised five notes, so say why they are not coming, and
      // long enough to read: one screen later the twin says it could not
      // read a range either.
      setStep(4)
      setMatchSkipped(true)
      await pause('no-slides', 3)
    }
    if (!alive()) return

    // ── Task C: match five. Reference then record, never together. ──
    setSuggestedMidi(null)
    const matches: MatchTake[] = []

    if (targets.length > 0) {
      setStep(4)
      if (glideRange !== null) props.onRange?.(glideRange)
      // One gate before the series, not one per note: rounds 2-5 keeping
      // their rhythm is what makes it feel like call-and-response rather
      // than five separate exercises.
      await taskIntro('match')
      if (!alive()) return
    }

    for (let i = 0; i < targets.length; i++) {
      if (!alive()) return
      const target = targets[i]
      const note = midiToNoteNameOctave(Math.round(target))
      // Counted on screen through both stages of the note: listen, then take.
      setMatchNote({ index: i, total: targets.length })

      setStage({ kind: 'listen', note })
      const context = audioContext()
      if (context !== null) {
        await lane.play(
          () => startReferenceTone(context, target, REFERENCE_SEC),
          REFERENCE_SEC,
        )
      }
      if (!alive()) return

      const frames = await take(
        'match',
        MATCH_TAKE_SEC,
        { mode: 'match', target },
        note,
      )
      if (!alive()) return
      matches.push({ targetMidi: target, frames })
    }

    if (!alive()) return
    setMatchNote(null)
    micReady = false
    session.close()
    session = null
    setStage({ kind: 'done' })

    const result = computeMirrorResult({
      glides: [glideUp, glideDown],
      hold,
      matches,
    })
    props.onComplete(result, [glideUp, glideDown])
  }

  onMount(() => void run())

  const current = () => stage()
  const title = (): string => screenTitle(current())
  /** The step counter's words: its time on the first step, and then the
   *  step's name. Its two numbers are slots, drawn in the line. */
  const counter = (): string => {
    const at = slots('n', 'all')
    if (step() === 1) return VOICEPRINT_RUN.firstStep(at)
    if (matchSkipped()) return VOICEPRINT_RUN.stepSkipped(at)
    const task = MIRROR_RUN.task(VOICEPRINT_STEPS[step() - 1])
    return VOICEPRINT_RUN.step({ ...at, task })
  }
  const isRecording = () => {
    const s = current()
    return s.kind === 'take' && s.phase === 'record'
  }

  return (
    <div class={styles.beat} data-beat="voiceprint">
      {/* The one step counter: a track of four segments and the words
          under it. The time goes on the first step only, the first
          thing the singer reads after choosing to start. */}
      <div class={styles.stepper}>
        <ol class={styles.stepTrack} aria-hidden="true">
          <For each={VOICEPRINT_STEPS}>
            {(_name, index) => (
              <li
                class={styles.stepSegment}
                data-state={
                  index() + 1 < step()
                    ? 'done'
                    : index() + 1 === step()
                      ? matchSkipped()
                        ? 'skipped'
                        : 'current'
                      : 'ahead'
                }
              />
            )}
          </For>
        </ol>
        <p class={styles.stepCounter} data-step-counter>
          {withSlots(counter(), {
            n: () => step(),
            all: () => VOICEPRINT_STEPS.length,
          })}
        </p>
      </div>

      <Show when={current().kind !== 'done'}>
        <h1 class={styles.headlineSmall}>{title()}</h1>
      </Show>

      <Show when={matchNote()}>
        {(note) => (
          <div class={styles.matchProgress} data-match-progress>
            <span class={styles.matchDots} aria-hidden="true">
              <For each={Array.from({ length: note().total })}>
                {(_dot, index) => (
                  <span
                    class={styles.matchDot}
                    data-state={
                      index() < note().index
                        ? 'done'
                        : index() === note().index
                          ? 'current'
                          : 'ahead'
                    }
                  />
                )}
              </For>
            </span>
            <span class={styles.matchLabel}>
              {withSlots(MIRROR_RUN.noteOf(slots('n', 'all')), {
                n: () => note().index + 1,
                all: () => note().total,
              })}
            </span>
          </div>
        )}
      </Show>

      {/* The animation only. Its sound comes from taskIntro, through
          the lane, so it can never overlap another note. Mounted only
          during the intro, so every task gets a fresh instance. */}
      <Show when={current().kind === 'intro'}>
        <div class={styles.demoStage}>
          <TaskDemo
            kind={(current() as { task: DemoKind }).task}
            size="stage"
            label={title()}
          />
        </div>
      </Show>

      <Show when={current().kind !== 'done'}>
        <p class={styles.sub}>{screenLine(current())}</p>
      </Show>

      <Show when={current().kind === 'intro'}>
        <div class={styles.actions}>
          {/* Offered only where a note has been suggested (the hold task,
              once the glides have given us a range). Never during a take:
              a tone still sounding would be captured by the mic. It waits
              while any sound plays, the arrival note included. */}
          {/* aria-disabled, not `disabled`, while a sound plays: a
              disabled button leaves the Tab order and drops focus under a
              keyboard user's press. It stays focusable, says it is
              unavailable, and hearNote ignores the tap. */}
          <Show when={suggestedMidi() !== null}>
            <button
              type="button"
              class={styles.secondary}
              onClick={hearNote}
              aria-disabled={lane.busy() ? 'true' : 'false'}
            >
              {lane.busy()
                ? VOICEPRINT_RUN.playing
                : VOICEPRINT_RUN.hearNote({
                    note: midiToNoteNameOctave(suggestedMidi() ?? 0),
                  })}
            </button>
          </Show>
          <button
            type="button"
            class={styles.primary}
            onClick={() => releaseGate()}
          >
            {MIRROR_RUN.imReady}
          </button>
        </div>
      </Show>

      {/* One stage across the 4-3-2-1 count-in and the live recording:
          the canvas mounts once and stays put when recording begins. What
          stands under it lies on one spot (.takeFoot), the later part unseen
          until its turn, so the end of the count moves nothing. */}
      <Show when={current().kind === 'take'}>
        <Show when={viz() !== null}>
          <div class={styles.liveViz} data-take-stage>
            <LiveViz
              latest={() =>
                isRecording() ? (session?.latestSmoothed() ?? null) : null
              }
              mode={viz()?.mode ?? 'glide'}
              targetMidi={viz()?.target ?? null}
              resetKey={vizReset()}
              counting={() => !isRecording() || countBeat() !== null}
            />
            <Show when={countBeat() !== null}>
              <div
                class={styles.countOverlay}
                aria-live="polite"
                data-testid="voiceprint-count"
              >
                <span class={styles.countNum}>{countBeat()}</span>
              </div>
            </Show>
          </div>
        </Show>

        <div class={styles.takeFoot}>
          <Show when={!isRecording()}>
            <p class={styles.readyTag}>{VOICEPRINT_RUN.getReady}</p>
          </Show>
          <div
            class={styles.takeRunning}
            style={{ visibility: isRecording() ? 'visible' : 'hidden' }}
          >
            {/* The ring fills as the take runs — progress, not just a number
                counting at you. */}
            <div class={styles.countdownRing} aria-live="polite">
              <svg viewBox="0 0 72 72" aria-hidden="true">
                <circle class={styles.ringTrack} cx="36" cy="36" r="31" />
                <circle
                  class={styles.ringFill}
                  cx="36"
                  cy="36"
                  r="31"
                  stroke-dasharray={`${RING_CIRCUMFERENCE}`}
                  stroke-dashoffset={
                    ringArmed() ? '0' : `${RING_CIRCUMFERENCE}`
                  }
                  style={{ 'transition-duration': `${recordTotal()}s` }}
                />
              </svg>
              <span class={styles.countdownNum}>{remaining()}</span>
            </div>
            <p class={styles.recordingTag}>{VOICEPRINT_RUN.recording}</p>
            <p class={styles.recordHint}>{VOICEPRINT_RUN.stopEarly}</p>
          </div>
        </div>
      </Show>

      <Show when={current().kind === 'done'}>
        <h1 class={styles.headline}>{title()}</h1>
      </Show>
    </div>
  )
}

export default BeatVoiceprint
