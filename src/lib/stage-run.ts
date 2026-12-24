// ============================================================
// Stage run: what a page may do with a song while it is being sung
// ============================================================
//
// Karaoke Night stops an example song after its first verse and shows how it
// went (src/features/karaoke-night/FirstVerse.tsx). The page owns that card
// and decides when; the mixer owns the song, the microphone, the score and
// the recording, and hands over the little the card needs of them, here
// (createStageRun, below). Nothing in here decides anything.
//
// The other seam, StageOpening, is for what a page shows before a song starts.

import type { Accessor, JSX } from 'solid-js'
import { createEffect, createSignal } from 'solid-js'
import type { ComparisonPoint, MicScore } from './mic-scoring'
import { computeScore } from './mic-scoring'
import { asPlaybackCause } from './playback-cause'
import type { FirstSungLine } from './stage-opening'
import type { KaraokeVoiceCaptureController, KaraokeVoiceCaptureState, } from './use-karaoke-voice-capture-controller'
import type { SungLine, VerseScore } from './verse-score'
import { scoreVerse } from './verse-score'

export interface StageRun {
  playing: Accessor<boolean>
  /** Where the song is, in seconds. */
  elapsed: Accessor<number>
  /** Null for a song with no lyrics, or none yet. */
  firstLine: Accessor<FirstSungLine | null>
  micOn: Accessor<boolean>
  /** Turns the microphone on; true once it is. Call it from the tap itself. */
  openMic: () => Promise<boolean>

  /** How the song was sung between two of its moments, in this run. */
  score: (fromSec: number, toSec: number) => VerseScore
  /** Lets the music go out and holds the song where it is. */
  hold: () => void
  /** Plays from here, this run going on. Call it from the tap itself. */
  playFrom: (sec: number) => void
  /** Drops the score so far and the recording: what comes is a new run. */
  startOver: () => void

  /** The recording of the singer's voice, which waits for a yes to be kept. */
  recording: Accessor<KaraokeVoiceCaptureState>
  /** What became of it, in words. */
  recordingNote: Accessor<string>
  /** Ends the recording here and keeps it on this device. */
  keepRecording: () => void
}

/** What a page gives the mixer to have a say in the run. */
export interface StageRunCard {
  /** Drawn over the stage for as long as the song is on it. */
  card: (run: StageRun) => JSX.Element
  /** Something is up: the song's keys and its spoken commands wait for it. */
  open: Accessor<boolean>
  /** Marked on the progress bar while the microphone is on; null for none. */
  mark: Accessor<{ at: number; label: string } | null>
}

/** What the mixer gives for it: its own controllers, as far as they are used. */
export interface StageRunDeps {
  audio: {
    playing: Accessor<boolean>
    elapsed: Accessor<number>
    handleFadeOut: () => void
    handlePlay: () => void
    seekTo: (sec: number) => void
  }
  mic: {
    micActive: Accessor<boolean>
    /** Judges the run between two moments at the delay that fits it best. */
    settleDelay: (fromSec: number, toSec: number) => void
    comparisonData: Accessor<ComparisonPoint[]>
    /** The share of the song's rests in which the microphone hears a note. */
    restsHeard: () => number
    clearComparisonData: () => void
    computeScore: () => MicScore
  }
  capture: Pick<
    KaraokeVoiceCaptureController,
    'state' | 'message' | 'finishScoredPlayback' | 'keep' | 'dismiss'
  >
  lines: () => Iterable<SungLine>
  firstLine: () => FirstSungLine | null
  openMic: () => Promise<boolean>
}

/** The run as the mixer has it, which ends the recordings it did not keep. */
export interface MixerStageRun extends StageRun {
  /** The run is over, with this score. Returns its recording's: one that began
      after a kept one has only what was sung since, and none if nothing was. */
  endRun: (score: MicScore | null) => MicScore | null
}

/** Runs inside the mixer: the wait for a recording to be kept ends with it. */
export function createStageRun(deps: StageRunDeps): MixerStageRun {
  // A recording is written out before it can be kept, so a yes waits for that.
  const [keepWhenReady, setKeepWhenReady] = createSignal(false)
  /** How far into the song a kept recording goes; null when none was kept. */
  let keptTo: number | null = null
  createEffect(() => {
    const state = deps.capture.state()
    if (!keepWhenReady() || state === 'processing') return
    setKeepWhenReady(false)
    if (state === 'ready') void deps.capture.keep()
  })

  return {
    playing: deps.audio.playing,
    elapsed: deps.audio.elapsed,
    firstLine: deps.firstLine,
    micOn: deps.mic.micActive,
    openMic: deps.openMic,

    score: (fromSec, toSec) => {
      deps.mic.settleDelay(fromSec, toSec)
      return scoreVerse(
        deps.mic.comparisonData(),
        deps.lines(),
        fromSec,
        toSec,
        deps.mic.restsHeard(),
      )
    },
    hold: () => asPlaybackCause('verse', deps.audio.handleFadeOut),
    playFrom: (sec) => {
      deps.audio.seekTo(sec)
      asPlaybackCause('button', deps.audio.handlePlay)
    },
    startOver: () => {
      keptTo = null
      deps.mic.clearComparisonData()
      deps.capture.dismiss()
    },

    recording: deps.capture.state,
    recordingNote: deps.capture.message,
    keepRecording: () => {
      const state = deps.capture.state()
      if (state === 'recording' || state === 'paused') {
        keptTo = deps.audio.elapsed()
        deps.capture.finishScoredPlayback(deps.mic.computeScore())
      }
      setKeepWhenReady(true)
    },
    endRun: (score) => {
      const from = keptTo
      keptTo = null
      if (score === null || from === null) return score
      const since = deps.mic.comparisonData().filter(({ time }) => time > from)
      return since.length === 0 ? null : computeScore(since)
    },
  }
}
