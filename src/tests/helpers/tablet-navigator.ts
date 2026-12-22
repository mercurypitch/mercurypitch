// ============================================================
// An Android tablet's navigator, for a copy test
// ============================================================
//
// Android's web view on a tablet says "Android" and leaves "Mobile" out
// (device-noun.ts). A test that wants the tablet's wording makes the
// document's navigator say so, and puts it back after. An iPad's is
// `actAsIpad`, in ipad-navigator.ts.

import { vi } from 'vitest'

/** What an Android tablet's web view says it is: no "Mobile" in it. */
export const ANDROID_TABLET_USER_AGENT =
  'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

/**
 * Make the navigator an Android tablet's. Returns the function that puts the
 * real one back.
 */
export function actAsAndroidTablet(): () => void {
  const agent = vi
    .spyOn(navigator, 'userAgent', 'get')
    .mockReturnValue(ANDROID_TABLET_USER_AGENT)
  return () => agent.mockRestore()
}
