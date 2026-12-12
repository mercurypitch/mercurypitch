// ============================================================
// Supporter rooms: whether this app offers them at all
// ============================================================
//
// The one answer every room picker, room background and catalog request
// reads. The web offers supporter rooms: the server's catalog is listed
// beside the packaged rooms, locked or unlocked by the account's perks.
//
// The phone app does not: it lists only the rooms it includes. Apple's
// guidelines ask an app to unlock premium content with in-app purchase
// (3.1.1), let it open what a person bought on the web only when the app
// sells the same thing in-app (3.1.3(b)), and outside the United States
// bar links to other ways to buy (3.1.1(a)). The app does not sell the
// supporter tier. So in every native build, for a signed-in supporter
// too, a surface lists its packaged rooms, never asks the server for the
// catalog, and starts on its default room when an earlier build stored a
// supporter room, without a word.
//
// It reads `IS_NATIVE_BUILD` alone. No switch for what the app sells
// (`CAN_TAKE_PAYMENT`, `KARAOKE_IMPORT`) sells the supporter tier, so none
// of them may bring these rooms in. If Cloud is ever to open these rooms,
// this body changes and nothing else.

import { IS_NATIVE_BUILD } from '../native-build'

/** Does this app list, fetch and draw the server's supporter rooms? */
export function offersSupporterRooms(): boolean {
  // A conditional, not `!IS_NATIVE_BUILD`: Rollup folds a known constant
  // where it is a branch's condition and drops the import, but keeps it in a
  // returned expression, and that one live edge to native-build's chunk
  // pulled the main app's pitch-core chunk into Piano Night's first paint
  // (scripts/assert-piano-night-bundle.mjs).
  return IS_NATIVE_BUILD ? false : true
}
