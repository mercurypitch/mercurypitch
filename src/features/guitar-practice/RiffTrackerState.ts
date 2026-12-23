// ============================================================
// RiffTrackerState — record & score guitar riffs from mic input.
//
// Free-form recording: the player plays a riff on guitar, each
// detected note is captured with its pitch + timestamp. After
// recording, the riff is displayed as a note sequence and can be
// scored against a target melody.
// ============================================================

import type { Accessor } from 'solid-js'
import { createSignal } from 'solid-js'
import { midiToNoteName, noteToMidi } from '@/lib/frequency-to-note'

// ── Types ──────────────────────────────────────────────────────

export interface RiffNote {
  /** MIDI note number. */
  midi: number
  /** Note name (e.g. "E4"). */
  noteName: string
  /** Time offset from recording start (ms). */
  timeMs: number
  /** Detected frequency (Hz). */
  frequency: number
  /** Detection clarity 0–1. */
  clarity: number
}

export type RiffPhase = 'idle' | 'recording' | 'reviewing' | 'scoring'

export interface RiffTrackerState {
  /** Current phase. */
  phase: Accessor<RiffPhase>
  /** Recorded notes. */
  recordedNotes: Accessor<RiffNote[]>
  /** Target melody notes (for scoring). */
  targetNotes: Accessor<number[]>
  /** Scoring results per note of the target. */
  noteResults: Accessor<Array<'correct' | 'wrong' | 'pending'>>
  /** What the score made of each recorded note: it stands for one of the
   *  target's, or it does not. Empty until the riff is scored. */
  playedResults: Accessor<Array<'correct' | 'wrong'>>
  /** Total score. */
  score: Accessor<number>
  /** Recording start time (performance.now()). */
  recordingStartMs: Accessor<number>
  /** How long the riff is, in ms. Runs on while it is recorded. */
  recordingDuration: Accessor<number>

  /** Start recording a new riff. */
  startRecording: () => void
  /** Stop recording and review. */
  stopRecording: () => void
  /** Add a detected note during recording. */
  addNote: (midi: number, frequency: number, clarity: number) => void
  /** Set a target melody to score against. A score for another one goes. */
  setTargetMelody: (midis: number[]) => void
  /** Score the recorded riff against the target. */
  scoreRiff: () => void
  /** Reset everything. */
  reset: () => void
}

// ── Constants ──────────────────────────────────────────────────

/** Minimum ms between notes to count as separate articulations. */
export const RIFF_MIN_NOTE_GAP_MS = 120

/** How often the time moves on while a riff is recorded: it shows tenths. */
const CLOCK_MS = 100

/** Max semitone distance (octave-folded) for a note match. */
const MAX_MATCH_SEMITONES = 1

/** Bonus points awarded when ALL target notes are correct. */
const ALL_CORRECT_BONUS = 25
/** Points per exact match (0 semitones). */
const EXACT_MATCH_POINTS = 25
/** Points per near match (1 semitone). */
const NEAR_MATCH_POINTS = 15

// ── Helpers ────────────────────────────────────────────────────

/** Octave-folded semitone distance between two MIDI note numbers. */
export function octaveFoldedDistance(a: number, b: number): number {
  const diff = Math.abs((a % 12) - (b % 12))
  return Math.min(diff, 12 - diff)
}

/**
 * Parse a comma/space-separated melody string into MIDI note numbers.
 * Accepts note names (e.g. "E4", "Bb3", "G#10") and raw MIDI numbers
 * (0–127). Note-name parsing is delegated to `noteToMidi`, so flats and
 * multi-digit octaves are handled correctly. Unrecognised tokens are
 * skipped. Kept here (not in the component) so it's unit-testable.
 */
export function parseTargetMelody(raw: string): number[] {
  const parts = raw.split(/[, ]+/)
  const midis: number[] = []
  for (const part of parts) {
    if (part === '') continue
    // Prefer a raw MIDI number when the token is purely numeric.
    if (/^\d+$/.test(part)) {
      const num = Number(part)
      if (num >= 0 && num <= 127) midis.push(num)
      continue
    }
    const midi = noteToMidi(part)
    if (!Number.isNaN(midi)) midis.push(midi)
  }
  return midis
}

// ── Factory ────────────────────────────────────────────────────

export function createRiffTracker(): RiffTrackerState {
  const [phase, setPhase] = createSignal<RiffPhase>('idle')
  const [recordedNotes, setRecordedNotes] = createSignal<RiffNote[]>([])
  const [targetNotes, setTargetNotes] = createSignal<number[]>([])
  const [noteResults, setNoteResults] = createSignal<
    Array<'correct' | 'wrong' | 'pending'>
  >([])
  const [playedResults, setPlayedResults] = createSignal<
    Array<'correct' | 'wrong'>
  >([])
  const [score, setScore] = createSignal(0)
  const [recordingStartMs, setRecordingStartMs] = createSignal(0)
  const [recordingDuration, setRecordingDuration] = createSignal(0)

  let lastNoteMidi: number | null = null
  let lastNoteTimeMs = 0
  let clock: ReturnType<typeof setInterval> | undefined

  const readClock = () => {
    setRecordingDuration(performance.now() - recordingStartMs())
  }

  const startRecording = () => {
    clearInterval(clock)
    setRecordedNotes([])
    setNoteResults([])
    setPlayedResults([])
    setScore(0)
    setPhase('recording')
    setRecordingStartMs(performance.now())
    setRecordingDuration(0)
    lastNoteMidi = null
    lastNoteTimeMs = 0
    clock = setInterval(readClock, CLOCK_MS)
  }

  const stopRecording = () => {
    clearInterval(clock)
    readClock()
    setPhase('reviewing')
  }

  const addNote = (midi: number, frequency: number, clarity: number) => {
    if (phase() !== 'recording') return

    const now = performance.now()
    const timeMs = now - recordingStartMs()

    // Debounce: skip if same note within the gap window
    if (
      midi === lastNoteMidi &&
      timeMs - lastNoteTimeMs < RIFF_MIN_NOTE_GAP_MS
    ) {
      return
    }

    lastNoteMidi = midi
    lastNoteTimeMs = timeMs

    const riffNote: RiffNote = {
      midi,
      noteName: midiToNoteName(midi),
      timeMs,
      frequency,
      clarity,
    }

    setRecordedNotes((prev) => [...prev, riffNote])
  }

  const setTargetMelody = (midis: number[]) => {
    setTargetNotes(midis)
    setNoteResults(new Array(midis.length).fill('pending'))
    if (phase() !== 'scoring') return
    setPlayedResults([])
    setScore(0)
    setPhase('reviewing')
  }

  const scoreRiff = () => {
    const recorded = recordedNotes()
    const targets = targetNotes()

    if (recorded.length === 0 || targets.length === 0) return

    setPhase('scoring')

    // Greedy alignment: each target note matches the best available
    // recorded note by octave-folded semitone distance.
    const results: Array<'correct' | 'wrong' | 'pending'> = []
    let totalScore = 0
    const used = new Set<number>()

    for (const target of targets) {
      let bestIdx = -1
      let bestDist = Infinity

      for (let j = 0; j < recorded.length; j++) {
        if (used.has(j)) continue
        const dist = octaveFoldedDistance(recorded[j].midi, target)
        if (dist < bestDist) {
          bestDist = dist
          bestIdx = j
        }
      }

      if (bestIdx >= 0 && bestDist <= MAX_MATCH_SEMITONES) {
        results.push('correct')
        used.add(bestIdx)
        totalScore += bestDist === 0 ? EXACT_MATCH_POINTS : NEAR_MATCH_POINTS
      } else {
        results.push('wrong')
      }
    }

    if (results.every((r) => r === 'correct')) {
      totalScore += ALL_CORRECT_BONUS
    }

    setNoteResults(results)
    setPlayedResults(
      recorded.map((_, j) => (used.has(j) ? 'correct' : 'wrong')),
    )
    setScore(totalScore)
  }

  const reset = () => {
    clearInterval(clock)
    setPhase('idle')
    setRecordedNotes([])
    setTargetNotes([])
    setNoteResults([])
    setPlayedResults([])
    setScore(0)
  }

  return {
    phase,
    recordedNotes,
    targetNotes,
    noteResults,
    playedResults,
    score,
    recordingStartMs,
    recordingDuration,
    startRecording,
    stopRecording,
    addNote,
    setTargetMelody,
    scoreRiff,
    reset,
  }
}
