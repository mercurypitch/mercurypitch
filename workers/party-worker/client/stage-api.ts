// ============================================================
// Party stage API — what the TV page and the song stage know of each other
// ============================================================
//
// The song stage (stage/stage.ts) draws the lane and the lyrics with the
// app's own code, which uses newer built-ins than the party's pages may. So
// it is a script of its own, loaded when the first song of ours comes up, and
// this is all the two sides share.

import type { AfterVoice } from '../src/after-song'
import type { StageLayout } from '../src/stage-layout'
import type { VoicePrint } from './voice-print'

/** State of the singer's phone microphone sign on the TV stage. */
export type MicSignState = 'off' | 'connecting' | 'listening' | 'lost'

/** End-of-song voice report from the stage: why an unscored voice card
 * should open, and one log line with no song name. */
export interface VoiceEnd {
  voice: AfterVoice | null
  line: string
}

/** How the pictures went since somebody last asked. Times are in milliseconds. */
export interface StagePace {
  /** So long ago that was. */
  ms: number
  pictures: number
  /** The longest from one picture to the next. */
  slowest: number
  /** Pictures that came late: the TV showed the one before them again. */
  late: number
  /** The most work that went into one picture. */
  hardest: number
  /** The time each part of a picture took, all pictures together. */
  parts: Record<string, number>
  /** The canvas, in pixels. */
  size: string
}

export interface PartyStage {
  /** Takes a song's notes and lyrics, and its singer's name with the colour
   * that is written in. False if they can't be read. */
  song(message: unknown, singer: string, ink: string): boolean
  /** Where the song is now, in seconds, and whether it runs. One that `waits`
   * was told to play and has no sound yet: it stands there, and nobody paused
   * it. `original` is true while the original singer is heard. */
  frame(
    position: number,
    playing: boolean,
    waits?: boolean,
    original?: boolean,
  ): void
  /** The singer's pitch as a MIDI number, 0 for silence, and when it was
   * heard, on this page's clock. One that doesn't `count` is drawn, and nothing
   * more: the phone may hear the original singer from the TV. `level` is the
   * mic's 0..1 loudness (levelFromRms). */
  hear(at: number, midi: number, counts?: boolean, level?: number): void
  /** The singer's phone is the microphone, or no longer. */
  listen(isOn: boolean): void
  /** Updates the TV microphone sign state, or hides it when null. */
  micState?(state: MicSignState | null): void
  /** Switches the stage layout (Both, Big lyrics, Big pitch). */
  layout?(mode: StageLayout): void
  /** Updates the singer's name and colour on stage without reloading the song. */
  singer?(name: string, ink: string): void
  /** The notes hit so far, 0 to 100, or null when nobody was heard. */
  score(): number | null
  /** Counts and end-screen kind when the song ends. */
  finish?(): VoiceEnd
  /** The singer's voice through the song so far. `own` is their own portrait,
   * where their phone named one. */
  print(own: string | null): VoicePrint
  idle(): void
  /** How the drawing goes, for the TV log. */
  describe(): string
  /** Only on a stage that was started to measure. */
  pace?(): StagePace
  /** The same: the page was just busy with this for so long, in milliseconds. */
  spent?(part: string, ms: number): void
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
  /** Draws from here on. Resolves once the page's typeface is there to use.
   * `measures`: and times each picture (tv-measure.ts). */
  start(
    canvas: HTMLCanvasElement,
    paintBehind: PaintBehind,
    measures?: boolean,
  ): Promise<PartyStage>
}

declare global {
  interface Window {
    PartyStage?: PartyStageModule
  }
}
