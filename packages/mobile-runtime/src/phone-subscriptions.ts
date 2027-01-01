// ============================================================
// Phone subscriptions — what this iPhone's Apple account pays for here
// ============================================================
//
// The app's own plugin on iOS, `PhoneSubscriptions`
// (ios/App/App/PhoneSubscriptionsPlugin.swift, which ViewController
// registers). It asks the App Store's own record on the phone whether this
// app's subscription runs, and shows Apple's page to change or cancel it.
//
// It only asks. No password is asked for, and no subscription moves to
// anybody. That is why it is here beside RevenueCat's plugin: everything
// that one can ask about the phone rather than a user (restorePurchases,
// syncPurchases) can move the subscription to whoever is on the phone.
//
// A yes can be taken at its word. A no cannot: on a new install the phone
// may not have heard from the App Store yet. So a no is "nothing known of",
// never "not subscribed".
//
// Android has none: RevenueCat's plugin for Google Play has no question
// without that side effect either. The web never registers the plugin.

import { registerPlugin } from '@capacitor/core'
import { attempt, isIos } from './native-calls'

interface PhoneSubscriptionsPlugin {
  read(): Promise<{ subscribed?: unknown }>
  manage(): Promise<void>
}

// Registered on first use, once: Capacitor warns on a second registration.
// A plain variable, never a promise's value: the proxy answers every
// property, `then` included, so resolving a promise with it would hang.
let plugin: PhoneSubscriptionsPlugin | null = null

function phoneSubscriptions(): PhoneSubscriptionsPlugin {
  plugin ??= registerPlugin<PhoneSubscriptionsPlugin>('PhoneSubscriptions')
  return plugin
}

/** Whether this phone can be asked at all. */
export function phoneSubscriptionsKnown(): boolean {
  return isIos()
}

/** Whether the phone's store account pays for this app's subscription; null
 *  where the phone cannot say. */
export async function phoneSubscribed(): Promise<boolean | null> {
  if (!phoneSubscriptionsKnown()) return null
  try {
    const { subscribed } = await phoneSubscriptions().read()
    return typeof subscribed === 'boolean' ? subscribed : null
  } catch {
    // No plugin behind the name in this build.
    return null
  }
}

/** Apple's page for the phone's subscriptions, over the app. False when it
 *  was not shown. */
export async function showPhoneSubscriptions(): Promise<boolean> {
  if (!phoneSubscriptionsKnown()) return false
  return attempt(async () => phoneSubscriptions().manage())
}
