// ============================================================
// Where the update screen sends a singer: this app's page in its store
// ============================================================
//
// The links are built from the store listings (src/lib/store-listings.ts),
// the one place the app's store pages are named, and not through
// storeLinks(): that answers nothing while a listing is not live, and a
// binary keeps whatever `live` said when it was built.
//
// The store is the one the build was made for, VITE_MERCURYPITCH_NATIVE_
// PLATFORM, which the mobile workflow and the PR gate set for each store
// binary, so the iOS bundle carries the App Store's link and the Android one
// the Play link. A build made for no named platform, a local one or a test
// build, picks by the platform the binary reports.
//
// The App Store's link needs the app's Apple ID, which the listing does not
// have yet. Until it has, there is no App Store link at all: the screen says
// where to update instead, and the mobile workflow refuses to build a
// production binary.

import type { AppPlatform } from '@/lib/app-version'
import { appStoreUrl, googlePlayUrl, STORE_LISTINGS, } from '@/lib/store-listings'

/** A store, by the name its button's message has for it. */
export type UpdateStore = 'appStore' | 'googlePlay'

/** This app's page in a store. */
export interface UpdateLink {
  readonly store: UpdateStore
  readonly url: string
}

/** An Apple ID, as App Store Connect gives it: digits. */
const APPLE_ID = /^\d+$/u

/**
 * This app's page in the store it updates from, or null while that page
 * cannot be linked (the App Store's, before the listing has its Apple ID).
 */
export function updateLinkFor(platform: AppPlatform): UpdateLink | null {
  const built = import.meta.env.VITE_MERCURYPITCH_NATIVE_PLATFORM
  if (built === 'ios') return appStoreLink()
  if (built === 'android') return googlePlayLink()
  return platform === 'ios' ? appStoreLink() : googlePlayLink()
}

function appStoreLink(): UpdateLink | null {
  const { appleId } = STORE_LISTINGS.appStore
  if (!APPLE_ID.test(appleId)) return null
  return { store: 'appStore', url: appStoreUrl(appleId) }
}

function googlePlayLink(): UpdateLink {
  return {
    store: 'googlePlay',
    url: googlePlayUrl(STORE_LISTINGS.googlePlay.packageName),
  }
}
