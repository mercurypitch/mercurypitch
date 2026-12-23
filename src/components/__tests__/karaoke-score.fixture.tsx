// ============================================================
// A song sung and scored, for the copy tests of its card
// ============================================================
//
// The score card as the stage draws it, by what became of the replay, and
// the controller that prepares that replay, over a recorder, a reader and a
// store the test plays the part of. The tests of the card's English and of
// its words in the pseudo-language both start from this one.

import { render, screen } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { vi } from 'vitest'
import { StemMixerScoreModal } from '@/components/StemMixerScoreModal'
import type { MicScore } from '@/lib/mic-scoring'
import type { KaraokeVoiceCaptureController, KaraokeVoiceCaptureState, } from '@/lib/use-karaoke-voice-capture-controller'
import { useKaraokeVoiceCaptureController } from '@/lib/use-karaoke-voice-capture-controller'
import type { TakeRecorder } from '@/lib/voice-capture'
import type { NoScore } from '@/lib/whose-voice'

export const SCORE: MicScore = {
  totalNotes: 100,
  matchedNotes: 40,
  accuracyPct: 40,
  avgCentsOff: 62,
  grade: 'D',
  notesTotal: 12,
  notesHit: 5,
}

const theCard = (): HTMLElement => screen.getByRole('dialog')

/** The card with the replay in one state, and a line about it. */
export function scoreCard(
  state: KaraokeVoiceCaptureState = 'idle',
  score: MicScore | null = SCORE,
  noScore: NoScore | null = null,
): HTMLElement {
  render(() => (
    <StemMixerScoreModal
      showScore={() => true}
      score={() => score}
      noScore={() => noScore}
      voiceTakeState={state}
      voiceTakeMessage="What became of the replay."
      onKeepVoiceTake={vi.fn()}
      onClose={vi.fn()}
    />
  ))
  return theCard()
}

/** A platform's recorder that records; a test changes what it needs to. */
export const recorder = (over: Partial<TakeRecorder> = {}): TakeRecorder => ({
  start: () => true,
  pause: async () => Promise.resolve(true),
  resume: async () => Promise.resolve(true),
  stop: async () =>
    Promise.resolve(new Blob(['voice'], { type: 'audio/webm' })),
  discard: vi.fn(),
  dispose: vi.fn(),
  ...over,
})

/** What a run's replay meets on its way. */
export interface Replay {
  /** What the platform records with, or null for nothing. */
  recorder?: TakeRecorder | null
  /** How long a recording it reads back. */
  readableMs?: number
  /** What Keep answers; a store that throws when it is left out. */
  kept?: { ok: boolean; quotaExceeded: boolean }
}

export interface SungRun {
  card: HTMLElement
  capture: KaraokeVoiceCaptureController
}

/** A song played and scored, with the card over the run's own controller. */
export function singThrough(replay: Replay): SungRun {
  let capture: KaraokeVoiceCaptureController | undefined
  const Run = (): JSX.Element => {
    const run = useKaraokeVoiceCaptureController({
      sessionId: 'song-session-42',
      songTitle: 'Long Road North',
      getStream: () => ({}) as MediaStream,
      getAudioContext: () => null,
      createRecorder: () =>
        replay.recorder === undefined ? recorder() : replay.recorder,
      inspectTake: async () =>
        Promise.resolve({
          durationMs: replay.readableMs ?? 2_000,
          peaks: new Float32Array([0.2]),
        }),
      saveTake: async () =>
        replay.kept === undefined
          ? Promise.reject(new Error('IndexedDB unavailable'))
          : Promise.resolve({ ...replay.kept, roomAvailable: true }),
    })
    capture = run
    return (
      <StemMixerScoreModal
        showScore={() => true}
        score={() => SCORE}
        voiceTakeState={run.state()}
        voiceTakeMessage={run.message()}
        onKeepVoiceTake={() => void run.keep()}
        onClose={vi.fn()}
      />
    )
  }
  render(() => <Run />)
  if (capture === undefined) throw new Error('the run never mounted')
  capture.startPlayback()
  capture.finishScoredPlayback(SCORE)
  return { card: theCard(), capture }
}

/** What the card says of the replay now, or null while it says nothing. */
export const replayLine = (card: HTMLElement): string | null =>
  card.querySelector('.sm-mic-score-take p')?.textContent ?? null
