// ============================================================
// The songs a room keeps itself, in the song picker's list
// ============================================================
//
// Piano keeps what is imported there in a store of its own. The list read the
// shared store alone, so such a song played once, as it came in, and was not
// in the list again. The room here is a store in memory.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { SavedMidiSong } from '@/stores/saved-midi-songs-store'
import { deleteMidiSong, savedMidiSongs, saveMidiSong, } from '@/stores/saved-midi-songs-store'
import type { MidiSongPicker } from './use-midi-song-picker'
import { pickerWith, pitched, songOf } from './use-midi-song-picker.fixture'

/** A song of two tracks, imported at `importedAt`. */
const song = (name: string, importedAt: number): SavedMidiSong => ({
  ...songOf(name, [pitched('lead', 'Lead', 2), pitched('bass', 'Bass', 1)]),
  importedAt,
})

/** A song in the store the rooms share, saved at `importedAt`. */
function share(name: string, importedAt: number): void {
  vi.spyOn(Date, 'now').mockReturnValue(importedAt)
  saveMidiSong(name, { bpm: 96, tracks: song(name, 0).tracks }, 'lead', [])
  vi.mocked(Date.now).mockRestore()
}

/** A room that keeps `songs`. It deletes one unless `holds` says it cannot. */
function roomOf(songs: SavedMidiSong[], holds = false) {
  let kept = songs
  return {
    list: vi.fn(async () => Promise.resolve(kept)),
    remove: vi.fn(async (gone: SavedMidiSong) => {
      if (!holds) kept = kept.filter((each) => each.id !== gone.id)
      return Promise.resolve()
    }),
  }
}

let end: () => void = () => undefined

function pickerIn(over: Parameters<typeof pickerWith>[0] = {}): MidiSongPicker {
  const { picker, dispose } = pickerWith(over)
  end = dispose
  return picker
}

const names = (picker: MidiSongPicker): string[] =>
  picker.importedSongs().map((each) => each.name)

/** Lets what the room was asked for come back. */
const settled = async (): Promise<void> => {
  for (let turn = 0; turn < 5; turn += 1) await Promise.resolve()
}

const forgetShared = (): void => {
  for (const each of savedMidiSongs()) deleteMidiSong(each.id)
}

beforeEach(forgetShared)
afterEach(() => {
  end()
  forgetShared()
})

describe("a room's own songs in the list", () => {
  it('are there with the shared ones once it opens, the newest first', async () => {
    share('From the Guitar', 20)
    const picker = pickerIn({
      hostSongs: roomOf([song('Last week', 30), song('Last year', 10)]),
    })
    expect(names(picker)).toEqual(['From the Guitar'])

    picker.setIsModalOpen(true)
    await settled()

    expect(names(picker)).toEqual(['Last week', 'From the Guitar', 'Last year'])
  })

  it('has a song as soon as it is imported, and one imported twice once', async () => {
    const picker = pickerIn({
      hostSongs: roomOf([]),
      prepareImportedMidi: async (file) =>
        Promise.resolve(song(file.name.replace('.mid', ''), 40)),
    })

    await picker.importMidiFile(new File([], 'Canon.mid'))
    await picker.importMidiFile(new File([], 'Gigue.mid'))
    await picker.importMidiFile(new File([], 'Canon.mid'))

    expect(names(picker)).toEqual(['Canon', 'Gigue'])
    expect(savedMidiSongs()).toEqual([])
  })

  it('deletes each where it is kept', async () => {
    share('From the Guitar', 20)
    const room = roomOf([song('Canon', 30)])
    const picker = pickerIn({ hostSongs: room })
    picker.setIsModalOpen(true)
    await settled()

    picker.deleteSong('Canon')
    await settled()
    expect(names(picker)).toEqual(['From the Guitar'])
    expect(room.remove.mock.calls.map(([gone]) => gone.name)).toEqual(['Canon'])
    expect(savedMidiSongs().map((each) => each.name)).toEqual([
      'From the Guitar',
    ])

    picker.deleteSong(savedMidiSongs()[0].id)
    expect(names(picker)).toEqual([])
    expect(room.remove).toHaveBeenCalledOnce()
  })

  it('takes a song off at once, and has it back where it could not be deleted', async () => {
    const picker = pickerIn({ hostSongs: roomOf([song('Canon', 30)], true) })
    picker.setIsModalOpen(true)
    await settled()

    picker.deleteSong('Canon')
    expect(names(picker)).toEqual([])
    await settled()

    expect(names(picker)).toEqual(['Canon'])
  })

  it('has the tracks the player chose for one', async () => {
    const persistMidiSelection = vi.fn()
    const picker = pickerIn({
      hostSongs: roomOf([song('Canon', 30)]),
      persistMidiSelection,
    })
    picker.setIsModalOpen(true)
    await settled()

    picker.openTrackModal(picker.importedSongs()[0])
    picker.setPendingScoreId('bass')
    picker.applyTrackSelection()

    expect(picker.importedSongs()[0].scoreTrackId).toBe('bass')
    expect(persistMidiSelection.mock.calls[0][0]).toMatchObject({
      id: 'Canon',
      scoreTrackId: 'bass',
    })
  })

  it('is not undone by a read that began before the song was deleted', async () => {
    const answers: Array<(songs: SavedMidiSong[]) => void> = []
    const picker = pickerIn({
      hostSongs: {
        list: async () =>
          new Promise<SavedMidiSong[]>((resolve) => answers.push(resolve)),
        remove: async () => Promise.resolve(),
      },
    })
    const both = [song('Canon', 30), song('Gigue', 20)]
    picker.setIsModalOpen(true)
    answers[0](both)
    await settled()
    picker.setIsModalOpen(true)

    picker.deleteSong('Canon')
    answers[1](both)
    await settled()

    expect(names(picker)).toEqual(['Gigue'])
  })

  it('leaves the shared ones where they cannot be read', async () => {
    share('From the Guitar', 20)
    const picker = pickerIn({
      hostSongs: {
        list: async () => Promise.reject(new Error('The disk did not answer.')),
        remove: async () => Promise.resolve(),
      },
    })

    picker.setIsModalOpen(true)
    await settled()

    expect(names(picker)).toEqual(['From the Guitar'])
  })
})
