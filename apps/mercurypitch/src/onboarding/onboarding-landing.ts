// ============================================================
// Where the onboarding leaves the singer: the door they picked, or the alley
// ============================================================
//
// The last beat (NextView.tsx) has three doors, and each is a landing: the
// Warm-up's path, the Ear Lab, the Karaoke room. "See all the rooms" there,
// and every other way out of the onboarding, is the Rooms home, the alley.
//
// The onboarding's own end landed on the Warm-up's path whatever the singer
// wanted (S7b beat 10). It is a door now: a first run that ran on into a
// four minute warm-up by itself read as one long onboarding (the owner's
// walk, December 2026).
//
// The path is pushed over the Sing room as the Sing room's own exercise row
// pushes it, while the layer is still up, so the room under it never arrives
// live only to be covered: the layer fades off the path as it draws in, and
// Merc hops beside its first stop (path-landing.ts). Back from the path is
// the Sing room.
//
// The others are tabs: nothing is pushed, and the tab changes as the rail's
// own changes it. Not now (on the layer, or Back as Not now) lands in the
// alley, not the Sing room the layer opened over (owner, 20 Oct 2026), once
// the Cloud offer it may open has closed. Continue without the mic after a
// refusal (REQ-NFL-043) lands there too: the path's only button is Start
// warm-up, which needs the mic the singer has just gone on without, and the
// alley asks nothing of it.
//
// Nothing is added to the Warm-up's plan: a skipped range keeps its way
// back through Keep's "Find your range first".

import { trackNativeOnboarding } from '@/features/onboarding/funnel'
import type { ActiveTab } from '@/features/tabs/constants'
import { TAB_EAR_LAB, TAB_HOME, TAB_KARAOKE } from '@/features/tabs/constants'
import { askPathLanding } from '@/features/warm-up/path-landing'
import { EXERCISE_WARM_UP_PATH } from '@/lib/domain/exercise-contracts'
import { openPremiumExercise } from '../shell/premium-exercise-wiring'
import { goToTab } from '../shell/shell-navigation'

/** Where the onboarding leaves the singer. */
export type OnboardingLanding = 'alley' | 'warm-up' | 'ear-lab' | 'karaoke'

/** The landings that are tabs of their own; the Warm-up's path is pushed. */
const TABS: Readonly<Record<Exclude<OnboardingLanding, 'warm-up'>, ActiveTab>> =
  {
    alley: TAB_HOME,
    'ear-lab': TAB_EAR_LAB,
    karaoke: TAB_KARAOKE,
  }

/** Push the Warm-up's path over the Sing room. */
function landOnWarmUp(): void {
  askPathLanding()
  openPremiumExercise(EXERCISE_WARM_UP_PATH)
  trackNativeOnboarding('native_onboarding_path_view')
}

/** On to `where`, as the layer starts to leave. */
export function land(where: OnboardingLanding): void {
  if (where === 'warm-up') landOnWarmUp()
  else goToTab(TABS[where])
}
