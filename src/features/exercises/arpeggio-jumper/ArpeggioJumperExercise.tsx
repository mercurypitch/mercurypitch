import type { Component } from 'solid-js'
import { createEffect, createSignal, onCleanup, onMount, untrack, } from 'solid-js'
import { For, Show } from 'solid-js'
import { IconLayers, IconMic, IconMusic } from '@/components/exercise-icons'
import { GUITAR_MODES } from '@/components/guitar/guitar-modes.messages'
import { NoteDial } from '@/components/NoteDial'
import { updateDifficultyFromEma } from '@/features/practice-intelligence/difficulty-store'
import { launchTargetNote } from '@/features/practice-intelligence/launch-override'
import type { AudioEngine } from '@/lib/audio-engine'
import { EAR_BANKS } from '@/lib/ear/banks.messages'
import { midiToNoteName, noteToMidi } from '@/lib/frequency-to-note'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import type { PracticeEngine } from '@/lib/practice-engine'
import { getDefaultNote, getNoteOptions } from '@/lib/vocal-range'
import { recordExerciseResult } from '@/stores/exercise-history-store'
import { EXERCISE_TITLES } from '@/stores/exercise-titles.messages'
import { micLatencyMs } from '@/stores/mic-latency-store'
import { vocalRangePreset } from '@/stores/settings-store'
import { DRILL_WORDS } from '../drill-words.messages'
import { EXERCISE_RESULT } from '../exercise-result.messages'
import { EXERCISE_SHELL } from '../exercise-shell.messages'
import { ExerciseFeedback } from '../ExerciseFeedback'
import { ExerciseShell } from '../ExerciseShell'
import { createNoteDemo } from '../stage/note-demo'
import { EXERCISE_ARPEGGIO_JUMPER } from '../types'
import { useBaseExercise } from '../use-base-exercise'
import { ARPEGGIO_JUMPER } from './arpeggio-jumper.messages'
import type { ArpeggioMode } from './use-arpeggio-jumper-controller'
import { arpeggioNotes, arpeggioRunHeard, arpeggioRunStopped, octaveLine, useArpeggioJumperController, } from './use-arpeggio-jumper-controller'

interface ArpeggioJumperExerciseProps {
  audioEngine: AudioEngine
  practiceEngine: PracticeEngine
  onBack: () => void
  autoStart?: boolean
}

type ArpeggioType = 'major' | 'minor' | 'diminished' | 'augmented'

const ARPEGGIO_TYPES: readonly ArpeggioType[] = [
  'major',
  'minor',
  'diminished',
  'augmented',
]

const ArpeggioJumperExercise: Component<ArpeggioJumperExerciseProps> = (
  props,
) => {
  const [startNote, setStartNote] = createSignal(
    untrack(() => {
      // A challenge drill can request a starting note for this exercise.
      const requested = launchTargetNote('arpeggio-jumper')
      const preset = vocalRangePreset()
      return requested !== undefined &&
        getNoteOptions(preset).includes(requested)
        ? requested
        : getDefaultNote(preset)
    }),
  )
  const [arpeggioType, setArpeggioType] = createSignal<ArpeggioType>('major')
  const [direction, setDirection] = createSignal<'up' | 'down'>('up')
  const [mode, setMode] = createSignal<ArpeggioMode>('steps')
  const audioEngine = untrack(() => props.audioEngine)

  const practiceEngine = untrack(() => props.practiceEngine)
  const base = useBaseExercise({
    audioEngine,
    practiceEngine,
    config: () => ({
      type: 'arpeggio-jumper',
      targetNote: startNote(),
    }),
  })

  /* eslint-disable solid/reactivity */
  const controller = useArpeggioJumperController(base, props.audioEngine, {
    // Frames arrive one measured round trip after they were sung.
    micLatencyMs,
  })
  /* eslint-enable solid/reactivity */

  const handleStart = async () => {
    controller.setArpeggio(
      noteToMidi(startNote()),
      arpeggioType(),
      direction(),
      mode(),
    )
    if (!(await base.start())) return
    controller.startArpeggio()
  }

  const handleStop = () => {
    controller.stopArpeggio()
  }

  onCleanup(() => base.reset())

  // "Hear it first": Merc plays one example before the singer tries.
  const demo = createNoteDemo(audioEngine)
  onCleanup(() => demo.stop())

  onMount(() => {
    if (props.autoStart === true && base.state().status === 'idle') {
      void handleStart()
    }
  })

  // A run in which no note was voiced is no result, not a low one, and nor
  // is a run stopped before its end (REQ-GVC-031): neither is recorded or
  // moves the level, and no grade is shown for it.
  const scoredRun = () => {
    const r = base.result()
    return r !== null &&
      arpeggioRunHeard(r.metrics) &&
      !arpeggioRunStopped(r.metrics)
      ? r
      : null
  }
  const unscoredRun = () =>
    base.state().status === 'complete' &&
    base.result() !== null &&
    scoredRun() === null

  createEffect(() => {
    const r = scoredRun()
    if (r && r.type === 'arpeggio-jumper') {
      untrack(() => {
        recordExerciseResult({
          type: r.type,
          score: r.score,
          metrics: r.metrics,
          completedAt: r.completedAt,
        })
        updateDifficultyFromEma(r.type)
      })
    }
  })

  const phase = () => base.state().metrics.phase ?? 0
  const isEcho = () => (base.state().metrics.echo ?? 0) === 1
  const currentMidi = () => base.state().metrics.currentMidi ?? 0
  const noteIndex = () => base.state().metrics.noteIndex ?? 0
  const arpeggioLength = () => base.state().metrics.arpeggioLength ?? 4
  const lastNoteScore = () => base.state().metrics.lastNoteScore ?? 0
  const resultMetric = (key: string) => base.result()?.metrics[key] ?? 0
  const notesNotSung = () =>
    resultMetric('notesTotal') - resultMetric('notesSung')

  const pitch = () => base.currentPitch()
  const currentCents = () => {
    const p = pitch()
    if (!p || p.freq <= 0 || currentMidi() === 0) return 0
    const midi = 12 * Math.log2(p.freq / 440) + 69
    return (midi - currentMidi()) * 100
  }

  const posY = () => 50 - (currentCents() / 100) * 50

  return (
    <ExerciseShell
      type={EXERCISE_ARPEGGIO_JUMPER}
      title={EXERCISE_TITLES.title(EXERCISE_ARPEGGIO_JUMPER)}
      takeTitle="Arpeggio Jumper"
      status={() => base.state().status}
      currentScore={() => base.state().currentScore}
      resultScore={() => scoredRun()?.score ?? null}
      resultStoppedEarly={() => arpeggioRunStopped(base.result()?.metrics)}
      voiceCapture={base.voiceCapture}
      error={() => base.error()}
      onBack={() => props.onBack?.()}
      icon={<IconLayers size={20} />}
      demo={{
        play: () =>
          demo.play(
            arpeggioNotes(noteToMidi(startNote()), arpeggioType(), direction()),
            { noteMs: 520, gapMs: 80 },
          ),
        stop: demo.stop,
        line: () =>
          ARPEGGIO_JUMPER.example(direction(), {
            arpeggio: ARPEGGIO_JUMPER.theArpeggio(arpeggioType()),
            note: startNote(),
          }),
      }}
      idlePlaceholder={
        <div class="exercise-idle-placeholder">
          <Show when={unscoredRun()}>
            <p class="arpeggio-not-scored" role="status">
              {arpeggioRunStopped(base.result()?.metrics)
                ? EXERCISE_RESULT.stoppedEarly
                : ARPEGGIO_JUMPER.notHeard}
            </p>
          </Show>
          <p>{ARPEGGIO_JUMPER.brief(mode())}</p>
          <span class="idle-hint">
            {withSlots(ARPEGGIO_JUMPER.facts(slots('chord', 'way', 'mode')), {
              chord: () => ARPEGGIO_JUMPER.chordFact(arpeggioType()),
              way: () => DRILL_WORDS.wayFact(direction()),
              mode: () => ARPEGGIO_JUMPER.modeFact(mode()),
            })}
          </span>
        </div>
      }
      idleSettings={
        <>
          <NoteDial
            label={DRILL_WORDS.rootNote}
            notes={getNoteOptions(vocalRangePreset())}
            selected={startNote()}
            onChange={setStartNote}
          />
          <label class="exercise-target-selector">
            <span>{GUITAR_MODES.chord}</span>
            <select
              value={arpeggioType()}
              onChange={(e) =>
                setArpeggioType(e.currentTarget.value as ArpeggioType)
              }
            >
              <For each={ARPEGGIO_TYPES}>
                {(type) => <option value={type}>{EAR_BANKS[type]}</option>}
              </For>
            </select>
          </label>
          <label class="exercise-target-selector">
            <span>{DRILL_WORDS.direction}</span>
            <select
              value={direction()}
              onChange={(e) =>
                setDirection(e.currentTarget.value as 'up' | 'down')
              }
            >
              <option value="up">{DRILL_WORDS.way('up')}</option>
              <option value="down">{DRILL_WORDS.way('down')}</option>
            </select>
          </label>
          <div
            class="exercise-timer-toggle"
            role="group"
            aria-label={ARPEGGIO_JUMPER.modes}
          >
            <button
              type="button"
              class="exercise-timer-segment"
              classList={{ active: mode() === 'steps' }}
              onClick={() => setMode('steps')}
              title={ARPEGGIO_JUMPER.modeTip('steps')}
            >
              {ARPEGGIO_JUMPER.mode('steps')}
            </button>
            <button
              type="button"
              class="exercise-timer-segment"
              classList={{ active: mode() === 'echo' }}
              onClick={() => setMode('echo')}
              title={ARPEGGIO_JUMPER.modeTip('echo')}
            >
              {ARPEGGIO_JUMPER.mode('echo')}
            </button>
          </div>
        </>
      }
      onStart={() => void handleStart()}
      stopLabel={EXERCISE_SHELL.stop}
      onStop={handleStop}
      tracker={{
        pitchHistory: base.pitchHistory,
        targetNoteMidi: () => base.state().metrics.currentMidi || undefined,
        upcomingTargets: () => controller.getUpcomingMidi(),
      }}
      activePhase={
        <div class="mirror-melody-phase">
          <span classList={{ listen: phase() === 1, sing: phase() === 2 }}>
            {phase() === 1 ? (
              <>
                <IconMusic size={16} />{' '}
                {isEcho() ? ARPEGGIO_JUMPER.listenAll : DRILL_WORDS.listen}
              </>
            ) : phase() === 2 ? (
              <>
                <IconMic size={16} />{' '}
                {isEcho() ? ARPEGGIO_JUMPER.singAll : DRILL_WORDS.singBack}
              </>
            ) : (
              '...'
            )}
          </span>
          {phase() === 2 && (
            <span class="mirror-melody-current-note">
              {midiToNoteName(currentMidi())}
            </span>
          )}
        </div>
      }
      activeContent={
        <>
          <ExerciseFeedback state={base.state} />

          <div class="mirror-melody-progress">
            <For each={Array.from({ length: arpeggioLength() })}>
              {(_, i) => (
                <div
                  class="mirror-melody-dot-progress"
                  classList={{
                    active: i() === noteIndex(),
                    done: i() < noteIndex(),
                  }}
                  style={
                    i() < noteIndex()
                      ? {
                          background: `hsl(${Math.max(0, lastNoteScore() * 1.2)}, 70%, 50%)`,
                          'border-color': `hsl(${Math.max(0, lastNoteScore() * 1.2)}, 70%, 50%)`,
                        }
                      : undefined
                  }
                />
              )}
            </For>
          </div>

          <div class="mirror-melody-viz exercise-tall-viz">
            <div class="mirror-melody-target-line" />
            <div
              class="mirror-melody-dot"
              classList={{
                'mirror-melody-dot-close': Math.abs(currentCents()) <= 25,
                'mirror-melody-dot-far':
                  Math.abs(currentCents()) > 25 && (pitch()?.freq ?? 0) > 0,
              }}
              style={`top:${Math.max(2, Math.min(98, posY()))}%`}
            />
            {phase() === 2 && (
              <div class="mirror-melody-target-label">
                {midiToNoteName(currentMidi())}
              </div>
            )}
          </div>

          {/* Per-note tier word + combo now come from ExerciseFeedback; the
              bare "Last note: N%" line it replaced was the audit's example
              of numeric-but-mute feedback. */}
        </>
      }
      resultSummary={
        <>
          {/* The grade is the note average, so it is not repeated here; the
              best note is praise, outside the grade. */}
          {withSlots(
            ARPEGGIO_JUMPER.summary(slots('best', 'landed', 'notes')),
            {
              best: () => resultMetric('bestNote'),
              landed: () => resultMetric('notesHit'),
              notes: () => resultMetric('notesTotal'),
            },
          )}
          <Show when={notesNotSung() > 0}>
            {withSlots(
              ` · ${ARPEGGIO_JUMPER.notSung(notesNotSung(), slots('n'))}`,
              { n: notesNotSung },
            )}
          </Show>
          <Show when={octaveLine(base.result()?.metrics.octaveOffset)}>
            {(line) => <span class="arpeggio-octave-line">{line()}</span>}
          </Show>
        </>
      }
      onTryAgain={() => {
        base.reset()
        void handleStart()
      }}
    />
  )
}

export default ArpeggioJumperExercise
