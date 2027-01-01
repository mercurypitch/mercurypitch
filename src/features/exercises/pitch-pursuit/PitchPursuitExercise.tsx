import type { Component } from 'solid-js'
import { createEffect, createSignal, For, onCleanup, onMount, untrack, } from 'solid-js'
import { IconCheck, IconCross, IconGame } from '@/components/exercise-icons'
import { updateDifficultyFromEma } from '@/features/practice-intelligence/difficulty-store'
import type { AudioEngine } from '@/lib/audio-engine'
import { midiToNoteName } from '@/lib/frequency-to-note'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import type { PracticeEngine } from '@/lib/practice-engine'
import { recordExerciseResult } from '@/stores/exercise-history-store'
import { EXERCISE_TITLES } from '@/stores/exercise-titles.messages'
import { EXERCISE_SHELL } from '../exercise-shell.messages'
import { ExerciseShell } from '../ExerciseShell'
import { EXERCISE_PITCH_PURSUIT, runStoppedEarly } from '../types'
import { useBaseExercise } from '../use-base-exercise'
import { PITCH_PURSUIT } from './pitch-pursuit.messages'
import { launchPursuitPlan, usePitchPursuitController, } from './use-pitch-pursuit-controller'

interface PitchPursuitExerciseProps {
  audioEngine: AudioEngine
  practiceEngine: PracticeEngine
  onBack: () => void
  autoStart?: boolean
}

const TARGET_ZONE_FRAC = 0.88

const PitchPursuitExercise: Component<PitchPursuitExerciseProps> = (props) => {
  const [tick, setTick] = createSignal(0)
  const [comboPulse, setComboPulse] = createSignal(false)
  const [scorePops, setScorePops] = createSignal<
    Array<{ id: number; x: number; y: number; hit: boolean; color: string }>
  >([])
  let popId = 0
  const audioEngine = untrack(() => props.audioEngine)

  const practiceEngine = untrack(() => props.practiceEngine)
  const base = useBaseExercise({
    audioEngine,
    practiceEngine,
    config: () => ({ type: 'pitch-pursuit' }),
  })

  const controller = usePitchPursuitController(base)

  let vizInterval: ReturnType<typeof setInterval> | undefined
  let lastCombo = 0
  let lastPopTotal = 0
  let lastPopHits = 0

  const handleStart = async () => {
    if (!(await base.start())) return
    if (base.state().status !== 'active') return
    lastCombo = 0
    controller.startGame()
    // Clear any prior interval first — a natural game finish leaves it running,
    // so Try Again would otherwise orphan a 30 Hz timer every replay.
    if (vizInterval) clearInterval(vizInterval)
    vizInterval = setInterval(() => setTick((t) => t + 1), 33)
  }

  const handleStop = () => {
    if (vizInterval) clearInterval(vizInterval)
    controller.stopGame()
  }

  onCleanup(() => {
    if (vizInterval) clearInterval(vizInterval)
    base.reset()
  })

  onMount(() => {
    if (props.autoStart === true && base.state().status === 'idle') {
      void handleStart()
    }
  })

  createEffect(() => {
    const r = base.result()
    if (r && r.type === 'pitch-pursuit') {
      // The game can end on its own (all its notes played) without going
      // through handleStop, so stop the viz interval here too.
      if (vizInterval) clearInterval(vizInterval)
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

  // Combo pulse effect
  createEffect(() => {
    const combo = base.state().metrics.combo ?? 0
    if (combo > lastCombo && combo >= 3) {
      setComboPulse(true)
      setTimeout(() => setComboPulse(false), 200)
    }
    lastCombo = combo
  })

  const met = () => base.state().metrics
  // The run's note count and hit window scale with its level (8 to 17
  // notes), so the card shows the plan the next run will use.
  const idlePlan = () => launchPursuitPlan()
  const hitWithin = () => Math.round(idlePlan().hitToleranceCents)
  const planned = () => met().plannedNotes ?? idlePlan().notes

  const currentNote = () => {
    tick()
    const p = base.currentPitch()
    if (!p || p.freq <= 0) return null
    const midi = 12 * Math.log2(p.freq / 440) + 69
    return { midi, name: midiToNoteName(Math.round(midi)) }
  }

  const notesView = () => {
    tick()
    const now = performance.now()
    return controller.getNotes().map((n) => {
      const elapsed = now - n.spawnedAt
      const progress = elapsed / 5000
      const yPct = Math.min(100, progress * 100)
      const noteClass = n.scored
        ? n.hit
          ? 'pursuit-note-bar-hit'
          : 'pursuit-note-bar-miss'
        : 'pursuit-note-bar-default'
      return {
        id: n.id,
        midi: n.midi,
        yPct,
        noteClass,
        noteName: midiToNoteName(n.midi),
        scored: n.scored,
        hit: n.hit,
      }
    })
  }

  // Detect new hits/misses for score pop
  createEffect(() => {
    const m = met()
    const hits = m.hits ?? 0
    const misses = m.misses ?? 0
    const total = hits + misses
    if (total > 0 && total !== lastPopTotal) {
      const isHit = hits > lastPopHits
      lastPopTotal = total
      lastPopHits = hits
      const id = popId++
      setScorePops((prev) =>
        [
          ...prev,
          {
            id,
            x: 40 + Math.random() * 20,
            y: TARGET_ZONE_FRAC * 100 - 5,
            hit: isHit,
            color: isHit ? '#22c55e' : '#ef4444',
          },
        ].slice(-6),
      )
      setTimeout(() => {
        setScorePops((prev) => prev.filter((p) => p.id !== id))
      }, 700)
    }
  })

  return (
    <ExerciseShell
      type={EXERCISE_PITCH_PURSUIT}
      title={EXERCISE_TITLES.title(EXERCISE_PITCH_PURSUIT)}
      takeTitle="Pitch Pursuit"
      status={() => base.state().status}
      currentScore={() => base.state().currentScore}
      resultScore={() => base.result()?.score ?? null}
      resultStoppedEarly={() => runStoppedEarly(base.result()?.metrics)}
      voiceCapture={base.voiceCapture}
      error={() => base.error()}
      onBack={() => props.onBack?.()}
      icon={<IconGame size={20} />}
      idlePlaceholder={
        <div class="exercise-idle-placeholder">
          <p>{PITCH_PURSUIT.fall}</p>
          <p>{PITCH_PURSUIT.sing}</p>
          <span class="idle-hint">
            {withSlots(
              PITCH_PURSUIT.facts(idlePlan().notes, slots('n', 'cents')),
              {
                n: () => idlePlan().notes,
                cents: () =>
                  withSlots(PITCH_PURSUIT.cents(hitWithin(), slots('n')), {
                    n: hitWithin,
                  }),
              },
            )}
          </span>
        </div>
      }
      onStart={() => void handleStart()}
      startLabel={PITCH_PURSUIT.start}
      stopLabel={EXERCISE_SHELL.stop}
      onStop={handleStop}
      tracker={{
        pitchHistory: base.pitchHistory,
      }}
      activeContent={
        <>
          <div class="pursuit-hud">
            <div class="pursuit-hud-stats">
              <span class="pursuit-hud-stat" style="color:#22c55e">
                <IconCheck size={14} /> {met().hits ?? 0}
              </span>
              <span class="pursuit-hud-stat" style="color:#ef4444">
                <IconCross size={14} /> {met().misses ?? 0}
              </span>
            </div>
            <div
              class="pursuit-combo-text"
              classList={{ pulse: comboPulse() }}
              title={PITCH_PURSUIT.comboTip}
            >
              {withSlots(PITCH_PURSUIT.combo(slots('n')), {
                n: () => <>{met().combo ?? 0}</>,
              })}
            </div>
            {/* The note you're currently singing (accent colour = you), so it
                reads as live pitch — the header already owns the mic control,
                so no mic glyph is repeated here. */}
            <div class="pursuit-hud-note" title={PITCH_PURSUIT.noteTip}>
              {currentNote()?.name ?? '—'}
            </div>
          </div>

          <div class="pursuit-track">
            <div class="pursuit-target-zone" />
            <div
              class="pursuit-target-line"
              style={`top:${TARGET_ZONE_FRAC * 100}%`}
            />

            <For each={notesView()}>
              {(note) => (
                <div
                  class={`pursuit-note-bar ${note.noteClass}`}
                  style={{
                    top: `${note.yPct}%`,
                    opacity: note.scored ? (note.hit ? 0 : 0.3) : 1,
                  }}
                >
                  {note.noteName}
                </div>
              )}
            </For>

            <For each={scorePops()}>
              {(pop) => (
                <div
                  class="pursuit-score-pop"
                  style={{
                    left: `${pop.x}%`,
                    top: `${pop.y}%`,
                    color: pop.color,
                  }}
                >
                  {PITCH_PURSUIT.pop(pop.hit ? 'hit' : 'miss')}
                </div>
              )}
            </For>
          </div>

          <div style="text-align:center;padding:4px 8px;font-size:0.75rem;color:var(--text-secondary)">
            {withSlots(PITCH_PURSUIT.progress(planned(), slots('done', 'n')), {
              done: () => <>{met().totalNotes ?? 0}</>,
              n: planned,
            })}
          </div>
        </>
      }
      resultSummary={withSlots(
        PITCH_PURSUIT.summary(slots('hits', 'notes', 'accuracy', 'combo')),
        {
          hits: () => base.result()?.metrics.hits,
          notes: () => base.result()?.metrics.totalNotes,
          accuracy: () => base.result()?.metrics.accuracy,
          combo: () => base.result()?.metrics.maxCombo,
        },
      )}
      onTryAgain={() => {
        base.reset()
        void handleStart()
      }}
    />
  )
}

export default PitchPursuitExercise
