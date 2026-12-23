// ============================================================
// A song sung through, for the tests that mount the whole mixer
// ============================================================
//
// The mixer shows its score card once a song sung with the mic on has come
// to its end, which no jsdom can sing. With `sung.through` set, the mixer
// mounts with that behind it: a score up, and a replay ready to keep. A test
// puts these in place of the two controllers the mixer asks:
//
//   vi.mock(
//     '@/features/stem-mixer/useStemMixerMicController',
//     async (importOriginal) => {
//       const { scored } = await import('./sung-through.fixture')
//       return scored(await importOriginal())
//     },
//   )
//
// It imports nothing of the app's, so that it can stand in for a module the
// app imports.

/** Whether the next mixer mounts over a song sung through. */
export const sung = { through: false }

const SCORE = {
  totalNotes: 100,
  matchedNotes: 80,
  accuracyPct: 80,
  avgCentsOff: 14,
  grade: 'A',
  notesTotal: 12,
  notesHit: 10,
}

/** The mic controller's module, with the score up where a song was sung. */
export function scored<T>(actual: T): T {
  const { useStemMixerMicController: use } = actual as {
    useStemMixerMicController: (deps: unknown) => object
  }
  return {
    ...actual,
    useStemMixerMicController: (deps: unknown) => ({
      ...use(deps),
      ...(sung.through ? { showScore: () => true, score: () => SCORE } : {}),
    }),
  }
}

/** The replay's module, with a replay that keeps where a song was sung. */
export function replayed<T>(actual: T): T {
  const nothing = (): void => undefined
  return {
    ...actual,
    useKaraokeVoiceCaptureController: () => ({
      state: () => (sung.through ? 'ready' : 'idle'),
      message: () => '',
      keep: async () => Promise.resolve(true),
      startPlayback: nothing,
      pausePlayback: nothing,
      finishScoredPlayback: nothing,
      pushMicFrame: nothing,
      dismiss: nothing,
    }),
  }
}
