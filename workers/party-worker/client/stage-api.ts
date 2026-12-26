// ============================================================
// Party stage API — what the TV page and the song stage know of each other
// ============================================================
//
// The song stage (stage/stage.ts) draws the lane and the lyrics with the
// app's own code, which uses newer built-ins than the party's pages may. So
// it is a script of its own, loaded when the first song of ours comes up, and
// this is all the two sides share.

import type { VoicePrint } from './voice-print'

export interface PartyStage {
  /** Takes a song's notes and lyrics, and its singer's name with the colour
   * that is written in. False if they can't be read. */
  song(message: unknown, singer: string, ink: string): boolean
  /** Where the song is now, in seconds, and whether it runs. One that `waits`
   * was told to play and has no sound yet: it stands there, and nobody paused
   * it. */
  frame(position: number, playing: boolean, waits?: boolean): void
  /** The singer's pitch as a MIDI number, 0 for silence, and when it was
   * heard, on this page's clock. One that doesn't `count` is drawn, and nothing
   * more: the phone may hear the original singer from the TV. */
  hear(at: number, midi: number, counts?: boolean): void
  /** The singer's phone is the microphone, or no longer. */
  listen(isOn: boolean): void
  /** The notes hit so far, 0 to 100, or null when nobody was heard. */
  score(): number | null
  /** The singer's voice through the song so far. `own` is their own portrait,
   * where their phone named one. */
  print(own: string | null): VoicePrint
  idle(): void
  /** How the drawing goes, for the TV log. */
  describe(): string
}

/** How much of the lyrics' width the line that comes next may take: the lights
 * of the cheers have the corners beside it (airOnStage in tv-cheers.ts). */
export const NEXT_LINE_SHARE = 0.78

/** Adds to a picture of the stage, behind its words, while that has the screen
 * to itself. The next line, in the middle at the bottom, is so wide. */
export type PaintBehind = (
  ctx: CanvasRenderingContext2D,
  size: { width: number; height: number },
  nextWidth: number,
) => void

export interface PartyStageModule {
  /** Draws from here on. Resolves once the page's typeface is there to use. */
  start(
    canvas: HTMLCanvasElement,
    paintBehind: PaintBehind,
  ): Promise<PartyStage>
}

declare global {
  interface Window {
    PartyStage?: PartyStageModule
  }
}
