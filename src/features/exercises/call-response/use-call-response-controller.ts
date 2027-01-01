import { batch } from 'solid-js'
import { difficultyFactor } from '@/features/practice-intelligence/difficulty-scaling'
import { launchDifficulty } from '@/features/practice-intelligence/launch-override'
import { midiToFrequency as midiToFreq } from '@/lib/frequency-to-note'
import { approximateRichness } from '@/lib/vocal-analyzer'
import { EMPTY_NOTE_TALLY, tallyFromDeviations } from '../exercise-note-tally'
import { freqToExactMidi } from '../exercise-scoring-utils'
import type { ExerciseResult } from '../types'
import { EXERCISE_CALL_RESPONSE, stoppedEarlyMark } from '../types'
import type { BaseExerciseController } from '../use-base-exercise'

const BASE_ROUNDS = 5
const NOTE_PLAY_DURATION_MS = 500
const GAP_BETWEEN_NOTES_MS = 200
const GAP_BEFORE_MATCH_MS = 600
const BASE_MATCH_WINDOW_MS = 3000
const BASE_SCORE_CENTS_K = 1.5

/** Rounds a run has at this difficulty: three at the first level, seven at
 *  the last. The line before a run promises them from here too. */
export const plannedRounds = (difficulty: number): number =>
  Math.round(BASE_ROUNDS * (2 - difficultyFactor(difficulty)))

interface PhraseNote {
  midi: number
  durationMs: number
}

/** The singer's comfortable MIDI range; phrases must not leave it. */
export interface MidiRange {
  min: number
  max: number
}

/** Exported for tests: the bounded walk is a property worth pinning. */
export function generatePhrase(
  baseMidi: number,
  length: number,
  range: MidiRange,
): PhraseNote[] {
  const notes: PhraseNote[] = [{ midi: baseMidi, durationMs: 500 }]
  for (let i = 1; i < length; i++) {
    const prev = notes[i - 1].midi
    const steps = [0, 2, 3, 4, 5, 7]
    const step = steps[Math.floor(Math.random() * steps.length)]
    // The walk used to pick a direction blind, which is how a baritone
    // started on G4 and was marched into the fifth octave. Both directions
    // are tried; the ones that stay inside the range are the pool. A step
    // of 7 from a note inside a two-octave range always leaves at least
    // one side open, so the fallback (stay put) is for a base note pinned
    // exactly on an edge by a one-note phrase.
    const candidates = [prev + step, prev - step].filter(
      (midi) => midi >= range.min && midi <= range.max,
    )
    const next =
      candidates.length > 0
        ? candidates[Math.floor(Math.random() * candidates.length)]
        : prev
    notes.push({
      midi: next,
      durationMs: 400 + Math.floor(Math.random() * 300),
    })
  }
  return notes
}

export function useCallResponseController(
  base: BaseExerciseController,
  audioEngine: { playTone: (freq: number, duration?: number) => Promise<void> },
) {
  let phrases: PhraseNote[][] = []
  let roundIndex = 0
  let roundScores: number[] = []
  // Run-level, one entry per note the phrases PRESENTED. This drill judges a
  // note by its BEST deviation across the whole response window rather than a
  // slot average -- the phrase is sung freely -- so the tally uses that same
  // measure instead of inventing a second definition of hitting a note.
  let noteDeviations: (number | null)[] = []
  // Set by Stop before the last round is graded: the result is then
  // practice, not a run (exercise-comparability.ts).
  let stoppedEarly = false
  let phaseTimer: ReturnType<typeof setTimeout> | undefined
  let _cancelled = false
  base._registerDispose(() => {
    clearTimeout(phaseTimer)
    phaseTimer = undefined
    // reset()/unmount can fire while a playTone().then() continuation is
    // in flight — clearing the pending timer alone cannot stop it from
    // re-arming the chain (Back kept the sequence playing to the end).
    // The flag makes the continuation's own guards bail instead.
    _cancelled = true
  })
  let matchStartTime = 0

  // scale by adaptive difficulty (resolved per round set-up in setBase)
  let matchWindowMs = BASE_MATCH_WINDOW_MS
  let scoreCentsK = BASE_SCORE_CENTS_K

  function setBase(
    baseMidi: number,
    range: MidiRange,
    authoredMidis?: number[],
  ): void {
    _cancelled = false
    // scale by adaptive difficulty
    const difficulty = launchDifficulty(EXERCISE_CALL_RESPONSE)
    const factor = difficultyFactor(difficulty)
    const rounds = plannedRounds(difficulty)
    matchWindowMs = BASE_MATCH_WINDOW_MS * factor
    scoreCentsK = BASE_SCORE_CENTS_K / factor
    // A launch that names a phrase gets THAT phrase, every round — the
    // routine card said "then sing London Bridge", and for as long as this
    // took only notes[0] and random-walked from it, that was a lie. The
    // rhythm is evened out (the authored pool carries no durations yet).
    phrases =
      authoredMidis !== undefined && authoredMidis.length >= 2
        ? Array.from({ length: rounds }, () =>
            authoredMidis.map((midi) => ({ midi, durationMs: 500 })),
          )
        : Array.from({ length: rounds }, () =>
            generatePhrase(baseMidi, 3 + Math.floor(Math.random() * 2), range),
          )
    roundIndex = 0
    roundScores = []
    noteDeviations = []
    stoppedEarly = false
  }

  function startRounds(): void {
    playRound()
  }

  async function playRound(): Promise<void> {
    if (_cancelled) return
    if (roundIndex >= phrases.length) {
      finish()
      return
    }

    const phrase = phrases[roundIndex]

    batch(() => {
      base._updateMetrics({
        round: roundIndex,
        totalRounds: phrases.length,
        currentMidi: phrase[0].midi,
        phraseLength: phrase.length,
        phase: 1, // listening
      })
    })

    // Play call phrase
    for (let i = 0; i < phrase.length; i++) {
      const note = phrase[i]
      base._updateMetrics({ currentMidi: note.midi })
      await audioEngine.playTone(midiToFreq(note.midi), NOTE_PLAY_DURATION_MS)
      if (i < phrase.length - 1) {
        await new Promise((r) => setTimeout(r, GAP_BETWEEN_NOTES_MS))
      }
    }

    // Gap before user responds
    await new Promise((r) => setTimeout(r, GAP_BEFORE_MATCH_MS))

    if (_cancelled) return
    // Start matching phase
    startMatching()
  }

  function startMatching(): void {
    if (_cancelled) return
    // Exercise-relative clock (same epoch as pitch sample `.time` = elapsed/1000).
    // Absolute performance.now() here would make evaluateRound()'s window select
    // zero samples -> every round scores 0.
    matchStartTime = base._getElapsed()
    batch(() => {
      base._updateMetrics({ phase: 2 }) // response phase
    })
    phaseTimer = setTimeout(() => {
      if (_cancelled) return
      evaluateRound()
      // scale by adaptive difficulty
    }, matchWindowMs)
  }

  function evaluateRound(): void {
    const phrase = phrases[roundIndex]
    const history = base.pitchHistory()
    const now = base._getElapsed()
    const recentSamples = history.filter((p) => {
      const t = p.time * 1000
      return t >= matchStartTime - 100 && t <= now
    })

    // Score each note of the phrase
    const noteScores: number[] = []
    if (recentSamples.length > 0) {
      for (const target of phrase) {
        const deviations = recentSamples
          .filter((p) => p.freq > 0)
          .map((p) => {
            const midi = freqToExactMidi(p.freq)
            return Math.abs((midi - target.midi) * 100)
          })
        if (deviations.length > 0) {
          const best = Math.min(...deviations)
          // scale by adaptive difficulty
          noteScores.push(Math.round(Math.max(0, 100 - best * scoreCentsK)))
          noteDeviations.push(best)
        } else {
          noteScores.push(0)
          noteDeviations.push(null)
        }
      }
    } else {
      // Nothing voiced in the window. The phrase still ASKED for its notes,
      // so they are misses -- dropping the round would let a singer who went
      // quiet keep a perfect tally.
      for (const _target of phrase) noteDeviations.push(null)
    }

    const roundScore =
      noteScores.length > 0
        ? Math.round(noteScores.reduce((a, b) => a + b, 0) / noteScores.length)
        : 0
    roundScores.push(roundScore)

    const avg = roundScores.reduce((a, b) => a + b, 0) / roundScores.length
    batch(() => {
      base._updateScore(Math.round(avg))
      base._updateMetrics({
        lastRoundScore: roundScore,
        roundsCompleted: roundScores.length,
      })
    })

    roundIndex++
    phaseTimer = setTimeout(() => {
      if (_cancelled) return
      void playRound()
    }, 600)
  }

  function finish(): void {
    const result = computeResult()
    base._completeWithResult(result)
  }

  function computeResult(): ExerciseResult {
    if (roundScores.length === 0) {
      return {
        type: EXERCISE_CALL_RESPONSE,
        score: 0,
        metrics: {
          roundsCompleted: 0,
          avgAccuracy: 0,
          bestRound: 0,
          richnessScore: 0,
          ...EMPTY_NOTE_TALLY,
          ...stoppedEarlyMark(stoppedEarly),
        },
        completedAt: Date.now(),
      }
    }
    const avgAccuracy = Math.round(
      roundScores.reduce((a, b) => a + b, 0) / roundScores.length,
    )
    const bestRound = Math.max(...roundScores)

    const history = base.pitchHistory()
    const claritySamples = history
      .filter((p) => p.freq > 0 && p.clarity !== undefined)
      .map((p) => ({ freq: p.freq, clarity: p.clarity! }))
    const richness =
      claritySamples.length > 2
        ? approximateRichness(claritySamples).richnessScore
        : 0

    return {
      type: EXERCISE_CALL_RESPONSE,
      // Richness left the grade on 2026-10-25 without a reweighting: it
      // read the detector's 0-1 clarity as 0-100, so it was 0 or 1 and the
      // grade moves by at most 0.25 before rounding. Still recorded in the
      // metrics until the approximation itself is deleted.
      score: Math.round(avgAccuracy * 0.5 + bestRound * 0.25),
      metrics: {
        roundsCompleted: roundScores.length,
        avgAccuracy,
        bestRound,
        richnessScore: Math.round(richness),
        ...tallyFromDeviations(noteDeviations),
        ...stoppedEarlyMark(stoppedEarly),
      },
      completedAt: Date.now(),
    }
  }

  function stopRounds(): void {
    _cancelled = true
    if (phaseTimer) clearTimeout(phaseTimer)
    stoppedEarly = roundScores.length < phrases.length
    base._setRunning(false)
    finish()
  }

  /**
   * The phrase for this round, in full. Unlike the note-at-a-time drills the
   * singer echoes the WHOLE phrase back, so every note of it is upcoming from
   * the moment the call starts — which is the one thing `currentMidi` cannot
   * say (during the response it still holds the call's last note).
   */
  function getUpcomingMidi(): number[] {
    return (phrases[roundIndex] ?? []).map((n) => n.midi)
  }

  return { setBase, startRounds, stopRounds, computeResult, getUpcomingMidi }
}
