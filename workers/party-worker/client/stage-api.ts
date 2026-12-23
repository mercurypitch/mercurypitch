// ============================================================
// Party stage API — what the TV page and the song stage know of each other
// ============================================================
//
// The song stage (stage/stage.ts) draws the lane and the lyrics with the
// app's own code, which uses newer built-ins than the party's pages may. So
// it is a script of its own, loaded when the first song of ours comes up, and
// these types are all the two sides share.

export interface PartyStage {
  /** Takes a song's notes and lyrics. False if they can't be read. */
  song(message: unknown, singer: string): boolean
  /** Where the song is now, in seconds, and whether it runs. */
  frame(position: number, playing: boolean): void
  idle(): void
  /** How the drawing goes, for the TV log. */
  describe(): string
}

export interface PartyStageModule {
  /** Draws from here on. Resolves once the page's typeface is there to use. */
  start(canvas: HTMLCanvasElement): Promise<PartyStage>
}

declare global {
  interface Window {
    PartyStage?: PartyStageModule
  }
}
