// ============================================================
// Find a song by singing it, in the Karaoke room
// ============================================================
//
// The web's Mercury Sing listens for every separated song and opens Karaoke
// Night by its address (mercury-sing-host.ts). The room's listens for the
// room's own library, the singer's songs and the examples, and cues the song
// on its own stage where the singer has got to (the engine's launch math).
//
// A song is fingerprinted from the notes it already keeps, its saved
// analysis (an example ships its own, bundled-notes.ts), never by decoding
// its vocal: the phone cannot afford a whole stem in memory (audit K1). A
// song with no notes yet is listed and opens from the top when tapped, and
// is matched once it has some. The room reads them itself while it rests
// (karaoke-notes-reader.ts): for a song just separated, and once the sheet
// has been opened, for every song. So the sheet's open is remembered, and
// the room reads nothing while the sheet holds the mic; a song read while
// the sheet is quiet is found once it listens again. Under a song it cannot
// find yet, the sheet says why in the room's words (`notReadyWords`), from
// what the room's reader knows of it, why the room is not reading now, and
// what this listening's fingerprinting found: it never promises a read the
// room will not make.

import type { Accessor } from 'solid-js'
import { createSignal, untrack } from 'solid-js'
import { loadPitchAnalysisFromDb } from '@/db/services/session-pitch-analysis-service'
import type { MercurySingCandidateView, MercurySingHost, MercurySingLibraryEntry, MercurySingStatus, } from '@/features/mercury-sing/mercury-sing-engine'
import { formatHundredths } from '@/lib/i18n/format'
import { showNotification } from '@/stores/notifications-store'
import { KARAOKE_FIND } from './karaoke-find.messages'
import type { KaraokeNotesState, NotesFailure, NotesHold, } from './karaoke-notes-reader'
import { markFindOpened } from './karaoke-notes-wanted'
import type { RoomSong } from './karaoke-room-library'

// The room meets Mercury Sing here, by its types, and in the listening
// (KaraokeFindListening.tsx), which creates the engine and is loaded only
// when the sheet first opens.
export type {
  MercurySingCandidateView,
  MercurySingHost,
  MercurySingLibraryEntry,
  MercurySingStatus,
}

/** What the sheet says under its title, by the engine's state. */
export const FIND_STATUS: Record<MercurySingStatus, string> = {
  get starting() {
    return KARAOKE_FIND.starting
  },
  get listening() {
    return KARAOKE_FIND.listening
  },
  get quiet() {
    return KARAOKE_FIND.quiet
  },
  get 'mic-denied'() {
    return KARAOKE_FIND.micDenied
  },
  get 'no-library'() {
    return KARAOKE_FIND.noSongs
  },
  get launching() {
    return KARAOKE_FIND.joining
  },
}

/**
 * Whether the listening holds the mic, or is about to: from its start until
 * the singing stops, the mic is refused, or there is nothing to listen for.
 */
export function holdsMic(status: MercurySingStatus): boolean {
  return (
    status === 'starting' || status === 'listening' || status === 'launching'
  )
}

/**
 * What a listening's fingerprinting found of a song it could not
 * fingerprint: no record of its notes, or one too thin to fingerprint.
 */
export type FingerprintMiss = 'no-notes' | 'too-few'

/** What the listening knows, for the words under a song. */
export interface ListeningNow {
  /** The engine is still fingerprinting songs for this listening. */
  readonly fingerprinting: boolean
  /** What this listening found of the song; null before it has looked. */
  readonly miss: FingerprintMiss | null
  /** Why the room is not reading songs' notes now (karaoke-notes-reader). */
  readonly hold: NotesHold | null
}

/** Each failed read, as the sheet says it. */
function failedWords(why: NotesFailure): string {
  switch (why) {
    case 'too-long':
      return KARAOKE_FIND.tooLong
    case 'no-notes':
      return KARAOKE_FIND.noSinging
    // The stage reads it, decoded whole where it fits, when its notes go on.
    case 'no-stream':
      return KARAOKE_FIND.turnNotesOn
    case 'no-vocal':
    case 'unreadable':
      return KARAOKE_FIND.unreadable
  }
}

/**
 * A song the room will read, by why it is not reading now: each hold but
 * these ends by itself, so the read is on its way.
 */
function waitingWords(hold: NotesHold | null): string {
  switch (hold) {
    case 'find':
      return KARAOKE_FIND.readyAfterSinging
    case 'capture':
      return KARAOKE_FIND.readyAfterMic
    case 'playing':
      return KARAOKE_FIND.readyAfterSong
    default:
      return KARAOKE_FIND.willReady
  }
}

/**
 * What the sheet says under a song it cannot find yet, by what the room
 * knows of its notes (karaoke-notes-reader.ts) and what the listening knows
 * of it. A song with notes being fingerprinted is getting ready, never one
 * to turn the notes on for, and no song is promised a read the room will
 * not make.
 */
export function notReadyWords(
  notes: KaraokeNotesState,
  now: ListeningNow,
): string {
  if (notes.kind === 'reading') {
    return KARAOKE_FIND.readying({ percent: formatHundredths(notes.percent) })
  }
  if (notes.kind === 'failed') return failedWords(notes.why)
  // Its notes are there and too few: the room reads it no more.
  if (now.miss === 'too-few') return KARAOKE_FIND.noSinging
  // Not looked at yet by this listening: its notes may be there.
  if (now.fingerprinting && now.miss === null) {
    return notes.kind === 'idle' ? KARAOKE_FIND.looking : KARAOKE_FIND.willReady
  }
  if (notes.kind === 'waiting') return waitingWords(now.hold)
  if (notes.kind === 'idle') return KARAOKE_FIND.turnNotesOn
  // Read, or its notes kept, after this listening looked: the next finds it.
  return KARAOKE_FIND.readyNext
}

export interface RoomFindInput {
  /** The room's library as it is now. */
  readonly songs: () => readonly RoomSong[]
  /** Resolves once the bundled examples are in, with their notes. */
  readonly seeded: () => Promise<void>
  /** Cue the song on the stage, playing from `startAtSec`. */
  readonly cue: (sessionId: string, startAtSec: number) => void
  /** A listening begins: what the last one found is let go of. */
  readonly listening?: () => void
  /** What a listening found of a song it could not fingerprint; null once it could. */
  readonly missed?: (sessionId: string, miss: FingerprintMiss | null) => void
}

export function roomFindHost(input: RoomFindInput): MercurySingHost {
  return {
    // After the seed, so an example is listed with its notes there to
    // fingerprint. The room cues nothing before it either, so this is a
    // guard: a sheet opened earlier would list them unfindable.
    songs: async () => {
      await input.seeded().catch(() => undefined)
      input.listening?.()
      // The sheet lists them for as long as it listens, so a name is read
      // off its song each time: one without a name is called so in the
      // language the app is in (karaoke-room-library.ts).
      return input.songs().map((song) => ({
        sessionId: song.sessionId,
        get name() {
          return song.title
        },
      }))
    },
    fingerprint: async (song) => {
      const saved = await loadPitchAnalysisFromDb(song.sessionId)
      if (saved === null) {
        input.missed?.(song.sessionId, 'no-notes')
        return null
      }
      // Loaded with the listening, not with the room.
      const { fingerprintFromNotes } =
        await import('@/lib/shazam/stem-fingerprinter')
      const fp = fingerprintFromNotes(saved.mergedNotes, {
        sessionId: song.sessionId,
        originalFileName: song.name,
      })
      const usable = !('reason' in fp)
      input.missed?.(song.sessionId, usable ? null : 'too-few')
      return usable ? fp : null
    },
    launch: (song, startAtSec) => input.cue(song.sessionId, startAtSec),
  }
}

export interface RoomFindDeps {
  /** The room's library as it is now. */
  readonly songs: () => readonly RoomSong[]
  /** Resolves once the bundled examples are in, with their notes. */
  readonly seeded: () => Promise<void>
  /** Before the sheet opens: what is over the stage closes, its song stops. */
  readonly clearStage: () => void
  /** A song found, played on the stage from `startAtSec`. */
  readonly play: (song: RoomSong, startAtSec: number) => void
}

/** The room's Find by singing: whether its sheet is open, and its host. */
export interface RoomFind {
  readonly isOpen: Accessor<boolean>
  readonly open: () => void
  /** Closes the sheet; true when it was open, for Back. */
  readonly close: () => boolean
  readonly host: MercurySingHost
  /** The sheet is open and its listening holds the mic, or is about to. */
  readonly listening: Accessor<boolean>
  /** The listening saying whether it holds the mic (`holdsMic`). */
  readonly heldMic: (held: boolean) => void
  /** What the latest listening found of a song it could not fingerprint. */
  readonly missOf: (sessionId: string) => FingerprintMiss | null
}

/**
 * Find by singing, from the Songs sheet. The song on the stage stops before
 * the sheet opens, or its own sound would be matched and the sheet wants
 * the mic; one still loading must not start under it (the stage's autoPlay
 * is off while it is open). A song found is played where the singer has
 * got to.
 */
export function createRoomFind(deps: RoomFindDeps): RoomFind {
  const [isOpen, setOpen] = createSignal(false)
  // Held from the open: the listening is loaded and opens the mic after it.
  const [micHeld, setMicHeld] = createSignal(true)
  const [misses, setMisses] = createSignal<
    Readonly<Record<string, FingerprintMiss>>
  >({})
  const close = (): boolean => {
    if (!isOpen()) return false
    setOpen(false)
    return true
  }
  const host = roomFindHost({
    songs: deps.songs,
    seeded: deps.seeded,
    listening: () => setMisses({}),
    missed: (sessionId, miss) => {
      setMisses((now) => {
        const next = { ...now }
        if (miss === null) delete next[sessionId]
        else next[sessionId] = miss
        return next
      })
    },
    cue: (sessionId, startAtSec) => {
      setOpen(false)
      const song = untrack(deps.songs).find(
        (row) => row.sessionId === sessionId,
      )
      if (song === undefined) {
        showNotification(KARAOKE_FIND.songGone, 'info')
        return
      }
      deps.play(song, startAtSec)
    },
  })
  const open = (): void => {
    deps.clearStage()
    // From now on the room reads every song's notes at rest, the examples
    // among them, so each can be found by singing (karaoke-notes-wanted.ts).
    markFindOpened()
    setMicHeld(true)
    setOpen(true)
  }
  return {
    isOpen,
    open,
    close,
    host,
    listening: () => isOpen() && micHeld(),
    heldMic: setMicHeld,
    missOf: (sessionId) => misses()[sessionId] ?? null,
  }
}
