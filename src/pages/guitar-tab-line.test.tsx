// ============================================================
// What the Guitar's song bar says of a tab, with the picker it has
// ============================================================
//
// Two lines stand under the bar: the song picker's own, which the Piano has
// too, and what the Guitar adds of a Guitar Pro file. Here both are real. A
// tab of drums alone was told of twice over, and both lines went on about a
// tab after another song had been opened in its place.

import { cleanup, fireEvent, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { seedDefaultSession } from '@/stores/melody-store'
import { saidIn } from '@/tests/helpers/said-in'
import { guitarAt, picked, tabOf } from './guitar-page.fixture'
import { GuitarPage } from './GuitarPage'

const env = vi.hoisted(() => ({
  guitar: undefined as unknown,
  read: (): unknown => undefined,
}))

vi.mock('@/contexts/EngineContext', () => ({
  useEngines: () => ({ audioEngine: null }),
}))
vi.mock('@/contexts/GuitarContext', () => ({ useGuitar: () => env.guitar }))
vi.mock('@/components/guitar/GuitarFretboardCanvas', () => ({
  GuitarFretboardCanvas: () => null,
}))
vi.mock('@/components/shared/control-bar/ControlOverlay', () => ({
  ControlOverlay: () => null,
}))
// The importer is the real one, over a file already read.
vi.mock('@coderline/alphatab', () => ({
  importer: { ScoreLoader: { loadScoreFromBytes: () => env.read() } },
}))
vi.mock('@/lib/tab/gp-to-midi-song', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  scoreToMidiSong: (tab: unknown) => tab,
  scoreName: () => 'Canon in D',
}))

/** What the bar says of the tab, by its name. */
const said = (): string[] =>
  saidIn(screen.getByTestId('gp-song-status-bar')).filter((line) =>
    line.includes('Canon in D'),
  )

/** Hands the page a tab of so many parts, and waits until it says so. */
async function openTab(pitched: number, drums: number): Promise<void> {
  env.read = () => tabOf(pitched, drums)
  const { container } = render(() => (
    <GuitarPage volume={() => 80} setVolume={(() => undefined) as never} />
  ))
  const input = container.querySelector('input[type="file"][accept^=".gp"]')!
  Object.defineProperty(input, 'files', { value: [picked('canon.gp')] })
  fireEvent.change(input)
  await vi.waitFor(() => expect(said()).not.toEqual([]))
}

beforeEach(() => {
  localStorage.clear()
  seedDefaultSession()
  env.guitar = guitarAt({
    guitar: {
      selectedSongName: () => 'Twinkle',
      loadSong: () => undefined,
    },
  })
})

afterEach(() => {
  cleanup()
})

it('says once that a tab of drums alone is kept and not played', async () => {
  await openTab(0, 2)

  expect(said()).toEqual([
    'Imported: Canon in D. Drum parts are preserved, but this pitch view cannot play them',
  ])
})

it('says nothing more of a tab once another song is opened', async () => {
  await openTab(1, 1)
  expect(said().at(-1)).toBe(
    'Loaded Canon in D (1 pitched part; 1 drum part preserved)',
  )

  fireEvent.click(screen.getByRole('button', { name: /Twinkle/u }))
  fireEvent.click(screen.getByText('C Major Scale (C4)'))

  expect(said()).toEqual([])
})
