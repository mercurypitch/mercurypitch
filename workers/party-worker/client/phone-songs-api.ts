// ============================================================
// Party phone songs API — what the phone page and the song reader share
// ============================================================
//
// Reading a MercuryPitch song takes the app's own code, so it is a script of
// its own (stage/phone-songs.ts), loaded when someone picks a song.

import type { IceServer, PhoneSongInfo } from '../src/protocol'
import type { Trouble } from './song-link'

/** Why a file can't be sung: it is no MercuryPitch song, or holds no backing track. */
export type SongFileProblem = 'not_a_song' | 'no_backing'
/** Why a song kept here can't: it is gone, this browser couldn't pack it, or
 * Google Drive didn't answer. */
export type LibraryProblem = 'not_here' | 'not_packed' | 'no_drive'

/** A song MercuryPitch separated: in this browser, or in the owner's Drive. */
export interface LibrarySong {
  readonly id: string
  readonly title: string
  /** Seconds, or 0 when the app never noted it. */
  readonly duration: number
  /** Null while nobody has looked: Drive only lists the files. */
  readonly hasLyrics: boolean | null
  readonly inDrive: boolean
}

export interface LibraryPlaylistTrack {
  readonly fileHash: string
  readonly title: string
  readonly durationSec?: number
  readonly singerName?: string
  readonly vocalVolume?: number
  readonly keyShift?: number
}

export interface LibraryPlaylist {
  readonly id: string
  readonly name: string
  readonly source: 'drive' | 'local' | 'file'
  readonly updatedAt: string
  readonly tracks: readonly LibraryPlaylistTrack[]
  readonly unassignedCount: number
  readonly singers: readonly string[]
}

export type OpenedPlaylist =
  | { ok: true; playlist: LibraryPlaylist }
  | { ok: false; error: string }

export type OpenedSong =
  | { ok: true; song: PhoneSongInfo }
  | { ok: false; problem: SongFileProblem | LibraryProblem }

export interface SendingEvents {
  onSignal(sdp: string): void
  /** What the way that is open now goes over. */
  onWay?(isRelayed: boolean): void
  /** 0 to 1. */
  onProgress(ratio: number): void
  /** The TV has all of it. */
  onDone(): void
  /** Before that, where the original singer follows; and again once it is
   * there, or never will be. A phone that sleeps in between sends none. */
  onVoice?(isOnItsWay: boolean): void
  onFailed(trouble: Trouble): void
  /** The TV takes it once another song was sung, and asks again. */
  onFull(): void
}

export interface Sending {
  onAnswer(sdp: string): void
  /** Hangs up without a word. */
  stop(): void
}

export interface PhoneSongsModule {
  /** Reads a song file and keeps what the TV needs of it. */
  open(file: File): Promise<OpenedSong>
  /** Reads a local `.mpplay` JSON playlist file. */
  openPlaylist(file: File): Promise<OpenedPlaylist>
  /** The app's songs in this browser, newest first. Only the app's own web
   * address has any: a browser keeps each site's data to itself. */
  library(): Promise<LibrarySong[]>
  /** The app's karaoke playlists in this browser, newest first. */
  libraryPlaylists(): Promise<LibraryPlaylist[]>
  /** The songs in the owner's Google Drive, newest first, or null where nobody
   * is signed in to the app or no Drive is connected. `api` is the app's
   * server. Rejects when it can't be reached. */
  drive(api: string): Promise<LibrarySong[] | null>
  /** The `.mpplay` playlists in the owner's Google Drive, newest first. */
  drivePlaylists(api: string): Promise<LibraryPlaylist[] | null>
  /** Gets one of either ready to send. */
  take(songId: string, onProgress: (ratio: number) => void): Promise<OpenedSong>
  /** Drops cached songs outside `keepIds` once memory holds more than needed. */
  prune(keepIds: readonly string[]): void
  /** Drops all of them, and what is still being read: for a page that goes on
   * after its party, so that the next party hears nothing of this one's. */
  forget(): void
  songIds(): string[]
  /** Sends a song it has kept, or null for one it hasn't. */
  send(
    songId: string,
    events: SendingEvents,
    relay: IceServer[] | null,
  ): Sending | null
}

declare global {
  interface Window {
    PartyPhoneSongs?: PhoneSongsModule
  }
}
