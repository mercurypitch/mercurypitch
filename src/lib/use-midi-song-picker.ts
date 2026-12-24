// ============================================================
// useMidiSongPicker — shared song-picker state + MIDI import flow
// Used by the guitar + piano (falling-notes) song pickers. The only
// feature-specific part is how MIDI notes are converted into the
// feature's note/load-data type, supplied via the converter callbacks.
// ============================================================

import type { Accessor } from 'solid-js'
import { createMemo, createSignal, onCleanup, onMount } from 'solid-js'
import { formatPlain } from '@/lib/i18n/format'
import { MIDI_PICKER_STATUS } from '@/lib/midi-picker-status.messages'
import type { MidiSongNote } from '@/lib/midi-song'
import { defaultScoreTrack, isPitchedMidiSongTrack, parseMidiSong, } from '@/lib/midi-song'
import { shownMelodyName } from '@/lib/saved-names'
import { getAllMelodies } from '@/stores/melody-store'
import type { SavedMidiSong } from '@/stores/saved-midi-songs-store'
import { deleteMidiSong, savedMidiSongs, saveMidiSong, updateMidiSongSelection, } from '@/stores/saved-midi-songs-store'
import type { MelodyData, MelodyItem } from '@/types'

/**
 * A store of the host's own for the songs that were imported there, as
 * Piano's projects are. The picker reads it each time its list opens.
 */
export interface HostSongs {
  list: () => Promise<SavedMidiSong[]>
  /** Delete one for good. The host says so itself where it could not. */
  remove: (song: SavedMidiSong) => Promise<void>
}

export interface MidiSongPickerOptions<T> {
  /** Current loaded song (from the controller), for re-scoring a track. */
  currentSong: () => SavedMidiSong | null
  /** Convert a library melody's items to the feature's note type. */
  fromMelodyItems: (items: MelodyItem[]) => T[]
  /** Convert the scored track's MIDI notes to the feature's note type. */
  fromScoreNotes: (notes: MidiSongNote[]) => T[]
  /** Convert a backing track's MIDI notes (tagged with its trackId). */
  fromBackingNotes: (notes: MidiSongNote[], trackId: string) => T[]
  /** Hand the loaded song off to the feature controller. */
  onSongLoaded: (
    items: T[],
    name: string,
    bpm: number,
    backingItems: T[],
    mutedIds: string[],
    songObj: SavedMidiSong | null,
  ) => void
  /**
   * Like onSongLoaded but for switching the scored track mid-song: the
   * controller should keep the playhead + transport (see changeScoreTrack).
   * Falls back to onSongLoaded when not provided.
   */
  onScoreTrackChange?: (
    items: T[],
    name: string,
    bpm: number,
    backingItems: T[],
    mutedIds: string[],
    songObj: SavedMidiSong | null,
  ) => void
  /**
   * The picker auto-loads the first library melody on mount. Pages remount on
   * every tab visit while their controller lives app-wide — return true when
   * the controller already holds content so the remount doesn't clobber it.
   */
  skipAutoLoad?: () => boolean
  /**
   * Optional intent-time importer for hosts with a canonical song store.
   * The callback owns parsing and persistence; its SavedMidiSong-shaped
   * result is an in-memory compatibility view and is never written to the
   * legacy localStorage catalogue by this picker.
   */
  prepareImportedMidi?: (
    file: File,
    options: { signal: AbortSignal },
  ) => Promise<SavedMidiSong | null>
  /**
   * Optional host-owned selection persistence. Canonical Piano hosts use this
   * for both project and migrated legacy songs; callers that omit it retain
   * the shared legacy localStorage behaviour.
   */
  persistMidiSelection?: (song: SavedMidiSong) => void | Promise<void>
  /** Songs the host keeps itself, for the list to offer beside the shared ones. */
  hostSongs?: HostSongs
}

export interface MidiSongPicker {
  selectedId: Accessor<string | null>
  setSelectedId: (id: string | null) => void
  importStatus: Accessor<string>
  isModalOpen: Accessor<boolean>
  setIsModalOpen: (open: boolean) => void
  trackModalSong: Accessor<SavedMidiSong | null>
  setTrackModalSong: (song: SavedMidiSong | null) => void
  pendingScoreId: Accessor<string>
  setPendingScoreId: (id: string) => void
  pendingBackingIds: Accessor<Set<string>>
  setPendingBackingIds: (ids: Set<string>) => void
  melodies: Accessor<MelodyData[]>
  /** Every song that was imported, the host's own and the shared ones. */
  importedSongs: Accessor<SavedMidiSong[]>
  currentMelodyName: Accessor<string>
  loadMelody: (id: string) => void
  loadSavedSong: (song: SavedMidiSong) => void
  deleteSong: (id: string) => void
  openTrackModal: (song: SavedMidiSong) => void
  applyTrackSelection: () => void
  selectScoreTrack: (trackId: string) => void
  importMidi: () => void
  /** Import a .mid/.midi File directly (drag-and-drop path). */
  importMidiFile: (file: File) => Promise<void>
}

/** Why it failed, in the error's own words, without the name of its class
 *  ("TypeError: "), which tells a player nothing. */
const reasonOf = (error: unknown): string =>
  error instanceof Error && error.message !== '' ? error.message : String(error)

export function useMidiSongPicker<T>(
  opts: MidiSongPickerOptions<T>,
): MidiSongPicker {
  const [selectedId, setSelectedId] = createSignal<string | null>(null)
  // The status line is kept as what says it, not as its words: it stands for
  // as long as its song does, and is read anew when the language changes.
  const [statusLine, setStatusLine] = createSignal<() => string>(() => '')
  const importStatus = (): string => statusLine()()
  const say = (line: () => string): void => {
    setStatusLine(() => line)
  }
  const [isModalOpen, setIsModalOpen] = createSignal(false)
  const [trackModalSong, setTrackModalSong] =
    createSignal<SavedMidiSong | null>(null)
  const [pendingScoreId, setPendingScoreId] = createSignal('')
  const [pendingBackingIds, setPendingBackingIds] = createSignal<Set<string>>(
    new Set(),
  )
  let injectedImportSequence = 0
  let activeInjectedImport:
    | { sequence: number; abortController: AbortController }
    | undefined

  const cancelInjectedImport = (): void => {
    activeInjectedImport?.abortController.abort()
    activeInjectedImport = undefined
  }

  onCleanup(cancelInjectedImport)

  const melodies = createMemo(() => {
    try {
      return getAllMelodies().filter((m) => m.items.length > 0)
    } catch {
      return []
    }
  })

  const [hostSongs, setHostSongs] = createSignal<SavedMidiSong[]>([])
  const importedSongs = createMemo(() =>
    hostSongs().length === 0
      ? savedMidiSongs()
      : [...hostSongs(), ...savedMidiSongs()].sort(
          (a, b) => b.importedAt - a.importedAt,
        ),
  )

  // The songs change under a read that has begun: one is imported, or
  // deleted. What such a read brings is older than the list, so it is dropped.
  let hostRead = 0
  const readHostSongs = async (): Promise<void> => {
    if (opts.hostSongs === undefined) return
    const read = ++hostRead
    try {
      const songs = await opts.hostSongs.list()
      if (read === hostRead) setHostSongs(songs)
    } catch {
      // The list goes on with what it had, and with the shared songs.
    }
  }

  const changeHostSongs = (
    change: (songs: SavedMidiSong[]) => SavedMidiSong[],
  ) => {
    hostRead += 1
    setHostSongs(change)
  }

  const openList = (open: boolean): void => {
    setIsModalOpen(open)
    if (open) void readHostSongs()
  }

  const currentMelodyName = createMemo(() => {
    const id = selectedId()
    if (id === null || id === '') return MIDI_PICKER_STATUS.selectSong
    const m = melodies().find((x) => x.id === id)
    if (m) return shownMelodyName(m.name)
    const s = importedSongs().find((x) => x.id === id)
    return s ? s.name : MIDI_PICKER_STATUS.selectSong
  })

  const loadMelody = (id: string) => {
    const melody = melodies().find((m) => m.id === id)
    if (!melody) return
    say(() => '')
    opts.onSongLoaded(
      opts.fromMelodyItems(melody.items),
      melody.name,
      melody.bpm,
      [],
      [],
      null,
    )
  }

  const loadSavedSong = (song: SavedMidiSong, isTrackChange = false) => {
    const remembered = song.tracks.find(
      (track) =>
        track.id === song.scoreTrackId && isPitchedMidiSongTrack(track),
    )
    const scoreTrack = remembered ?? defaultScoreTrack(song)
    if (scoreTrack === null) {
      setSelectedId(opts.currentSong()?.id ?? null)
      say(() => MIDI_PICKER_STATUS.drumsOnly({ song: song.name }))
      return
    }
    const backing: T[] = []
    for (const t of song.tracks) {
      if (t.id === scoreTrack.id || !isPitchedMidiSongTrack(t)) continue
      backing.push(...opts.fromBackingNotes(t.notes, t.id))
    }
    const mutedIds = song.tracks
      .filter(
        (t) => t.id !== scoreTrack.id && !song.backingTrackIds.includes(t.id),
      )
      .map((t) => t.id)
    setSelectedId(song.id)
    // A track switch preserves the playhead/transport; a fresh load resets.
    const handOff =
      isTrackChange && opts.onScoreTrackChange
        ? opts.onScoreTrackChange
        : opts.onSongLoaded
    handOff(
      opts.fromScoreNotes(scoreTrack.notes),
      song.name,
      song.bpm,
      backing,
      mutedIds,
      song,
    )
    say(() => {
      const names = { song: song.name, track: scoreTrack.name }
      const scored = { n: formatPlain(scoreTrack.noteCount) }
      return backing.length > 0
        ? MIDI_PICKER_STATUS.loadedWithBacking({
            ...names,
            notes: MIDI_PICKER_STATUS.scoredNotes(scoreTrack.noteCount, scored),
            backing: MIDI_PICKER_STATUS.backingNotes(backing.length, {
              n: formatPlain(backing.length),
            }),
          })
        : MIDI_PICKER_STATUS.loaded(scoreTrack.noteCount, {
            ...names,
            ...scored,
          })
    })
  }

  const deleteSong = (id: string) => {
    const hosted = hostSongs().find((song) => song.id === id)
    if (hosted === undefined) deleteMidiSong(id)
    else {
      changeHostSongs((songs) => songs.filter((song) => song.id !== id))
      // Read again whatever came of it: a song that is still there is back.
      void opts.hostSongs?.remove(hosted).then(readHostSongs, readHostSongs)
    }
    if (selectedId() === id) setSelectedId(null)
  }

  const openTrackModal = (song: SavedMidiSong) => {
    setPendingScoreId(song.scoreTrackId ?? '')
    setPendingBackingIds(new Set(song.backingTrackIds))
    setTrackModalSong(song)
  }

  const persistSongSelection = (song: SavedMidiSong): void => {
    if (hostSongs().some((kept) => kept.id === song.id)) {
      changeHostSongs((songs) =>
        songs.map((kept) => (kept.id === song.id ? song : kept)),
      )
    }
    const hostPersistence = opts.persistMidiSelection
    if (hostPersistence === undefined) {
      updateMidiSongSelection(song.id, song.scoreTrackId, song.backingTrackIds)
      return
    }
    const notSaved = (error: unknown): void => {
      say(() => MIDI_PICKER_STATUS.trackNotSaved({ reason: reasonOf(error) }))
    }
    try {
      void Promise.resolve(hostPersistence(song)).catch(notSaved)
    } catch (error) {
      notSaved(error)
    }
  }

  const applyTrackSelection = () => {
    const song = trackModalSong()
    if (!song) return
    const scoreId = pendingScoreId()
    const scoreTrack = song.tracks.find(
      (track) => track.id === scoreId && isPitchedMidiSongTrack(track),
    )
    if (scoreTrack === undefined) {
      say(() => MIDI_PICKER_STATUS.choosePitched)
      return
    }
    const backingIds = [...pendingBackingIds()].filter((id) => id !== scoreId)
    const updated: SavedMidiSong = {
      ...song,
      scoreTrackId: scoreId,
      backingTrackIds: backingIds,
    }
    persistSongSelection(updated)
    setTrackModalSong(null)
    setIsModalOpen(false)
    loadSavedSong(updated, true)
  }

  const selectScoreTrack = (trackId: string) => {
    const song = opts.currentSong()
    if (!song || song.scoreTrackId === trackId) return
    const nextScore = song.tracks.find(
      (track) => track.id === trackId && isPitchedMidiSongTrack(track),
    )
    if (nextScore === undefined) {
      say(() => MIDI_PICKER_STATUS.drumsNotScored)
      return
    }

    const oldScoreId = song.scoreTrackId
    const newBacking = new Set(song.backingTrackIds)
    if (oldScoreId !== null) newBacking.add(oldScoreId)
    newBacking.delete(trackId)

    const backingTrackIds = [...newBacking]
    const updated: SavedMidiSong = {
      ...song,
      scoreTrackId: trackId,
      backingTrackIds,
    }
    persistSongSelection(updated)
    loadSavedSong(updated, true)
  }

  const importMidiFile = async (file: File) => {
    const injectedPreparer = opts.prepareImportedMidi
    let injectedImport:
      | { sequence: number; abortController: AbortController }
      | undefined

    if (injectedPreparer !== undefined) {
      cancelInjectedImport()
      injectedImport = {
        sequence: ++injectedImportSequence,
        abortController: new AbortController(),
      }
      activeInjectedImport = injectedImport
    }

    const isCurrentInjectedImport = (): boolean =>
      injectedImport === undefined ||
      (activeInjectedImport?.sequence === injectedImport.sequence &&
        !injectedImport.abortController.signal.aborted)

    try {
      say(() => MIDI_PICKER_STATUS.parsing)
      let saved: SavedMidiSong | null

      if (injectedPreparer !== undefined && injectedImport !== undefined) {
        saved = await injectedPreparer(file, {
          signal: injectedImport.abortController.signal,
        })
      } else {
        const buffer = await file.arrayBuffer()
        const data = new Uint8Array(buffer)
        const song = parseMidiSong(data)

        if (!song) {
          say(() => MIDI_PICKER_STATUS.noNotes)
          return
        }

        const name = file.name.replace(/\.(mid|midi)$/i, '')
        const score = defaultScoreTrack(song)
        const backingIds = song.tracks
          .filter((t) => t.id !== score?.id)
          .map((t) => t.id)
        saved = saveMidiSong(name, song, score?.id ?? null, backingIds)
      }

      if (!isCurrentInjectedImport()) return
      if (saved === null) {
        say(() => MIDI_PICKER_STATUS.noNotes)
        return
      }
      const imported = saved
      if (opts.hostSongs !== undefined) {
        changeHostSongs((songs) => [
          imported,
          ...songs.filter((song) => song.id !== imported.id),
        ])
      }

      if (saved.scoreTrackId === null) {
        loadSavedSong(saved)
      } else if (saved.tracks.length > 1) {
        // Let the user pick which track to practice before loading
        openTrackModal(saved)
      } else {
        loadSavedSong(saved)
      }
    } catch (err) {
      if (!isCurrentInjectedImport()) return
      say(() => MIDI_PICKER_STATUS.importFailed({ reason: reasonOf(err) }))
    } finally {
      if (
        injectedImport !== undefined &&
        activeInjectedImport?.sequence === injectedImport.sequence
      ) {
        activeInjectedImport = undefined
      }
    }
  }

  const importMidi = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.mid,.midi'
    input.onchange = () => {
      const file = input.files?.[0]
      if (!file) return
      void importMidiFile(file)
    }
    input.click()
  }

  onMount(() => {
    if (opts.skipAutoLoad?.() === true) {
      // Keep the picker's selection in sync with the already-loaded song so
      // the select modal highlights the right entry.
      const song = opts.currentSong()
      if (song) setSelectedId(song.id)
      return
    }
    const list = melodies()
    if (list.length > 0) {
      setSelectedId(list[0].id)
      loadMelody(list[0].id)
    }
  })

  return {
    selectedId,
    setSelectedId,
    importStatus,
    isModalOpen,
    setIsModalOpen: openList,
    trackModalSong,
    setTrackModalSong,
    pendingScoreId,
    setPendingScoreId,
    pendingBackingIds,
    setPendingBackingIds,
    melodies,
    importedSongs,
    currentMelodyName,
    loadMelody,
    loadSavedSong,
    deleteSong,
    openTrackModal,
    applyTrackSelection,
    selectScoreTrack,
    importMidi,
    importMidiFile,
  }
}
