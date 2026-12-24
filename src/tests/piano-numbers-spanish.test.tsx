// ============================================================
// The Piano's numbers in Spanish
// ============================================================
//
// A run's share of the notes is "92 %" there, with a space that does not
// break, a speed "0,25x", and a score of ten thousand and more has its mark:
// "12.400". The pseudo-language's walks find a number that code writes by
// hand; here are the real screens in Spanish: the page with its bar, its
// canvas and a finished run, the phone's options, the rail with a loop, and
// the song lists.
//
// They are walked once, before the tests: a language is loaded once in a file
// and is gone after its first test.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import type { JSX } from 'solid-js'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { canvasAt, readableCanvas, } from '@/components/falling-notes-canvas.fixture'
import { FallingNotesCanvas } from '@/components/FallingNotesCanvas'
import { fallingNotesAt, performanceIn, pickerAt, } from '@/components/mobile/piano-mobile-stage.fixture'
import { PianoMobileStage } from '@/components/mobile/PianoMobileStage'
import { PianoControlBar } from '@/components/piano/PianoControlBar'
import { pianoBar } from '@/components/shared/control-bar/instrument-bar.fixture'
import { LoopSeekRail } from '@/components/shared/LoopSeekRail'
import { MidiSongSelectModal } from '@/components/shared/MidiSongSelectModal'
import { MidiTrackPickerModal } from '@/components/shared/MidiTrackPickerModal'
import { loadLocale } from '@/lib/i18n/copy'
import { setAppLocale } from '@/lib/i18n/locale'
import type * as NativeBuild from '@/lib/native-build'
import { DRUMS, pickerWith, pitched, songOf, } from '@/lib/use-midi-song-picker.fixture'
import { finishedRun, pianoPageAt } from '@/pages/piano-page.fixture'
import { PianoPage } from '@/pages/PianoPage'
import { ENGLISH_NUMBER, englishNumbersIn, } from '@/tests/helpers/english-numbers'
import { saidIn } from '@/tests/helpers/said-in'

vi.mock('@/lib/native-build', async (importOriginal) => ({
  ...(await importOriginal<typeof NativeBuild>()),
  IS_NATIVE_BUILD: true,
}))
// The bars' first button is the app's microphone button, whose words are
// its own.
vi.mock('@/components', () => ({ MicButton: () => null }))

const nothing = (): void => undefined

/** A song of more than ten thousand notes, hits and backing notes. */
const LONG = songOf('Canon in D', [
  pitched('melody', 'Melody', 12_400),
  pitched('strings', 'Strings', 10_064),
  { ...DRUMS, noteCount: 11_208 },
])

/** What the song picker says once it holds that song. */
function LoadedLine(): JSX.Element {
  const { picker } = pickerWith()
  picker.loadSavedSong(LONG)
  return <p>{picker.importStatus()}</p>
}

/** Each screen: how it is drawn, what opens it, and numbers it has to say. */
const SCREENS: Record<
  string,
  { draw: () => JSX.Element; open?: () => void; says: string[] }
> = {
  'the page after a run': {
    draw: () => (
      <PianoPage
        {...pianoPageAt({
          fallingNotes: {
            ...fallingNotesAt(),
            ...finishedRun(1_140_800, 12_400, 10_370),
          },
          performance: performanceIn(),
        })}
      />
    ),
    says: ['92\u00a0%', '12.400 notas · Combo máximo: 10.370'],
  },
  'the bar': {
    draw: () => <PianoControlBar {...pianoBar()} />,
    says: ['150\u00a0%', '0,25x', '1,5x', '2x'],
  },
  "the phone's options": {
    draw: () => (
      <PianoMobileStage
        fallingNotes={fallingNotesAt()}
        performance={performanceIn()}
        picker={pickerAt()}
        onSeek={nothing}
        volume={() => 80}
        onVolumeChange={nothing}
        renderCanvas={() => null}
        renderScoreCard={() => null}
      />
    ),
    open: () =>
      fireEvent.click(
        screen.getByRole('button', { name: 'Opciones de práctica' }),
      ),
    says: ['0,25×', '1,5×', 'Volumen 80\u00a0%'],
  },
  'the rail with a loop': {
    draw: () => (
      <LoopSeekRail
        playheadBeat={() => 0}
        totalBeats={() => 16}
        onSeek={nothing}
        loopA={() => 1}
        loopB={() => 6.5}
        onMoveLoopA={nothing}
        onMoveLoopB={nothing}
        testIdPrefix="spanish"
      />
    ),
    says: ['value: 6,50 tiempos'],
  },
  "the song list, a song's tracks and the line once it loads": {
    draw: () => (
      <>
        <MidiSongSelectModal
          prefix="fn"
          melodies={() => []}
          savedSongs={() => [LONG]}
          selectedId={() => null}
          onClose={nothing}
          onPickMelody={nothing}
          onPickSaved={nothing}
          onOpenTracks={nothing}
          onDeleteSaved={nothing}
        />
        <MidiTrackPickerModal
          song={() => LONG}
          prefix="fn"
          radioName="score-track"
          pendingScoreId={() => 'melody'}
          setPendingScoreId={nothing}
          pendingBackingIds={() => new Set<string>()}
          setPendingBackingIds={nothing}
          onApply={nothing}
          onClose={nothing}
        />
        <LoadedLine />
      </>
    ),
    says: [
      '33.672 notas',
      '12.400 notas',
      '11.208 golpes',
      '(12.400 notas) + 10.064 de acompañamiento',
    ],
  },
}

/** What each screen says, a line each, and the lines with English marks. */
const walked = new Map<string, { said: string; english: string[] }>()

/** The words the falling notes' canvas draws in a long run. */
let drawn: string[] = []

beforeAll(async () => {
  const canvas = readableCanvas()
  await loadLocale('es')
  setAppLocale('es')
  for (const [name, { draw, open }] of Object.entries(SCREENS)) {
    render(draw)
    open?.()
    walked.set(name, {
      said: saidIn(document.body).join('\n'),
      english: englishNumbersIn(document.body),
    })
    cleanup()
  }
  render(() => (
    <FallingNotesCanvas
      {...canvasAt({
        score: () => 1_140_800,
        combo: () => 10_370,
        totalNotes: () => 22_700,
        notesMissed: () => 10_300,
      })}
    />
  ))
  drawn = canvas.frame().map((run) => run.text)
  cleanup()
})

afterAll(() => {
  setAppLocale('en')
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe("the Piano's numbers in Spanish", () => {
  it.each(Object.entries(SCREENS))('are Spanish on %s', (name, { says }) => {
    const { said, english } = walked.get(name) ?? { said: '', english: [name] }
    expect(english).toEqual([])
    for (const number of says) expect(said).toContain(number)
  })

  it('are Spanish on the canvas of a long run', () => {
    expect(drawn.filter((text) => ENGLISH_NUMBER.test(text))).toEqual([])
    expect(drawn.slice(3)).toEqual([
      'Puntos 1.140.800',
      '¡Combo x10.370!',
      '12.400/22.700  Fallos: 10.300',
    ])
  })
})
