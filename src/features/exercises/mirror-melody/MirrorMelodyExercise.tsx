import type { Component } from 'solid-js'
import { createEffect, createSignal, onCleanup, onMount, untrack, } from 'solid-js'
import { For } from 'solid-js'
import { IconMic, IconMirror, IconMusic } from '@/components/exercise-icons'
import { NoteDial } from '@/components/NoteDial'
import { updateDifficultyFromEma } from '@/features/practice-intelligence/difficulty-store'
import type { AudioEngine } from '@/lib/audio-engine'
import { midiToNoteName, noteToMidi } from '@/lib/frequency-to-note'
import { percentSign } from '@/lib/i18n/format'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import type { PracticeEngine } from '@/lib/practice-engine'
import { getComfortableMidiRange, getDefaultNote, getNoteOptions, } from '@/lib/vocal-range'
import { recordExerciseResult } from '@/stores/exercise-history-store'
import { EXERCISE_TITLES } from '@/stores/exercise-titles.messages'
import { vocalRangePreset } from '@/stores/settings-store'
import { DRILL_WORDS } from '../drill-words.messages'
import { EXERCISE_SHELL } from '../exercise-shell.messages'
import { ExerciseShell } from '../ExerciseShell'
import { EXERCISE_MIRROR_MELODY, runStoppedEarly } from '../types'
import { useBaseExercise } from '../use-base-exercise'
import { MIRROR_MELODY } from './mirror-melody.messages'
import { useMirrorMelodyController } from './use-mirror-melody-controller'

interface MirrorMelodyExerciseProps {
  audioEngine: AudioEngine
  practiceEngine: PracticeEngine
  onBack: () => void
  autoStart?: boolean
}

const MirrorMelodyExercise: Component<MirrorMelodyExerciseProps> = (props) => {
  const [startNote, setStartNote] = createSignal(
    getDefaultNote(vocalRangePreset()),
  )
  const audioEngine = untrack(() => props.audioEngine)

  const practiceEngine = untrack(() => props.practiceEngine)
  const base = useBaseExercise({
    audioEngine,
    practiceEngine,
    config: () => ({ type: 'mirror-melody', targetNote: startNote() }),
  })

  /* eslint-disable solid/reactivity */
  const controller = useMirrorMelodyController(base, props.audioEngine)
  /* eslint-enable solid/reactivity */

  const handleStart = async () => {
    controller.setMelody(
      noteToMidi(startNote()),
      getComfortableMidiRange(vocalRangePreset()),
    )
    if (!(await base.start())) return
    controller.startSequence()
  }

  const handleStop = () => {
    controller.stopSequence()
  }

  onCleanup(() => base.reset())

  onMount(() => {
    if (props.autoStart === true && base.state().status === 'idle') {
      void handleStart()
    }
  })

  createEffect(() => {
    const r = base.result()
    if (r && r.type === 'mirror-melody') {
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

  const currentMidi = () => base.state().metrics.currentMidi ?? 0
  const noteIndex = () => base.state().metrics.noteIndex ?? 0
  const melodyLength = () => base.state().metrics.melodyLength ?? 5
  const phase = () => base.state().metrics.phase ?? 0 // 1=playing, 2=matching, 3=complete
  const lastNoteScore = () => base.state().metrics.lastNoteScore ?? 0
  const notesCompleted = () => base.state().metrics.notesCompleted ?? 0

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
      type={EXERCISE_MIRROR_MELODY}
      title={EXERCISE_TITLES.title(EXERCISE_MIRROR_MELODY)}
      takeTitle="Mirror Melody"
      status={() => base.state().status}
      currentScore={() => base.state().currentScore}
      resultScore={() => base.result()?.score ?? null}
      resultStoppedEarly={() => runStoppedEarly(base.result()?.metrics)}
      voiceCapture={base.voiceCapture}
      error={() => base.error()}
      onBack={() => props.onBack?.()}
      icon={<IconMirror size={20} />}
      idlePlaceholder={
        <div class="exercise-idle-placeholder">
          <p>{MIRROR_MELODY.brief}</p>
        </div>
      }
      idleSettings={
        <NoteDial
          label={DRILL_WORDS.rootNote}
          notes={getNoteOptions(vocalRangePreset())}
          selected={startNote()}
          onChange={setStartNote}
        />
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
                <IconMusic size={16} /> {MIRROR_MELODY.listen}
              </>
            ) : phase() === 2 ? (
              <>
                <IconMic size={16} /> {MIRROR_MELODY.yourTurn}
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
          <div class="mirror-melody-progress">
            <For each={Array.from({ length: melodyLength() })}>
              {(_, i) => (
                <div
                  class="mirror-melody-dot-progress"
                  classList={{
                    active: i() === noteIndex() && i() >= notesCompleted(),
                    done: i() < notesCompleted(),
                  }}
                  style={
                    i() < notesCompleted()
                      ? {
                          background: `hsl(${lastNoteScore() * 1.2}, 70%, 50%)`,
                          'border-color': `hsl(${lastNoteScore() * 1.2}, 70%, 50%)`,
                        }
                      : undefined
                  }
                />
              )}
            </For>
          </div>

          {/* Pitch matching viz */}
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

          {/* Note feedback */}
          {notesCompleted() > 0 && lastNoteScore() > 0 && (
            <div class="mirror-melody-note-feedback">
              {withSlots(DRILL_WORDS.lastNote(slots('score')), {
                score: () => (
                  <span>
                    {lastNoteScore()}
                    {percentSign()}
                  </span>
                ),
              })}
            </div>
          )}
        </>
      }
      resultSummary={
        <>
          {withSlots(MIRROR_MELODY.summary(slots('average', 'best', 'notes')), {
            average: () => base.result()?.metrics.avgAccuracy,
            best: () => base.result()?.metrics.bestNote,
            notes: () => base.result()?.metrics.notesCompleted,
          })}
        </>
      }
      onTryAgain={() => {
        base.reset()
        void handleStart()
      }}
    />
  )
}

export default MirrorMelodyExercise
