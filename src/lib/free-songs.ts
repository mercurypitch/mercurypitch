// ============================================================
// Free songs: "Five free songs are waiting", by the number there are
// ============================================================

import { FREE_SONGS } from './free-songs.messages'

/** The English writes a number up to ten in words. */
export const waitingTitle = (count: number): string =>
  count <= 10
    ? FREE_SONGS.waiting(
        String(count) as Parameters<typeof FREE_SONGS.waiting>[0],
      )
    : FREE_SONGS.waitingMany(count)
