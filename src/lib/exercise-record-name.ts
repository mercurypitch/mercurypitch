// ============================================================
// What a run of an exercise is saved as
// ============================================================
//
// A run is saved under a name in English, "Exercise: " and the exercise's id
// in words (exercise-history-store.ts). That text is data, the same in every
// language for good: Progress, the leaderboard and the server read it back,
// and Progress finds the id in it again (run-name.ts). What a screen calls an
// exercise is in messages (segment-labels.ts, src/stores/exercise-names.ts).

/** An exercise's id in words: long-note → Long Note. */
export const exerciseRecordName = (id: string): string =>
  id
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
