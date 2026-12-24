// ============================================================
// The MIDI song picker's status line in the pseudo-language
// ============================================================
//
// The line under the song bar stands for as long as its song does, so it is
// kept as what says it and follows a change of language
// (midi-picker-status.messages.ts): each line here is said in English, and
// read again once the language changed. What it still shows in plain
// English is named: the song's and the track's names, and the reason a file
// or a choice did not hold, as the error gives it.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./midi-picker-status.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { MIDI_PICKER_STATUS: copy } = await importOriginal<{
    MIDI_PICKER_STATUS: object
  }>()
  return { MIDI_PICKER_STATUS: noteAsked('i18n:midi-picker-status', copy) }
})

import { setAppLocale } from '@/lib/i18n/locale'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { holdsPlain } from '@/tests/helpers/plain-letters'
import type { MidiSongPicker, MidiSongPickerOptions, } from './use-midi-song-picker'
import { DRUMS, pickerWith, pitched, songOf, } from './use-midi-song-picker.fixture'

const FILE = new File([], 'canon.mid')
/** A file with nothing in it, for the picker's own reader. */
const EMPTY = {
  name: 'empty.mid',
  arrayBuffer: async () => Promise.resolve(new ArrayBuffer(0)),
} as File
const CANON = songOf('Canon in D', [pitched('a', 'Melody', 240)])
const WITH_STRINGS = songOf('Canon in D', [
  pitched('a', 'Melody', 240),
  pitched('b', 'Strings', 64),
])
const LONG = pitched('a', 'Melody', 12_400)
const LONGEST = songOf('Canon in D', [LONG, pitched('b', 'Strings', 10_064)])

/** What leads the picker to a line, and what the line has that is a name. */
interface Lead {
  readonly options?: Partial<MidiSongPickerOptions<unknown>>
  readonly lead: (picker: MidiSongPicker) => void
  readonly names?: readonly string[]
}

const reading = (prepareImportedMidi: () => Promise<never | null>): Lead => ({
  options: { prepareImportedMidi },
  lead: (picker) => void picker.importMidiFile(FILE),
})

const LINES: readonly (readonly [string, Lead])[] = [
  ['Parsing...', reading(() => new Promise(() => undefined))],
  // A file the page prepared, and one the picker read itself.
  ['No notes found in MIDI file', reading(async () => Promise.resolve(null))],
  [
    'No notes found in MIDI file',
    { lead: (picker) => void picker.importMidiFile(EMPTY) },
  ],
  [
    'Import failed: Too long.',
    {
      ...reading(async () => Promise.reject(new Error('Too long.'))),
      names: ['Too long.'],
    },
  ],
  [
    'Loaded: Canon in D, scoring "Melody" (240 notes)',
    {
      lead: (picker) => picker.loadSavedSong(CANON),
      names: ['Canon in D', 'Melody'],
    },
  ],
  [
    'Loaded: Canon in D, scoring "Melody" (240 notes) + 64 backing notes',
    {
      lead: (picker) => picker.loadSavedSong(WITH_STRINGS),
      names: ['Canon in D', 'Melody'],
    },
  ],
  [
    'Loaded: Canon in D, scoring "Melody" (12400 notes)',
    {
      lead: (picker) => picker.loadSavedSong(songOf('Canon in D', [LONG])),
      names: ['Canon in D', 'Melody'],
    },
  ],
  [
    'Loaded: Canon in D, scoring "Melody" (12400 notes) + 10064 backing notes',
    {
      lead: (picker) => picker.loadSavedSong(LONGEST),
      names: ['Canon in D', 'Melody'],
    },
  ],
  [
    'Imported: Drum Study. Drum parts are preserved, but this pitch view cannot play them',
    {
      lead: (picker) => picker.loadSavedSong(songOf('Drum Study', [DRUMS])),
      names: ['Drum Study'],
    },
  ],
  [
    'Choose a pitched track to score before loading',
    {
      lead: (picker) => {
        picker.openTrackModal(songOf('Drum Study', [DRUMS]))
        picker.setPendingScoreId('drums')
        picker.applyTrackSelection()
      },
    },
  ],
  [
    'Drum parts cannot be scored on a pitch lane',
    {
      options: { currentSong: () => songOf('Drum Study', [DRUMS]) },
      lead: (picker) => picker.selectScoreTrack('drums'),
    },
  ],
  [
    'Track choice not saved: Full.',
    {
      options: {
        currentSong: () => WITH_STRINGS,
        persistMidiSelection: async () => Promise.reject(new Error('Full.')),
      },
      lead: (picker) => picker.selectScoreTrack('b'),
      names: ['Full.'],
    },
  ],
]

let dispose: (() => void) | null = null

/** A picker that is taken down after the test, or by the next one. */
function open(options?: Lead['options']): MidiSongPicker {
  dispose?.()
  const opened = pickerWith(options)
  dispose = opened.dispose
  return opened.picker
}

/** A line that stands in English, and what it says once the language is
 *  another. */
async function changed(line: string, { options, lead }: Lead): Promise<string> {
  setAppLocale('en')
  const picker = open(options)
  lead(picker)
  await vi.waitFor(() => {
    expect(picker.importStatus()).toBe(line)
  })
  setAppLocale('en-XA')
  return picker.importStatus()
}

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  dispose?.()
  dispose = null
})

describe("the song picker's status line in the pseudo-language", () => {
  it.each(LINES)(
    'follows the language while it stands: %s',
    async (line, lead) => {
      expect(holdsPlain(await changed(line, lead), lead.names)).toBe(false)
    },
  )

  it.each([
    ['while none is chosen', null],
    ['when the one it names is gone', 'a song that was removed'],
  ])('asks for a song in the language shown %s', (_, chosen) => {
    const picker = open()
    picker.setSelectedId(chosen)
    const english = picker.currentMelodyName()
    setAppLocale('en-XA')

    expect([english, holdsPlain(picker.currentMelodyName())]).toEqual([
      'Select a song...',
      false,
    ])
  })

  it('comes to every message there is', async () => {
    for (const [line, lead] of LINES) await changed(line, lead)
    open().currentMelodyName()

    expect(neverAsked('i18n:midi-picker-status')).toEqual([])
  })
})
