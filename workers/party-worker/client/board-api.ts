// ============================================================
// Party scoreboard API — what the TV page and the scoreboard know of each other
// ============================================================
//
// The scoreboard is a script of its own (client/board.ts), loaded when it comes
// up first: most TVs never show one, and its portraits need code no song does.
// This is all the two sides share.

import type { PublicSinger } from '../src/protocol'
import type { VoicePrint } from './voice-print'

export interface PartyBoard {
  /** Everybody who sang, in order, and what this TV heard of a song. Called
   * again with every change, it only draws what is new. */
  show(
    singers: readonly PublicSinger[],
    printOf: (itemId: string) => VoicePrint | null,
  ): void
  /** Off the page, and everything it held with it. */
  close(): void
}

export interface PartyBoardModule {
  open(host: HTMLElement): PartyBoard
}

declare global {
  interface Window {
    PartyBoard?: PartyBoardModule
  }
}
