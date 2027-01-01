// ============================================================
// Whether this page separates a song itself, or our servers have to
// ============================================================
//
// Separating a song on the device loads 70 MB and works in more than 1.5 GB of
// memory. An iPhone does not give a web page that much: Safari reloads the
// page a few seconds into the download, without an error anybody could read
// (an iPhone 13 Pro, 1 January 2027). So on an iPhone or an iPad no page loads
// the separator or its model, and a song goes to our servers. Every place that
// separates a song asks here: the mode in uvr-store.ts follows it, and the
// pipeline loads no separator where the answer is no.
//
// `?split=here` loads it all the same until the tab is closed, to try a newer
// device. No page links to it.

import { isAppleTouchDevice } from './device-tier'
import { IS_NATIVE_BUILD } from './native-build'

const TRIED_HERE_KEY = 'pitchperfect_split-here'

function triedHere(): boolean {
  const asked =
    new URLSearchParams(window.location.search).get('split') === 'here'
  try {
    if (asked) sessionStorage.setItem(TRIED_HERE_KEY, '1')
    return sessionStorage.getItem(TRIED_HERE_KEY) === '1'
  } catch {
    // No storage for this tab: the address alone says it.
    return asked
  }
}

/** True where a song may be separated on the device. Never in the phone app. */
export function splitsHere(): boolean {
  if (IS_NATIVE_BUILD) return false
  return !isAppleTouchDevice() || triedHere()
}
