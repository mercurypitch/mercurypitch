// ============================================================
// The phone's Piano room in English, word for word
// ============================================================
//
// What the upright phone's Piano stage shows and says in the app, held to
// its whole English in the order it stands: the tempo and song chips, the
// seek bar's name, the buttons in each state of the transport, and the
// options sheet, playing once and on repeat, with and without MIDI
// keyboards. The rows that carry a number ("Tempo 96 BPM", "Cycles (2/4)")
// are read with it. Then the words the stage hands the track picker, and
// the notice of a microphone that did not open. Written before the English
// moved into messages, and left as it was by the move.
//
// The build is a native one: the web's doors to Piano Night, its desktop
// hint and their words are PianoMobileStage.test.tsx's.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MIDI_KEYBOARDS } from '@/components/shared/control-bar/instrument-bar.fixture'
import type * as NativeBuild from '@/lib/native-build'
import { setSelectedSongName } from '@/stores/falling-notes-store'
import { notifications, setNotifications } from '@/stores/notifications-store'
import type { SavedMidiSong } from '@/stores/saved-midi-songs-store'
import { saidIn } from '@/tests/helpers/said-in'
import { fallingNotesAt, performanceIn, pickerAt, } from './piano-mobile-stage.fixture'
import type { PianoMobileStageProps } from './PianoMobileStage'
import { PianoMobileStage } from './PianoMobileStage'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  IS_NATIVE_BUILD: true,
}))

/** The stage at rest, with `over` in place, and what it says. */
function stage(over: Partial<PianoMobileStageProps> = {}): string[] {
  return saidIn(
    render(() => (
      <PianoMobileStage
        fallingNotes={fallingNotesAt()}
        performance={performanceIn()}
        picker={pickerAt()}
        onSeek={() => undefined}
        volume={() => 80}
        onVolumeChange={() => undefined}
        renderCanvas={() => null}
        renderScoreCard={() => null}
        {...over}
      />
    )).container,
  )
}

/** What the options sheet says, once its button opened it. */
function options(over: Partial<PianoMobileStageProps> = {}): string[] {
  stage(over)
  fireEvent.click(screen.getByRole('button', { name: 'Practice options' }))
  return saidIn(screen.getByRole('dialog'))
}

/** The lines from `first` up to `last`, both included. */
const between = (lines: string[], first: string, last: string): string[] => {
  const rest = lines.slice(lines.indexOf(first))
  return rest.slice(0, rest.indexOf(last) + 1)
}

/** A web view with Web MIDI, as Android's has and the iPhone's has not. */
function withWebMidi(): void {
  vi.stubGlobal(
    'navigator',
    Object.create(navigator, {
      requestMIDIAccess: { value: async () => Promise.reject(new Error()) },
    }),
  )
}

/** A song with one track to score, as the track picker opens on it. */
const CANON: SavedMidiSong = {
  id: 'canon',
  name: 'Canon in D',
  bpm: 96,
  tracks: [
    {
      id: 'melody',
      kind: 'pitched',
      name: 'Melody',
      instrumentName: 'Flute',
      noteCount: 240,
      notes: [],
    },
  ],
  scoreTrackId: 'melody',
  backingTrackIds: [],
  importedAt: 1,
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  setSelectedSongName('')
  setNotifications([])
})

describe("the phone Piano stage's English", () => {
  it('at rest, from the tempo chip to the options button', () => {
    expect(stage()).toEqual([
      'name: Tempo and playback options',
      '96 BPM · 150%',
      'name: Choose a song',
      '♪ Pick a song',
      'name: Playback position',
      'name: Start the mic',
      'tip: Sing the notes',
      'name: Play',
      'tip: Play',
      'name: Toggle note labels',
      'tip: Note labels',
      'Labels',
      'name: Practice options',
      'tip: Practice options',
    ])
  })

  it('names the song that is loaded on its chip', () => {
    setSelectedSongName('Canon in D')

    expect(
      between(stage(), 'name: Choose a song', 'name: Playback position'),
    ).toEqual([
      'name: Choose a song',
      '♪ Canon in D',
      'name: Playback position',
    ])
  })

  it('offers to pause and to stop while it plays, and to go on while it is paused', () => {
    expect([
      between(
        stage({ performance: performanceIn('playing') }),
        'name: Pause',
        'name: Toggle note labels',
      ),
      between(
        stage({ performance: performanceIn('paused') }),
        'name: Resume',
        'name: Toggle note labels',
      ),
    ]).toEqual([
      [
        'name: Pause',
        'tip: Pause',
        'name: Stop',
        'tip: Stop',
        'name: Toggle note labels',
      ],
      [
        'name: Resume',
        'tip: Resume',
        'name: Stop',
        'tip: Stop',
        'name: Toggle note labels',
      ],
    ])
  })

  it('offers to stop the microphone while it listens', () => {
    expect(
      between(
        stage({ fallingNotes: fallingNotesAt({ isMicActive: () => true }) }),
        'name: Stop the mic',
        'name: Play',
      ),
    ).toEqual(['name: Stop the mic', 'tip: Stop the mic', 'name: Play'])
  })

  it('says so when the microphone does not open', async () => {
    stage({
      fallingNotes: fallingNotesAt({
        startMic: async () => Promise.resolve(false),
      }),
    })

    fireEvent.click(screen.getByRole('button', { name: 'Start the mic' }))

    await vi.waitFor(() => {
      expect(notifications().map((notice) => notice.message)).toEqual([
        'Microphone unavailable. Check permissions or the selected input device.',
      ])
    })
  })
})

describe("the phone Piano stage's options in English", () => {
  it('playing once, with no MIDI keyboard to reach', () => {
    expect(options()).toEqual([
      'name: Practice options',
      'Playback',
      'Tempo 96 BPM',
      'Speed',
      '0.25×',
      '0.5×',
      '0.75×',
      '1×',
      '1.25×',
      '1.5×',
      '2×',
      'Play mode',
      'Once',
      'Repeat',
      'Volume 80%',
      'Display',
      'Note labels',
      'name: Note labels',
      'Zoom 150%',
      'name: Zoom out',
      '−',
      'name: Zoom in',
      '+',
    ])
  })

  it('on repeat, the cycle it is in and how many there are', () => {
    expect(
      between(
        options({
          fallingNotes: fallingNotesAt({ pianoPlayMode: () => 'repeat' }),
        }),
        'Repeat',
        'Volume 80%',
      ),
    ).toEqual([
      'Repeat',
      'Cycles (2/4)',
      'name: Fewer cycles',
      '−',
      '4',
      'name: More cycles',
      '+',
      'Volume 80%',
    ])
  })

  it('with a MIDI keyboard to reach, and two to choose from', () => {
    withWebMidi()
    const none = options()
    cleanup()
    const two = options({
      fallingNotes: fallingNotesAt({ midiDevices: () => MIDI_KEYBOARDS }),
    })

    expect([
      none.slice(none.indexOf('Input')),
      two.slice(two.indexOf('Input')),
    ]).toEqual([
      ['Input', 'MIDI keyboard', 'name: MIDI keyboard'],
      [
        'Input',
        'MIDI keyboard',
        'name: MIDI keyboard',
        'MIDI input',
        'name: MIDI input device',
        'No MIDI input',
        'CASIO USB-MIDI',
        'Launchkey Mini',
      ],
    ])
  })
})

describe("the phone Piano stage's track picker in English", () => {
  it('says what the track to score is for in this room', () => {
    const said = stage({ picker: pickerAt({ trackModalSong: () => CANON }) })

    expect(
      between(
        said,
        'Choose Tracks: Canon in D',
        'Hear: played as backing audio',
      ),
    ).toEqual([
      'Choose Tracks: Canon in D',
      'name: Close',
      'Score: the track you play against',
      'Hear: played as backing audio',
    ])
  })
})
