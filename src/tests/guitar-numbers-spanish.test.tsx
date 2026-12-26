// ============================================================
// The Guitar's numbers in Spanish
// ============================================================
//
// The tuner's "82.4 Hz" is "82,4 Hz" there, a speed "0,75x", a run's share
// "92 %" with a space that does not break, and ten thousand points and more
// have their mark: "1.240.000". The pseudo-language's walks find a number
// that code writes by hand; here are the real screens in Spanish: the page
// over its practice modes and after a run, the tools, the 3D view and its
// card, and what the two canvases draw.
//
// They are walked once, before the tests: a language is loaded once in a file
// and is gone after its first test.

import { cleanup, fireEvent, render } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type * as NativeBuild from '@/lib/native-build'

const env = vi.hoisted(() => ({ guitar: undefined as unknown, hz: 0 }))

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  IS_NATIVE_BUILD: true,
}))
vi.mock('@/contexts/EngineContext', () => ({
  useEngines: () => ({ audioEngine: null }),
}))
vi.mock('@/contexts/GuitarContext', () => ({ useGuitar: () => env.guitar }))
vi.mock('@/components/guitar/InteractiveGuitarFretboardCanvas', () => ({
  InteractiveGuitarFretboardCanvas: () => null,
}))
// The page's bar and its song bar write no number but the tempo.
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
// A string that sounds at a given pitch, for the tuner.
vi.mock('@/lib/pitch-detector', () => ({
  PitchDetector: class {
    detect = () => ({ frequency: env.hz, clarity: 0.9 })
  },
}))

import { readableTab, tabAt, } from '@/components/guitar/guitar-fretboard-canvas.fixture'
import { drumsAt } from '@/components/guitar/guitar-tools.fixture'
import { GuitarFretboardCanvas } from '@/components/guitar/GuitarFretboardCanvas'
import { GuitarRiffTracker } from '@/components/guitar/GuitarRiffTracker'
import { GuitarSignalFlow } from '@/components/guitar/GuitarSignalFlow'
import { GuitarTuner } from '@/components/guitar/GuitarTuner'
import { riffAt } from '@/features/guitar-practice/riff-tracker.fixture'
import { controlsAt, marksDrawn } from '@/features/guitar-tab-3d/tab-3d.fixture'
import { Tab3DHud } from '@/features/guitar-tab-3d/ui/Tab3DHud'
import { loadLocale } from '@/lib/i18n/copy'
import { setAppLocale } from '@/lib/i18n/locale'
import type { GuitarOver } from '@/pages/guitar-page.fixture'
import { finishedRun, guitarAt, practicing } from '@/pages/guitar-page.fixture'
import { GuitarPage } from '@/pages/GuitarPage'
import { ENGLISH_NUMBER, englishNumbersIn, } from '@/tests/helpers/english-numbers'
import { saidIn } from '@/tests/helpers/said-in'

/** The page with `over` in place. */
const page = (over: GuitarOver) => (): JSX.Element => {
  env.guitar = { ...guitarAt(over), drumMachine: drumsAt() }
  return <GuitarPage volume={() => 80} setVolume={(() => undefined) as never} />
}

/** Each screen: how it is drawn, what opens it, and numbers it has to say. */
const SCREENS: Record<
  string,
  { draw: () => JSX.Element; open?: () => void; says: string[] }
> = {
  'the page after a run': {
    draw: page(finishedRun(1_145_760, 12_400, 10_370)),
    says: ['92\u00a0%', '12.400 notas · Combo máximo: 10.370'],
  },
  'the note quiz': {
    draw: page(practicing('noteQuiz', { score: () => 12_400 })),
    says: ['Puntos 12.400'],
  },
  'the ear training': {
    draw: page(practicing('earTraining', { accuracy: () => 0.88 })),
    says: ['88\u00a0%'],
  },
  'a recording to transcribe': {
    draw: page(
      practicing('transcriptionTrainer', {
        phase: () => 'playing',
        currentTime: () => 3.21,
        duration: () => 10,
        playbackRate: () => 0.75,
      }),
    ),
    says: ['3,2\u00a0s / 10,0\u00a0s', 'Velocidad: 0,75x'],
  },
  'the jam': {
    draw: page(practicing('adaptiveJam', { userNoteDensity: () => 2.68 })),
    says: ['2,7\u00a0n/s'],
  },
  "the riff tracker's score": {
    draw: () => <GuitarRiffTracker state={riffAt('scoring', [64], [64, 71])} />,
    says: ['1,9\u00a0s', 'tip: E4 · 329,6\u00a0Hz · 0,5\u00a0s', '50\u00a0%'],
  },
  "the tuner, and the signal's way with a long combo": {
    draw: () => (
      <>
        <GuitarTuner
          isActive={() => true}
          getTimeData={() => new Float32Array(8)}
          sampleRate={() => 48000}
        />
        <GuitarSignalFlow
          inputMode={() => 'midi'}
          detectedMidi={() => 64}
          isPlaying={() => true}
          combo={() => 12_400}
        />
      </>
    ),
    open: () => nextFrame(),
    says: ['+7,9\u00a0¢', '110,0\u00a0Hz', '82,4', 'x12.400 combo'],
  },
  'the 3D view while a tab plays': {
    draw: () => (
      <Tab3DHud
        controls={controlsAt({
          gameState: () => 'playing',
          score: () => 1_240_000,
          combo: () => 12_400,
        })}
      />
    ),
    open: () =>
      fireEvent.click(document.querySelector('button[title="Bucle"]')!),
    says: ['1,00×', '0,50×', '0,05×', '1.240.000', '12.400×'],
  },
  'its card after a run': {
    draw: () => (
      <Tab3DHud
        controls={controlsAt({
          gameState: () => 'finished',
          score: () => 95 * 12_400,
          totalNotes: () => 12_400,
          maxCombo: () => 10_370,
          recentScores: () => [95, 72],
        })}
      />
    ),
    says: ['95\u00a0%', '72\u00a0%', '12.400 notas · Combo máximo: 10.370'],
  },
}

/** A bar and its beat on the 3D view, which every language writes alike. */
const BAR_BEAT = '1.1'

/** What each screen says, a line each, and the lines with English marks. */
const walked = new Map<string, { said: string; english: string[] }>()

/** The numbers the falling tab draws in a long run, and a bent string's: not
 *  the frets'. */
let drawn: string[] = []

let nextFrame = (): void => undefined

beforeAll(async () => {
  localStorage.clear()
  const canvas = readableTab()
  nextFrame = () => {
    env.hz = 110.5
    canvas.frame()
  }
  await loadLocale('es')
  setAppLocale('es')
  for (const [name, { draw, open }] of Object.entries(SCREENS)) {
    render(draw)
    open?.()
    walked.set(name, {
      said: saidIn(document.body).join('\n'),
      english: englishNumbersIn(document.body).filter(
        (line) => line !== BAR_BEAT,
      ),
    })
    cleanup()
  }
  render(() => (
    <GuitarFretboardCanvas
      {...tabAt({
        gameState: () => 'finished',
        score: () => 1_240_000,
        combo: () => 12_400,
      })}
    />
  ))
  drawn = [
    ...canvas.frame(),
    ...marksDrawn([{ kind: 'bend', bendType: 'hold', semitones: 3 }]),
  ]
    .map((run) => run.text)
    .filter((text) => /\d\D\d|\d{3}/u.test(text))
  cleanup()
})

afterAll(() => {
  setAppLocale('en')
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("the Guitar's numbers in Spanish", () => {
  it.each(Object.entries(SCREENS))('are Spanish on %s', (name, { says }) => {
    const { said, english } = walked.get(name) ?? { said: '', english: [name] }
    expect(english).toEqual([])
    for (const number of says) expect(said).toContain(number)
  })

  it('are Spanish on the canvases', () => {
    expect(drawn.filter((text) => ENGLISH_NUMBER.test(text))).toEqual([])
    expect(drawn).toEqual([
      '12.400x',
      '1.240.000',
      'Puntos 1.240.000',
      'hold 3,0\u00a0st',
    ])
  })
})
