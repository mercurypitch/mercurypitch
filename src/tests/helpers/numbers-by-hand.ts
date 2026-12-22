// ============================================================
// The walks whose numbers are still written by hand, each with why
// ============================================================
//
// In the pseudo-language a number that code wrote by hand shows as itself
// ("0.9", "45%"), and every sweep reports it (`holdsNumberByHand`,
// src/lib/i18n/testing.ts). A walk over a screen whose numbers do not go
// through src/lib/i18n/format.ts yet stands here by its file, so the sweeps
// leave its numbers be and hold its words as before (both setup files read
// this list as a test file starts). A walk that is not on it is held to both.
//
// The list only gets shorter: a screen whose numbers are moved takes its
// walk off, and a new screen writes its numbers with format.ts.
//
// It imports nothing: every test file of both suites loads it.

/** What moves the numbers of the screens a walk opens, where nothing has yet. */
const PART_1 = 'moved later in this part (phase 6, numbers part 1)'
const PIANO = "the Piano's numbers: phase 6, numbers part 2"
const GUITAR = "the Guitar's numbers: phase 6, numbers part 2"
const KARAOKE = "Karaoke's numbers: phase 6, numbers part 2"
const SETTINGS = "Settings' numbers: phase 6, numbers part 2"
const SYNC = 'the sync of two devices: phase 6, numbers part 2'

/** The test files, from the repository's root, and what each still shows. */
export const NUMBERS_BY_HAND: Readonly<Record<string, string | undefined>> = {
  // "0.25×", the score's "80%".
  'src/components/mobile/piano-mobile-stage-pseudo.test.tsx': PIANO,
  'src/pages/piano-page-pseudo.test.tsx': PIANO,

  // "1.00×", the tuner's "82.4" and "+7.9¢", "0.0 n/s", a run's "92%". The
  // 3D view's "1.1" is a bar and its beat, which stays as it is.
  'src/components/guitar/guitar-tools-pseudo.test.tsx': GUITAR,
  'src/components/shared/control-bar/instrument-bar-pseudo.test.tsx': GUITAR,
  'src/features/guitar-tab-3d/guitar-tab-3d-pseudo.test.tsx': GUITAR,
  'src/pages/guitar-modes-pseudo.test.tsx': GUITAR,
  'src/pages/guitar-page-pseudo.test.tsx': GUITAR,

  // A score's "88%", "Processing 40%", "4.0 MB of 9.5 MB".
  'src/components/__tests__/hosted-mixer-pseudo.test.tsx': KARAOKE,
  'src/components/__tests__/karaoke-score-pseudo.test.tsx': KARAOKE,
  'src/components/__tests__/karaoke-sing-pseudo.test.tsx': KARAOKE,
  'src/components/__tests__/karaoke-stage-pseudo.test.tsx': KARAOKE,
  'src/components/__tests__/song-card-pseudo.test.tsx': KARAOKE,
  'src/features/karaoke-room/karaoke-find-pseudo.test.tsx': KARAOKE,
  'src/features/karaoke-room/karaoke-room-pseudo.test.tsx': KARAOKE,
  // The store's own price, which stays as the store writes it.
  'src/features/karaoke-room/cloud-offer-pseudo.test.tsx': 'a price: "€4.99"',

  // "12.0 MB", "2.3 MB/s", the room a song needs ("9.2 MB").
  'src/components/__tests__/sync-devices-pseudo.test.tsx': SYNC,
  'src/components/__tests__/sync-session-pseudo.test.tsx': SYNC,
  'src/lib/sync/sync-words.test.ts': SYNC,

  // "30.0 MB". The app's version and the phone's ("iOS 26.0") stay as they are.
  'apps/mercurypitch/src/shell/settings/karaoke-songs-group-languages.test.tsx':
    SETTINGS,
  'apps/mercurypitch/src/shell/settings/settings-pseudo.test.tsx': SETTINGS,

  // Off the list with the commit that moves each screen's numbers.
  'src/features/ear-lab/drill-shells-pseudo.test.tsx': PART_1,
  'src/features/ear-lab/ear-kit-pseudo.test.tsx': PART_1,
  'src/features/ear-lab/merc/bench-pseudo.test.tsx': PART_1,
  'src/features/ear-lab/merc/day-done-pseudo.test.tsx': PART_1,
  'src/features/ear-lab/merc/plates-pseudo.test.tsx': PART_1,
  'src/features/ear-lab/merc/report-pseudo.test.tsx': PART_1,
  'src/features/ear-lab/merc/room-pseudo.test.tsx': PART_1,
  'src/features/ear-lab/merc/station-sheet-pseudo.test.tsx': PART_1,
  'src/features/ear-lab/merc/stations-pseudo.test.tsx': PART_1,
  'src/features/home-note/HomeNoteRoom.test.tsx': PART_1,
  'src/features/leap/LeapRoom.test.tsx': PART_1,
  'src/features/lip-roll/lip-roll-pseudo.test.tsx': PART_1,
  'src/features/long-note/long-note-pseudo.test.tsx': PART_1,
  'src/features/mic-feedback/mic-feedback-pseudo.test.tsx': PART_1,
  'src/features/ng-slides/ng-slides-pseudo.test.tsx': PART_1,
  'src/features/premium-exercises/premium-exercises-pseudo.test.tsx': PART_1,
  'src/features/progress/progress-record-pseudo.test.ts': PART_1,
  'src/features/sing-room/sing-room-pseudo.test.tsx': PART_1,
  'apps/mercurypitch/src/shell/legend/legend-pseudo.test.tsx': PART_1,
  'apps/mercurypitch/src/shell/progress/progress-page-pseudo.test.tsx': PART_1,
}
