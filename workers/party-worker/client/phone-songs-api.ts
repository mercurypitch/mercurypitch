// ============================================================
// Party phone songs API — what the phone page and the song reader share
// ============================================================
//
// Reading a MercuryPitch song takes the app's own code, so it is a script of
// its own (stage/phone-songs.ts), loaded when someone picks a song.

import type { PhoneSongInfo } from '../src/protocol'

/** Why a file can't be sung: it is no MercuryPitch song, or holds no backing track. */
export type SongFileProblem = 'not_a_song' | 'no_backing'

export type OpenedSong =
  | { ok: true; song: PhoneSongInfo }
  | { ok: false; problem: SongFileProblem }

export interface SendingEvents {
  onSignal(sdp: string): void
  /** 0 to 1. */
  onProgress(ratio: number): void
  /** The TV has all of it. */
  onDone(): void
  onFailed(): void
}

export interface Sending {
  onAnswer(sdp: string): void
  /** Hangs up without a word. */
  stop(): void
}

export interface PhoneSongsModule {
  /** Reads a song file and keeps what the TV needs of it. */
  open(file: File): Promise<OpenedSong>
  songIds(): string[]
  /** Sends a song it has kept, or null for one it hasn't. */
  send(songId: string, events: SendingEvents): Sending | null
}

declare global {
  interface Window {
    PartyPhoneSongs?: PhoneSongsModule
  }
}
