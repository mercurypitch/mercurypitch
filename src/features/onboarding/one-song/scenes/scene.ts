// ============================================================
// One song: what a room's scene is
// ============================================================
//
// Each room draws the same song in its own way: bars on a lane, words on a
// stage, blocks falling on keys, discs on strings. `place` says where one
// note of the melody is in this room, and that is what lets the notes fly
// from room to room: the loop mixes two rooms' places. `under` and `over`
// draw everything else, below and above the notes.

import type { Look } from '../canvas-ink'
import type { Layout } from '../geometry'
import type { CanvasWords, PlayState } from '../play-state'
import type { SongNote } from '../song'
import { BAR_SEC } from '../song'

export interface Moment {
  /** Seconds into the loop. */
  now: number
  /** Seconds since the song began: what a tap or a voice is noted at. */
  clock: number
  /** The visitor asked for less motion: pages instead of a running lane. */
  still: boolean
}

export interface Drawing extends Moment {
  ctx: CanvasRenderingContext2D
  layout: Layout
  play: PlayState
  words: CanvasWords
  /** How much of the room shows, 0 to 1, while rooms change. */
  alpha: number
}

export interface Scene {
  place: (note: SongNote, at: Moment, layout: Layout, look: Look) => void
  under?: (drawing: Drawing) => void
  over?: (drawing: Drawing) => void
}

/** Two bars to a page. */
const PAGE_SEC = BAR_SEC * 2
/** How far into its page a still lane stands. */
export const PAGE_LEAD_SEC = 0.9

/**
 * The moment a lane stands at. It runs with the song, and for whoever asked
 * for less motion it stands still and turns a page every two bars.
 */
export const laneTime = (at: Moment): number =>
  at.still ? Math.floor(at.now / PAGE_SEC) * PAGE_SEC + PAGE_LEAD_SEC : at.now
