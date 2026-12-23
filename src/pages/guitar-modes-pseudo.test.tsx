// ============================================================
// The Guitar page's practice modes in the pseudo-language
// ============================================================
//
// Every word of the Fretboard view over the neck comes through the language
// layer (guitar-modes.messages.ts), so a page that stands open while the
// language changes shows none of it in plain English: the lists, which keep
// what was picked in them, the row a phone folds a mode's controls into, and
// what each mode says in every state it has. What still reads as it did is
// named: a chord's degree and its name, a progression's numerals.
//
// Each state is opened in English, and named by the first line it says.

import { cleanup, render, screen } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type * as NativeBuild from '@/lib/native-build'

const env = vi.hoisted(() => ({ guitar: undefined as unknown }))

vi.mock('@/components/guitar/guitar-modes.messages', async (importOriginal) => {
  const { noteAsked } = await import('@/tests/helpers/messages-asked')
  const { GUITAR_MODES } = await importOriginal<{ GUITAR_MODES: object }>()
  return { GUITAR_MODES: noteAsked('i18n:guitar-modes', GUITAR_MODES) }
})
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

import type { FretboardMode } from '@/components/guitar/GuitarFretboardModeTabs'
import { setAppLocale } from '@/lib/i18n/locale'
import { neverAsked } from '@/tests/helpers/messages-asked'
import { plainIn } from '@/tests/helpers/plain-letters'
import { saidIn } from '@/tests/helpers/said-in'
import type { GuitarOver } from './guitar-page.fixture'
import { guitarAt, practicing } from './guitar-page.fixture'
import { GuitarPage } from './GuitarPage'

/** The page in English, with `over` in place. */
function page(over: GuitarOver): HTMLElement {
  setAppLocale('en')
  env.guitar = guitarAt(over)
  return render(() => (
    <GuitarPage volume={() => 80} setVolume={(() => undefined) as never} />
  )).container
}

/** The page in the Fretboard view, with the lists over the neck as given. */
const neck = (over: GuitarOver['fretboard']): HTMLElement =>
  page({ fretboard: { guitarView: () => 'interactive', ...over } })

/** What stands in English is read again once the language has changed: its
 *  first line and how many there are, and which are plain still. */
function changed(
  root: Element,
  names: readonly string[] = [],
): [string | undefined, boolean, string[]] {
  const english = saidIn(root)
  setAppLocale('en-XA')
  return [
    english[0],
    saidIn(root).length === english.length,
    plainIn(root, names),
  ]
}

const DEGREES = ['VII', 'VI', 'IV', 'V', 'III', 'II', 'I']

/** A state of a mode by its first line, and what in it is a name. */
const STATES: [line: string, over: GuitarOver, names?: string[]][] = [
  ['Find all C on the neck', practicing('noteQuiz')],
  [
    'Find all F# on the neck',
    practicing('noteQuiz', {
      targetMidiClass: () => 6,
      roundActive: () => true,
      timeLeft: () => 12,
      score: () => 12_400,
    }),
  ],
  ['Difficulty', practicing('earTraining', { feedback: () => 'correct' })],
  ['Difficulty', practicing('earTraining', { feedback: () => 'wrong' })],
  ['Ready', practicing('melodyTranscription')],
  ['Listen...', practicing('melodyTranscription', { phase: () => 'playing' })],
  [
    'Your turn! Play the melody',
    practicing('melodyTranscription', { phase: () => 'listening' }),
  ],
  [
    'Feedback',
    practicing('melodyTranscription', {
      phase: () => 'feedback',
      score: () => 12_400,
    }),
  ],
  ['Ready', practicing('callResponse')],
  [
    'Listen to the call...',
    practicing('callResponse', { phase: () => 'callPlaying' }),
  ],
  [
    'Your turn! Echo the call',
    practicing('callResponse', { phase: () => 'callEcho' }),
  ],
  [
    'Listen to the response...',
    practicing('callResponse', { phase: () => 'responsePlaying' }),
  ],
  [
    'Improvise your reply!',
    practicing('callResponse', { phase: () => 'responseImprov' }),
  ],
  [
    'Round feedback',
    practicing('callResponse', {
      phase: () => 'feedback',
      totalScore: () => 12_400,
    }),
  ],
  ['E Position', practicing('cagedTrainer')],
  ['I-V-vi-IV', practicing('chordProgression'), ['I-V-vi-IV']],
  [
    'ii-V-I',
    practicing('chordProgression', {
      progressionName: () => 'ii-V-I',
      currentChordName: () => 'Dm',
      playing: () => true,
    }),
    ['ii-V-I', 'Dm'],
  ],
  ['Sing a note...', practicing('singToFretboard')],
  [
    'Find F#3',
    practicing('singToFretboard', {
      phase: () => 'locked',
      targetNoteName: () => 'F#3',
    }),
  ],
  ['Found!', practicing('singToFretboard', { phase: () => 'found' })],
  ['Transcribe', practicing('transcriptionTrainer')],
  ['Transcribe', practicing('transcriptionTrainer', { phase: () => 'loaded' })],
  [
    'Transcribe',
    practicing('transcriptionTrainer', {
      phase: () => 'playing',
      currentTime: () => 3.21,
      duration: () => 10,
      loopEnabled: () => true,
    }),
  ],
]

afterEach(cleanup)

describe('the practice modes in the pseudo-language', () => {
  it('lists nothing in plain English over the neck', () => {
    const said = [
      ['C', 'major'],
      ['A', 'harmonic-minor'],
    ].map(([key, scale]) => {
      const root = neck({
        fretboardKey: () => key,
        fretboardScale: () => scale,
      })
      const found = changed(root.querySelector('.gp-key-scale-row')!, DEGREES)
      cleanup()
      return found
    })

    expect(said).toEqual([
      ['Key', true, []],
      ['Key', true, []],
    ])
  })

  it('keeps what was picked in each list', () => {
    const root = neck({
      fretboardKey: () => 'A',
      fretboardScale: () => 'harmonic-minor',
      fretboardMode: () => 'jam',
      chordDegree: () => 'III',
    })
    const pickedIn = (): string[] =>
      [...root.querySelectorAll('select')].map((list) => list.value)
    const before = pickedIn()
    setAppLocale('en-XA')

    expect([before, pickedIn()]).toEqual([
      ['A', 'harmonic-minor', 'jam', 'III'],
      ['A', 'harmonic-minor', 'jam', 'III'],
    ])
  })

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
  ])('names the row of %s in the language shown', (mode, name) => {
    neck({ fretboardMode: () => mode })

    expect(changed(screen.getByTestId('guitar-mode-hud-toggle'))).toEqual([
      name,
      true,
      [],
    ])
  })

  it.each(STATES)('says "%s" in the language shown', (line, over, names) => {
    const said = page(over).querySelector('#gp-mode-hud-body')!

    expect(changed(said, names)).toEqual([line, true, []])
  })

  it('names the jam and its notes a second in the language shown', () => {
    const root = page(
      practicing('adaptiveJam', {
        currentChord: () => 'min7',
        chordHistory: () => ['Cmaj'],
      }),
    )

    expect(
      changed(root.querySelector('.gp-aj-hud')!, ['Cmin7', 'Cmaj']),
    ).toEqual(['Adaptive Jam', true, []])
  })

  it('has come to every message', () => {
    expect(neverAsked('i18n:guitar-modes')).toEqual([])
  })
})
