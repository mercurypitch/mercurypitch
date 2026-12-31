// ============================================================
// Every state of the singer's card on Community, for the tests that read all
// ============================================================
//
// What the card is handed, from a singer who has done nothing yet to one with
// a voice twin, a badge of each tier and a history.
// profile-view-english.test.tsx holds each one to its words and
// profile-view-pseudo.test.tsx turns the language under it, and both go by
// this list, so neither can leave out a state the other has.

import type { JSX } from 'solid-js'
import type { ProfileSession } from '@/features/community/profile-model'
import type { ProfileViewProps } from '@/features/community/ProfileView'
import { ProfileView } from '@/features/community/ProfileView'
import type { ProgressRun } from '@/features/progress/run-kinds'

/** The singer, and what they wrote of themselves. */
export const SINGER = 'Maff'
export const BIO = 'Sings in the kitchen.'
export const TWIN = 'Freddie Mercury'
/** One that nobody has drawn a picture of. */
export const UNDRAWN = 'Nobody Yet'

const day = (date: number): number => Date.UTC(2026, 0, date, 12)

const run = (score: number, date: number): ProgressRun => ({
  kind: 'practice',
  score,
  completedAt: day(date),
  hasNoteDetail: false,
})

/** Practice sessions with these scores, a day after each other. */
const history = (...scores: number[]): ProfileSession[] =>
  scores.map((score, index) => ({
    score,
    avgCents: 20,
    completedAt: day(index + 1),
  }))

const card = (told: Partial<ProfileViewProps> = {}): JSX.Element => (
  <ProfileView
    displayName={SINGER}
    bio={BIO}
    sessions={[]}
    runs={[]}
    streak={0}
    sharedMelodies={0}
    sharedResults={0}
    {...told}
  />
)

const sung = (...scores: number[]): JSX.Element =>
  card({ runs: [run(50, 1)], sessions: history(...scores) })

export const PROFILE = {
  'nothing sung yet': () => card(),
  'a voice twin': () =>
    card({ twinName: TWIN, onExploreVoiceConstellation: () => undefined }),
  'a voice twin with no portrait': () => card({ twinName: UNDRAWN }),
  'a badge of each tier': () =>
    card({
      badges: [
        { iconName: 'star', name: 'First Victory', tier: 'bronze' },
        { iconName: 'star', name: 'On Fire', tier: 'silver' },
        { iconName: 'star', name: 'Unstoppable', tier: 'gold' },
        { iconName: 'star', name: 'Ninety Nights', tier: 'platinum' },
      ],
    }),
  'one run, and one day in a row': () =>
    card({ runs: [run(50, 1)], streak: 1 }),
  'several runs, and days in a row': () =>
    card({ runs: [run(40, 1), run(96, 2), run(59, 3)], streak: 12 }),
  'two scores, too few to say where they go': () => sung(60, 74),
  'scores going up': () => sung(60, 62, 70, 74),
  'scores going up by one point': () => sung(60, 62, 61, 63),
  'scores going down': () => sung(74, 70, 62, 60),
  'scores that stay': () => sung(60, 60, 60, 60),
  'one melody and one result published': () =>
    card({ sharedMelodies: 1, sharedResults: 1 }),
  'several of each published': () =>
    card({ sharedMelodies: 2, sharedResults: 3 }),
} satisfies Record<string, () => JSX.Element>
