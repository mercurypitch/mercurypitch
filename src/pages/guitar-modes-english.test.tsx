// ============================================================
// The Guitar page's practice modes in English, word for word
// ============================================================
//
// The Fretboard view of the Guitar page, held to its whole English: the
// lists over the neck (the key, the scale, the mode and the chord, with
// every entry), the row a phone folds a mode's controls into, by its name in
// each mode, and what each mode says over the neck, in every state it has.
// Written before the English moved into messages, and left as it was by the
// move.
//
// The canvases and the drums are doubles, and so are the tuner and the riff
// tracker, whose words are their own. The modes are data: each case names
// what the mode holds, as playing it would leave it.

import { cleanup, render, screen } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { FretboardMode } from '@/components/guitar/GuitarFretboardModeTabs'
import type * as NativeBuild from '@/lib/native-build'
import { saidIn } from '@/tests/helpers/said-in'
import type { GuitarOver } from './guitar-page.fixture'
import { guitarAt, practicing } from './guitar-page.fixture'
import { GuitarPage } from './GuitarPage'

const env = vi.hoisted(() => ({ guitar: undefined as unknown }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  IS_NATIVE_BUILD: true,
}))
vi.mock('@/contexts/EngineContext', () => ({
  useEngines: () => ({ audioEngine: null }),
}))
vi.mock('@/contexts/GuitarContext', () => ({ useGuitar: () => env.guitar }))
vi.mock('@/components/guitar/GuitarFretboardCanvas', () => ({
  GuitarFretboardCanvas: () => null,
}))
vi.mock('@/components/guitar/InteractiveGuitarFretboardCanvas', () => ({
  InteractiveGuitarFretboardCanvas: () => null,
}))
vi.mock('@/components/guitar/GuitarTuner', () => ({ GuitarTuner: () => null }))
vi.mock('@/components/guitar/GuitarRiffTracker', () => ({
  GuitarRiffTracker: () => null,
}))
vi.mock('@/components/guitar/DrumMachinePanel', () => ({
  DrumMachinePanel: () => null,
}))
vi.mock('@/features/guitar/ui/Guitar3DStage', () => ({
  Guitar3DStage: () => null,
}))
vi.mock('@/components/shared/control-bar/ControlOverlay', () => ({
  ControlOverlay: (props: { children: JSX.Element }) => <>{props.children}</>,
}))
vi.mock('@/components/guitar/GuitarControlBar', () => ({
  GuitarControlBar: () => null,
}))
vi.mock('@/lib/use-midi-song-picker', () => ({
  useMidiSongPicker: () => ({
    isModalOpen: () => false,
    trackModalSong: () => null,
    currentMelodyName: () => 'Twinkle',
    importStatus: () => '',
  }),
}))

/** The page with `over` in place. */
function page(over: GuitarOver): HTMLElement {
  env.guitar = guitarAt(over)
  return render(() => (
    <GuitarPage volume={() => 80} setVolume={(() => undefined) as never} />
  )).container
}

/** The page in the Fretboard view, with the lists over the neck as given. */
const neck = (over: GuitarOver['fretboard'] = {}): HTMLElement =>
  page({ fretboard: { guitarView: () => 'interactive', ...over } })

/** The lists over the neck, by their labels: each entry's value and words. */
const lists = (root: HTMLElement): Record<string, string[][]> =>
  Object.fromEntries(
    [...root.querySelectorAll('.gp-key-scale-row > .gp-key-scale-group')].map(
      (group) => [
        group.querySelector('label')?.textContent ?? '',
        [...group.querySelectorAll('option')].map((option) => [
          option.value,
          option.textContent ?? '',
        ]),
      ],
    ),
  )

/** What a mode says over the neck, a line for each thing said. */
const hud = (over: GuitarOver): string[] => {
  const said = saidIn(page(over).querySelector('#gp-mode-hud-body')!)
  cleanup()
  return said
}

/** `count` notes, whichever they are. */
const notes = (count: number): number[] => new Array<number>(count).fill(60)

afterEach(cleanup)

describe('the lists over the neck in English', () => {
  it('asks for a key, a scale, a mode and a chord, the keys by their notes', () => {
    const { Key: keys, ...others } = lists(neck())

    expect([keys.map(([, name]) => name), Object.keys(others)]).toEqual([
      ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'],
      ['Scale', 'Mode', 'Chord'],
    ])
  })

  it('names each scale', () => {
    expect(lists(neck()).Scale).toEqual([
      ['major', 'Major'],
      ['natural-minor', 'Natural Minor'],
      ['harmonic-minor', 'Harmonic Minor'],
      ['melodic-minor', 'Melodic Minor'],
      ['pentatonic-major', 'Pentatonic Major'],
      ['pentatonic-minor', 'Pentatonic Minor'],
      ['blues', 'Blues'],
      ['dorian', 'Dorian'],
      ['phrygian', 'Phrygian'],
      ['lydian', 'Lydian'],
      ['mixolydian', 'Mixolydian'],
      ['locrian', 'Locrian'],
      ['chromatic', 'Chromatic'],
    ])
  })

  it('names each mode', () => {
    expect(lists(neck()).Mode).toEqual([
      ['explore', 'Explore'],
      ['noteQuiz', 'Note Quiz'],
      ['earTraining', 'Ear Training'],
      ['jam', 'Jam'],
      ['melodyTranscription', 'Melody'],
      ['callResponse', 'Call & Response'],
      ['cagedTrainer', 'CAGED'],
      ['chordProgression', 'Progressions'],
      ['singToFretboard', 'Sing'],
      ['transcriptionTrainer', 'Transcribe'],
      ['adaptiveJam', 'Adaptive Jam'],
      ['tuner', 'Tuner'],
      ['riffTracker', 'Riff Tracker'],
    ])
  })

  it('gives each list and slider the label beside it for a name', () => {
    const named = (over: GuitarOver): string[] => {
      const names = [
        ...page(over).querySelectorAll<HTMLSelectElement | HTMLInputElement>(
          '.gp-key-scale-row select, #gp-mode-hud-body :is(select, [type="range"])',
        ),
      ].map((control) => control.labels?.[0]?.textContent ?? 'no name')
      cleanup()
      return names
    }

    expect([
      named({
        fretboard: {
          guitarView: () => 'interactive',
          fretboardMode: () => 'jam',
        },
      }),
      named(practicing('earTraining')),
      named(practicing('melodyTranscription')),
      named(
        practicing('transcriptionTrainer', {
          phase: () => 'loaded',
          playbackRate: () => 0.75,
        }),
      ),
    ]).toEqual([
      ['Key', 'Scale', 'Mode', 'Chord'],
      ['Key', 'Scale', 'Mode', 'Difficulty'],
      ['Key', 'Scale', 'Mode', 'Length'],
      ['Key', 'Scale', 'Mode', 'Speed: 0.75x'],
    ])
  })

  it('names a chord of the key by its degree, its root and what it is', () => {
    const chords = (key: string, scale: string): string[] =>
      lists(
        neck({ fretboardKey: () => key, fretboardScale: () => scale }),
      ).Chord.map(([, name]) => name)

    expect([
      chords('C', 'major').slice(0, 7),
      chords('A', 'harmonic-minor').slice(2, 4),
    ]).toEqual([
      [
        'None',
        'I (C Major)',
        'II (D Minor)',
        'III (E Minor)',
        'IV (F Major)',
        'V (G Major)',
        'VI (A Minor)',
      ],
      ['II (B Diminished)', 'III (C Augmented)'],
    ])
  })
})

describe('the row a phone folds a mode into, in English', () => {
  it.each<[FretboardMode, string]>([
    ['noteQuiz', 'Note quiz'],
    ['earTraining', 'Ear training'],
    ['melodyTranscription', 'Melody transcription'],
    ['callResponse', 'Call and response'],
    ['cagedTrainer', 'CAGED shapes'],
    ['chordProgression', 'Chord progression'],
    ['singToFretboard', 'Sing to fretboard'],
    ['transcriptionTrainer', 'Transcription'],
    ['explore', 'Practice controls'],
    ['jam', 'Practice controls'],
    ['adaptiveJam', 'Practice controls'],
    ['tuner', 'Practice controls'],
    ['riffTracker', 'Practice controls'],
  ])('names %s "%s"', (mode, name) => {
    neck({ fretboardMode: () => mode })

    expect(saidIn(screen.getByTestId('guitar-mode-hud-toggle'))).toEqual([name])
  })
})

describe('what each mode says over the neck, in English', () => {
  it('asks the note quiz for a note, and counts the time, the notes and the score', () => {
    expect([
      hud(practicing('noteQuiz')),
      hud(
        practicing('noteQuiz', {
          targetMidiClass: () => 6,
          roundActive: () => true,
          timeLeft: () => 12,
          foundMidis: () => new Set([42, 54, 66]),
          score: () => 340,
        }),
      ),
    ]).toEqual([
      ['Find all C on the neck', '--', '0/8 found', 'Score: 0'],
      ['Find all F# on the neck', '12s', '7/8 found', 'Score: 340'],
    ])
  })

  it('asks ear training for a note, says how hard it is and what an answer was', () => {
    const asked = [
      'Difficulty',
      'Easy (frets 0-3)',
      'Medium (frets 0-7)',
      'Hard (full neck)',
      'What note is this?',
    ]

    expect([
      hud(practicing('earTraining')),
      hud(
        practicing('earTraining', {
          streak: () => 1,
          accuracy: () => 0.846,
          feedback: () => 'correct',
        }),
      ),
      hud(
        practicing('earTraining', {
          streak: () => 12,
          accuracy: () => 1,
          feedback: () => 'wrong',
        }),
      ),
    ]).toEqual([
      [...asked, 'Streak: 0', '0%'],
      [...asked, 'Streak: 1', '85%', 'Correct!'],
      [...asked, 'Streak: 12', '100%', 'Try again'],
    ])
  })

  it('plays a melody and takes it back, a note at a time', () => {
    const rest = [
      'Length',
      '2 notes',
      '3 notes',
      '4 notes',
      '5 notes',
      'New Phrase',
      'Skip',
    ]

    expect([
      hud(practicing('melodyTranscription')),
      hud(practicing('melodyTranscription', { phase: () => 'playing' })),
      hud(
        practicing('melodyTranscription', {
          phase: () => 'listening',
          currentNoteIndex: () => 1,
          phraseLength: () => 4,
          score: () => 90,
        }),
      ),
      hud(
        practicing('melodyTranscription', {
          phase: () => 'feedback',
          currentNoteIndex: () => 4,
          phraseLength: () => 5,
          score: () => 1150,
        }),
      ),
    ]).toEqual([
      ['Ready', 'Note 1/3', 'Score: 0', ...rest],
      ['Listen...', 'Note 1/3', 'Score: 0', ...rest],
      ['Your turn! Play the melody', 'Note 2/4', 'Score: 90', ...rest],
      ['Feedback', 'Note 5/5', 'Score: 1150', ...rest],
    ])
  })

  it('leads a round of call and response, from the call to its feedback', () => {
    expect([
      hud(practicing('callResponse')),
      hud(practicing('callResponse', { phase: () => 'callPlaying' })),
      hud(
        practicing('callResponse', {
          phase: () => 'callEcho',
          callNotes: () => notes(4),
          userEchoNotes: () => notes(3),
          totalScore: () => 30,
        }),
      ),
      hud(practicing('callResponse', { phase: () => 'responsePlaying' })),
      hud(
        practicing('callResponse', {
          phase: () => 'responseImprov',
          userImprovNotes: () => notes(1),
          totalScore: () => 75,
        }),
      ),
      hud(
        practicing('callResponse', {
          phase: () => 'feedback',
          totalScore: () => 100,
        }),
      ),
    ]).toEqual([
      ['Ready', 'Score: 0'],
      ['Listen to the call...', 'Score: 0', 'Skip'],
      ['Your turn! Echo the call', 'Echo: 3/4', 'Score: 30', 'Echo Done'],
      ['Listen to the response...', 'Score: 0', 'Skip'],
      ['Improvise your reply!', 'Notes: 1', 'Score: 75', 'Improv Done'],
      ['Round feedback', 'Score: 100'],
    ])
  })

  it('names the CAGED shape in hand and its chord', () => {
    expect(
      hud(
        practicing('cagedTrainer', {
          activeShape: () => 'G',
          activeChord: () => 'F#',
        }),
      ),
    ).toEqual(['G Position', 'Chord: F#', 'Prev', 'Next'])
  })

  it('starts and stops a chord progression, by its numerals', () => {
    expect([
      hud(practicing('chordProgression')),
      hud(
        practicing('chordProgression', {
          progressionName: () => 'ii-V-I',
          currentChordName: () => 'Dm',
          playing: () => true,
        }),
      ),
    ]).toEqual([
      ['I-V-vi-IV', 'Prev', 'Start', 'Next'],
      ['ii-V-I', 'Dm', 'Prev', 'Stop', 'Next'],
    ])
  })

  it('hears a note sung, and asks for it on the neck', () => {
    expect([
      hud(practicing('singToFretboard')),
      hud(
        practicing('singToFretboard', {
          phase: () => 'locked',
          targetNoteName: () => 'F#3',
          streak: () => 1,
          totalFound: () => 1,
        }),
      ),
      hud(
        practicing('singToFretboard', {
          phase: () => 'found',
          targetNoteName: () => 'F#3',
          streak: () => 12,
          totalFound: () => 40,
        }),
      ),
    ]).toEqual([
      ['Sing a note...', 'Streak: 0', 'Found: 0'],
      ['Find F#3', 'Streak: 1', 'Found: 1'],
      ['Found!', 'Streak: 12', 'Found: 40'],
    ])
  })

  it('asks for audio to transcribe, then plays it at the speed chosen', () => {
    expect([
      hud(practicing('transcriptionTrainer')),
      hud(practicing('transcriptionTrainer', { phase: () => 'loaded' })),
      hud(
        practicing('transcriptionTrainer', {
          phase: () => 'playing',
          currentTime: () => 3.21,
          duration: () => 10,
          foundNotes: () => notes(7),
          loopEnabled: () => true,
          playbackRate: () => 0.75,
        }),
      ),
      hud(
        practicing('transcriptionTrainer', {
          phase: () => 'paused',
          currentTime: () => 74.96,
          duration: () => 201.25,
        }),
      ),
    ]).toEqual([
      ['Transcribe', 'Load audio to start', 'Notes: 0', 'Load Audio'],
      [
        'Transcribe',
        'Ready. Press Play',
        'Notes: 0',
        'Play',
        'Pause',
        'Stop',
        'No Loop',
        'Speed: 1.00x',
        'Clear Notes',
      ],
      [
        'Transcribe',
        '3.2s / 10.0s',
        'Notes: 7',
        'Play',
        'Pause',
        'Stop',
        'Loop',
        'Speed: 0.75x',
        'Clear Notes',
      ],
      [
        'Transcribe',
        '75.0s / 201.3s',
        'Notes: 0',
        'Play',
        'Pause',
        'Stop',
        'No Loop',
        'Speed: 1.00x',
        'Clear Notes',
      ],
    ])
  })

  it('says nothing over the neck in the modes with no controls there', () => {
    const silent: FretboardMode[] = ['explore', 'jam', 'tuner', 'riffTracker']

    expect(
      silent.map((mode) =>
        hud({
          fretboard: {
            guitarView: () => 'interactive',
            fretboardMode: () => mode,
          },
        }),
      ),
    ).toEqual([[], [], [], []])
  })

  it('names the jam that follows the player, its chord and how many notes a second', () => {
    const root = page(
      practicing('adaptiveJam', {
        currentChordRoot: () => 'A#',
        currentChord: () => 'min7',
        userNoteDensity: () => 2.6666,
        chordHistory: () => ['Cmaj', 'A#min7'],
      }),
    )

    expect(saidIn(root.querySelector('.gp-aj-hud')!)).toEqual([
      'Adaptive Jam',
      'A#min7',
      '2.7 n/s',
      'Cmaj',
      'A#min7',
    ])
  })
})
