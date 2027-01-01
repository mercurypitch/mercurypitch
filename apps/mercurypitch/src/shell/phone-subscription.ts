// ============================================================
// What the shell lends the rooms of the iPhone's own word
// ============================================================
//
// Whether the phone's Apple account pays for the subscription, and Apple's
// page for it (PhoneSubscriptionsPlugin.swift). Undefined where no phone can
// be asked: RevenueCat's plugin for Google Play has no question without the
// side effect of moving the subscription, so Android has none.
//
// ACTING AS A NEW PERSON (test builds only). "Start as a new person" on the
// Developer screen clears what the app remembers, but a tester's Apple
// account still pays, and no new person's offer would ever come up. So the
// phone's word counts for nothing from that row on, until somebody signs in.

import { phoneSubscribed, phoneSubscriptionsKnown, showPhoneSubscriptions, } from '@irchiinnuss/mobile-runtime/phone-subscriptions'
import type { PhonePage } from './karaoke-subscription'

const TEST_BUILD = import.meta.env.VITE_PORTABLE_CONSOLE === 'true'

const KEY = 'mp:acting-as-new-person'

/** From here on the phone's word counts for nothing. */
export function actAsNewPerson(): void {
  try {
    localStorage.setItem(KEY, '1')
  } catch {
    // Blocked storage: the phone goes on saying what it knows.
  }
}

/** Somebody has signed in: the phone's word counts again. */
export function actAsOneself(): void {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Blocked storage: nothing was kept.
  }
}

function actingAsNewPerson(): boolean {
  try {
    return localStorage.getItem(KEY) !== null
  } catch {
    return false
  }
}

/** The phone's word and page, or undefined. `testBuild` is the tests' own. */
export function phonePage(testBuild = TEST_BUILD): PhonePage | undefined {
  if (!phoneSubscriptionsKnown()) return undefined
  return {
    pays: async () =>
      testBuild && actingAsNewPerson() ? false : phoneSubscribed(),
    show: showPhoneSubscriptions,
  }
}
