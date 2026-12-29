// ============================================================
// Party video lyrics API — contract for the lazily loaded video-lyrics.js bundle
// ============================================================
//
// Shared types for /party/build/video-lyrics.js, loaded on demand only after
// a host switches video lyrics on.

export interface TimedLyricLine {
  readonly time: number
  readonly text: string
  /** Last word timestamp (seconds) when enhanced word-timed LRC was parsed. */
  readonly endTime?: number
}

export type VideoLyricsContent =
  | { readonly kind: 'timed'; readonly lines: readonly TimedLyricLine[] }
  | { readonly kind: 'plain'; readonly lines: readonly string[] }

export interface VideoLyricsCandidate {
  readonly id: number
  readonly artist: string
  readonly title: string
  readonly content: VideoLyricsContent
}

export interface VideoLyricsSearchOutcome {
  readonly candidates: readonly VideoLyricsCandidate[]
  readonly picked: VideoLyricsCandidate | null
  readonly query: string
  readonly answered: boolean
}

export interface VideoLyricsRecordOutcome {
  readonly content: VideoLyricsContent | null
  readonly answered: boolean
}

export interface VideoPlayback {
  readonly time: number
  readonly duration: number
  readonly videoId: string
}

export interface VideoLyricsWindow {
  readonly activeIndex: number
  readonly prev: string
  readonly current: string
  readonly next: string
  readonly after: string
}

export interface PartyVideoLyricsModule {
  search(
    title: string,
    by: string,
    keepGoing?: () => boolean,
  ): Promise<VideoLyricsSearchOutcome>
  searchManual(
    query: string,
    keepGoing?: () => boolean,
  ): Promise<VideoLyricsSearchOutcome>
  fetchById(id: number): Promise<VideoLyricsRecordOutcome>
  windowAt(
    lines: readonly TimedLyricLine[],
    playback: VideoPlayback | null,
    expectedVideoId: string,
    shiftMs: number,
    lastSongTimeSec: number,
  ): { window: VideoLyricsWindow; songTimeSec: number }
  alignLine(
    lines: readonly TimedLyricLine[],
    lineIndex: number,
    videoTimeSec: number,
  ): number | null
  parseCustom?(raw: string): VideoLyricsContent | null
}

declare global {
  interface Window {
    PartyVideoLyrics?: PartyVideoLyricsModule
  }
}
