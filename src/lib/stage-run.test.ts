// ============================================================
// createStageRun: what the page's card may do with the mixer's song
// ============================================================

import { createRoot, createSignal } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ComparisonPoint } from './mic-scoring'
import { playbackCause } from './playback-cause'
import type { StageRun } from './stage-run'
import { createStageRun } from './stage-run'
import type { KaraokeVoiceCaptureState } from './use-karaoke-voice-capture-controller'

const SCORE = {
  totalNotes: 90,
  matchedNotes: 60,
  accuracyPct: 67,
  avgCentsOff: 20,
  grade: 'C' as const,
}

let dispose = (): void => undefined
afterEach(() => dispose())

function mixer() {
  const did: string[] = []
  const [state, setState] = createSignal<KaraokeVoiceCaptureState>('recording')
  const [points, setPoints] = createSignal<ComparisonPoint[]>([])
  const keep = vi.fn(async () => true)
  const finish = vi.fn(() => setState('processing'))
  let run!: StageRun
  createRoot((end) => {
    dispose = end
    run = createStageRun({
      audio: {
        playing: () => true,
        elapsed: () => 30,
        handleFadeOut: () => did.push(`fade by ${playbackCause()}`),
        handlePlay: () => did.push(`play by ${playbackCause()}`),
        seekTo: (sec) => did.push(`seek ${sec}`),
      },
      mic: {
        micActive: () => true,
        settleDelay: (from, to) => {
          did.push(`settle ${from}-${to}`)
          // The run is judged anew, and that is what is scored.
          setPoints(
            Array.from({ length: 90 }, (_, i) => ({
              time: from + i / 30,
              vocalNote: 'A4',
              micNote: 'A4',
              centsOff: i % 3 === 0 ? 120 : 30,
              inTolerance: i % 3 !== 0,
            })),
          )
        },
        comparisonData: points,
        clearComparisonData: () => did.push('clear'),
        computeScore: () => SCORE,
      },
      capture: {
        state,
        message: () => 'a note',
        finishScoredPlayback: finish,
        keep,
        dismiss: () => did.push('dismiss'),
      },
      lines: () => [{ time: 10, words: ['Lay'] }],
      firstLine: () => ({ time: 10, text: 'Lay' }),
      openMic: async () => true,
    })
  })
  return { run, did, keep, finish, setState }
}

describe('createStageRun', () => {
  it('settles the delay of the microphone, then scores', () => {
    const { run, did } = mixer()
    expect(run.score(10, 30)).toEqual({
      heard: 'singer',
      accuracyPct: 67,
      bestLine: null,
    })
    expect(did).toEqual(['settle 10-30'])
  })

  it('holds the song and plays it on, and the log says who did', () => {
    const { run, did } = mixer()
    run.hold()
    run.playFrom(28.5)
    expect(did).toEqual(['fade by verse', 'seek 28.5', 'play by button'])
  })

  it('starts over with no score and no recording', () => {
    const { run, did } = mixer()
    run.startOver()
    expect(did).toEqual(['clear', 'dismiss'])
  })

  it('ends the recording with its score, and keeps it once it is written', () => {
    const { run, keep, finish, setState } = mixer()
    run.keepRecording()
    expect(finish).toHaveBeenCalledWith(SCORE)
    expect(keep).not.toHaveBeenCalled()

    setState('ready')
    expect(keep).toHaveBeenCalledTimes(1)
    // Once: a try that failed leaves it ready, for the singer to say.
    setState('saving')
    setState('ready')
    expect(keep).toHaveBeenCalledTimes(1)

    run.keepRecording()
    expect(finish).toHaveBeenCalledTimes(1)
    expect(keep).toHaveBeenCalledTimes(2)
  })

  it('keeps nothing of a recording that could not be written', () => {
    const { run, keep, setState } = mixer()
    run.keepRecording()
    setState('error')
    setState('ready')
    expect(keep).not.toHaveBeenCalled()
  })
})
