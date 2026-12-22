// ============================================================
// The MIDI song picker's status line in English, word for word
// ============================================================
//
// What the song picker says under the song bar of the Piano, Guitar and Sing
// rooms as a file is read, a song loads or a choice does not hold, held to
// its whole English: a song with and without backing notes, one that is all
// drums, a file with no notes in it, a file that could not be read and a
// choice that could not be saved, each with the reason as it arrives. And
// the song's name while no song is chosen. Written before the English moved
// into messages, and left as it was by the move. "1 notes" is the English
// as it stands; a move keeps it.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { MidiSongPicker, MidiSongPickerOptions, } from './use-midi-song-picker'
import { DRUMS, pickerWith, pitched, songOf, } from './use-midi-song-picker.fixture'

const FILE = new File([], 'canon.mid')

let dispose: (() => void) | null = null

/** A picker that is taken down after the test. */
function open(
  over: Partial<MidiSongPickerOptions<unknown>> = {},
): MidiSongPicker {
  const opened = pickerWith(over)
  dispose = opened.dispose
  return opened.picker
}

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  dispose?.()
  dispose = null
})

describe("the song picker's status line", () => {
  it('says nothing before a song is asked for, and asks for one by its name', () => {
    const picker = open()

    expect([picker.importStatus(), picker.currentMelodyName()]).toEqual([
      '',
      'Select a song...',
    ])
  })

  it('asks for a song again once the one it named is gone', () => {
    const picker = open()

    picker.setSelectedId('a song that was removed')

    expect(picker.currentMelodyName()).toBe('Select a song...')
  })

  it('says a file is being read', () => {
    const picker = open({
      prepareImportedMidi: () => new Promise(() => undefined),
    })

    void picker.importMidiFile(FILE)

    expect(picker.importStatus()).toBe('Parsing...')
  })

  it('names the song, the track it scores and its notes', () => {
    const picker = open()
    const said = [1, 240].map((notes) => {
      picker.loadSavedSong(
        songOf('Canon in D', [pitched('a', 'Melody', notes)]),
      )
      return picker.importStatus()
    })

    expect(said).toEqual([
      'Loaded: Canon in D, scoring "Melody" (1 notes)',
      'Loaded: Canon in D, scoring "Melody" (240 notes)',
    ])
  })

  it('counts the notes of the tracks that play along', () => {
    const picker = open()
    const said = [1, 64].map((notes) => {
      picker.loadSavedSong(
        songOf('Canon in D', [
          pitched('a', 'Melody', 240),
          pitched('b', 'Strings', notes),
          DRUMS,
        ]),
      )
      return picker.importStatus()
    })

    expect(said).toEqual([
      'Loaded: Canon in D, scoring "Melody" (240 notes) + 1 backing notes',
      'Loaded: Canon in D, scoring "Melody" (240 notes) + 64 backing notes',
    ])
  })

  it('says a song of drums alone is kept, and not played', () => {
    const picker = open()

    picker.loadSavedSong(songOf('Drum Study', [DRUMS]))

    expect(picker.importStatus()).toBe(
      'Imported: Drum Study. Drum parts are preserved, but this pitch view cannot play them',
    )
  })

  it("says a file has no notes, read by the page or by the picker's own reader", async () => {
    const read = open({
      prepareImportedMidi: async () => Promise.resolve(null),
    })
    await read.importMidiFile(FILE)
    const byPage = read.importStatus()
    dispose?.()
    const own = open()
    await own.importMidiFile({
      name: 'empty.mid',
      arrayBuffer: async () => Promise.resolve(new ArrayBuffer(0)),
    } as File)

    expect([byPage, own.importStatus()]).toEqual([
      'No notes found in MIDI file',
      'No notes found in MIDI file',
    ])
  })

  it('says why a file could not be read, as the reason arrives', async () => {
    const said: string[] = []
    for (const reason of [
      new Error('The Piano project could not be saved on this device.'),
      new TypeError('MIDI PPQ must be greater than zero.'),
    ]) {
      const picker = open({
        prepareImportedMidi: async () => Promise.reject(reason),
      })
      await picker.importMidiFile(FILE)
      said.push(picker.importStatus())
      dispose?.()
    }

    expect(said).toEqual([
      'Import failed: Error: The Piano project could not be saved on this device.',
      'Import failed: TypeError: MIDI PPQ must be greater than zero.',
    ])
  })

  it('says why a choice of tracks was not saved, at once or a while after', async () => {
    const song = songOf('Canon in D', [
      pitched('a', 'Melody', 240),
      pitched('b', 'Strings', 64),
    ])
    const why = new Error(
      'The Piano project could not be saved on this device.',
    )
    // Said at once, then written over by the song that loads.
    const said: string[] = []
    const atOnce = open({
      currentSong: () => song,
      persistMidiSelection: () => {
        throw why
      },
      onScoreTrackChange: () => {
        said.push(atOnce.importStatus())
      },
    })
    atOnce.selectScoreTrack('b')
    dispose?.()

    const later = open({
      currentSong: () => song,
      persistMidiSelection: async () => Promise.reject(why),
    })
    later.selectScoreTrack('b')
    await vi.waitFor(() => {
      expect(later.importStatus()).not.toMatch(/^Loaded/u)
    })

    expect([...said, later.importStatus()]).toEqual([
      'Track choice not saved: Error: The Piano project could not be saved on this device.',
      'Track choice not saved: Error: The Piano project could not be saved on this device.',
    ])
  })

  it('asks for a track it can score, and says a drum part is not one', () => {
    const song = songOf('Canon in D', [pitched('a', 'Melody', 240), DRUMS])
    const picker = open({ currentSong: () => song })
    picker.openTrackModal(song)
    picker.setPendingScoreId('drums')

    picker.applyTrackSelection()
    const applied = picker.importStatus()
    picker.selectScoreTrack('drums')

    expect([applied, picker.importStatus()]).toEqual([
      'Choose a pitched track to score before loading',
      'Drum parts cannot be scored on a pitch lane',
    ])
  })
})
