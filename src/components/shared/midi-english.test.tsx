// ============================================================
// The MIDI song pickers and the track dock in English, word for word
// ============================================================
//
// What the Piano and Guitar rooms' song bar, its song list and its track
// picker build with values, rendered with sample values and held to their
// whole English: a song's tracks, notes and tempo, a melody's notes, tempo
// and key, a track's instrument and count (a drum track's hits), the track
// picker's heading and legend, and a track's name in the dock's tooltip.
// Written before the English moved into messages, and left as it was by the
// move. "1 notes" is the English as it stands; a move keeps it.

import { render } from '@solidjs/testing-library'
import { createSignal } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { MidiSongTrack } from '@/lib/midi-song'
import type { MidiSongPicker } from '@/lib/use-midi-song-picker'
import type { SavedMidiSong } from '@/stores/saved-midi-songs-store'
import type { MelodyData } from '@/types'
import { MidiSongSelectModal } from './MidiSongSelectModal'
import { MidiTrackPickerModal } from './MidiTrackPickerModal'
import { MidiSongStatusBar } from './status-bar/MidiSongStatusBar'

const track = (
  id: string,
  name: string,
  noteCount: number,
  kind: 'pitched' | 'percussion' = 'pitched',
): MidiSongTrack =>
  ({
    id,
    name,
    kind,
    instrumentName: kind === 'percussion' ? 'Standard Kit' : 'Flute',
    noteCount,
  }) as unknown as MidiSongTrack

const song = (
  id: string,
  name: string,
  bpm: number,
  tracks: MidiSongTrack[],
): SavedMidiSong => ({
  id,
  name,
  bpm,
  tracks,
  scoreTrackId: tracks[0]?.id ?? null,
  backingTrackIds: [],
  importedAt: 0,
})

const melody = (id: string, notes: number, bpm: number, key: string) =>
  ({
    id,
    name: `Melody ${id}`,
    bpm,
    key,
    scaleType: 'major',
    items: Array.from({ length: notes }, () => ({})),
  }) as unknown as MelodyData

let cleanup: (() => void) | null = null

afterEach(() => {
  cleanup?.()
  cleanup = null
})

describe('the song list, word for word', () => {
  it("says a song's tracks, notes and tempo, and a melody's notes, tempo and key", () => {
    const view = render(() => (
      <MidiSongSelectModal
        prefix="fn"
        melodies={() => [melody('m1', 12, 100, 'C'), melody('m2', 1, 72, 'F#')]}
        savedSongs={() => [
          song('a', 'Canon', 96, [
            track('a1', 'Melody', 100),
            track('a2', 'Strings', 200),
            track('a3', 'Bass', 150),
          ]),
          song('b', 'Solo', 120, [track('b1', 'Lead', 1)]),
        ]}
        selectedId={() => null}
        onClose={() => {}}
        onPickMelody={() => {}}
        onPickSaved={() => {}}
        onOpenTracks={() => {}}
        onDeleteSaved={() => {}}
      />
    ))
    cleanup = view.unmount

    expect(
      [...view.container.querySelectorAll('.fn-item-meta')].map(
        (meta) => meta.textContent,
      ),
    ).toEqual([
      '3 tracks · 450 notes · 96 BPM',
      '1 track · 1 notes · 120 BPM',
      '12 notes · 100 BPM · C',
      '1 notes · 72 BPM · F#',
    ])
    expect(view.container.querySelector('h3')?.textContent).toBe(
      'Select a Song',
    )
  })
})

/** The picker's legend, line by line: the block after its header. */
const legendOf = (container: HTMLElement): (string | null)[] =>
  [
    ...(container.querySelector('h3')?.parentElement?.nextElementSibling
      ?.children ?? []),
  ].map((line) => line.textContent)

describe('the track picker, word for word', () => {
  const picker = (options: { hideBacking?: boolean; scoreHint?: string }) =>
    render(() => (
      <MidiTrackPickerModal
        song={() =>
          song('a', 'Canon in D', 96, [
            track('a1', 'Melody', 1),
            track('a2', 'Strings', 240),
            track('a3', 'Kit', 64, 'percussion'),
          ])
        }
        prefix="gp"
        radioName="score-track"
        pendingScoreId={() => 'a1'}
        setPendingScoreId={() => undefined}
        pendingBackingIds={() => new Set<string>()}
        setPendingBackingIds={() => undefined}
        onApply={() => undefined}
        onClose={() => undefined}
        hideBacking={options.hideBacking}
        scoreHint={options.scoreHint}
      />
    ))

  it('heads with the song, explains Score and Hear, and counts each track', () => {
    const view = picker({})
    cleanup = view.unmount

    expect(view.container.querySelector('h3')?.textContent).toBe(
      'Choose Tracks: Canon in D',
    )
    expect(legendOf(view.container)).toEqual([
      'Score: the track you play against (falling notes)',
      'Hear: played as backing audio',
    ])
    expect(
      [...view.container.querySelectorAll('label')].map(
        (label) => label.textContent,
      ),
    ).toEqual(['Score', 'Hear', 'Score', 'Hear', 'Drums', 'Preserved'])
    expect(
      [...view.container.querySelectorAll('input[type="radio"]')].map(
        (radio) =>
          radio.parentElement?.parentElement?.lastElementChild?.lastElementChild
            ?.textContent,
      ),
    ).toEqual([
      'Flute · 1 notes',
      'Flute · 240 notes',
      'Standard Kit · 64 hits',
    ])
  })

  it('explains Score for a room that sings, or in the words a room hands it', () => {
    const sung = picker({ hideBacking: true })
    const sungLegend = legendOf(sung.container)
    sung.unmount()
    const handed = picker({ scoreHint: 'the line the Piano lights up' })
    cleanup = handed.unmount

    expect(sungLegend).toEqual(['Score: the track you sing against'])
    expect(legendOf(handed.container)).toEqual([
      'Score: the line the Piano lights up',
      'Hear: played as backing audio',
    ])
  })
})

describe("the track dock's tooltips, word for word", () => {
  it('name a track by its name in the one that scores it', () => {
    const [modalOpen, setModalOpen] = createSignal(false)
    const [trackSong, setTrackSong] = createSignal<SavedMidiSong | null>(null)
    const fake = {
      selectedId: () => null,
      setSelectedId: vi.fn(),
      importStatus: () => '',
      isModalOpen: modalOpen,
      setIsModalOpen: setModalOpen,
      trackModalSong: trackSong,
      setTrackModalSong: setTrackSong,
      currentMelodyName: () => 'Canon',
      importMidi: vi.fn(),
      selectScoreTrack: vi.fn(),
      melodies: () => [],
      loadMelody: vi.fn(),
      loadSavedSong: vi.fn(),
      openTrackModal: vi.fn(),
      deleteSong: vi.fn(),
      pendingScoreId: () => '',
      setPendingScoreId: vi.fn(),
      pendingBackingIds: () => new Set<string>(),
      setPendingBackingIds: vi.fn(),
      applyTrackSelection: vi.fn(),
    } as unknown as MidiSongPicker
    const current = song('a', 'Canon', 96, [
      track('a1', 'Melody', 100),
      track('a2', 'Strings', 200),
      track('a3', 'Kit', 64, 'percussion'),
    ])
    const view = render(() => (
      <MidiSongStatusBar
        picker={fake}
        prefix="fn"
        currentSong={() => current}
        mutedTrackIds={() => new Set(['a2'])}
        onToggleMute={() => {}}
        visibleTrackIds={() => new Set(['a1'])}
        onToggleVisibility={() => {}}
        playheadBeat={() => 0}
        totalBeats={() => 0}
        songBpm={() => 96}
        onSeek={() => {}}
        songName={() => 'Canon'}
        isPlaying={() => false}
      />
    ))
    cleanup = view.unmount
    view.container
      .querySelector<HTMLButtonElement>('[data-testid="fn-tracks-toggle"]')
      ?.click()

    expect(
      [
        ...view.container.querySelectorAll(
          '[data-testid="fn-track-dock"] button[title]',
        ),
      ].map((button) => button.getAttribute('title')),
    ).toEqual([
      'Currently playing/scored',
      'Scored track is always visible',
      'Scored track audio cannot be muted',
      'Set "Strings" as scored track',
      'Show track notes',
      'Unmute track audio',
      'Drum track preserved; this pitch view cannot score it',
      'Drum hits are preserved outside this pitch view',
      'Drum playback is not available in this pitch view',
    ])
  })
})
