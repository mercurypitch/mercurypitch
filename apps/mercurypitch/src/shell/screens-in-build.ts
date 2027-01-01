// ============================================================
// Which of the pushed screens this build has
// ============================================================
//
// A build can leave a screen out (store-contents.mjs), and `pushScreen`
// (run-shell-store.ts) asks here before it puts one on the stack.

import { LANGUAGE_CHOICE } from '@/lib/i18n/locale'
import { NATIVE_COMMUNITY, NATIVE_LEAGUES, NATIVE_PROGRESS, PARTY_HOST, } from '@/lib/native-build'
import type { PushedScreen } from './pushed-screen-ids'

/** Is the developer screen in this build? */
const DEVELOPER_AVAILABLE = import.meta.env.VITE_PORTABLE_CONSOLE === 'true'

/**
 * False for a screen the build was made without.
 *
 * The tile that opens the developer screen is already behind its constant and
 * so is the screen itself, so nothing in a store build can ask for it. But a
 * pushed screen that draws nothing is a Back press that pops something
 * invisible, which is the same class of bug as a tile that does nothing.
 * Cheaper to refuse here than to trust every future caller. The others go the
 * same way: Leagues and the Legend, Community's two screens, the party on a
 * TV, Voice Constellation, which only the native Progress page opens, and
 * Language, with no language to choose.
 */
export function screenInBuild(screen: PushedScreen): boolean {
  if (screen === 'developer' && !DEVELOPER_AVAILABLE) return false
  if ((screen === 'leagues' || screen === 'legend') && !NATIVE_LEAGUES)
    return false
  if (screen.startsWith('community') && !NATIVE_COMMUNITY) return false
  if (screen === 'party' && !PARTY_HOST) return false
  if (screen === 'voice-constellation' && !NATIVE_PROGRESS) return false
  if (screen === 'language' && !LANGUAGE_CHOICE) return false
  return true
}
