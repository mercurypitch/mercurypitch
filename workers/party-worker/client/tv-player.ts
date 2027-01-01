// ============================================================
// Party TV players — what the stage asks of anything that plays a song
// ============================================================
//
// Two things play songs: YouTube's embedded player, and our own. The stage
// gives either the same few orders and hears the same few answers, so the
// intro, the pause, a skip and a failure work alike for both.

import type { PublicItem } from '../src/protocol'
import type { VoiceEnd } from './stage-api'
import type { SongSpot } from './tv-song-time'
import type { VoicePrint } from './voice-print'

/** So long without a sound, a song that was told to play is stuck. */
export const STALL_MS = 12000

export interface StagePlayer {
  /** The song is being called up: fetch what it needs. */
  prepare(item: PublicItem): void
  /** It can take the song now. */
  isReady(item: PublicItem): boolean
  load(item: PublicItem): void
  play(): void
  pause(): void
  /** Lets go of the song, and of the TV's one media pipeline. */
  stop(): void
  /** Where the song is and how long it takes, or null while nobody knows. */
  spot(): SongSpot | null
  /** It stands still in the middle of a song, whoever paused it. */
  isPaused(): boolean
  /** The song sits there: the browser refused to start it by itself. */
  isStuck(): boolean
  /** The notes the singer hit, 0 to 100, or null for no score. */
  score(): number | null
  /** End-of-song voice summary and non-scored card kind, or null for videos. */
  finish(): VoiceEnd | null
  /** The singer's voice through the song, or null for a song without a score.
   * `own` is their own portrait, where their phone named one. */
  print(own: string | null): VoicePrint | null
  /** One line about what it is doing, for the TV log. */
  describe(): string
}

export interface PlayerEvents {
  /** isReady may have changed. */
  onReady(): void
  onPlaying(): void
  onPaused(): void
  onEnded(): void
  /** The browser wants a press before it makes a sound. */
  onRefused(): void
  /** It cannot play this song. The code goes into the party's notice. */
  onFailed(code: number): void
  /** Something for the TV log. */
  onNote(line: string): void
}
