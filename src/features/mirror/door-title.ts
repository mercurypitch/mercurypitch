// ============================================================
// The browser tab's title on Voice Mirror, in another language
// ============================================================
//
// Each door is a document of its own with an English title
// (src/seo/entry-pages.ts). In another language the tab says what the door's
// headline says, so there is no second set of titles to keep.

import type { MirrorEntryIntent } from './entry-intent'
import { MIRROR_START } from './mirror-start.messages'

/** The door's headline on one line. A title takes no full stop. */
export function doorTitle(door: MirrorEntryIntent): string {
  return MIRROR_START.headline(door, { lit: MIRROR_START.lit(door) }).replace(
    /\.$/u,
    '',
  )
}
