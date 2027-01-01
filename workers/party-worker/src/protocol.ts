// ============================================================
// Karaoke party protocol — the messages between the party worker, the TV and the phones
// ============================================================
//
// JSON text frames, and the whole public state on every change: a party queue
// is a few dozen rows at most.

import type { PartyThemeId } from '../../party-shared/src/themes'
import type { AfterVoice, PublicAfter } from './after-song'
import type { OriginalSinger } from './original'
import type { SongTime } from './song-time'
import type { StageLayout, StageLayoutState } from './stage-layout'
import type { VideoLyricsMode, VideoLyricsState } from './video-lyrics'

export const PARTY_LIMITS = {
  /** People in one party; the TV does not count. */
  maxGuests: 30,
  /** Songs one person can have waiting at once. */
  maxWaitingPerGuest: 3,
  /** Songs waiting in the whole party. */
  maxQueue: 40,
  /** Songs the Played list keeps, newest first. */
  maxHistory: 20,
  maxNameLength: 24,
  /** One song sent from a phone: an hour of the app's 192 kbps sound. */
  maxSongBytes: 90 * 1024 * 1024,
  /** Its original singer, sent after it: a quarter of an hour of that. */
  maxVoiceBytes: 24 * 1024 * 1024,
  maxTitleLength: 140,
  /** Messages the room takes from one screen in so long. It refuses the rest. */
  maxMessages: 40,
  messageWindowMs: 10 * 1000,
} as const

export type ErrorCode =
  | 'bad_message'
  | 'not_joined'
  | 'party_full'
  | 'queue_full'
  | 'guest_limit'
  | 'duplicate'
  | 'bad_link'
  | 'no_song'
  | 'song_too_big'
  | 'no_receiver'
  | 'not_embeddable'
  | 'not_found'
  | 'not_allowed'
  | 'ended'
  | 'rate_limited'
  | 'bad_token'

/** What plays. The queue treats every kind alike; only the TV's players and
 * the way a song is added differ. */
export type Media =
  /** A YouTube video, by its id. */
  | { kind: 'youtube'; id: string }
  /** One of our example songs (example-songs.ts), by its id. */
  | { kind: 'example'; id: string }
  /** A song file on a guest's phone, by its fingerprint. The phone sends it
   * straight to the TV; this server only introduces the two. */
  | { kind: 'phone'; id: string }

/** One server that helps two devices to each other, as RTCPeerConnection takes
 * it: it tells them their address, or relays what they say. */
export interface IceServer {
  urls: string | string[]
  username?: string
  credential?: string
}

export function sameMedia(a: Media, b: Media): boolean {
  return a.kind === b.kind && a.id === b.id
}

export interface PublicItem {
  id: string
  media: Media
  title: string
  /** The channel, or the artist and the licence. */
  by: string
  guestId: string
  guestName: string
  /** Guest who added the song when someone else is assigned to sing it. */
  addedBy?: string
  /** True when loaded from a playlist without a singer assigned yet. */
  unassigned?: boolean
  arrival: Arrival
  /** Absent until somebody cheers. */
  cheers?: Cheers
}

/** Taps on "Cheer" for a song, by the guest who made them. */
export type Cheers = Readonly<Record<string, number>>

/** 'here': the TV can play it. 'coming': a phone in the party has it and sends
 * it when the TV asks. 'missing': no phone in the party has it right now.
 * 'refused': a video, and YouTube plays none on the TV right now. */
export type Arrival = 'here' | 'coming' | 'missing' | 'refused'

export interface PublicGuest {
  id: string
  name: string
  isHost: boolean
  /** Their phone is connected now. */
  online: boolean
  /** False when none of this guest's online tabs can offer a microphone. */
  canMic?: boolean
}

/** How a song left the stage. */
export type SongEnd = 'sung' | 'skipped' | 'failed'

export interface PublicPlayed extends PublicItem {
  ended: SongEnd
  /** The notes hit, 0 to 100, when the singer's phone was the microphone. */
  score: number | null
  /** Why an unscored song still showed the orb. */
  voice?: AfterVoice
}

/** One singer on the scoreboard. */
export interface PublicSinger {
  guestId: string
  name: string
  /** Songs sung to their end tonight. */
  songs: number
  /** Everybody's taps on "Cheer" for those songs. */
  cheers: number
  /** The best percentage, or null when none of their songs has one. */
  score: number | null
  /** The song of that percentage; without one, the last song they sang. The TV keeps voice prints by this id. */
  itemId: string
  title: string
}

export interface PublicNotice {
  id: number
  text: string
}

export interface PublicState {
  code: string
  status: 'open' | 'ended'
  tvOnline: boolean
  /** A TV is online and someone pressed OK on it, so the current song really plays. */
  tvReady: boolean
  /** The TV's page is in the background, where nothing plays. */
  tvBehind: boolean
  /** The TV can take songs straight from phones. */
  tvReceives: boolean
  /** A connected TV knows the room's state between two songs (`hello.after`). */
  tvAfter?: boolean
  /** Everyone who joined, in the order they came. */
  guests: PublicGuest[]
  current: PublicItem | null
  paused: boolean
  /** Where that song stands. Absent until the TV has said it, and always from
   * an older TV or room. */
  songTime?: SongTime
  /** Waiting songs in play order. */
  queue: PublicItem[]
  played: number
  /** Songs that left the stage, newest first. */
  history: PublicPlayed[]
  /** The original singer under the guest's voice. `here`: the TV has that voice
   * for the song on stage. `id`: the last change id from a TV, when any. Absent
   * from a room that knows nothing of it. */
  original?: OriginalSinger & { here: boolean; id?: string }
  /** Nobody sings in the song on stage, so the TV has no notes for it. Absent
   * otherwise, and until the TV has the song. */
  noVocals?: true
  /** Which TV layout our songs use (party default and optional per-song pick).
   * Absent from an older room; unknown values mean Both. */
  layout?: StageLayoutState
  /** Lyrics beside or below a YouTube video (mode, record id and shift only;
   * never any lyric text). Absent means off. */
  videoLyrics?: VideoLyricsState
  /** Whether the next song starts by itself after the end card. Absent from
   * an older room, which means on. */
  autoAdvance?: boolean
  /** State between two songs while an end card stands. Absent while a song
   * plays, in the lobby, or from an older room. */
  after?: PublicAfter
  /** Shared 4-theme stage palette (`obsidian` default if absent). */
  theme?: PartyThemeId
  /** So many milliseconds ago one was last sung to its end. */
  sinceSong?: number
  /** How many people have sung a song to its end. Absent from an older room. */
  singers?: number
  /** A connected TV can show the scoreboard (`hello.scoreboard`). */
  tvScoreboard?: boolean
  /** The scoreboard stands on the TV: everybody who sang, in order. Phones get
   * an empty list. Absent while it doesn't stand. */
  scoreboard?: PublicSinger[]
  notice: PublicNotice | null
}

/** One line of the TV's player log, sent with ?debug=1. */
export interface LogLine {
  at: number
  text: string
}

/** What a phone says about a song it could send. */
export interface PhoneSongInfo {
  /** The song's fingerprint, the same for the same song on two phones. */
  id: string
  title: string
  bytes: number
}

/** One track inside a batch `addPlaylist` message from a phone. */
export interface PlaylistTrackInput {
  song: PhoneSongInfo
  singerName?: string
  unassigned?: boolean
  vocalVolume?: number
}

export type ClientMessage =
  /** ready: OK was already pressed on this page, so a reconnect stays ready. */
  | {
      t: 'hello'
      role: 'tv'
      tvToken: string
      /** Tells this page from another one of the same browser. */
      page?: string
      ready?: boolean
      behind?: boolean
      /** It can take songs from phones, and has these already. */
      receives?: boolean
      songIds?: string[]
      /** Whether YouTube plays anything there. */
      videos?: boolean
      /** It shows the end card between two songs from the room's state. */
      after?: boolean
      /** It can show the scoreboard. */
      scoreboard?: boolean
    }
  | {
      t: 'hello'
      role: 'guest'
      secret: string
      name: string
      hostToken?: string
      /** Phone songs this page can send. */
      songIds?: string[]
      /** Whether this browser can offer a microphone to the TV. */
      canMic?: boolean
    }
  /** A YouTube link. */
  | { t: 'add'; text: string; req: number }
  /** An example song. */
  | { t: 'addExample'; songId: string; req: number }
  /** A song on this phone. */
  | { t: 'addPhone'; song: PhoneSongInfo; req: number }
  /** A batch of phone songs from a MercuryPitch `.mpplay` playlist. */
  | {
      t: 'addPlaylist'
      name: string
      mode: 'append' | 'replace'
      tracks: PlaylistTrackInput[]
      req: number
    }
  | { t: 'remove'; itemId: string }
  | { t: 'playNext'; itemId: string }
  /** Host: one place up (-1) or down (1) in the queue. */
  | { t: 'move'; itemId: string; by: number }
  /** Host or TV: assign a song on stage or in the queue to another guest. */
  | { t: 'assign'; itemId: string; guestId: string }
  /** A played song back in the queue. */
  | { t: 'again'; itemId: string }
  /** These name their song, so that a late tap can't hit the next one. */
  | { t: 'skip'; itemId: string }
  | { t: 'pause'; itemId?: string }
  | { t: 'resume'; itemId?: string }
  | { t: 'ended'; itemId: string; score?: number; voice?: AfterVoice }
  | { t: 'failed'; itemId: string; code: number }
  /** Host or TV: whether the next song starts by itself after the end card. */
  | { t: 'autoAdvance'; on: boolean }
  /** Host or TV: hold the end card between two songs until Continue. */
  | { t: 'hold'; itemId?: string }
  /** Host or TV: leave the end card and move on to the next song. */
  | { t: 'continue'; itemId?: string }
  /** Host: show a played song's end card on the TV again, always held. */
  | { t: 'showPlayed'; itemId: string }
  /** Host or TV: put the scoreboard on the TV between two songs, or take it down. */
  | { t: 'scoreboard'; open: boolean }
  | { t: 'rename'; name: string }
  /** Host: another guest may run the party too. */
  | { t: 'makeHost'; guestId: string }
  | { t: 'end' }
  /** TV only: someone pressed OK, so songs play from here on. */
  | { t: 'ready' }
  /** TV only: whether its page is in the background. */
  | { t: 'behind'; is: boolean }
  /** The TV: whether YouTube plays anything there, and which video it refused
   * last. A host, or a singer whose video waits for it: try again. */
  | { t: 'videos'; play: boolean; itemId?: string }
  /** The TV or a host: the original singer on or off, and how loud. `id` is a
   * short TV-chosen token echoed back in state so the TV tells old from new. */
  | { t: 'original'; on?: boolean; level?: number; id?: string }
  /** Host or TV: switch the party's visual theme across TV and phones. */
  | { t: 'setTheme'; theme: PartyThemeId }
  /** Host or TV: set the TV stage layout for the whole party or this song. */
  | {
      t: 'layout'
      layout: StageLayout
      scope?: 'party' | 'song'
      itemId?: string
    }
  /** Host or TV: video lyrics mode, LRCLIB record id, timing shift, or a
   * one-shot tap on a line number for the TV to align. */
  | {
      t: 'videoLyrics'
      scope?: 'party' | 'song'
      itemId?: string
      mode?: VideoLyricsMode
      recordId?: number
      shiftMs?: number
      shiftBy?: -500 | 500
      align?: number
    }
  /** Host: transient custom LRC / lyrics text relayed directly to the TV in
   * memory (never stored in room state or Durable Object storage). */
  | { t: 'videoLyricsCustom'; itemId: string; text: string }
  /** TV only: nobody sings in this song, so it has no notes to follow. */
  | { t: 'noVocals'; itemId: string }
  /** TV only: it has the original singer of this song on stage, or of none. */
  | { t: 'originalHere'; itemId: string }
  /** TV only: where the song on stage stands, each time it starts, stops or
   * goes on. */
  | ({ t: 'songTime'; itemId: string } & SongTime)
  /** The phone songs this screen has: a TV to play, a phone to send. */
  | { t: 'have'; songIds: string[] }
  /** TV only: the singer's phone may send this song. `n` counts the TV's
   * tries, and the phone's `signal` brings it back: a phone that was in a
   * pocket may answer one that is over. With `relay`, the two have found no
   * direct way. */
  | { t: 'want'; itemId: string; n?: number; relay?: true }
  /** A singer's phone and the TV, finding each other for one song. */
  | { t: 'signal'; itemId: string; n?: number; sdp: string }
  /** The singer's phone as the microphone: its offer, or the TV's answer. `n`
   * is the offer's number, and comes back with the answer. `wait`, in ms from
   * the tap to the first offer, is for the TV's log. */
  | { t: 'voice'; itemId: string; n?: number; sdp: string; wait?: number }
  /** From the singer's phone: it and the TV find no direct way. */
  | { t: 'voiceRelay'; itemId: string }
  /** From the singer's phone, after the TV gave up on a song it sent. */
  | { t: 'retry'; itemId: string }
  /** From anybody but the singer: so many taps on "Cheer". */
  | { t: 'cheer'; itemId: string; n: number }
  /** TV only: one line of its player log. The room confirms one with a number. */
  | { t: 'log'; text: string; n?: number }

export type ServerMessage =
  | {
      t: 'welcome'
      role: 'tv' | 'guest'
      guestId: string | null
      /** The app's server, for a guest's songs in Drive. '' for none. */
      api: string
      /** To the TV: YouTube played nothing there when it was last heard of. */
      noVideos?: boolean
    }
  | { t: 'state'; s: PublicState }
  | { t: 'result'; req: number; ok: true; title: string }
  | { t: 'result'; req: number; ok: false; error: ErrorCode }
  | { t: 'error'; error: ErrorCode }
  /** To the singer's phone: the TV is ready for this song. With `servers`, the
   * two may meet over the relay. */
  | {
      t: 'want'
      itemId: string
      n?: number
      songId: string
      servers?: IceServer[]
    }
  /** To the TV that asked for the relay: its end of it, or null when there is
   * none, and the phone was not asked again. */
  | { t: 'relay'; itemId: string; n?: number; servers: IceServer[] | null }
  | { t: 'signal'; itemId: string; n?: number; sdp: string }
  | { t: 'voice'; itemId: string; n?: number; sdp: string; wait?: number }
  /** To the singer's phone that asked for the relay, null when there is none,
   * and to the TV before that phone's next offer. */
  | { t: 'voiceRelay'; itemId: string; servers: IceServer[] | null }
  | { t: 'retry'; itemId: string }
  /** To the TV: a guest cheers so many times, and what that comes to for them
   * and this song. */
  | {
      t: 'cheer'
      itemId: string
      guestId: string
      n: number
      total: number
    }
  /** To a TV page: the party is in this other one of the same browser now. */
  | { t: 'moved'; page: string }
  /** To the TV: the host tapped a line number on the active record to align timing. */
  | { t: 'videoLyricsAlign'; itemId: string; recordId: number; align: number }
  /** To the TV: transient custom LRC / lyrics text pasted by the host. */
  | { t: 'videoLyricsCustom'; itemId: string; text: string }
  /** TV player log lines, sent to host phones only. */
  | { t: 'log'; lines: LogLine[] }
  /** To the TV: the room has its log line with this number. */
  | { t: 'logged'; n: number }

/** Plain words for each error, shown on the phone. */
export const ERROR_TEXT: Record<ErrorCode, string> = {
  bad_message: 'Something went wrong. Reload the page.',
  not_joined: 'Still joining. Try again in a second.',
  party_full: 'This party is full.',
  queue_full: 'The queue is full. Add your song after a few have played.',
  guest_limit: `You have ${PARTY_LIMITS.maxWaitingPerGuest} songs waiting. Add another once one has played.`,
  duplicate: 'That song is already in the queue.',
  bad_link: 'That isn’t a YouTube link.',
  no_song: 'That song isn’t here any more. Reload the page.',
  song_too_big: 'That song is too long to send to the TV.',
  no_receiver: 'This TV can’t take songs from phones.',
  not_embeddable:
    'That video only plays on YouTube itself. Try another karaoke version.',
  not_found: 'Can’t find that video. It may be private or deleted.',
  not_allowed: 'Only the host can do that.',
  ended: 'This party has ended.',
  rate_limited: 'Too fast. Wait a moment and try again.',
  bad_token: 'This link no longer works. Scan the code on the TV again.',
}
