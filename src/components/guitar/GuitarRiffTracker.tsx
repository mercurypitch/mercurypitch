// ============================================================
// GuitarRiffTracker — record, review & score guitar riffs.
//
// Free-form mic recording of riffs with note detection, a simple
// timeline display, and scoring against a target melody.
// ============================================================

import type { Component } from 'solid-js'
import { createSignal, For, Show } from 'solid-js'
import type { RiffTrackerState } from '@/features/guitar-practice/RiffTrackerState'
import { parseTargetMelody } from '@/features/guitar-practice/RiffTrackerState'
import { midiToNoteName } from '@/lib/frequency-to-note'
import { formatFixed, formatPlain, percentSign } from '@/lib/i18n/format'
import { slots, withSlots } from '@/lib/i18n/rich-text'
import { GUITAR_MODES } from './guitar-modes.messages'
import { GUITAR_TOOLS } from './guitar-tools.messages'
import styles from './GuitarRiffTracker.module.css'

// ── Types ──────────────────────────────────────────────────────

interface GuitarRiffTrackerProps {
  /** Riff tracker state (owned by the page/context). */
  state: RiffTrackerState
}

// ── Status icons (no text glyphs — house style) ───────────────
// Small currentColor SVGs matching the project icon set.

const ICON_SIZE = 12

/** Filled record dot. */
const RecordDot: Component = () => (
  <svg
    width={ICON_SIZE}
    height={ICON_SIZE}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="8" />
  </svg>
)

/** Filled stop square. */
const StopSquare: Component = () => (
  <svg
    width={ICON_SIZE}
    height={ICON_SIZE}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <rect x="5" y="5" width="14" height="14" rx="2" />
  </svg>
)

// ── Helpers ───────────────────────────────────────────────────

const formatTime = (ms: number) =>
  GUITAR_TOOLS.seconds({ n: formatFixed(ms / 1000, 1) })

// ── Component ──────────────────────────────────────────────────

export const GuitarRiffTracker: Component<GuitarRiffTrackerProps> = ({
  state,
}) => {
  const [targetInput, setTargetInput] = createSignal('')

  const handleTargetSubmit = () => {
    const raw = targetInput().trim()
    if (!raw) return
    const midis = parseTargetMelody(raw)
    if (midis.length > 0) state.setTargetMelody(midis)
  }

  const scorePercent = () => {
    const targets = state.targetNotes()
    if (targets.length === 0) return 0
    const correct = state.noteResults().filter((r) => r === 'correct').length
    return Math.round((correct / targets.length) * 100)
  }

  // ── Render ───────────────────────────────────────────────────

  return (
    <div class={styles.panel} data-testid="guitar-riff-tracker">
      {/* Header */}
      <div class={styles.header}>
        <span class={styles.title}>{GUITAR_MODES.modeName('riffTracker')}</span>
        <span class={styles.phase}>
          {state.phase() === 'idle' && GUITAR_TOOLS.riffPhase('idle')}
          <Show when={state.phase() === 'recording'}>
            <span class={styles.phaseRecording}>
              <RecordDot /> {GUITAR_TOOLS.riffPhase('recording')}
            </span>
          </Show>
          {state.phase() === 'reviewing' && GUITAR_TOOLS.riffPhase('reviewing')}
          {state.phase() === 'scoring' && GUITAR_TOOLS.riffPhase('scoring')}
        </span>
      </div>

      {/* Controls */}
      <div class={styles.controls}>
        <Show when={state.phase() === 'idle'}>
          <button
            class={`${styles.btn} ${styles.btnRecord}`}
            onClick={() => state.startRecording()}
            aria-label={GUITAR_TOOLS.recordName}
          >
            <RecordDot /> {GUITAR_TOOLS.record}
          </button>
        </Show>

        <Show when={state.phase() === 'recording'}>
          <button
            class={`${styles.btn} ${styles.btnStop}`}
            onClick={() => state.stopRecording()}
            aria-label={GUITAR_TOOLS.stopRecordingName}
          >
            <StopSquare /> {GUITAR_TOOLS.stopRecording}
          </button>
          <span class={styles.recordingTimer}>
            {formatTime(state.recordingDuration())}
          </span>
        </Show>

        <Show
          when={state.phase() === 'reviewing' || state.phase() === 'scoring'}
        >
          <button
            class={`${styles.btn} ${styles.btnRecord}`}
            onClick={() => state.startRecording()}
            aria-label={GUITAR_TOOLS.recordAgainName}
          >
            <RecordDot /> {GUITAR_TOOLS.recordAgain}
          </button>
          <button
            class={`${styles.btn} ${styles.btnScore}`}
            onClick={() => state.scoreRiff()}
            aria-label={GUITAR_TOOLS.scoreRiffName}
            disabled={state.targetNotes().length === 0}
          >
            {GUITAR_TOOLS.scoreRiff}
          </button>
          <button
            class={`${styles.btn} ${styles.btnReset}`}
            onClick={() => state.reset()}
            aria-label={GUITAR_TOOLS.clear}
          >
            {GUITAR_TOOLS.clear}
          </button>
        </Show>
      </div>

      {/* Target melody input */}
      <Show
        when={
          state.phase() === 'idle' ||
          state.phase() === 'reviewing' ||
          state.phase() === 'scoring'
        }
      >
        <div class={styles.targetSection}>
          <label class={styles.targetLabel}>{GUITAR_TOOLS.target}</label>
          <div class={styles.targetRow}>
            <input
              class={styles.targetInput}
              type="text"
              placeholder={GUITAR_TOOLS.targetHint}
              value={targetInput()}
              onInput={(e) => setTargetInput(e.currentTarget.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleTargetSubmit()
              }}
              aria-label={GUITAR_TOOLS.targetName}
            />
            <button
              class={`${styles.btn} ${styles.btnSet}`}
              onClick={handleTargetSubmit}
              aria-label={GUITAR_TOOLS.setName}
            >
              {GUITAR_TOOLS.set}
            </button>
          </div>
          <Show when={state.targetNotes().length > 0}>
            <div class={styles.targetChips}>
              <For each={state.targetNotes()}>
                {(midi) => (
                  <span class={styles.targetChip}>{midiToNoteName(midi)}</span>
                )}
              </For>
            </div>
          </Show>
        </div>
      </Show>

      {/* Recorded notes timeline */}
      <Show when={state.recordedNotes().length > 0}>
        <div class={styles.timelineSection}>
          <span class={styles.timelineLabel}>
            {withSlots(
              GUITAR_TOOLS.recorded(state.recordedNotes().length, slots('n')),
              { n: () => state.recordedNotes().length },
            )}
            <Show when={state.phase() !== 'recording'}>
              {' · '}
              {formatTime(state.recordingDuration())}
            </Show>
          </span>
          <div class={styles.timeline}>
            <For each={state.recordedNotes()}>
              {(note, i) => {
                // A note played since the clock was last read stands at the
                // end until it is read again.
                const place = () =>
                  note.timeMs /
                  Math.max(state.recordingDuration(), note.timeMs, 1)
                const result = () => state.playedResults()[i()]

                return (
                  <div
                    class={styles.timelineNote}
                    classList={{
                      [styles.timelineNoteCorrect]: result() === 'correct',
                      [styles.timelineNoteWrong]: result() === 'wrong',
                    }}
                    style={{ left: `${place() * 100}%` }}
                    title={GUITAR_TOOLS.noteTip({
                      note: note.noteName,
                      hz: formatFixed(note.frequency, 1),
                      time: formatTime(note.timeMs),
                    })}
                  >
                    <span class={styles.timelineNoteName}>{note.noteName}</span>
                  </div>
                )
              }}
            </For>
          </div>
        </div>
      </Show>

      {/* Score display */}
      <Show when={state.phase() === 'scoring'}>
        <div class={styles.scoreSection}>
          <div class={styles.scoreRow}>
            <span class={styles.scoreLabel}>{GUITAR_TOOLS.score}</span>
            <span class={styles.scoreValue}>
              {withSlots(GUITAR_TOOLS.points(state.score(), slots('n')), {
                n: () => formatPlain(state.score()),
              })}
            </span>
            <span class={styles.scorePercent}>
              {scorePercent()}
              {percentSign()}
            </span>
          </div>
          <div class={styles.scoreBar}>
            <div
              class={styles.scoreBarFill}
              style={{ width: `${scorePercent()}%` }}
            />
          </div>
          <div class={styles.scoreDetail}>
            <For each={state.noteResults()}>
              {(result, idx) => (
                <span
                  class={
                    result === 'correct'
                      ? styles.scoreNoteCorrect
                      : styles.scoreNoteWrong
                  }
                >
                  {(() => {
                    const midi = state.targetNotes()[idx()]
                    return midi !== undefined ? midiToNoteName(midi) : '?'
                  })()}
                </span>
              )}
            </For>
          </div>
        </div>
      </Show>

      {/* Empty state */}
      <Show
        when={state.phase() === 'idle' && state.recordedNotes().length === 0}
      >
        <div class={styles.emptyState}>{GUITAR_TOOLS.riffIntro}</div>
      </Show>
    </div>
  )
}
