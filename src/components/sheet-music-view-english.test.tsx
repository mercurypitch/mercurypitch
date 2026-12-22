// ============================================================
// The sheet view in English, word for word
// ============================================================
//
// What the standard notation view says around its staff, held to its whole
// English: the song and its key, in every scale the app has and in the ones
// a library can carry, the line that says what a click does, the switch
// between adding notes and moving through the song, and the three lines
// that stand in the staff's place: with no notes, while its font loads, and
// when it could not be drawn. Written before the English moved into
// messages, and left as it was by the move.

import { cleanup, render, screen } from '@solidjs/testing-library'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SCALE_DEFINITIONS } from '@/lib/scale-data'
import type * as Renderer from '@/lib/sheet-music-renderer'
import { setSheetInteractionMode } from '@/stores/settings-store'
import { saidIn } from '@/tests/helpers/said-in'
import type { SheetProps } from './sheet-music-view.fixture'
import { NO_STAFF, sheetAt } from './sheet-music-view.fixture'
import { SheetMusicView } from './SheetMusicView'

const engraver = vi.hoisted(() => ({
  fonts: async (): Promise<void> => Promise.resolve(),
  draw: (): unknown => null,
}))

vi.mock('@/lib/sheet-music-fonts', () => ({
  ensureSheetMusicFonts: async () => engraver.fonts(),
}))
vi.mock('@/lib/sheet-music-renderer', async (importOriginal) => ({
  ...(await importOriginal<typeof Renderer>()),
  renderSheetMusic: () => engraver.draw(),
}))

/** The view of one note, with `over` in place. */
const sheet = (over: Partial<SheetProps> = {}): Element =>
  render(() => <SheetMusicView {...sheetAt(over)} />).container

/** What the view says over its staff. */
const heading = (over: Partial<SheetProps> = {}): string[] => {
  const said = saidIn(sheet(over).querySelector('header')!)
  cleanup()
  return said
}

/** What stands in the staff's place, once it is there. */
const inPlaceOfStaff = async (role: 'status' | 'alert'): Promise<string[]> =>
  saidIn(await screen.findByRole(role))

beforeEach(() => {
  engraver.fonts = async () => Promise.resolve()
  engraver.draw = () => NO_STAFF
})

afterEach(() => {
  cleanup()
  setSheetInteractionMode('edit')
})

describe("the sheet view's heading in English", () => {
  it('names the song and its key, and says the staff seeks', () => {
    expect(heading({ melodyName: () => 'Canon in D' })).toEqual([
      'Live score · B♭ natural minor',
      'tip: Canon in D',
      'Canon in D',
      'Click the staff to seek',
    ])
  })

  it('names a song without a name by its key', () => {
    expect(heading()).toEqual([
      'Live score · B♭ natural minor',
      'B♭ natural minor',
      'Click the staff to seek',
    ])
  })

  it('says it follows while the song plays', () => {
    expect(heading({ isPlaying: () => true }).at(-1)).toBe('Following playback')
  })

  it('says what a click does where notes can be added, and offers both ways', () => {
    const over = { onMelodyChange: () => undefined }
    const adding = heading(over).slice(2)
    setSheetInteractionMode('scrub')
    const moving = heading(over).slice(2)
    const both = [
      'name: Score pointer mode',
      'tip: Edit: click the staff to add notes',
      'Edit',
      'tip: Scrub: click or drag on the staff to move playback',
      'Scrub',
    ]

    expect([adding, moving]).toEqual([
      ['Click to add · right-click to remove', ...both],
      ['Click a bar to jump · drag to scrub', ...both],
    ])
  })

  it('names every scale the app has', () => {
    const said = Object.keys(SCALE_DEFINITIONS).map((scale) =>
      heading({ musicKey: () => 'F#', scaleType: () => scale }),
    )

    expect(said.map((lines) => lines[1])).toEqual([
      'F♯ major',
      'F♯ natural minor',
      'F♯ harmonic minor',
      'F♯ melodic minor',
      'F♯ phrygian',
      'F♯ lydian',
      'F♯ locrian',
      'F♯ pentatonic major',
      'F♯ pentatonic minor',
      'F♯ blues',
      'F♯ chromatic',
      'F♯ dorian',
      'F♯ mixolydian',
    ])
    expect(said.map((lines) => lines[0])).toEqual(
      said.map((lines) => `Live score · ${lines[1]}`),
    )
  })

  it("names a library melody's scale, and a scale the app does not know", () => {
    const named = [
      'minor',
      'pentatonic',
      'custom:My-Scale:C,D,E',
      'toString',
      '',
    ].map(
      (scale) => heading({ musicKey: () => 'C', scaleType: () => scale })[1],
    )

    expect(named).toEqual([
      'C minor',
      'C pentatonic',
      'C custom:My Scale:C,D,E',
      'C toString',
      'C ',
    ])
  })
})

describe('what the sheet view says in the place of its staff', () => {
  it('asks for a melody when there are no notes', async () => {
    sheet({ melody: () => [] })

    expect(await inPlaceOfStaff('status')).toEqual([
      'No melody to notate yet',
      'Load a melody or add notes in Compose to build the score.',
    ])
  })

  it('says its font is on its way', async () => {
    engraver.fonts = async () => new Promise(() => undefined)
    sheet()

    expect(await inPlaceOfStaff('status')).toEqual([
      'Preparing notation',
      'Loading the engraving font before drawing the score.',
    ])
  })

  it('says its font did not arrive, and how to ask for it again', async () => {
    engraver.fonts = async () => Promise.reject(new Error('Bravura'))
    sheet()

    expect(await inPlaceOfStaff('alert')).toEqual([
      'Notation unavailable',
      'The music notation font could not be loaded. Reopen this view to try again.',
    ])
  })

  it("says why the score could not be drawn, in the engraver's own words", async () => {
    engraver.draw = () => {
      throw new Error('BadArguments: Too many ticks.')
    }
    sheet()

    expect(await inPlaceOfStaff('alert')).toEqual([
      'Notation unavailable',
      'BadArguments: Too many ticks.',
    ])
  })

  it('draws no line for a reason that has no words', async () => {
    const draw = vi.fn(() => {
      throw new Error('')
    })
    engraver.draw = draw
    sheet()

    await vi.waitFor(() => {
      expect(draw).toHaveBeenCalled()
    })
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('says the score could not be drawn when the engraver gives no reason', async () => {
    engraver.draw = () => {
      // eslint-disable-next-line no-throw-literal -- a thrown value that is no Error is the case under test
      throw 'nothing to say'
    }
    sheet()

    expect(await inPlaceOfStaff('alert')).toEqual([
      'Notation unavailable',
      'The score could not be drawn.',
    ])
  })
})
