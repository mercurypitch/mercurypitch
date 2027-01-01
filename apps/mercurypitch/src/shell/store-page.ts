// ============================================================
// The store's own page of the phone's subscriptions
// ============================================================
//
// Outside the app, in the App Store or Google Play, for whoever is signed in
// there. It asks nothing of our server or of RevenueCat, so it is what
// Manage subscription falls back on (karaoke-subscription.ts).
//
// Opened by sending the page there, never by window.open: the ask can come
// seconds after the tap, and WKWebView opens no window without one. Both
// shells hand an address that is not the app's own to the phone and keep the
// page as it is (iOS WebViewDelegationHandler decidePolicyFor, Android
// Bridge.launchIntent).

import { Capacitor } from '@capacitor/core'

const PAGES: Readonly<Record<string, string>> = {
  ios: 'https://apps.apple.com/account/subscriptions',
  android: 'https://play.google.com/store/account/subscriptions',
}

/** The page of this phone's store, or null where there is no store. */
export function storePageUrl(
  platform: string = Capacitor.getPlatform(),
): string | null {
  return PAGES[platform] ?? null
}

/** Opens it; undefined where there is none. */
export function storePageOpener(
  platform: string = Capacitor.getPlatform(),
  go: (url: string) => void = (url) => {
    window.location.assign(url)
  },
): (() => void) | undefined {
  const url = storePageUrl(platform)
  return url === null
    ? undefined
    : () => {
        go(url)
      }
}
