// ============================================================
// Start as a new person: a new install's first visit, songs kept
// ============================================================
//
// For the Developer screen (test builds only). Deleting the app shows a new
// person's first visit too, and takes every song on the phone with it. This
// signs out, gives the phone another identity, forgets what the first visit
// and its offers remember, and starts the app again, so nothing the last
// person left in memory is there.
//
// What it cannot take away is the phone's own Apple or Google account: a
// subscription bought with it is still there, as after a new install. The
// app stops asking an iPhone for it until somebody signs in
// (phone-subscription.ts), so the offer comes up as for a new person, but the
// store still refuses a second subscription.

import { forgetSignedOutAccount, logout } from '@/db/services/auth-service'
import { getAuthToken, resetUserId } from '@/db/services/user-service'
import { forgetUnaskedOffers } from '@/features/karaoke-room/cloud-offer-store'
import { forgetPlan } from '@/features/karaoke-room/plan-note'
import { KARAOKE_IMPORT } from '@/lib/native-build'
import { resetWelcome } from '../alley/alley-welcome'
import { resetOnboarding } from '../onboarding/onboarding-flag'
import { replayOnboardingOffer } from '../onboarding/onboarding-offer'
import { actAsNewPerson } from './phone-subscription'
import { forgetAccountOffer } from './settings/account-offer'

export function startAsNewPerson(
  restart: () => void = () => {
    window.location.reload()
  },
): void {
  if (getAuthToken() !== null) logout()
  forgetSignedOutAccount()
  resetUserId()
  forgetAccountOffer()
  resetOnboarding()
  if (KARAOKE_IMPORT) {
    forgetPlan()
    actAsNewPerson()
    replayOnboardingOffer()
    forgetUnaskedOffers()
  }
  resetWelcome()
  restart()
}
