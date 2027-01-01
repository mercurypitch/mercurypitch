// ============================================================
// One song: the parts a song comes apart into, and their sound (pure)
// ============================================================

import type { Part } from './song'

/** The parts a song comes apart into, as its rows are named. */
export type SongPart =
  | 'voice'
  | 'band'
  | 'drums'
  | 'bass'
  | 'guitar'
  | 'piano'
  | 'rest'

/** What of our song sounds in a row. The rest is the crowd, which our song
 *  has and no other room but the party does. */
const SOUNDS: Readonly<Record<SongPart, readonly Part[]>> = {
  voice: ['voice'],
  band: ['band', 'bass', 'guitar', 'piano', 'crowd'],
  drums: ['band'],
  bass: ['bass'],
  guitar: ['guitar'],
  piano: ['piano'],
  rest: ['crowd'],
}

export const soundsOf = (part: SongPart): readonly Part[] => SOUNDS[part]
