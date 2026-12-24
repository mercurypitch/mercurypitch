// ============================================================
// Party stage API — what the TV page and the song stage know of each other
// ============================================================
//
// The song stage (stage/stage.ts) draws the lane and the lyrics with the
// app's own code, which uses newer built-ins than the party's pages may. So
// it is a script of its own, loaded when the first song of ours comes up, and
// these types are all the two sides share.

import type { VoicePrint } from './voice-print'

export interface PartyStage {
  /** Takes a song's notes and lyrics. False if they can't be read. */
  song(message: unknown, singer: string): boolean
  /** Takes the same song so many semitones higher, or lower. It goes on where
   * it is, and so does the score. False if it can't be read. */
  move(message: unknown, semitones: number): boolean
  /** Where the song is now, in seconds, and whether it runs. */
  frame(position: number, playing: boolean): void
  /** The singer's pitch as a MIDI number, 0 for silence, and when it was
   * heard, on this page's clock. */
  hear(at: number, midi: number): void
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

/** Draws over a picture of the stage while that has the screen to itself. */
export type PaintOver = (
  ctx: CanvasRenderingContext2D,
  size: { width: number; height: number },
) => void

export interface PartyStageModule {
  /** Draws from here on. Resolves once the page's typeface is there to use. */
  start(canvas: HTMLCanvasElement, paintOver: PaintOver): Promise<PartyStage>
}

declare global {
  interface Window {
    PartyStage?: PartyStageModule
  }
}
